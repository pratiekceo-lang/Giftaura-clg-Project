import { supabase } from '../lib/supabase';

export const wishlistService = {
  /**
   * Fetch wishlist product IDs for user
   */
  async getWishlist(userId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('product_id')
        .eq('user_id', userId);

      if (error || !data) return [];
      return data.map((d) => d.product_id);
    } catch {
      return [];
    }
  },

  /**
   * Add product to wishlist
   */
  async addToWishlist(userId: string, productId: string): Promise<void> {
    try {
      await supabase
        .from('wishlist_items')
        .insert({ user_id: userId, product_id: productId });
    } catch (err) {
      console.error('Failed to add to wishlist:', err);
    }
  },

  /**
   * Remove product from wishlist
   */
  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    try {
      await supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', userId)
        .eq('product_id', productId);
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
    }
  },

  /**
   * Merge guest wishlist
   */
  async mergeGuestWishlist(userId: string, productIds: string[]): Promise<void> {
    try {
      for (const pid of productIds) {
        await supabase
          .from('wishlist_items')
          .upsert({ user_id: userId, product_id: pid });
      }
    } catch (err) {
      console.error('Failed to merge wishlist:', err);
    }
  },
};
