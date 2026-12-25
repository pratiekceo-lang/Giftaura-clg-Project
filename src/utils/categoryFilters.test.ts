import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDiscountPercent,
  getActiveFilterCount,
  getCategoryHighlights,
  getCategoryAverageRating,
  getTopPolaroidProducts,
  filterAndSortCategoryProducts,
  matchesSubCategory,
} from './categoryFilters';
import { Product } from '../types/ecommerce';
import { CategoryInfo } from '../data/products';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'Pink Birthday Celebration Cake',
    category: 'cakes',
    categoryLabel: 'Cakes',
    price: 899,
    originalPrice: 1199,
    rating: 4.9,
    reviewCount: 148,
    badge: 'Bestseller',
    image: '/a.jpg',
    description: 'Vanilla sponge cake perfect for birthdays and anniversaries.',
    shortDescription: 'Vanilla sponge birthday cake.',
    inStock: true,
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'p2',
    name: 'Belgian Dark Truffle Cake',
    category: 'cakes',
    categoryLabel: 'Cakes',
    price: 1299,
    originalPrice: 1699,
    rating: 4.6,
    reviewCount: 97,
    badge: 'New',
    image: '/b.jpg',
    description: 'Rich dark chocolate cheesecake mousse.',
    shortDescription: 'Dark chocolate mousse gift box.',
    inStock: true,
    createdAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 'p3',
    name: 'Mini Cupcake Box',
    category: 'cakes',
    categoryLabel: 'Cakes',
    price: 449,
    rating: 4.4,
    reviewCount: 210,
    image: '/c.jpg',
    description: 'Assorted cupcakes box.',
    shortDescription: 'Box of 6 cupcakes.',
    inStock: true,
    createdAt: '2026-11-01T00:00:00Z',
  },
];

test('getDiscountPercent computes rounded integer percentage and ignores invalid originals', () => {
  assert.equal(getDiscountPercent(899, 1199), 25);
  assert.equal(getDiscountPercent(1000, 1000), 0);
  assert.equal(getDiscountPercent(1200, 900), 0);
  assert.equal(getDiscountPercent(500, undefined), 0);
});

test('getActiveFilterCount counts price and rating filters', () => {
  assert.equal(getActiveFilterCount('all', 'all'), 0);
  assert.equal(getActiveFilterCount('500-1000', 'all'), 1);
  assert.equal(getActiveFilterCount('500-1000', '4.8'), 2);
});

test('getCategoryHighlights prefers explicit highlights and falls back to splitting subtext', () => {
  const baseCat: CategoryInfo = {
    id: 'chocolates',
    name: 'Chocolates',
    subtext: 'Belgian & Handcrafted, Fresh',
    itemCount: 10,
    bgColor: '#F9E5D4',
    textColor: '#7A3F16',
    image: '/c.jpg',
    heroImage: '/c.jpg',
  };
  assert.deepEqual(
    getCategoryHighlights({ ...baseCat, highlights: ['Artisan', 'Pure Cocoa', 'Extra'] }),
    ['Artisan', 'Pure Cocoa']
  );
  assert.deepEqual(getCategoryHighlights(baseCat), ['Belgian', 'Handcrafted']);
  assert.deepEqual(getCategoryHighlights({ ...baseCat, subtext: '' }), []);
});

test('matchesSubCategory matches exact and singular plural terms case-insensitively', () => {
  assert.equal(matchesSubCategory(sampleProducts[0], 'All'), true);
  assert.equal(matchesSubCategory(sampleProducts[0], 'Birthday'), true);
  assert.equal(matchesSubCategory(sampleProducts[1], 'Cheesecakes'), true);
  assert.equal(matchesSubCategory(sampleProducts[1], 'Gift Boxes'), true);
  assert.equal(matchesSubCategory(sampleProducts[2], 'Wedding'), false);
});

test('filterAndSortCategoryProducts filters by price, rating, subcategory and sorts accurately', () => {
  const popular = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: 'all',
    minRating: 'all',
    sortBy: 'popular',
  });
  assert.deepEqual(
    popular.map((p) => p.id),
    ['p3', 'p1', 'p2']
  );

  const priceAsc = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: 'all',
    minRating: 'all',
    sortBy: 'price-asc',
  });
  assert.deepEqual(
    priceAsc.map((p) => p.id),
    ['p3', 'p1', 'p2']
  );

  const priceDesc = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: 'all',
    minRating: 'all',
    sortBy: 'price-desc',
  });
  assert.deepEqual(
    priceDesc.map((p) => p.id),
    ['p2', 'p1', 'p3']
  );

  const newest = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: 'all',
    minRating: 'all',
    sortBy: 'newest',
  });
  assert.deepEqual(
    newest.map((p) => p.id),
    ['p2', 'p3', 'p1']
  );

  const topRated = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: 'all',
    minRating: '4.5',
    sortBy: 'rating',
  });
  assert.deepEqual(
    topRated.map((p) => p.id),
    ['p1', 'p2']
  );

  const midRange = filterAndSortCategoryProducts(sampleProducts, {
    subCategory: 'All',
    priceRange: '500-1000',
    minRating: 'all',
    sortBy: 'popular',
  });
  assert.deepEqual(
    midRange.map((p) => p.id),
    ['p1']
  );
});

test('getTopPolaroidProducts prioritizes bestsellers then rating and review count', () => {
  const ordered = getTopPolaroidProducts(sampleProducts, 3);
  assert.deepEqual(
    ordered.map((p) => p.id),
    ['p1', 'p2', 'p3']
  );
  assert.equal(getTopPolaroidProducts([], 3).length, 0);
  assert.equal(getTopPolaroidProducts(sampleProducts, 2).length, 2);
});

test('getCategoryAverageRating computes rounded average or returns null when empty', () => {
  assert.equal(getCategoryAverageRating(sampleProducts), 4.6);
  assert.equal(getCategoryAverageRating([]), null);
});

