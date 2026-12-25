export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'customer' | 'admin';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'upi' | 'card' | 'cod' | 'netbanking';
export type DiscountType = 'percentage' | 'fixed';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          role: UserRole;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          is_active: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          title: string;
          category: string;
          price: number;
          description: string;
          image_url: string;
          is_bestseller: boolean;
          stock: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          price: number;
          description: string;
          image_url: string;
          is_bestseller?: boolean;
          stock?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          category?: string;
          price?: number;
          description?: string;
          image_url?: string;
          is_bestseller?: boolean;
          stock?: number;
          created_at?: string;
        };
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          variant_name: string;
          variant_value: string;
          additional_price: number;
          stock_quantity: number;
          sku: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          variant_name: string;
          variant_value: string;
          additional_price?: number;
          stock_quantity?: number;
          sku?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          variant_name?: string;
          variant_value?: string;
          additional_price?: number;
          stock_quantity?: number;
          sku?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          variant_id: string | null;
          quantity: number;
          gift_wrap: boolean;
          gift_message: string | null;
          recipient_name: string | null;
          delivery_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          variant_id?: string | null;
          quantity?: number;
          gift_wrap?: boolean;
          gift_message?: string | null;
          recipient_name?: string | null;
          delivery_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          variant_id?: string | null;
          quantity?: number;
          gift_wrap?: boolean;
          gift_message?: string | null;
          recipient_name?: string | null;
          delivery_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      wishlist_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          created_at?: string;
        };
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          recipient_name: string;
          phone: string;
          address_line_1: string;
          address_line_2: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recipient_name: string;
          phone: string;
          address_line_1: string;
          address_line_2?: string | null;
          city: string;
          state: string;
          postal_code: string;
          country?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          recipient_name?: string;
          phone?: string;
          address_line_1?: string;
          address_line_2?: string | null;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          discount_type: DiscountType;
          discount_value: number;
          minimum_order_amount: number;
          maximum_discount: number | null;
          usage_limit: number | null;
          usage_count: number;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          discount_type: DiscountType;
          discount_value: number;
          minimum_order_amount?: number;
          maximum_discount?: number | null;
          usage_limit?: number | null;
          usage_count?: number;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          discount_type?: DiscountType;
          discount_value?: number;
          minimum_order_amount?: number;
          maximum_discount?: number | null;
          usage_limit?: number | null;
          usage_count?: number;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_name: string;
          email: string;
          phone: string;
          shipping_address: Json;
          subtotal: number;
          shipping_fee: number;
          discount: number;
          gift_wrap_total: number;
          total_amount: number;
          coupon_code: string | null;
          payment_method: PaymentMethod;
          payment_status: PaymentStatus;
          order_status: OrderStatus;
          gift_message: string | null;
          delivery_instructions: string | null;
          delivery_date: string | null;
          razorpay_order_id: string | null;
          razorpay_payment_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          customer_name: string;
          email: string;
          phone: string;
          shipping_address: Json;
          subtotal: number;
          shipping_fee?: number;
          discount?: number;
          gift_wrap_total?: number;
          total_amount: number;
          coupon_code?: string | null;
          payment_method: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          gift_message?: string | null;
          delivery_instructions?: string | null;
          delivery_date?: string | null;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          customer_name?: string;
          email?: string;
          phone?: string;
          shipping_address?: Json;
          subtotal?: number;
          shipping_fee?: number;
          discount?: number;
          gift_wrap_total?: number;
          total_amount?: number;
          coupon_code?: string | null;
          payment_method?: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          gift_message?: string | null;
          delivery_instructions?: string | null;
          delivery_date?: string | null;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          variant_id: string | null;
          product_name: string;
          product_image: string;
          selected_variant: string | null;
          unit_price: number;
          quantity: number;
          subtotal: number;
          gift_wrap: boolean;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          variant_id?: string | null;
          product_name: string;
          product_image: string;
          selected_variant?: string | null;
          unit_price: number;
          quantity?: number;
          subtotal: number;
          gift_wrap?: boolean;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          variant_id?: string | null;
          product_name?: string;
          product_image?: string;
          selected_variant?: string | null;
          unit_price?: number;
          quantity?: number;
          subtotal?: number;
          gift_wrap?: boolean;
        };
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      delivery_pincodes: {
        Row: {
          id: string;
          pincode: string;
          city: string;
          state: string;
          is_serviceable: boolean;
          is_express: boolean;
          estimated_days: number;
        };
        Insert: {
          id?: string;
          pincode: string;
          city: string;
          state: string;
          is_serviceable?: boolean;
          is_express?: boolean;
          estimated_days?: number;
        };
        Update: {
          id?: string;
          pincode?: string;
          city?: string;
          state?: string;
          is_serviceable?: boolean;
          is_express?: boolean;
          estimated_days?: number;
        };
      };
    };
    Functions: {
      create_order_secure: {
        Args: {
          p_customer_name: string;
          p_email: string;
          p_phone: string;
          p_shipping_address: Json;
          p_payment_method: PaymentMethod;
          p_coupon_code?: string;
          p_gift_message?: string;
          p_delivery_instructions?: string;
          p_delivery_date?: string;
        };
        Returns: Json;
      };
    };
  };
}
