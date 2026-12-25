import { supabase } from '../lib/supabase';
import { ShippingAddress } from '../types/ecommerce';

export const addressService = {
  /**
   * Fetch saved addresses for user
   */
  async getAddresses(userId: string): Promise<ShippingAddress[]> {
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false });

      if (error || !data || data.length === 0) return [];

      return data.map((d) => ({
        fullName: d.recipient_name,
        phone: d.phone,
        email: '',
        addressLine1: d.address_line_1,
        addressLine2: d.address_line_2 || undefined,
        city: d.city,
        state: d.state,
        pincode: d.postal_code,
      }));
    } catch {
      return [];
    }
  },

  /**
   * Add a new shipping address
   */
  async addAddress(userId: string, address: ShippingAddress, isDefault = false) {
    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: userId,
        recipient_name: address.fullName,
        phone: address.phone,
        address_line_1: address.addressLine1,
        address_line_2: address.addressLine2 || null,
        city: address.city,
        state: address.state,
        postal_code: address.pincode,
        country: 'India',
        is_default: isDefault,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
