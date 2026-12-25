import { supabase } from '../lib/supabase';
import { CartItem } from '../types/ecommerce';
import { productService } from './productService';

export const cartService = {
  /**
   * Fetch cart items for an authenticated user from public.cart_items
   */
  async getCart(userId: string): Promise<CartItem[]> {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          variant_id,
          quantity,
          gift_wrap,
          gift_message,
          recipient_name,
          delivery_date,
          products (*)
        `)
        .eq('user_id', userId);

      if (error || !data) return [];

      const items: CartItem[] = [];

      for (const row of data) {
        if (!row.products) continue;
        const p = await productService.getProductById(row.product_id);
        if (!p) continue;

        items.push({
          id: row.id,
          productId: row.product_id,
          product: p,
          quantity: row.quantity,
          price: p.price,
          giftWrap: row.gift_wrap,
          giftMessage: row.gift_message || undefined,
          recipientName: row.recipient_name || undefined,
          deliveryDate: row.delivery_date || undefined,
        });
      }

      return items;
    } catch {
      return [];
    }
  },

  /**
   * Add item to user's cart in Supabase
   */
  async addToCart(
    userId: string,
    productId: string,
    quantity: number,
    options?: {
      giftWrap?: boolean;
      giftMessage?: string;
      recipientName?: string;
      deliveryDate?: string;
      variantId?: string;
    }
  ): Promise<void> {
    try {
      // Check if item already exists
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .eq('gift_wrap', !!options?.giftWrap)
        .single();

      if (existing) {
        await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id);
      } else {
        await supabase.from('cart_items').insert({
          user_id: userId,
          product_id: productId,
          variant_id: options?.variantId || null,
          quantity,
          gift_wrap: !!options?.giftWrap,
          gift_message: options?.giftMessage || null,
          recipient_name: options?.recipientName || null,
          delivery_date: options?.deliveryDate || null,
        });
      }
    } catch (err) {
      console.error('Failed to add to database cart:', err);
    }
  },

  /**
   * Update item quantity in database
   */
  async updateQuantity(itemId: string, quantity: number): Promise<void> {
    try {
      if (quantity <= 0) {
        await supabase.from('cart_items').delete().eq('id', itemId);
      } else {
        await supabase.from('cart_items').update({ quantity }).eq('id', itemId);
      }
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  },

  /**
   * Remove item from cart
   */
  async removeFromCart(itemId: string): Promise<void> {
    try {
      await supabase.from('cart_items').delete().eq('id', itemId);
    } catch (err) {
      console.error('Failed to remove from database cart:', err);
    }
  },

  /**
   * Clear user's entire cart
   */
  async clearCart(userId: string): Promise<void> {
    try {
      await supabase.from('cart_items').delete().eq('user_id', userId);
    } catch (err) {
      console.error('Failed to clear database cart:', err);
    }
  },

  /**
   * Merge guest cart into user's database cart upon sign-in
   */
  async mergeGuestCart(userId: string, guestItems: CartItem[]): Promise<void> {
    try {
      for (const item of guestItems) {
        await this.addToCart(userId, item.productId, item.quantity, {
          giftWrap: item.giftWrap,
          giftMessage: item.giftMessage,
          recipientName: item.recipientName,
          deliveryDate: item.deliveryDate,
        });
      }
    } catch (err) {
      console.error('Failed to merge guest cart:', err);
    }
  },
};
