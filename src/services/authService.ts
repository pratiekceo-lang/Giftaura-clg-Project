import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Database } from '../types/database';

export type Profile = Database['public']['Tables']['profiles']['Row'];

export interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface SignInParams {
  email: string;
  password: string;
}

export const authService = {
  /**
   * Register a new customer with full_name and phone stored in Auth metadata
   * and synced to public.profiles.
   */
  async signUp({ email, password, fullName, phone }: SignUpParams) {
    const cleanEmail = email.trim();
    const cleanName = fullName.trim();
    const cleanPhone = (phone || '').trim();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          name: cleanName,
          phone: cleanPhone,
        },
      },
    });

    if (error) {
      throw error;
    }

    // Supabase returns empty identities array when email already exists and confirmation is enabled
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    // When session is active immediately (auto-confirm enabled), ensure profile row is synced
    if (data.user && data.session) {
      try {
        await this.syncProfileFromUser(data.user, {
          fullName: cleanName,
          phone: cleanPhone,
        });
      } catch {
        // Trigger handles initial creation if client upsert fails
      }
    }

    return {
      user: data.user,
      session: data.session,
      needsEmailConfirmation: Boolean(data.user && !data.session),
    };
  },

  /**
   * Sign in with email and password (trimmed to prevent unintended spaces)
   */
  async signIn({ email, password }: SignInParams) {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (error) {
      throw error;
    }

    return data;
  },

  /**
   * Sign out current user
   */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  },

  /**
   * Send password reset email
   */
  async resetPassword(email: string) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/#reset-password`,
    });

    if (error) {
      throw error;
    }

    return data;
  },

  /**
   * Update current user's password
   */
  async updatePassword(newPassword: string) {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw error;
    }

    return data;
  },

  /**
   * Fetch user profile from public.profiles (returns null if not found, throws on query error)
   */
  async getProfileStrict(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || 'Failed to fetch user profile.');
    }

    return data;
  },

  /**
   * Fetch user profile from public.profiles
   */
  async getProfile(userId: string): Promise<Profile | null> {
    try {
      return await this.getProfileStrict(userId);
    } catch {
      return null;
    }
  },

  /**
   * Sync profile row for an authenticated Supabase user.
   * - Creates profile with default 'customer' role if missing.
   * - Backfills missing phone / full_name from user_metadata without overwriting existing non-empty values.
   */
  async syncProfileFromUser(
    authUser: User,
    overrides?: { fullName?: string; phone?: string }
  ): Promise<Profile | null> {
    const metaName = (
      overrides?.fullName ||
      authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      ''
    ).trim();

    const metaPhone = (
      overrides?.phone ||
      authUser.user_metadata?.phone ||
      authUser.phone ||
      ''
    ).trim();

    let existing: Profile | null = null;
    try {
      existing = await this.getProfileStrict(authUser.id);
    } catch {
      // Do not overwrite or fabricate a 'customer' profile if reading failed
      return null;
    }

    if (!existing) {
      const insertPayload: Record<string, any> = {
        id: authUser.id,
        full_name: metaName || null,
        email: authUser.email || '',
        role: 'customer',
      };
      if (metaPhone) {
        insertPayload.phone = metaPhone;
      }

      let { data, error } = await supabase
        .from('profiles')
        .insert(insertPayload)
        .select()
        .single();

      // Retry without phone if remote DB schema has not yet added profiles.phone
      if (error && metaPhone) {
        delete insertPayload.phone;
        const retry = await supabase
          .from('profiles')
          .insert(insertPayload)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        return {
          id: authUser.id,
          full_name: metaName || null,
          email: authUser.email || '',
          phone: metaPhone || null,
          role: 'customer',
          avatar_url: null,
          created_at: authUser.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }
      return data;
    }

    // Never overwrite existing non-empty phone or full_name with empty values
    const patch: Record<string, string> = {};
    if ((!existing.phone || existing.phone.trim() === '') && metaPhone !== '') {
      patch.phone = metaPhone;
    }
    if ((!existing.full_name || existing.full_name.trim() === '') && metaName !== '') {
      patch.full_name = metaName;
    }
    if ((!existing.email || existing.email.trim() === '') && authUser.email) {
      patch.email = authUser.email;
    }

    if (Object.keys(patch).length > 0) {
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', authUser.id)
        .select()
        .single();

      if (!error && data) {
        return data;
      }
    }

    return existing;
  },

  /**
   * Update profile information safely (never allows modifying role/id).
   * Preserves existing phone number if submitted phone is empty.
   */
  async updateProfile(
    userId: string,
    updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>
  ): Promise<Profile> {
    const safeUpdates: Record<string, string | null> = {};

    if (typeof updates.full_name === 'string') {
      const trimmedName = updates.full_name.trim();
      if (trimmedName) {
        safeUpdates.full_name = trimmedName;
      }
    }

    if (typeof updates.phone === 'string') {
      const trimmedPhone = updates.phone.trim();
      // Do not overwrite existing phone number with an empty value
      if (trimmedPhone) {
        safeUpdates.phone = trimmedPhone;
      }
    }

    if (updates.avatar_url !== undefined) {
      safeUpdates.avatar_url = updates.avatar_url;
    }

    if (Object.keys(safeUpdates).length === 0) {
      const current = await this.getProfile(userId);
      if (!current) {
        throw new Error('No valid profile fields provided to update.');
      }
      return current;
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(safeUpdates)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Keep Supabase Auth user_metadata in sync as well
    try {
      await supabase.auth.updateUser({
        data: {
          ...(safeUpdates.full_name ? { full_name: safeUpdates.full_name, name: safeUpdates.full_name } : {}),
          ...(safeUpdates.phone ? { phone: safeUpdates.phone } : {}),
        },
      });
    } catch {
      // Non-fatal if metadata update fails
    }

    return data;
  },

  /**
   * Get active session
   */
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },
};
