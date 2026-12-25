import { supabase } from '../lib/supabase';

export const newsletterService = {
  /**
   * Subscribe an email to the newsletter in public.newsletter_subscribers
   */
  async subscribe(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: cleanEmail });

      if (error) {
        if (error.code === '23505') {
          // unique constraint violation
          return {
            success: true,
            message: 'You are already subscribed! Coupon GIFTORA10 is active.',
          };
        }
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Subscribed successfully!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Failed to subscribe' };
    }
  },
};
