import { supabase } from '../lib/supabase';
import { Database, OrderStatus, PaymentStatus, PaymentMethod } from '../types/database';
import { CartItem, CartTotals, Order, ShippingAddress } from '../types/ecommerce';

export type OrderRow = Database['public']['Tables']['orders']['Row'];
export type OrderItemRow = Database['public']['Tables']['order_items']['Row'];

export const orderService = {
  /**
   * Create an order in Supabase for an authenticated customer only.
   */
  async createOrder(
    user: any | null,
    items: CartItem[],
    totals: CartTotals,
    shippingAddress: ShippingAddress,
    paymentMethod: PaymentMethod,
    couponCode?: string
  ): Promise<Order> {
    const { data: authData } = await supabase.auth.getUser();
    const activeUserId = user?.id || authData?.user?.id;

    if (!activeUserId) {
      throw new Error('Authentication required. Please sign in or create an account before placing an order.');
    }

    const orderNumber = `GIF-${Math.floor(10000 + Math.random() * 90000)}`;

    // Direct insertion into public.orders (protected by RLS: auth.uid() = user_id)
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: activeUserId,
        customer_name: shippingAddress.fullName,
        email: shippingAddress.email,
        phone: shippingAddress.phone,
        shipping_address: shippingAddress as any,
        subtotal: totals.subtotal,
        shipping_fee: totals.deliveryFee,
        discount: totals.discount,
        gift_wrap_total: totals.giftWrapTotal,
        total_amount: totals.total,
        coupon_code: couponCode || null,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cod' ? 'pending' : 'paid',
        order_status: 'confirmed',
        gift_message: shippingAddress.giftMessage || null,
        delivery_date: shippingAddress.deliveryDate || null,
      })
      .select()
      .single();

    if (orderError) {
      throw new Error(orderError.message || 'Could not save order to database.');
    }

    // Insert Order Items snapshot
    const orderItemsToInsert = items.map((item) => ({
      order_id: orderData.id,
      product_id: item.productId,
      product_name: item.product.name,
      product_image: item.product.image,
      selected_variant: item.product.dimensions || null,
      unit_price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity,
      gift_wrap: !!item.giftWrap,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItemsToInsert);
    if (itemsError) {
      throw new Error(itemsError.message || 'Could not save order items.');
    }

    // Best-effort stock decrement
    for (const item of items) {
      try {
        const { data: p } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.productId)
          .single();
        if (p && typeof p.stock === 'number') {
          await supabase
            .from('products')
            .update({ stock: Math.max(0, p.stock - item.quantity) })
            .eq('id', item.productId);
        }
      } catch {
        // Non-fatal for customer order submission
      }
    }

    const formattedOrder: Order = {
      id: orderData.order_number,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      items: [...items],
      totals: { ...totals },
      shippingAddress,
      paymentMethod,
      status: 'Confirmed',
      estimatedDelivery: shippingAddress.deliveryDate || 'Within 2-3 business days',
    };

    return formattedOrder;
  },

  /**
   * Fetch customer's own order history from Supabase
   */
  async getUserOrders(userId: string): Promise<Order[]> {
    try {
      const { data: ordersData, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error || !ordersData || ordersData.length === 0) return [];

      return ordersData.map((ord: any) => ({
        id: ord.order_number,
        date: new Date(ord.created_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        items: (ord.order_items || []).map((oi: any) => ({
          id: oi.id,
          productId: oi.product_id,
          product: {
            id: oi.product_id,
            name: oi.product_name,
            category: 'cakes',
            categoryLabel: 'Gifts',
            price: Number(oi.unit_price),
            rating: 4.9,
            reviewCount: 120,
            image: oi.product_image,
            description: '',
            shortDescription: '',
            inStock: true,
          },
          quantity: oi.quantity,
          price: Number(oi.unit_price),
          giftWrap: oi.gift_wrap,
        })),
        totals: {
          itemCount: (ord.order_items || []).reduce((acc: number, curr: any) => acc + curr.quantity, 0),
          subtotal: Number(ord.subtotal),
          giftWrapTotal: Number(ord.gift_wrap_total || 0),
          discount: Number(ord.discount || 0),
          deliveryFee: Number(ord.shipping_fee || 0),
          total: Number(ord.total_amount),
          freeDeliveryThreshold: 999,
          amountNeededForFreeDelivery: 0,
        },
        shippingAddress: ord.shipping_address as ShippingAddress,
        paymentMethod: ord.payment_method,
        status: (ord.order_status.charAt(0).toUpperCase() + ord.order_status.slice(1)) as any,
        estimatedDelivery: ord.delivery_date || 'Standard delivery in 2-3 days',
      }));
    } catch {
      return [];
    }
  },

  /**
   * Customer: Request order cancellation
   */
  async requestCancellation(orderNumber: string, reason?: string) {
    const { data, error } = await supabase
      .from('orders')
      .update({
        order_status: 'cancelled',
        delivery_instructions: reason ? `Cancellation reason: ${reason}` : undefined,
      })
      .eq('order_number', orderNumber)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Admin: Fetch all orders
   */
  async getAllOrders(): Promise<any[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  },

  /**
   * Admin: Update order status
   */
  async updateOrderStatus(orderId: string, status: OrderStatus) {
    const { data, error } = await supabase
      .from('orders')
      .update({ order_status: status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Admin: Update payment status
   */
  async updatePaymentStatus(orderId: string, status: PaymentStatus) {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
