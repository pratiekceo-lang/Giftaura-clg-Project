-- ==============================================================================
-- GIFTORA E-COMMERCE DATABASE INITIAL SCHEMA & SECURITY MIGRATION
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('upi', 'card', 'cod', 'netbanking');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE discount_type AS ENUM ('percentage', 'fixed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. UPDATED_AT TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. PROFILES TABLE (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Profiles Trigger on auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_full_name TEXT;
  v_phone TEXT;
BEGIN
  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    ''
  );
  v_phone := NULLIF(TRIM(NEW.raw_user_meta_data->>'phone'), '');

  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    v_full_name,
    NEW.email,
    v_phone,
    'customer'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = COALESCE(NULLIF(TRIM(public.profiles.email), ''), EXCLUDED.email),
    full_name = COALESCE(NULLIF(TRIM(public.profiles.full_name), ''), EXCLUDED.full_name),
    phone = COALESCE(NULLIF(TRIM(public.profiles.phone), ''), EXCLUDED.phone),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS enforce_profile_role_immutability ON public.profiles;
CREATE TRIGGER enforce_profile_role_immutability
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();

-- Helper function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- 5. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10,2) CHECK (original_price IS NULL OR original_price >= price),
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  image_url TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  stock_quantity INTEGER NOT NULL DEFAULT 50 CHECK (stock_quantity >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  sku TEXT UNIQUE,
  features JSONB DEFAULT '[]'::jsonb,
  dimensions TEXT,
  pastel_bg_color TEXT DEFAULT '#FFF0F5',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_bestseller ON public.products(is_bestseller);

-- 7. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL, -- e.g. "Size", "Flavor", "Color"
  variant_value TEXT NOT NULL, -- e.g. "1.0 kg", "Dark Truffle", "Blush Pink"
  additional_price NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (additional_price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 25 CHECK (stock_quantity >= 0),
  sku TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants(product_id);

-- 8. CART ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  gift_wrap BOOLEAN NOT NULL DEFAULT FALSE,
  gift_message TEXT,
  recipient_name TEXT,
  delivery_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_cart_items_updated_at
  BEFORE UPDATE ON public.cart_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_cart_user ON public.cart_items(user_id);

-- 9. WISHLIST ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlist_user ON public.wishlist_items(user_id);

-- 10. CUSTOMER ADDRESSES TABLE
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line_1 TEXT NOT NULL,
  address_line_2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses(user_id);

-- 11. COUPONS TABLE
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  discount_type discount_type NOT NULL DEFAULT 'percentage',
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  minimum_order_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  maximum_discount NUMERIC(10,2),
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  shipping_fee NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  discount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  gift_wrap_total NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (gift_wrap_total >= 0),
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  coupon_code TEXT,
  payment_method payment_method NOT NULL DEFAULT 'upi',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  order_status order_status NOT NULL DEFAULT 'confirmed',
  gift_message TEXT,
  delivery_instructions TEXT,
  delivery_date TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders(created_at DESC);

-- 13. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT NOT NULL,
  selected_variant TEXT,
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  gift_wrap BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- 14. NEWSLETTER SUBSCRIBERS TABLE
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. DELIVERY PINCODES TABLE
CREATE TABLE IF NOT EXISTS public.delivery_pincodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pincode TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  is_serviceable BOOLEAN NOT NULL DEFAULT TRUE,
  is_express BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_days INTEGER NOT NULL DEFAULT 2
);

-- ==============================================================================
-- 16. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_pincodes ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id AND role = 'customer');

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    -- Prevent non-admins from promoting themselves
    (role = (SELECT role FROM public.profiles WHERE id = auth.uid()) OR public.is_admin())
  );

-- CATEGORIES POLICIES
CREATE POLICY "Active categories are viewable by everyone"
  ON public.categories FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  USING (public.is_admin());

-- PRODUCTS POLICIES
CREATE POLICY "Active products are viewable by everyone"
  ON public.products FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage products"
  ON public.products FOR ALL
  USING (public.is_admin());

-- PRODUCT VARIANTS POLICIES
CREATE POLICY "Active variants viewable by everyone"
  ON public.product_variants FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage variants"
  ON public.product_variants FOR ALL
  USING (public.is_admin());

-- CART ITEMS POLICIES
CREATE POLICY "Users can view their own cart items"
  ON public.cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cart items"
  ON public.cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cart items"
  ON public.cart_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cart items"
  ON public.cart_items FOR DELETE
  USING (auth.uid() = user_id);

-- WISHLIST ITEMS POLICIES
CREATE POLICY "Users can view their own wishlist"
  ON public.wishlist_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert into their own wishlist"
  ON public.wishlist_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from their own wishlist"
  ON public.wishlist_items FOR DELETE
  USING (auth.uid() = user_id);

-- ADDRESSES POLICIES
CREATE POLICY "Users can manage their own addresses"
  ON public.addresses FOR ALL
  USING (auth.uid() = user_id);

-- COUPONS POLICIES
CREATE POLICY "Active coupons viewable by authenticated users"
  ON public.coupons FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage coupons"
  ON public.coupons FOR ALL
  USING (public.is_admin());

-- ORDERS POLICIES
CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND (auth.uid() = user_id OR public.is_admin()));

CREATE POLICY "Admins can update orders"
  ON public.orders FOR UPDATE
  USING (public.is_admin());

-- ORDER ITEMS POLICIES
CREATE POLICY "Users can view their order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Allow order item insertion for orders"
  ON public.order_items FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

-- NEWSLETTER POLICIES
CREATE POLICY "Anyone can subscribe to newsletter"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view newsletter subscribers"
  ON public.newsletter_subscribers FOR SELECT
  USING (public.is_admin());

-- DELIVERY PINCODES POLICIES
CREATE POLICY "Pincodes viewable by everyone"
  ON public.delivery_pincodes FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage delivery pincodes"
  ON public.delivery_pincodes FOR ALL
  USING (public.is_admin());

-- ==============================================================================
-- 17. SECURE ORDER CREATION RPC (ATOMIC TRANSACTION WITH STOCK DEDUCTION)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.create_order_secure(
  p_customer_name TEXT,
  p_email TEXT,
  p_phone TEXT,
  p_shipping_address JSONB,
  p_payment_method payment_method,
  p_coupon_code TEXT DEFAULT NULL,
  p_gift_message TEXT DEFAULT NULL,
  p_delivery_instructions TEXT DEFAULT NULL,
  p_delivery_date TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_user_id UUID;
  v_order_id UUID;
  v_order_number TEXT;
  v_item RECORD;
  v_product RECORD;
  v_subtotal NUMERIC(10,2) := 0;
  v_gift_wrap_total NUMERIC(10,2) := 0;
  v_discount NUMERIC(10,2) := 0;
  v_shipping_fee NUMERIC(10,2) := 0;
  v_total_amount NUMERIC(10,2) := 0;
  v_coupon RECORD;
  v_cart_count INTEGER := 0;
BEGIN
  v_user_id := auth.uid();

  -- Verify user has items in cart
  SELECT COUNT(*) INTO v_cart_count FROM public.cart_items WHERE user_id = v_user_id;
  IF v_cart_count = 0 THEN
    RAISE EXCEPTION 'Your shopping cart is empty.';
  END IF;

  -- Calculate authoritative subtotal and validate stock
  FOR v_item IN
    SELECT ci.id AS cart_item_id, ci.product_id, ci.quantity, ci.gift_wrap, p.name, p.price, p.stock_quantity, p.is_active, p.image_url
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    WHERE ci.user_id = v_user_id
  LOOP
    IF NOT v_item.is_active THEN
      RAISE EXCEPTION 'Product "%" is currently unavailable.', v_item.name;
    END IF;

    IF v_item.stock_quantity < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product "%" (Available: %).', v_item.name, v_item.stock_quantity;
    END IF;

    v_subtotal := v_subtotal + (v_item.price * v_item.quantity);
    IF v_item.gift_wrap THEN
      v_gift_wrap_total := v_gift_wrap_total + (99.00 * v_item.quantity);
    END IF;
  END LOOP;

  -- Validate and calculate Coupon Discount
  IF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE code = UPPER(TRIM(p_coupon_code))
      AND is_active = TRUE
      AND (expires_at IS NULL OR expires_at > NOW())
      AND (usage_limit IS NULL OR usage_count < usage_limit);

    IF FOUND THEN
      IF v_subtotal >= v_coupon.minimum_order_amount THEN
        IF v_coupon.discount_type = 'percentage' THEN
          v_discount := ROUND((v_subtotal * (v_coupon.discount_value / 100.0)), 2);
          IF v_coupon.maximum_discount IS NOT NULL AND v_discount > v_coupon.maximum_discount THEN
            v_discount := v_coupon.maximum_discount;
          END IF;
        ELSE
          v_discount := LEAST(v_coupon.discount_value, v_subtotal);
        END IF;

        -- Increment usage
        UPDATE public.coupons SET usage_count = usage_count + 1 WHERE id = v_coupon.id;
      END IF;
    END IF;
  END IF;

  -- Calculate shipping fee (Free delivery threshold = ₹999)
  IF v_subtotal >= 999.00 THEN
    v_shipping_fee := 0.00;
  ELSE
    v_shipping_fee := 99.00;
  END IF;

  v_total_amount := GREATEST(0, (v_subtotal + v_gift_wrap_total - v_discount + v_shipping_fee));

  -- Generate order number e.g. GIF-84920
  v_order_number := 'GIF-' || LPAD(FLOOR(RANDOM() * 90000 + 10000)::TEXT, 5, '0');

  -- Insert Order
  INSERT INTO public.orders (
    order_number,
    user_id,
    customer_name,
    email,
    phone,
    shipping_address,
    subtotal,
    shipping_fee,
    discount,
    gift_wrap_total,
    total_amount,
    coupon_code,
    payment_method,
    payment_status,
    order_status,
    gift_message,
    delivery_instructions,
    delivery_date
  ) VALUES (
    v_order_number,
    v_user_id,
    p_customer_name,
    p_email,
    p_phone,
    p_shipping_address,
    v_subtotal,
    v_shipping_fee,
    v_discount,
    v_gift_wrap_total,
    v_total_amount,
    p_coupon_code,
    p_payment_method,
    CASE WHEN p_payment_method = 'cod' THEN 'pending'::payment_status ELSE 'pending'::payment_status END,
    'confirmed'::order_status,
    p_gift_message,
    p_delivery_instructions,
    p_delivery_date
  ) RETURNING id INTO v_order_id;

  -- Insert Order Items and Deduct Stock safely
  FOR v_item IN
    SELECT ci.product_id, ci.variant_id, ci.quantity, ci.gift_wrap, p.name, p.price, p.image_url
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    WHERE ci.user_id = v_user_id
  LOOP
    INSERT INTO public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name,
      product_image,
      unit_price,
      quantity,
      subtotal,
      gift_wrap
    ) VALUES (
      v_order_id,
      v_item.product_id,
      v_item.variant_id,
      v_item.name,
      v_item.image_url,
      v_item.price,
      v_item.quantity,
      (v_item.price * v_item.quantity),
      v_item.gift_wrap
    );

    -- Atomic stock reduction
    UPDATE public.products
    SET stock_quantity = stock_quantity - v_item.quantity
    WHERE id = v_item.product_id;
  END LOOP;

  -- Clear cart
  DELETE FROM public.cart_items WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total_amount,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'shipping_fee', v_shipping_fee
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 18. SEED DATA (CATEGORIES, PRODUCTS, COUPONS, PINCODES)
-- ==============================================================================

INSERT INTO public.categories (id, name, slug, description, image_url, display_order)
VALUES
  ('cakes', 'Cakes', 'cakes', 'Artisanal & Freshly Baked Celebration Cakes', '/src/assets/images/category_celebration_cake_1797684392463.jpg', 1),
  ('chocolates', 'Chocolates', 'chocolates', 'Belgian & Handcrafted Pralines', '/src/assets/images/category_luxury_chocolates_1797684393809.jpg', 2),
  ('teddy-bears', 'Teddy Bears', 'teddy-bears', 'Plush & Huggable Cuddle Bears', '/src/assets/images/category_cute_teddy_1797684395852.jpg', 3),
  ('live-plants', 'Live Plants', 'live-plants', 'Green Living Gifts & Ceramic Planters', '/src/assets/images/category_indoor_plants_1797684395751.jpg', 4),
  ('bouquets', 'Bouquets', 'bouquets', 'Handpicked Morning Blooms & English Roses', '/src/assets/images/category_fresh_bouquets_1797684394096.jpg', 5),
  ('personalized-gifts', 'Personalized Gifts', 'personalized-gifts', 'Custom Laser Engraved & Photo Keepsakes', '/src/assets/images/hero_gift_collection_1797684395222.jpg', 6),
  ('hampers', 'Gift Hampers', 'hampers', 'Luxury Curated Celebration Baskets', '/src/assets/images/hero_gift_collection_1797684395222.jpg', 7),
  ('birthday-gifts', 'Birthday Gifts', 'birthday-gifts', 'Joyful Birthday Surprise Boxes', '/src/assets/images/hero_gift_collection_1797684395222.jpg', 8)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url;

-- Products
INSERT INTO public.products (id, name, slug, description, short_description, price, original_price, category_id, image_url, stock_quantity, is_active, is_featured, is_bestseller, sku, features, dimensions, pastel_bg_color)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Pink Celebration Cake',
    'pink-celebration-cake',
    'Two-tier artisanal vanilla sponge layered with strawberry compote, hand-piped buttercream rosettes, delicate sugar pearls, and edible 24k gold leaf accents. Baked fresh on the day of delivery.',
    'Delicate two-tier buttercream cake with floral rosettes & gold leaf.',
    899.00,
    1199.00,
    'cakes',
    '/src/assets/images/category_celebration_cake_1797684392463.jpg',
    45,
    TRUE,
    TRUE,
    TRUE,
    'CAKE-PNK-01',
    '["100% Eggless Option Available", "Baked Fresh on Delivery Morning", "Includes Candles & Message Card"]'::jsonb,
    'Weight: 1.0 kg (Serves 8-10)',
    '#FFF0F5'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'Premium Chocolate Box',
    'premium-chocolate-box',
    'An exquisite assortment of 24 handcrafted Belgian pralines and truffles featuring Madagascar vanilla bean, roasted hazelnut crunch, dark espresso ganache, and raspberry silk.',
    '24-piece luxury artisanal Belgian pralines in velvet ribbon box.',
    599.00,
    799.00,
    'chocolates',
    '/src/assets/images/category_luxury_chocolates_1797684393809.jpg',
    60,
    TRUE,
    TRUE,
    FALSE,
    'CHOC-BEL-01',
    '["Pure Cocoa Butter", "Signature Keepsake Rigid Box", "Silk Ribbon Finish"]'::jsonb,
    'Weight: 350g',
    '#F9E5D4'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'Cute Teddy Bear',
    'cute-teddy-bear',
    'Ultra-soft plush companion hand-stitched with hypoallergenic velvet fur and finished with a blush pink satin ribbon bow. Perfect for birthdays, romantic expressions, and nursery keepsakes.',
    'Plush hypoallergenic huggable teddy bear with blush satin bow.',
    799.00,
    999.00,
    'teddy-bears',
    '/src/assets/images/category_cute_teddy_1797684395852.jpg',
    35,
    TRUE,
    TRUE,
    TRUE,
    'TEDDY-PNK-01',
    '["Hypoallergenic Super-Soft Plush", "Embroidered Paw Pads", "Gift Tag Included"]'::jsonb,
    'Height: 35 cm',
    '#FFF1D7'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    'Mini Indoor Plant',
    'mini-indoor-plant',
    'Potted air-purifying Fiddle Leaf Fig nestled in a handcrafted pastel terracotta ceramic planter. Low maintenance, thrives in bright indirect sunlight, and symbolizes lasting love and wellness.',
    'Air-purifying green plant in a minimalist pastel ceramic pot.',
    449.00,
    599.00,
    'live-plants',
    '/src/assets/images/category_indoor_plants_1797684395751.jpg',
    50,
    TRUE,
    FALSE,
    FALSE,
    'PLANT-FID-01',
    '["Air-Purifying NASA Certified Variety", "Includes Care Guide Card", "Handmade Terracotta Pot"]'::jsonb,
    'Height: 25 cm | Pot Dia: 12 cm',
    '#E4F2E4'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    'Fresh Rose Bouquet',
    'fresh-rose-bouquet',
    'A romantic ensemble of 18 freshly cut long-stem blush pink garden roses, white Dutch hydrangeas, baby eucalyptus sprigs, wrapped in artisanal kraft parchment and a satin silk streamer.',
    '18 fresh long-stem pink roses with hydrangeas & eucalyptus.',
    999.00,
    1299.00,
    'bouquets',
    '/src/assets/images/category_fresh_bouquets_1797684394096.jpg',
    40,
    TRUE,
    TRUE,
    TRUE,
    'BQ-ROSE-01',
    '["Hydrated Stem Preservation Wrap", "Cut Morning of Delivery", "Complimentary Floral Food Sachet"]'::jsonb,
    'Diameter: 40 cm | Height: 50 cm',
    '#F0E5F5'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    'Personalized Love Gift',
    'personalized-love-gift',
    'Custom laser-engraved acrylic ambient keepsake lamp embedded with your favorite photograph, personalized song code, and custom date, rested on a warm beechwood LED stand.',
    'Custom engraved photo acrylic keepsake lamp with warm wooden base.',
    1299.00,
    1699.00,
    'personalized-gifts',
    '/src/assets/images/hero_gift_collection_1797684395222.jpg',
    30,
    TRUE,
    TRUE,
    FALSE,
    'PERS-LAMP-01',
    '["Custom Photo & Message Engraving", "Warm LED Illumination Base", "USB Powered with Switch"]'::jsonb,
    'Height: 20 cm | Width: 15 cm',
    '#F7DDE8'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17',
    'Chocolate & Flower Hamper',
    'chocolate-flower-hamper',
    'The ultimate dual celebration crate: a 12-stem bouquet of blush English roses, a box of 12 gourmet Belgian pralines, a scented soy candle, and a gold-stamped greeting card in a woven keepsake tray.',
    'Roses bouquet, 12 pralines, soy candle & card in luxury hamper.',
    1499.00,
    1999.00,
    'hampers',
    '/src/assets/images/hero_gift_collection_1797684395222.jpg',
    25,
    TRUE,
    FALSE,
    FALSE,
    'HAMP-DUAL-01',
    '["All-In-One Celebration Box", "Handcrafted Keepsake Wooden Tray", "Includes Custom Gift Card"]'::jsonb,
    'Hamper Tray: 32 x 25 x 18 cm',
    '#F9E5D4'
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18',
    'Pink Birthday Gift Box',
    'pink-birthday-gift-box',
    'Curated birthday delight box packed with festive confetti party poppers, gourmet sparkling fruit spritzer, mini birthday cupcake jar, plush keyring bear, and personalized birthday crown.',
    'Curated pink birthday gift box with treats, decor & surprises.',
    1199.00,
    1499.00,
    'birthday-gifts',
    '/src/assets/images/hero_gift_collection_1797684395222.jpg',
    30,
    TRUE,
    TRUE,
    TRUE,
    'BOX-BDAY-01',
    '["Curated for Instant Unboxing Joy", "Reusable Magnetic Pastel Gift Box", "Free Birthday Card"]'::jsonb,
    'Box Size: 28 x 22 x 12 cm',
    '#FFF0F5'
  )
ON CONFLICT (slug) DO NOTHING;

-- Seed Coupons
INSERT INTO public.coupons (code, discount_type, discount_value, minimum_order_amount, is_active)
VALUES
  ('GIFTORA10', 'percentage', 10.00, 0, TRUE),
  ('SWEET20', 'percentage', 20.00, 1200.00, TRUE),
  ('MAGIC50', 'fixed', 150.00, 800.00, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Seed Delivery Pincodes
INSERT INTO public.delivery_pincodes (pincode, city, state, is_serviceable, is_express, estimated_days)
VALUES
  ('560001', 'Bengaluru', 'Karnataka', TRUE, TRUE, 1),
  ('560038', 'Bengaluru', 'Karnataka', TRUE, TRUE, 1),
  ('110001', 'New Delhi', 'Delhi', TRUE, TRUE, 1),
  ('400001', 'Mumbai', 'Maharashtra', TRUE, TRUE, 1),
  ('411001', 'Pune', 'Maharashtra', TRUE, TRUE, 1),
  ('600001', 'Chennai', 'Tamil Nadu', TRUE, TRUE, 1),
  ('500001', 'Hyderabad', 'Telangana', TRUE, TRUE, 1),
  ('700001', 'Kolkata', 'West Bengal', TRUE, TRUE, 2)
ON CONFLICT (pincode) DO NOTHING;
