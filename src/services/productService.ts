import { supabase } from '../lib/supabase';
import { Database } from '../types/database';
import { Product, CategoryId } from '../types/ecommerce';
import {
  normalizeCategoryId,
  formatCategoryLabel,
  getCategoryPastelColor,
} from '../utils/imageUpload';

export type ProductRow = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];
export type ProductVariantRow = Database['public']['Tables']['product_variants']['Row'];

export const PRODUCT_SELECT_COLUMNS =
  'id, title, category, price, description, image_url, is_bestseller, stock, created_at';

export interface ProductFilters {
  category?: CategoryId | 'all';
  maxPrice?: number;
  search?: string;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  isBestseller?: boolean;
  limit?: number;
}

export function mapRowToProduct(row: ProductRow): Product {
  const categoryId = normalizeCategoryId(row.category);
  const categoryLabel = formatCategoryLabel(row.category);
  const stock = Number(row.stock ?? 0);
  const description = (row.description || '').trim();
  const shortDescription =
    description.length > 78 ? `${description.slice(0, 75).trimEnd()}...` : description;
  const imageUrl = (row.image_url || '').trim();

  return {
    id: String(row.id),
    name: row.title || 'Untitled Gift',
    category: categoryId,
    categoryLabel,
    price: Number(row.price ?? 0),
    rating: 4.9,
    reviewCount: 48,
    badge: row.is_bestseller ? 'Bestseller' : undefined,
    image: imageUrl,
    thumbnailImages: imageUrl ? [imageUrl] : [],
    description,
    shortDescription,
    inStock: stock > 0,
    stock,
    isCustomizable: true,
    pastelBgColor: getCategoryPastelColor(row.category),
    createdAt: row.created_at,
  };
}

export const productService = {
  /**
   * Fetch live products from Supabase public.products
   */
  async getProducts(filters: ProductFilters = {}): Promise<Product[]> {
    let query = supabase.from('products').select(PRODUCT_SELECT_COLUMNS);

    if (typeof filters.maxPrice === 'number') {
      query = query.lte('price', filters.maxPrice);
    }

    if (filters.isBestseller) {
      query = query.eq('is_bestseller', true);
    }

    if (filters.search && filters.search.trim()) {
      const term = filters.search.trim().replace(/,/g, ' ');
      query = query.or(
        `title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`
      );
    }

    if (filters.sortBy === 'price-asc') {
      query = query.order('price', { ascending: true });
    } else if (filters.sortBy === 'price-desc') {
      query = query.order('price', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    if (filters.limit && (!filters.category || filters.category === 'all')) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message || 'Failed to load products from Supabase.');
    }

    let mapped = (data || []).map((row: ProductRow) => mapRowToProduct(row));

    if (filters.category && filters.category !== 'all') {
      mapped = mapped.filter((p) => p.category === filters.category);
    }

    if (filters.limit) {
      mapped = mapped.slice(0, filters.limit);
    }

    return mapped;
  },

  /**
   * Get single product by ID from Supabase public.products
   */
  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_COLUMNS)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || 'Failed to fetch product details.');
    }

    return data ? mapRowToProduct(data as ProductRow) : null;
  },

  /**
   * Fetch variants for a product if product_variants exists
   */
  async getProductVariants(productId: string): Promise<ProductVariantRow[]> {
    try {
      const { data, error } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productId)
        .eq('is_active', true);

      if (error) return [];
      return data || [];
    } catch {
      return [];
    }
  },

  /**
   * Admin: Insert a new product into public.products
   */
  async createProduct(product: ProductInsert): Promise<Product> {
    const payload: ProductInsert = {
      title: product.title.trim(),
      category: product.category,
      price: Number(product.price),
      description: product.description.trim(),
      image_url: product.image_url.trim(),
      is_bestseller: Boolean(product.is_bestseller),
      stock: Math.max(0, Math.floor(Number(product.stock ?? 0))),
    };

    const { data, error } = await supabase
      .from('products')
      .insert(payload)
      .select(PRODUCT_SELECT_COLUMNS)
      .single();

    if (error) {
      throw new Error(error.message || 'Could not insert product into Supabase.');
    }

    return mapRowToProduct(data as ProductRow);
  },

  /**
   * Admin: Update an existing product in public.products
   */
  async updateProduct(id: string, updates: ProductUpdate): Promise<Product> {
    const payload: ProductUpdate = {};
    if (updates.title !== undefined) payload.title = updates.title.trim();
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.price !== undefined) payload.price = Number(updates.price);
    if (updates.description !== undefined) payload.description = updates.description.trim();
    if (updates.image_url !== undefined) payload.image_url = updates.image_url.trim();
    if (updates.is_bestseller !== undefined) payload.is_bestseller = Boolean(updates.is_bestseller);
    if (updates.stock !== undefined) payload.stock = Math.max(0, Math.floor(Number(updates.stock)));

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select(PRODUCT_SELECT_COLUMNS)
      .single();

    if (error) {
      throw new Error(error.message || 'Could not update product in Supabase.');
    }

    return mapRowToProduct(data as ProductRow);
  },

  /**
   * Admin: Delete a product from public.products
   */
  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      throw new Error(error.message || 'Could not delete product from Supabase.');
    }
  },
};
