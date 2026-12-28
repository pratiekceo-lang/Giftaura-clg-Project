import { supabase } from '../lib/supabase';
import { Database } from '../types/database';
import { CATEGORIES as SEED_CATEGORIES, CategoryInfo } from '../data/products';

export type CategoryRow = Database['public']['Tables']['categories']['Row'];

export const categoryService = {
  /**
   * Fetch all active categories
   */
  async getCategories(): Promise<CategoryInfo[]> {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) {
        // Graceful fallback to seed categories if DB is not yet populated
        return SEED_CATEGORIES;
      }

      // Map DB row to CategoryInfo
      return data.map((cat, idx) => {
        const seedMatch = SEED_CATEGORIES.find((s) => s.id === cat.id || s.id === cat.slug);
        const imageUrl =
          cat.image_url ||
          seedMatch?.image ||
          '/src/assets/images/category_celebration_cake_1797684392463.webp';
        return {
          id: (cat.slug || cat.id) as any,
          name: cat.name,
          subtext: cat.description || seedMatch?.subtext || 'Curated Gifts',
          itemCount: seedMatch?.itemCount || 20,
          bgColor: seedMatch?.bgColor || '#FFF0F5',
          textColor: seedMatch?.textColor || '#832244',
          image: imageUrl,
          heroImage: seedMatch?.heroImage || imageUrl,
          highlights: seedMatch?.highlights,
          subCategories: seedMatch?.subCategories,
          sameDayAvailable: seedMatch?.sameDayAvailable ?? true,
        };
      });
    } catch {
      return SEED_CATEGORIES;
    }
  },

  /**
   * Admin: create new category
   */
  async createCategory(category: Database['public']['Tables']['categories']['Insert']) {
    const { data, error } = await supabase
      .from('categories')
      .insert(category)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Admin: update category
   */
  async updateCategory(id: string, updates: Database['public']['Tables']['categories']['Update']) {
    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Admin: delete/deactivate category
   */
  async deleteCategory(id: string) {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: false })
      .eq('id', id);

    if (error) throw error;
  },
};
