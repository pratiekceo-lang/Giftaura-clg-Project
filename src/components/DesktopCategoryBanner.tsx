import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Flame,
  Palette,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { CategoryInfo } from '../data/products';
import { CategoryId, Product } from '../types/ecommerce';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from './OptimizedImage';
import {
  PRICE_RANGE_OPTIONS,
  PriceRangeId,
  RATING_OPTIONS,
  RatingFilterId,
  SORT_OPTIONS,
  SortOption,
  getActiveFilterCount,
  getCategoryAverageRating,
  getSortLabel,
  getTopPolaroidProducts,
} from '../utils/categoryFilters';

interface DesktopCategoryBannerProps {
  category: CategoryInfo;
  categoryProducts: Product[];
  totalCount: number;
  filteredCount: number;
  subCategories: string[];
  activeSubCategory: string;
  onSubCategoryChange: (subCategory: string) => void;
  sortBy: SortOption;
  onSortChange: (sortBy: SortOption) => void;
  priceRange: PriceRangeId;
  onPriceRangeChange: (priceRange: PriceRangeId) => void;
  minRating: RatingFilterId;
  onMinRatingChange: (minRating: RatingFilterId) => void;
  onResetFilters: () => void;
  onBack: () => void;
  onHome?: () => void;
  onOpenProduct: (productId: string) => void;
  onCustomNavigate?: (categoryId: CategoryId) => void;
  onShopBestsellers: () => void;
}

const DEFAULT_TINT: [string, string, string] = ['#FFE9EF', '#FBDCE5', '#F8D0DD'];

export const DesktopCategoryBanner: React.FC<DesktopCategoryBannerProps> = ({
  category,
  categoryProducts,
  totalCount,
  filteredCount,
  subCategories,
  activeSubCategory,
  onSubCategoryChange,
  sortBy,
  onSortChange,
  priceRange,
  onPriceRangeChange,
  minRating,
  onMinRatingChange,
  onResetFilters,
  onBack,
  onHome,
  onOpenProduct,
  onCustomNavigate,
  onShopBestsellers,
}) => {
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement | null>(null);
  const sortRef = useRef<HTMLDivElement | null>(null);

  const tint = category.tint || DEFAULT_TINT;
  const avgRating = getCategoryAverageRating(categoryProducts);
  const topPolaroids = getTopPolaroidProducts(categoryProducts, 3);
  const marqueeItems = category.marquee || [];
  const activeFilterCount = getActiveFilterCount(priceRange, minRating);
  const activeSortLabel = getSortLabel(sortBy);
  const sealPathId = `desktop-seal-${category.id}`;
  const isLongTitle = category.name.length > 13;
  const description =
    category.description ||
    `Explore our handcrafted selection of ${category.name.toLowerCase()}, freshly prepared and curated to turn every gifting gesture into an unforgettable memory.`;

  useEffect(() => {
    if (!isFilterMenuOpen && !isSortMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isFilterMenuOpen && filterRef.current && !filterRef.current.contains(target)) {
        setIsFilterMenuOpen(false);
      }
      if (isSortMenuOpen && sortRef.current && !sortRef.current.contains(target)) {
        setIsSortMenuOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFilterMenuOpen(false);
        setIsSortMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isFilterMenuOpen, isSortMenuOpen]);

  // Visual ordering when 3+ polaroids exist: place #1 (Bestseller) in center slot
  const visualPolaroids =
    topPolaroids.length >= 3
      ? [topPolaroids[1], topPolaroids[0], topPolaroids[2]]
      : topPolaroids;

  // Polaroid placement classes for desktop (3 cards at lg+, 2 cards at md)
  const renderPolaroidCard = (
    product: Product,
    idx: number,
    layout: 'stack' | 'centered'
  ) => {
    const isCenter = layout === 'stack' ? idx === 1 : false;
    const isThird = layout === 'stack' && idx === 2;
    const isBestseller = product.badge?.toLowerCase() === 'bestseller';

    const positionClass =
      layout === 'stack'
        ? idx === 0
          ? 'left-0 top-10 -rotate-[9deg] z-10'
          : idx === 1
            ? 'left-[112px] top-2 rotate-[4deg] z-20'
            : 'left-[236px] top-14 rotate-[11deg] z-10'
        : idx === 0
          ? '-rotate-[5deg] z-10'
          : 'rotate-[5deg] z-20';

    return (
      <a
        key={product.id}
        href={`/product/${product.id}`}
        onClick={(e) => {
          e.preventDefault();
          onOpenProduct(product.id);
        }}
        className={`${
          layout === 'stack' ? 'absolute' : 'relative'
        } ${positionClass} ${
          isThird ? 'hidden lg:block' : 'block'
        } w-[132px] bg-white p-2 pb-2.5 rounded-md shadow-[0_12px_26px_rgba(60,20,30,0.22)] transition-transform duration-300 ease-out hover:rotate-0 hover:scale-[1.06] hover:z-40 focus:outline-none focus-visible:rotate-0 focus-visible:scale-[1.06] focus-visible:z-40 focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer`}
        aria-label={`View ${product.name}, ${formatINR(product.price)}`}
      >
        {isCenter && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-[46px] h-[16px] bg-[#E6C27A]/85 -rotate-[4deg] rounded-[2px] shadow-xs"
          />
        )}

        <div className="h-[104px] w-full rounded-sm overflow-hidden bg-[#F8E7E4]">
          <OptimizedImage
            src={product.image}
            alt={product.name}
            priority
            width={116}
            height={104}
            sizes="132px"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-2 px-0.5">
          <p className="font-serif text-xs font-semibold text-[#2A1418] line-clamp-1 leading-tight">
            {product.name}
          </p>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-[#A31F4B] tabular-nums">
              {formatINR(product.price)}
            </span>
            {isCenter && isBestseller && (
              <span className="text-[9px] font-semibold text-[#8C1C45] bg-[#FBDCE5] rounded-full px-1.5 py-0.5 leading-none whitespace-nowrap">
                Bestseller
              </span>
            )}
          </div>
        </div>
      </a>
    );
  };

  return (
    <div className="hidden md:block">
      {/* 1. TOP ROW */}
      <div className="max-w-7xl mx-auto px-6 mb-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A3030] hover:text-[#A31F4B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2 rounded-full pr-2"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to All Collections</span>
        </button>

        <nav aria-label="Breadcrumb" className="text-xs lg:text-sm text-[#5C3D3A]">
          <button
            type="button"
            onClick={onHome || onBack}
            className="hover:text-[#A31F4B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2 rounded"
          >
            Home
          </button>
          <span className="mx-1.5 text-[#8F6D6E]">/</span>
          <span>Categories</span>
          <span className="mx-1.5 text-[#8F6D6E]">/</span>
          <span className="font-bold text-[#2A1418]">{category.name}</span>
        </nav>
      </div>

      {/* 2. COLLAGE BANNER */}
      <div className="relative max-w-7xl mx-auto px-6">
        <div
          className="relative h-[300px] lg:h-[340px] rounded-[30px] overflow-hidden isolate shadow-[0_12px_30px_rgba(140,28,69,0.12)]"
          style={{
            background: `linear-gradient(120deg, ${tint[0]} 0%, ${tint[1]} 55%, ${tint[2]} 100%)`,
          }}
        >
          {/* Giant WATERMARK word (invisible below lg, kept in layout) */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none whitespace-nowrap absolute left-[-10px] bottom-[-46px] font-serif font-bold text-[210px] leading-none text-transparent tracking-tighter opacity-0 lg:opacity-100"
            style={{ WebkitTextStroke: '2px rgba(163,31,75,0.14)' }}
          >
            {category.name.toUpperCase()}
          </span>

          {/* Scattered decorative dots */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[46%] top-7 w-2.5 h-2.5 rounded-full bg-[#E6C27A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[53%] top-16 w-2 h-2 rounded-full bg-[#C9A4E0]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[42%] bottom-12 w-2 h-2 rounded-full bg-[#F29BB5]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[39%] top-10 w-1.5 h-1.5 rounded-full bg-[#F29BB5]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-12 bottom-7 w-2.5 h-2.5 rounded-full bg-[#E6C27A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-[28%] bottom-6 w-1.5 h-1.5 rounded-full bg-[#C9A4E0]"
          />

          {/* LEFT CONTENT */}
          <div className="absolute left-7 lg:left-9 top-5 lg:top-6 w-[56%] lg:w-[50%] z-10">
            <div className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] font-semibold uppercase text-[#8C1C45]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Boutique Collection</span>
            </div>

            <h1
              className={`font-serif font-semibold leading-none text-[#2A1418] mt-1 ${
                isLongTitle
                  ? 'text-[40px] lg:text-[50px]'
                  : 'text-[52px] lg:text-[64px] xl:text-[68px]'
              }`}
            >
              {category.name}
            </h1>

            {/* Gold squiggle underline */}
            <svg
              width="150"
              height="12"
              viewBox="0 0 150 12"
              fill="none"
              aria-hidden="true"
              className="mt-1 block"
            >
              <path
                d="M2 8c14-9 24 6 38-1s24-6 38 1 24 6 38-1 22-4 32 0"
                stroke="#B8893A"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <p className="text-[13px] lg:text-sm leading-snug lg:leading-relaxed text-[#4A3030] max-w-[360px] line-clamp-2 mt-1.5">
              {description}
            </p>

            {/* Stats row */}
            <div className="mt-2.5 lg:mt-3 flex items-center gap-3.5 lg:gap-4.5">
              <div>
                <div className="font-serif text-[20px] lg:text-[22px] font-semibold text-[#A31F4B] leading-tight tabular-nums">
                  {totalCount}
                </div>
                <div className="text-[10.5px] font-medium text-[#5C3D3A]">
                  {category.name}
                </div>
              </div>

              {avgRating !== null && (
                <>
                  <span aria-hidden="true" className="h-7 lg:h-8 w-px bg-[#E5C0CB]" />
                  <div>
                    <div className="font-serif text-[20px] lg:text-[22px] font-semibold text-[#A31F4B] leading-tight tabular-nums">
                      {avgRating.toFixed(1)}★
                    </div>
                    <div className="text-[10.5px] font-medium text-[#5C3D3A]">
                      Avg rating
                    </div>
                  </div>
                </>
              )}

              {category.sameDayAvailable && (
                <>
                  <span aria-hidden="true" className="h-7 lg:h-8 w-px bg-[#E5C0CB]" />
                  <div>
                    <div className="font-serif text-[20px] lg:text-[22px] font-semibold text-[#A31F4B] leading-tight">
                      Same-day
                    </div>
                    <div className="text-[10.5px] font-medium text-[#5C3D3A]">
                      Delivery
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* CTAs */}
            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onShopBestsellers}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A31F4B] hover:bg-[#82143A] text-white text-[13px] font-semibold px-5 py-2 lg:py-2.5 shadow-[0_6px_16px_rgba(163,31,75,0.28)] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2"
              >
                <span>Shop bestsellers</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>

              {category.customLabel && category.customCategoryId && onCustomNavigate && (
                <button
                  type="button"
                  onClick={() => onCustomNavigate(category.customCategoryId!)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5C0CB] hover:border-[#A31F4B]/60 text-[#2A1418] text-[13px] font-semibold px-4 py-2 lg:py-2.5 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2"
                >
                  <Palette className="w-3.5 h-3.5 text-[#8C1C45] shrink-0" />
                  <span>{category.customLabel}</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: POLAROID STACK */}
          {topPolaroids.length > 0 && (
            <>
              {/* Tablet (md 768-1023px): 2 polaroids only, no seal */}
              <div className="lg:hidden absolute right-6 top-1/2 -translate-y-1/2 -mt-2 z-10 flex items-center -space-x-3">
                {topPolaroids
                  .slice(0, 2)
                  .map((product, idx) => renderPolaroidCard(product, idx, 'centered'))}
              </div>

              {/* Desktop (lg 1024px+): full 3-polaroid stack + rotating seal */}
              <div className="hidden lg:block absolute right-8 top-4 w-[380px] h-[280px] z-10">
                {visualPolaroids.length >= 3 ? (
                  visualPolaroids.map((product, idx) =>
                    renderPolaroidCard(product, idx, 'stack')
                  )
                ) : (
                  <div className="h-full flex items-center justify-center gap-4">
                    {visualPolaroids.map((product, idx) =>
                      renderPolaroidCard(product, idx, 'centered')
                    )}
                  </div>
                )}

                {/* Rotating Seal */}
                {category.sealText && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute left-[150px] top-[196px] z-30 w-[84px] h-[84px] drop-shadow-[0_6px_14px_rgba(60,20,30,0.28)] pointer-events-none select-none"
                  >
                    <svg viewBox="0 0 80 80" className="w-full h-full">
                      <circle cx="40" cy="40" r="39" fill="#A31F4B" />
                      <g className="origin-center animate-[spin_14s_linear_infinite] motion-reduce:animate-none">
                        <defs>
                          <path
                            id={sealPathId}
                            d="M 40,40 m -27,0 a 27,27 0 1,1 54,0 a 27,27 0 1,1 -54,0"
                          />
                        </defs>
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="#E6C27A"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                        <text
                          fill="#FFFFFF"
                          fontSize="8.5"
                          fontWeight="600"
                          letterSpacing="1.2"
                        >
                          <textPath
                            href={`#${sealPathId}`}
                            textLength="165"
                            lengthAdjust="spacing"
                          >
                            {category.sealText}
                          </textPath>
                        </text>
                      </g>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Flame className="w-6 h-6 text-[#E6C27A] fill-[#E6C27A]" />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* 3. SCROLLING RIBBON STRIP */}
        {marqueeItems.length > 0 && (
          <div className="category-ribbon -mt-3.5 relative z-20 -mx-2 bg-[#8C1C45] text-[#FBE9D2] py-2.5 overflow-hidden -rotate-[0.6deg] shadow-[0_6px_16px_rgba(60,10,30,0.2)] rounded-[4px]">
            <div className="category-ribbon-track">
              <div className="flex items-center shrink-0">
                {marqueeItems.map((item) => (
                  <span
                    key={`m1-${item}`}
                    className="inline-flex items-center text-xs font-semibold tracking-[0.12em] uppercase whitespace-nowrap"
                  >
                    <span className="px-5">{item}</span>
                    <span className="text-[#E6C27A]" aria-hidden="true">
                      ✦
                    </span>
                  </span>
                ))}
              </div>
              <div className="flex items-center shrink-0" aria-hidden="true">
                {marqueeItems.map((item) => (
                  <span
                    key={`m2-${item}`}
                    className="inline-flex items-center text-xs font-semibold tracking-[0.12em] uppercase whitespace-nowrap"
                  >
                    <span className="px-5">{item}</span>
                    <span className="text-[#E6C27A]">✦</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. FLOATING TOOLBAR */}
      <div className="max-w-7xl mx-auto px-6 mt-4 relative z-30">
        <div className="bg-white rounded-[22px] px-2.5 lg:px-3 py-2.5 border border-[#F3DDD8] shadow-[0_8px_24px_rgba(140,28,69,0.1)] flex items-center justify-between gap-2 lg:gap-3">
          {/* Left: Sub-category chips */}
          {subCategories.length > 0 ? (
            <div
              role="tablist"
              aria-label={`${category.name} sub-categories`}
              className="flex items-center gap-1.5 lg:gap-2 overflow-x-auto no-scrollbar min-w-0 pr-1"
            >
              {['All', ...subCategories].map((chip) => {
                const isActive = activeSubCategory === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSubCategoryChange(chip)}
                    className={`shrink-0 rounded-full px-3 lg:px-4 py-1.5 lg:py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1 ${
                      isActive
                        ? 'bg-[#A31F4B] text-white border border-[#A31F4B]'
                        : 'bg-white text-[#2A1418] border border-[#F0D0DA] hover:border-[#A31F4B]/60'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Right: Count + Filter popover + Sort popover */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <span
              className="hidden lg:inline text-xs font-medium text-[#5C3D3A] tabular-nums whitespace-nowrap pr-1"
              data-testid="desktop-category-count"
            >
              {filteredCount} {filteredCount === 1 ? 'item' : 'items'}
            </span>

            {/* Filter dropdown */}
            <div className="relative" ref={filterRef}>
              <button
                type="button"
                onClick={() => {
                  setIsFilterMenuOpen((prev) => !prev);
                  setIsSortMenuOpen(false);
                }}
                aria-expanded={isFilterMenuOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1 ${
                  activeFilterCount > 0 || isFilterMenuOpen
                    ? 'border-[#A31F4B] bg-[#FFF0F4] text-[#8C1C45]'
                    : 'border-[#F0D0DA] bg-white text-[#2A1418] hover:border-[#A31F4B]/50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#A31F4B] text-white text-[10px] font-bold leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {isFilterMenuOpen && (
                <div
                  role="dialog"
                  aria-label={`Filter ${category.name}`}
                  className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-[#F3DDD8] shadow-lg p-4 z-40"
                >
                  <div className="pb-3 border-b border-[#F8ECE9]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C3D3A] mb-2">
                      Price Range
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRICE_RANGE_OPTIONS.map((opt) => {
                        const selected = priceRange === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onPriceRangeChange(opt.id)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#A31F4B] text-white border-[#A31F4B]'
                                : 'bg-white text-[#2A1418] border-[#F0D0DA] hover:border-[#A31F4B]/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 pb-3 border-b border-[#F8ECE9]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C3D3A] mb-2">
                      Customer Rating
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {RATING_OPTIONS.map((opt) => {
                        const selected = minRating === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onMinRatingChange(opt.id)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#A31F4B] text-white border-[#A31F4B]'
                                : 'bg-white text-[#2A1418] border-[#F0D0DA] hover:border-[#A31F4B]/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        onResetFilters();
                        setIsFilterMenuOpen(false);
                      }}
                      className="text-xs font-semibold text-[#5C3D3A] hover:text-[#A31F4B] cursor-pointer"
                    >
                      Clear all
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFilterMenuOpen(false)}
                      className="rounded-full bg-[#A31F4B] hover:bg-[#82143A] text-white text-xs font-semibold px-4 py-1.5 cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sort dropdown */}
            <div className="relative" ref={sortRef}>
              <button
                type="button"
                onClick={() => {
                  setIsSortMenuOpen((prev) => !prev);
                  setIsFilterMenuOpen(false);
                }}
                aria-expanded={isSortMenuOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1 ${
                  isSortMenuOpen
                    ? 'border-[#A31F4B] bg-[#FFF0F4] text-[#8C1C45]'
                    : 'border-[#F0D0DA] bg-white text-[#2A1418] hover:border-[#A31F4B]/50'
                }`}
              >
                <span>Sort: {activeSortLabel}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#5C3D3A]" />
              </button>

              {isSortMenuOpen && (
                <div
                  role="menu"
                  aria-label="Sort products"
                  className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-[#F3DDD8] shadow-lg p-1.5 z-40"
                >
                  {SORT_OPTIONS.map((option) => {
                    const selected = sortBy === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          onSortChange(option.id);
                          setIsSortMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#FFF0F4] font-semibold text-[#A31F4B]'
                            : 'font-medium text-[#2A1418] hover:bg-[#FFF9F3]'
                        }`}
                      >
                        <span>{option.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#A31F4B]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
