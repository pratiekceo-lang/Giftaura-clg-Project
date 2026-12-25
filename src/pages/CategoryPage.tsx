import React, { useEffect, useMemo, useState } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { CATEGORIES } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { CategoryHeader } from '../components/CategoryHeader';
import { Package } from 'lucide-react';
import {
  PriceRangeId,
  RatingFilterId,
  SortOption,
  filterAndSortCategoryProducts,
  getCategorySubCategories,
} from '../utils/categoryFilters';

export const CategoryPage: React.FC = () => {
  const { products, productsLoading, selectedCategory, navigateTo } = useEcommerce();

  const category = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];
  const categoryProducts = useMemo(
    () => products.filter((p) => p.category === category.id),
    [products, category.id]
  );

  const [activeSubCategory, setActiveSubCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [priceRange, setPriceRange] = useState<PriceRangeId>('all');
  const [minRating, setMinRating] = useState<RatingFilterId>('all');

  // Reset mobile filter controls when switching categories
  useEffect(() => {
    setActiveSubCategory('All');
    setSortBy('popular');
    setPriceRange('all');
    setMinRating('all');
  }, [category.id]);

  const subCategories = useMemo(
    () => getCategorySubCategories(category, categoryProducts),
    [category, categoryProducts]
  );

  const visibleProducts = useMemo(
    () =>
      filterAndSortCategoryProducts(categoryProducts, {
        subCategory: activeSubCategory,
        priceRange,
        minRating,
        sortBy,
      }),
    [categoryProducts, activeSubCategory, priceRange, minRating, sortBy]
  );

  const previewFilteredCount = (
    draftPrice: PriceRangeId,
    draftRating: RatingFilterId
  ) =>
    filterAndSortCategoryProducts(categoryProducts, {
      subCategory: activeSubCategory,
      priceRange: draftPrice,
      minRating: draftRating,
      sortBy,
    }).length;

  const hasActiveMobileFilters =
    activeSubCategory !== 'All' || priceRange !== 'all' || minRating !== 'all';

  const resetFilters = () => {
    setActiveSubCategory('All');
    setPriceRange('all');
    setMinRating('all');
  };

  const handleShopBestsellers = () => {
    setSortBy('rating');
    setActiveSubCategory('All');
    const grid = document.getElementById('category-products-grid');
    if (grid) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="py-0 md:pt-8 md:pb-0 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-0">
        <CategoryHeader
          category={category}
          previewProducts={categoryProducts}
          totalCount={categoryProducts.length}
          filteredCount={visibleProducts.length}
          subCategories={subCategories}
          activeSubCategory={activeSubCategory}
          onSubCategoryChange={setActiveSubCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          onResetFilters={resetFilters}
          onBack={() => navigateTo('shop')}
          onHome={() => navigateTo('home')}
          onOpenProduct={(productId) => navigateTo('product', { productId })}
          onCustomNavigate={(categoryId) => navigateTo('category', { categoryId })}
          onShopBestsellers={handleShopBestsellers}
          previewFilteredCount={previewFilteredCount}
        />

        {/* Products in this category */}
        {productsLoading && products.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-4 px-3 md:px-6 pt-2.5 md:mt-5 pb-24 md:pb-16">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-[22px] md:rounded-[22px] border border-[#F3DDD8] shadow-[0_8px_24px_rgba(140,28,69,0.08)] p-2.5 md:p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square rounded-2xl bg-[#FBEBE6]" />
                <div className="h-3 w-20 bg-[#FBEBE6] rounded" />
                <div className="h-5 w-3/4 bg-[#FBEBE6] rounded" />
              </div>
            ))}
          </div>
        ) : categoryProducts.length === 0 ? (
          <div className="mx-3 md:mx-auto mt-6 md:mt-8 bg-white rounded-3xl p-10 md:p-12 text-center border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-md space-y-3">
            <Package className="w-8 h-8 text-[#A81F4C] mx-auto" />
            <h2 className="font-serif text-xl font-bold text-[#1A111C]">
              No gifts in {category.name} yet
            </h2>
            <p className="text-xs text-[#463C49]">
              Explore our full gift boutique to discover fresh arrivals across other collections.
            </p>
            <button
              onClick={() => navigateTo('shop')}
              className="bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
            >
              Browse All Gifts
            </button>
          </div>
        ) : (
          <>
            {/* Mobile filtered grid (respects chips, filter sheet & sort sheet) */}
            {visibleProducts.length === 0 && hasActiveMobileFilters ? (
              <div className="md:hidden mx-3 mt-4 mb-24 bg-white rounded-3xl p-8 text-center border border-[#F3DDD8] shadow-[0_8px_24px_rgba(140,28,69,0.08)] space-y-3">
                <Package className="w-7 h-7 text-[#A31F4B] mx-auto" />
                <h2 className="font-serif text-lg font-semibold text-[#2A1418]">
                  No matching {category.name.toLowerCase()}
                </h2>
                <p className="text-xs text-[#5C3D3A]">
                  Try clearing your selected filters or choose another style above.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-[#A31F4B] hover:bg-[#82143A] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
                >
                  Show All
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 px-3 pt-2.5 pb-24 md:hidden">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Desktop grid (md and above) */}
            <div id="category-products-grid" className="hidden md:block max-w-7xl mx-auto px-6 pb-16 scroll-mt-24">
              {visibleProducts.length === 0 && hasActiveMobileFilters ? (
                <div className="mt-5 bg-white rounded-3xl p-12 text-center border border-[#F3DDD8] shadow-[0_8px_24px_rgba(140,28,69,0.08)] max-w-md mx-auto space-y-3">
                  <Package className="w-8 h-8 text-[#A31F4B] mx-auto" />
                  <h2 className="font-serif text-xl font-semibold text-[#2A1418]">
                    No matching {category.name.toLowerCase()}
                  </h2>
                  <p className="text-xs text-[#5C3D3A]">
                    Try clearing your selected filters or choose another style above.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="bg-[#A31F4B] hover:bg-[#82143A] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
                  >
                    Show All
                  </button>
                </div>
              ) : (
                <div className="mt-5 grid md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
