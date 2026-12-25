import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CartItem,
  CartTotals,
  CategoryId,
  Order,
  Product,
  PromoCode,
  ShippingAddress,
  UserProfile,
} from '../types/ecommerce';
import { calculateCartTotals } from '../utils/cart';
import { useAuth } from '../hooks/useAuth';
import { cartService } from '../services/cartService';
import { wishlistService } from '../services/wishlistService';
import { orderService } from '../services/orderService';
import { couponService } from '../services/couponService';
import { addressService } from '../services/addressService';
import { productService } from '../services/productService';
import {
  BuyNowSession,
  StartBuyNowInput,
  buildBuyNowCartItem,
  calculateBuyNowTotals,
  clearBuyNowSessionStorage,
  createBuyNowSession,
  loadBuyNowSession,
  parseBuyNowProductIdFromPath,
  parseOrderIdFromPath,
  parseProductIdFromPath,
  saveBuyNowSession,
} from '../utils/buyNow';

export type PageName =
  | 'home'
  | 'shop'
  | 'category'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'buy-now'
  | 'confirmation'
  | 'wishlist'
  | 'account'
  | 'about'
  | 'contact'
  | 'admin'
  | 'admin-login';

interface EcommerceContextType {
  activePage: PageName;
  selectedCategory: CategoryId | null;
  selectedProductId: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  navigateTo: (page: PageName, payload?: { categoryId?: CategoryId; productId?: string }) => void;

  // Live Products from Supabase
  products: Product[];
  productsLoading: boolean;
  productsError: string | null;
  refreshProducts: () => Promise<void>;

  // Cart
  cart: CartItem[];
  totals: CartTotals;
  appliedPromo: PromoCode | null;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (
    product: Product,
    quantity?: number,
    options?: {
      giftWrap?: boolean;
      giftMessage?: string;
      recipientName?: string;
      deliveryDate?: string;
    }
  ) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  applyPromo: (code: string) => Promise<{ success: boolean; message: string }>;
  removePromo: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Quick View Modal
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;

  // Orders & Checkout
  orders: Order[];
  lastOrder: Order | null;
  selectedOrderId: string | null;
  placeOrder: (
    shippingAddress: ShippingAddress,
    paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking'
  ) => Promise<Order>;

  // Isolated Single-Item Buy Now State (never mutates main cart)
  buyNowSession: BuyNowSession | null;
  startBuyNow: (input: StartBuyNowInput) => void;
  updateBuyNowSession: (patch: Partial<BuyNowSession>) => void;
  clearBuyNowSession: () => void;
  placeBuyNowOrder: (
    shippingAddress: ShippingAddress,
    paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking',
    session: BuyNowSession,
    promo?: PromoCode | null
  ) => Promise<Order>;

  // User Profile
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;

  // Toast
  toast: string | null;
  showToast: (message: string) => void;
}

const EcommerceContext = createContext<EcommerceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CART: 'giftora_cart_v1',
  WISHLIST: 'giftora_wishlist_v1',
  PROMO: 'giftora_promo_v1',
  ORDERS: 'giftora_orders_v1',
  USER: 'giftora_user_v1',
};

const EMPTY_USER_PROFILE: UserProfile = {
  name: '',
  email: '',
  phone: '',
  savedAddresses: [],
};

const PATH_TO_PAGE: Record<string, PageName> = {
  '/': 'home',
  '/shop': 'shop',
  '/cart': 'cart',
  '/checkout': 'checkout',
  '/buy-now': 'buy-now',
  '/order-confirmation': 'confirmation',
  '/wishlist': 'wishlist',
  '/account': 'account',
  '/about': 'about',
  '/contact': 'contact',
  '/admin': 'admin',
  '/admin/login': 'admin-login',
};

const PAGE_TO_PATH: Record<PageName, string> = {
  home: '/',
  shop: '/shop',
  category: '/shop',
  product: '/shop',
  cart: '/cart',
  checkout: '/checkout',
  'buy-now': '/buy-now',
  confirmation: '/order-confirmation',
  wishlist: '/wishlist',
  account: '/account',
  about: '/about',
  contact: '/contact',
  admin: '/admin',
  'admin-login': '/admin/login',
};

function getPageFromPathname(): PageName {
  try {
    const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath === '/buy-now' || parseBuyNowProductIdFromPath(cleanPath)) {
      return 'buy-now';
    }
    if (parseOrderIdFromPath(cleanPath)) {
      return 'confirmation';
    }
    if (parseProductIdFromPath(cleanPath)) {
      return 'product';
    }
    return PATH_TO_PAGE[cleanPath] || 'home';
  } catch {
    return 'home';
  }
}

export const EcommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();

  const [activePage, setActivePage] = useState<PageName>(() => getPageFromPathname());
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => {
    try {
      return parseProductIdFromPath(window.location.pathname);
    } catch {
      return null;
    }
  });
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() => {
    try {
      return parseOrderIdFromPath(window.location.pathname);
    } catch {
      return null;
    }
  });
  const [buyNowSession, setBuyNowSession] = useState<BuyNowSession | null>(() => {
    const stored = loadBuyNowSession();
    try {
      const pathProductId = parseBuyNowProductIdFromPath(window.location.pathname);
      if (pathProductId) {
        if (stored && stored.productId === pathProductId) return stored;
        const fresh = createBuyNowSession({ productId: pathProductId });
        saveBuyNowSession(fresh);
        return fresh;
      }
    } catch {}
    return stored;
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const path = window.location.pathname;
      const nextPage = getPageFromPathname();
      setActivePage(nextPage);

      const pId = parseProductIdFromPath(path);
      if (pId) setSelectedProductId(pId);

      const ordId = parseOrderIdFromPath(path);
      if (ordId) setSelectedOrderId(ordId);

      if (nextPage === 'buy-now') {
        const stateSession = event.state?.buyNowSession as BuyNowSession | undefined;
        const pathPid = parseBuyNowProductIdFromPath(path);
        const stored = loadBuyNowSession();
        if (stateSession?.productId) {
          setBuyNowSession(stateSession);
        } else if (stored && (!pathPid || stored.productId === pathPid)) {
          setBuyNowSession(stored);
        } else if (pathPid) {
          const fresh = createBuyNowSession({ productId: pathPid });
          saveBuyNowSession(fresh);
          setBuyNowSession(fresh);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const liveProducts = await productService.getProducts();
      setProducts(liveProducts);
    } catch (err: any) {
      setProductsError(err?.message || 'Unable to load products from Supabase.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROMO);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile>(EMPTY_USER_PROFILE);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync profile from Supabase user / AuthContext
  useEffect(() => {
    if (user || profile) {
      setUserProfile((prev) => ({
        ...prev,
        name:
          profile?.full_name ||
          user?.user_metadata?.full_name ||
          user?.user_metadata?.name ||
          prev.name ||
          '',
        email: profile?.email || user?.email || prev.email || '',
        phone: profile?.phone || user?.user_metadata?.phone || prev.phone || '',
      }));
    } else {
      setUserProfile(EMPTY_USER_PROFILE);
      setOrders([]);
    }
  }, [profile, user]);

  // When user logs in, fetch remote cart, wishlist, addresses, and orders from Supabase
  useEffect(() => {
    if (user) {
      // 1. Fetch remote orders
      orderService.getUserOrders(user.id).then((remoteOrders) => {
        setOrders(remoteOrders);
      });

      // 2. Fetch saved addresses
      addressService.getAddresses(user.id).then((remoteAddresses) => {
        if (remoteAddresses.length > 0) {
          setUserProfile((prev) => ({ ...prev, savedAddresses: remoteAddresses }));
        }
      });

      // 3. Fetch remote cart or merge guest cart
      cartService.getCart(user.id).then((remoteCart) => {
        if (cart.length > 0 && remoteCart.length === 0) {
          cartService.mergeGuestCart(user.id, cart);
        } else if (remoteCart.length > 0) {
          setCart(remoteCart);
        }
      });

      // 4. Fetch remote wishlist or merge guest wishlist
      wishlistService.getWishlist(user.id).then((remoteWishlist) => {
        if (wishlist.length > 0 && remoteWishlist.length === 0) {
          wishlistService.mergeGuestWishlist(user.id, wishlist);
        } else if (remoteWishlist.length > 0) {
          setWishlist(remoteWishlist);
        }
      });
    }
  }, [user]);

  // Sync guest state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      if (appliedPromo) {
        localStorage.setItem(STORAGE_KEYS.PROMO, JSON.stringify(appliedPromo));
      } else {
        localStorage.removeItem(STORAGE_KEYS.PROMO);
      }
    } catch {}
  }, [appliedPromo]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const totals = calculateCartTotals(cart, appliedPromo);

  const navigateTo = (
    page: PageName,
    payload?: { categoryId?: CategoryId; productId?: string }
  ) => {
    if (payload?.categoryId) {
      setSelectedCategory(payload.categoryId);
    }
    if (payload?.productId) {
      setSelectedProductId(payload.productId);
    }
    setActivePage(page);
    try {
      let targetPath = PAGE_TO_PATH[page] || '/';
      if (page === 'product' && payload?.productId) {
        targetPath = `/product/${encodeURIComponent(payload.productId)}`;
      } else if (page === 'buy-now' && (payload?.productId || buyNowSession?.productId)) {
        const pid = payload?.productId || buyNowSession?.productId || '';
        targetPath = `/checkout/buy-now/${encodeURIComponent(pid)}`;
      }
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startBuyNow = (input: StartBuyNowInput) => {
    const session = createBuyNowSession(input);
    setBuyNowSession(session);
    saveBuyNowSession(session);
    setIsCartDrawerOpen(false);
    setSelectedProductId(input.productId);
    setActivePage('buy-now');
    try {
      const targetPath = `/checkout/buy-now/${encodeURIComponent(input.productId)}`;
      window.history.pushState({ buyNowSession: session }, '', targetPath);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const updateBuyNowSession = (patch: Partial<BuyNowSession>) => {
    setBuyNowSession((prev) => {
      if (!prev) return prev;
      const next: BuyNowSession = { ...prev, ...patch };
      saveBuyNowSession(next);
      return next;
    });
  };

  const clearBuyNowSession = () => {
    setBuyNowSession(null);
    clearBuyNowSessionStorage();
  };

  const addToCart = (
    product: Product,
    quantity = 1,
    options?: {
      giftWrap?: boolean;
      giftMessage?: string;
      recipientName?: string;
      deliveryDate?: string;
    }
  ) => {
    const itemId = `${product.id}-${options?.giftWrap ? 'wrap' : 'nowrap'}-${options?.deliveryDate || 'standard'}`;

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === itemId);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          product,
          quantity,
          price: product.price,
          giftWrap: options?.giftWrap,
          giftMessage: options?.giftMessage,
          recipientName: options?.recipientName,
          deliveryDate: options?.deliveryDate,
        },
      ];
    });

    if (user) {
      cartService.addToCart(user.id, product.id, quantity, options);
    }

    showToast(`Added "${product.name}" to your bag!`);
    setIsCartDrawerOpen(true);
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.id === itemId) {
            const nextQty = item.quantity + delta;
            if (user) {
              cartService.updateQuantity(itemId, nextQty);
            }
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    if (user) {
      cartService.removeFromCart(itemId);
    }
    showToast('Item removed from shopping bag.');
  };

  const clearCart = () => {
    setCart([]);
    if (user) {
      cartService.clearCart(user.id);
    }
  };

  const applyPromo = async (code: string) => {
    const res = await couponService.validateCoupon(code, totals.subtotal);
    if (res.valid && res.promo) {
      setAppliedPromo(res.promo);
      showToast(res.message);
      return { success: true, message: res.message };
    } else {
      showToast(res.message);
      return { success: false, message: res.message };
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    showToast('Coupon code removed.');
  };

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    const product = products.find((p) => p.id === productId);
    const productName = product ? product.name : 'Item';

    if (exists) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      if (user) {
        wishlistService.removeFromWishlist(user.id, productId);
      }
      showToast(`Removed "${productName}" from wishlist`);
    } else {
      setWishlist((prev) => [...prev, productId]);
      if (user) {
        wishlistService.addToWishlist(user.id, productId);
      }
      showToast(`Saved "${productName}" to wishlist ❤️`);
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const openQuickView = (product: Product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  const placeOrder = async (
    shippingAddress: ShippingAddress,
    paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking'
  ): Promise<Order> => {
    const newOrder = await orderService.createOrder(
      user,
      cart,
      totals,
      shippingAddress,
      paymentMethod,
      appliedPromo?.code
    );

    setOrders((prev) => [newOrder, ...prev]);
    setLastOrder(newOrder);
    setSelectedOrderId(newOrder.id);
    clearCart();
    setAppliedPromo(null);
    setActivePage('confirmation');
    try {
      window.history.pushState({}, '', `/order/${encodeURIComponent(newOrder.id)}`);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Order #${newOrder.id} successfully placed! 🎉`);
    return newOrder;
  };

  const placeBuyNowOrder = async (
    shippingAddress: ShippingAddress,
    paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking',
    session: BuyNowSession,
    promo?: PromoCode | null
  ): Promise<Order> => {
    const product = products.find((p) => p.id === session.productId);
    if (!product) {
      throw new Error('Selected product could not be found.');
    }
    const item = buildBuyNowCartItem(product, {
      ...session,
      recipientName: shippingAddress.recipientName || session.recipientName,
      giftMessage: shippingAddress.giftMessage || session.giftMessage,
      deliveryDate: shippingAddress.deliveryDate || session.deliveryDate,
    });
    const orderTotals = calculateBuyNowTotals(product, session, promo);

    const newOrder = await orderService.createOrder(
      user,
      [item],
      orderTotals,
      shippingAddress,
      paymentMethod,
      promo?.code
    );

    setOrders((prev) => [newOrder, ...prev]);
    setLastOrder(newOrder);
    setSelectedOrderId(newOrder.id);
    // Keep main cart and cart promo completely untouched!
    clearBuyNowSession();
    setActivePage('confirmation');
    try {
      window.history.pushState({}, '', `/order/${encodeURIComponent(newOrder.id)}`);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Order #${newOrder.id} placed successfully!`);
    return newOrder;
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  };

  return (
    <EcommerceContext.Provider
      value={{
        activePage,
        selectedCategory,
        selectedProductId,
        searchQuery,
        setSearchQuery,
        navigateTo,
        products,
        productsLoading,
        productsError,
        refreshProducts,
        cart,
        totals,
        appliedPromo,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyPromo,
        removePromo,
        wishlist,
        toggleWishlist,
        isWishlisted,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        orders,
        lastOrder,
        selectedOrderId,
        placeOrder,
        buyNowSession,
        startBuyNow,
        updateBuyNowSession,
        clearBuyNowSession,
        placeBuyNowOrder,
        userProfile,
        updateUserProfile,
        toast,
        showToast,
      }}
    >
      {children}
    </EcommerceContext.Provider>
  );
};

export const useEcommerce = () => {
  const ctx = useContext(EcommerceContext);
  if (!ctx) {
    throw new Error('useEcommerce must be used within an EcommerceProvider');
  }
  return ctx;
};
