import { Product } from '../types/ecommerce';
import { CategoryInfo } from '../data/products';

export type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'rating';

export type PriceRangeId =
  | 'all'
  | 'under-500'
  | '500-1000'
  | '1000-1500'
  | '1500-plus';

export type RatingFilterId = 'all' | '4.5' | '4.8';

export interface CategoryFilterState {
  subCategory: string;
  priceRange: PriceRangeId;
  minRating: RatingFilterId;
  sortBy: SortOption;
}

export const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'popular', label: 'Popular' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest' },
  { id: 'rating', label: 'Top rated' },
];

export const PRICE_RANGE_OPTIONS: {
  id: PriceRangeId;
  label: string;
  min: number;
  max: number;
}[] = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-500', label: 'Under ₹500', min: 0, max: 499 },
  { id: '500-1000', label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { id: '1000-1500', label: '₹1,000 – ₹1,500', min: 1001, max: 1500 },
  { id: '1500-plus', label: '₹1,500+', min: 1501, max: Infinity },
];

export const RATING_OPTIONS: {
  id: RatingFilterId;
  label: string;
  min: number;
}[] = [
  { id: 'all', label: 'Any rating', min: 0 },
  { id: '4.5', label: '4.5★ & up', min: 4.5 },
  { id: '4.8', label: '4.8★ & up', min: 4.8 },
];

export function getDiscountPercent(
  price: number,
  originalPrice?: number
): number {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getSortLabel(sortBy: SortOption): string {
  return SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Popular';
}

export function getActiveFilterCount(
  priceRange: PriceRangeId,
  minRating: RatingFilterId
): number {
  let count = 0;
  if (priceRange !== 'all') count += 1;
  if (minRating !== 'all') count += 1;
  return count;
}

export function getCategoryHighlights(category: CategoryInfo): string[] {
  if (category.highlights && category.highlights.length > 0) {
    return category.highlights
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 2);
  }
  if (!category.subtext) return [];
  return category.subtext
    .split(/[&,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);
}

export function getCategorySubCategories(
  category: CategoryInfo,
  categoryProducts: Product[]
): string[] {
  if (category.subCategories && category.subCategories.length > 0) {
    return category.subCategories;
  }

  // Graceful fallback: derive unique badges if no curated sub-categories are set
  const derived = new Set<string>();
  for (const p of categoryProducts) {
    if (p.badge) {
      derived.add(p.badge);
    }
  }
  return Array.from(derived);
}

export function matchesSubCategory(product: Product, chip: string): boolean {
  if (!chip || chip === 'All') return true;
  const raw = chip.toLowerCase().trim();
  const haystack = [
    product.name,
    product.shortDescription,
    product.description,
    product.badge || '',
    ...(product.features || []),
  ]
    .join(' ')
    .toLowerCase();

  if (haystack.includes(raw)) return true;

  // Handle "-es" plurals like "Gift Boxes" matching "Gift Box"
  if (raw.endsWith('es') && raw.length > 4) {
    const singularEs = raw.slice(0, -2);
    if (haystack.includes(singularEs)) return true;
  }

  // Handle plural chip labels like "Cheesecakes" matching "Cheesecake"
  if (raw.endsWith('s') && raw.length > 3) {
    const singular = raw.slice(0, -1);
    if (haystack.includes(singular)) return true;
  }

  return false;
}

export function filterAndSortCategoryProducts(
  products: Product[],
  state: CategoryFilterState
): Product[] {
  const priceOpt =
    PRICE_RANGE_OPTIONS.find((p) => p.id === state.priceRange) ||
    PRICE_RANGE_OPTIONS[0];
  const ratingOpt =
    RATING_OPTIONS.find((r) => r.id === state.minRating) || RATING_OPTIONS[0];

  const filtered = products.filter((product) => {
    if (!matchesSubCategory(product, state.subCategory)) {
      return false;
    }
    if (product.price < priceOpt.min || product.price > priceOpt.max) {
      return false;
    }
    if (product.rating < ratingOpt.min) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (state.sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      case 'newest': {
        const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
        const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
        if (bTime !== aTime) return bTime - aTime;
        const aIsNew = a.badge === 'New' ? 1 : 0;
        const bIsNew = b.badge === 'New' ? 1 : 0;
        return bIsNew - aIsNew;
      }
      case 'popular':
      default:
        return b.reviewCount - a.reviewCount;
    }
  });

  return sorted;
}

export function getTopPolaroidProducts(
  products: Product[],
  limit = 3
): Product[] {
  if (products.length === 0 || limit <= 0) return [];
  return [...products]
    .sort((a, b) => {
      const aBest = a.badge?.toLowerCase() === 'bestseller' ? 1 : 0;
      const bBest = b.badge?.toLowerCase() === 'bestseller' ? 1 : 0;
      if (bBest !== aBest) return bBest - aBest;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    })
    .slice(0, limit);
}

export function getCategoryAverageRating(products: Product[]): number | null {
  const rated = products.filter((p) => Number.isFinite(p.rating) && p.rating > 0);
  if (rated.length === 0) return null;
  const sum = rated.reduce((acc, p) => acc + p.rating, 0);
  return Math.round((sum / rated.length) * 10) / 10;
}

