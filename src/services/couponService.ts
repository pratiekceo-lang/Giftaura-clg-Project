import { supabase } from '../lib/supabase';
import { PromoCode } from '../types/ecommerce';
import { VALID_PROMO_CODES } from '../utils/cart';

export const couponService = {
  /**
   * Validate coupon code against public.coupons
   */
  async validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; promo?: PromoCode; message: string }> {
    const cleanCode = code.trim().toUpperCase();

    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', cleanCode)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        // Fallback to in-memory promo codes if DB table not yet seeded
        const fallback = VALID_PROMO_CODES[cleanCode];
        if (fallback) {
          if (fallback.minSpend && subtotal < fallback.minSpend) {
            return {
              valid: false,
              message: `Minimum order value of ₹${fallback.minSpend} required for this coupon.`,
            };
          }
          return {
            valid: true,
            promo: fallback,
            message: `Coupon applied: ${fallback.description}`,
          };
        }

        return {
          valid: false,
          message: 'Invalid promo code. Try GIFTORA10 for 10% off.',
        };
      }

      // Check expiry
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        return { valid: false, message: 'This coupon code has expired.' };
      }

      // Check usage limit
      if (data.usage_limit && data.usage_count >= data.usage_limit) {
        return { valid: false, message: 'This coupon has reached its maximum usage limit.' };
      }

      // Check minimum order amount
      if (subtotal < Number(data.minimum_order_amount)) {
        return {
          valid: false,
          message: `Minimum order value of ₹${data.minimum_order_amount} required for this coupon.`,
        };
      }

      const promo: PromoCode = {
        code: data.code,
        discountPercent: data.discount_type === 'percentage' ? Number(data.discount_value) : 0,
        flatDiscount: data.discount_type === 'fixed' ? Number(data.discount_value) : undefined,
        description:
          data.discount_type === 'percentage'
            ? `${data.discount_value}% off your order`
            : `Flat ₹${data.discount_value} off on celebratory gifts`,
        minSpend: Number(data.minimum_order_amount),
      };

      return {
        valid: true,
        promo,
        message: `Coupon applied: ${promo.description}`,
      };
    } catch {
      // Fallback
      const fallback = VALID_PROMO_CODES[cleanCode];
      if (fallback) {
        return { valid: true, promo: fallback, message: `Coupon applied: ${fallback.description}` };
      }
      return { valid: false, message: 'Invalid promo code. Try GIFTORA10.' };
    }
  },

  /**
   * Admin: fetch all coupons
   */
  async getAllCoupons() {
    const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
  },

  /**
   * Admin: create coupon
   */
  async createCoupon(coupon: any) {
    const { data, error } = await supabase.from('coupons').insert(coupon).select().single();
    if (error) throw error;
    return data;
  },

  /**
   * Admin: toggle coupon status
   */
  async toggleCouponStatus(id: string, isActive: boolean) {
    const { error } = await supabase.from('coupons').update({ is_active: isActive }).eq('id', id);
    if (error) throw error;
  },
};
