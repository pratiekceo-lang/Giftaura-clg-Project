import React, { useState, useMemo } from 'react';
import { CATEGORIES } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { useEcommerce } from '../context/EcommerceContext';
import { ArrowUpDown, Search, X, AlertCircle, RefreshCw } from 'lucide-react';
import { CategoryId } from '../types/ecommerce';

export const ShopPage: React.FC = () => {
  const {
    products,
    productsLoading,
    productsError,
    refreshProducts,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    navigateTo,
  } = useEcommerce();

  const [filterCategory, setFilterCategory] = useState<CategoryId | 'all'>(
    selectedCategory || 'all'
  );
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [customMaxPrice, setCustomMaxPrice] = useState<number | null>(null);

  const maxAvailablePrice = useMemo(() => {
    if (products.length === 0) return 5000;
    const highest = Math.max(...products.map((p) => p.price));
    return Math.max(2000, Math.ceil(highest / 500) * 500);
  }, [products]);

  const effectiveMaxPrice =
    customMaxPrice !== null ? Math.min(customMaxPrice, maxAvailablePrice) : maxAvailablePrice;

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (filterCategory !== 'all' && product.category !== filterCategory) {
          return false;
        }
        if (product.price > effectiveMaxPrice) {
          return false;
        }
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(query);
          const matchesDesc = product.description.toLowerCase().includes(query);
          const matchesCat = product.categoryLabel.toLowerCase().includes(query);
          if (!matchesName && !matchesDesc && !matchesCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, filterCategory, effectiveMaxPrice, searchQuery, sortBy]);

  return (
    <div className="py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#463C49] mb-2 font-medium">
            <button onClick={() => navigateTo('home')} className="hover:text-[#A81F4C]">
              Home
            </button>
            <span>/</span>
            <span className="text-[#1A111C]">All Gifts &amp; Boutique</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C]">
                Explore Our Gift Collection
              </h1>
              <p className="text-[#463C49] text-sm sm:text-base mt-1">
                Showing {filteredProducts.length} thoughtful gifts handcrafted for unforgettable celebrations.
              </p>
            </div>

            {/* Active search chip */}
            {searchQuery && (
              <div className="inline-flex items-center gap-2 bg-[#FFF0F5] border border-[#F7DDE8] px-3.5 py-1.5 rounded-full text-xs text-[#A81F4C] font-semibold">
                <span>Search: &ldquo;{searchQuery}&rdquo;</span>
                <button
                  onClick={() => setSearchQuery('')}
                  className="hover:text-black cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] mb-8 space-y-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filterCategory === 'all'
                  ? 'bg-[#A81F4C] text-white shadow-xs'
                  : 'bg-[#FFF0F5]/60 text-[#1A111C] hover:bg-pink-100'
              }`}
            >
              All Gifts ({products.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  filterCategory === cat.id
                    ? 'bg-[#A81F4C] text-white shadow-xs'
                    : 'bg-[#FFF0F5]/60 text-[#1A111C] hover:bg-pink-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Controls: Price Slider & Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#F3DDD8]">
            {/* Price slider */}
            <div className="flex items-center gap-3 text-xs text-[#1A111C] max-w-xs w-full">
              <span className="font-semibold text-[#463C49] whitespace-nowrap">Max Price:</span>
              <input
                type="range"
                min="0"
                max={maxAvailablePrice}
                step="50"
                value={effectiveMaxPrice}
                onChange={(e) => setCustomMaxPrice(Number(e.target.value))}
                className="w-full accent-[#A81F4C] cursor-pointer"
                aria-label="Maximum price filter"
              />
              <span className="font-bold text-[#A81F4C] tabular-nums whitespace-nowrap">
                ₹{effectiveMaxPrice}
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <ArrowUpDown className="w-4 h-4 text-[#463C49]" />
              <span className="text-xs text-[#463C49] font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white border border-[#EBD3CF] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#1A111C] focus:outline-none focus:border-[#8C1C45] cursor-pointer"
                aria-label="Sort products"
              >
                <option value="featured">Featured Favorites</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {productsLoading && products.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square rounded-xl bg-[#FBEBE6]" />
                <div className="h-3 w-20 bg-[#FBEBE6] rounded" />
                <div className="h-5 w-3/4 bg-[#FBEBE6] rounded" />
                <div className="h-4 w-1/2 bg-[#FBEBE6] rounded" />
              </div>
            ))}
          </div>
        ) : productsError && products.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-red-100 max-w-md mx-auto my-12 space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-[#1A111C]">
              Unable to load boutique catalog
            </h3>
            <p className="text-xs text-[#463C49]">{productsError}</p>
            <button
              onClick={() => refreshProducts()}
              className="inline-flex items-center gap-1.5 bg-[#A81F4C] text-white text-xs font-semibold px-6 py-2.5 rounded-full hover:bg-[#82143A] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-md mx-auto my-12">
            <div className="w-16 h-16 rounded-full bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A111C] mb-2">
              No matching gifts found
            </h3>
            <p className="text-xs text-[#463C49] mb-6">
              Try adjusting your price range or clearing category filters to find the perfect gift.
            </p>
            <button
              onClick={() => {
                setFilterCategory('all');
                setCustomMaxPrice(null);
                setSearchQuery('');
              }}
              className="bg-[#A81F4C] text-white text-xs font-semibold px-6 py-2.5 rounded-full hover:bg-[#82143A] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-6 pb-24 md:pb-0">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
