import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  ChevronDown,
  SlidersHorizontal,
  Sparkles,
  X,
  Check,
  Zap,
} from 'lucide-react';
import { CategoryInfo } from '../data/products';
import { CategoryId, Product } from '../types/ecommerce';
import { DesktopCategoryBanner } from './DesktopCategoryBanner';
import { OptimizedImage } from './OptimizedImage';
import {
  PRICE_RANGE_OPTIONS,
  PriceRangeId,
  RATING_OPTIONS,
  RatingFilterId,
  SORT_OPTIONS,
  SortOption,
  getActiveFilterCount,
  getCategoryHighlights,
  getSortLabel,
} from '../utils/categoryFilters';

interface CategoryHeaderProps {
  category: CategoryInfo;
  previewProducts?: Product[];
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
  onOpenProduct?: (productId: string) => void;
  onCustomNavigate?: (categoryId: CategoryId) => void;
  onShopBestsellers?: () => void;
  previewFilteredCount: (draftPrice: PriceRangeId, draftRating: RatingFilterId) => number;
}

export const CategoryHeader: React.FC<CategoryHeaderProps> = ({
  category,
  previewProducts = [],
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
  previewFilteredCount,
}) => {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [draftPrice, setDraftPrice] = useState<PriceRangeId>(priceRange);
  const [draftRating, setDraftRating] = useState<RatingFilterId>(minRating);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [heroError, setHeroError] = useState(false);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  const activeFilterCount = getActiveFilterCount(priceRange, minRating);
  const activeSortLabel = getSortLabel(sortBy);
  const heroSrc = category.heroImage || category.image;
  const highlights = getCategoryHighlights(category);
  const sealPathId = `same-day-seal-${category.id}`;
  const hasHeroPhoto = Boolean(heroSrc) && !heroError;
  const thumbnailSlots = [0, 1, 2].map((idx) => previewProducts[idx] || null);

  // Sync loaded state when switching categories or when image is already cached
  useEffect(() => {
    setHeroError(false);
    const img = heroImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setHeroLoaded(true);
    } else {
      setHeroLoaded(false);
    }
  }, [heroSrc]);

  // Keep draft filter state synced when opening sheet
  const openFilterSheet = () => {
    setDraftPrice(priceRange);
    setDraftRating(minRating);
    setIsFilterOpen(true);
  };

  // Close bottom sheets on Escape & prevent background body scroll while open
  useEffect(() => {
    if (!isSortOpen && !isFilterOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSortOpen(false);
        setIsFilterOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortOpen, isFilterOpen]);

  const draftCount = previewFilteredCount(draftPrice, draftRating);

  const handleApplyFilters = () => {
    onPriceRangeChange(draftPrice);
    onMinRatingChange(draftRating);
    setIsFilterOpen(false);
  };

  const handleClearDraft = () => {
    setDraftPrice('all');
    setDraftRating('all');
  };

  return (
    <>
      {/* ================================================================ */}
      {/* DESKTOP (md and above) — POLAROID COLLAGE, RIBBON & TOOLBAR      */}
      {/* ================================================================ */}
      <DesktopCategoryBanner
        category={category}
        categoryProducts={previewProducts}
        totalCount={totalCount}
        filteredCount={filteredCount}
        subCategories={subCategories}
        activeSubCategory={activeSubCategory}
        onSubCategoryChange={onSubCategoryChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        priceRange={priceRange}
        onPriceRangeChange={onPriceRangeChange}
        minRating={minRating}
        onMinRatingChange={onMinRatingChange}
        onResetFilters={onResetFilters}
        onBack={onBack}
        onHome={onHome}
        onOpenProduct={(id) => onOpenProduct?.(id)}
        onCustomNavigate={onCustomNavigate}
        onShopBestsellers={() => onShopBestsellers?.()}
      />

      {/* ================================================================ */}
      {/* MOBILE (below md / 768px) — COMPACT HEADER, BANNER, CHIPS        */}
      {/* ================================================================ */}
      <div className="md:hidden">
        {/* 1. Compact Top Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2A1418] hover:text-[#A31F4B] transition-colors shrink-0 min-h-[36px] pr-2 -ml-0.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="text-[11px] text-[#5C3D3A] truncate min-w-0 whitespace-nowrap"
          >
            <button
              type="button"
              onClick={onHome || onBack}
              className="hover:text-[#A31F4B] cursor-pointer"
            >
              Home
            </button>
            <span className="mx-1 text-[#8F6D6E]">/</span>
            <span>Categories</span>
            <span className="mx-1 text-[#8F6D6E]">/</span>
            <span className="font-bold text-[#2A1418]">{category.name}</span>
          </nav>
        </div>

        {/* 2. Mobile Bright Full-Bleed Hero Banner (NO overlays or gradients over photo) */}
        <div
          className={`relative mx-3 h-[262px] min-[400px]:h-[280px] rounded-[26px] overflow-hidden isolate shadow-[0_10px_28px_rgba(140,28,69,0.14)] ${
            !hasHeroPhoto ? 'bg-gradient-to-br from-[#8C1C45] to-[#5E1030]' : 'bg-[#F8E7E4]'
          }`}
        >
          {hasHeroPhoto && (
            <OptimizedImage
              ref={heroImgRef}
              src={heroSrc}
              alt={`${category.name} curated gift collection`}
              priority
              disableFade
              sizes="100vw"
              onLoad={() => setHeroLoaded(true)}
              onError={() => setHeroError(true)}
              className={`absolute inset-0 w-full h-full object-cover object-center contrast-[1.05] saturate-[1.1] transition-opacity duration-500 motion-reduce:transition-none ${
                heroLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Top-Left Highlight Pills (max 2) */}
          {highlights.length > 0 && (
            <div className="absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1.5 max-w-[78%]">
              {highlights.map((label, idx) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 bg-white text-[#8C1C45] text-[10px] font-semibold rounded-full px-2.5 py-1 shadow-md whitespace-nowrap leading-none"
                >
                  {idx === 0 ? (
                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                  ) : (
                    <Award className="w-2.5 h-2.5 shrink-0" />
                  )}
                  <span>{label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Top-Right Rotating Same-Day Delivery Seal */}
          {category.sameDayAvailable && (
            <div
              aria-label="Same-day delivery available"
              className="absolute right-2 top-11 z-10 w-[68px] h-[68px] drop-shadow-[0_6px_14px_rgba(60,20,30,0.28)] pointer-events-none select-none"
            >
              {/* Stationary solid rose disc */}
              <svg
                viewBox="0 0 80 80"
                className="absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <circle cx="40" cy="40" r="39" fill="#A31F4B" />
              </svg>

              {/* Slowly rotating dashed gold ring & circular text */}
              <svg
                viewBox="0 0 80 80"
                className="absolute inset-0 w-full h-full animate-[spin_14s_linear_infinite] motion-reduce:animate-none"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id={sealPathId}
                    d="M 40,40 m -26.5,0 a 26.5,26.5 0 1,1 53,0 a 26.5,26.5 0 1,1 -53,0"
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
                  fontSize="7.6"
                  fontWeight="600"
                  letterSpacing="1.0"
                >
                  <textPath
                    href={`#${sealPathId}`}
                    textLength="164"
                    lengthAdjust="spacing"
                  >
                    {'SAME-DAY · DELIVERY · '}
                  </textPath>
                </text>
              </svg>

              {/* Stationary centered gold bolt icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Zap
                  className="w-[22px] h-[22px] text-[#E6C27A] fill-[#E6C27A]"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}

          {/* Bottom-Left Frosted Info Card */}
          <div
            className={`absolute left-2.5 z-10 w-[64%] max-w-[250px] rounded-[18px] bg-white/75 supports-[backdrop-filter]:bg-white/52 supports-[backdrop-filter]:backdrop-blur-xl supports-[backdrop-filter]:backdrop-saturate-150 border border-white/60 shadow-[0_8px_24px_rgba(60,20,30,0.18),inset_0_1px_0_rgba(255,255,255,0.75)] px-3 pt-2.5 pb-3 ${
              subCategories.length > 0 ? 'bottom-7' : 'bottom-3'
            }`}
          >
            <div className="inline-flex items-center gap-1 text-[9px] tracking-[0.15em] font-semibold uppercase text-[#8C1C45] leading-none">
              <Sparkles className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">Boutique Collection</span>
            </div>

            <h1 className="font-serif text-[25px] min-[360px]:text-[28px] font-semibold leading-[1.05] text-[#2A1418] mt-0.5">
              {category.name}
            </h1>

            <p className="text-[11px] leading-snug text-[#4A3030] line-clamp-1 mt-1">
              Crafted fresh for every celebration.
            </p>

            <div className="mt-2 flex items-center">
              <div className="flex items-center shrink-0" aria-hidden="true">
                {thumbnailSlots.map((prod, idx) =>
                  prod?.image ? (
                    <OptimizedImage
                      key={prod.id}
                      src={prod.image}
                      alt=""
                      width={22}
                      height={22}
                      sizes="24px"
                      className={`w-[22px] h-[22px] rounded-full object-cover border-2 border-white bg-[#F8E7E4] ${
                        idx > 0 ? '-ml-[7px]' : ''
                      }`}
                    />
                  ) : (
                    <span
                      key={`placeholder-${idx}`}
                      className={`w-[22px] h-[22px] rounded-full border-2 border-white ${
                        idx > 0 ? '-ml-[7px]' : ''
                      } ${
                        idx === 0
                          ? 'bg-[#F9D3DC]'
                          : idx === 1
                            ? 'bg-[#FCE1C8]'
                            : 'bg-[#E9DAF4]'
                      }`}
                    />
                  )
                )}
              </div>
              <span className="text-[10.5px] font-semibold text-[#A31F4B] ml-2 whitespace-nowrap tabular-nums">
                {totalCount} {totalCount === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Floating Sub-Category Chip Bar (overlaps banner bottom edge) */}
        {subCategories.length > 0 && (
          <div className="relative z-20 mx-5 -mt-5 bg-white rounded-[20px] p-2.5 border border-[#F3DDD8] shadow-[0_8px_22px_rgba(140,28,69,0.12)]">
            <div
              role="tablist"
              aria-label={`${category.name} sub-categories`}
              className="flex gap-1.5 overflow-x-auto snap-x no-scrollbar"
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
                    className={`snap-start shrink-0 inline-flex items-center justify-center rounded-full px-3.5 py-1.5 min-h-[40px] text-[11.5px] font-medium whitespace-nowrap transition-colors motion-reduce:transition-none cursor-pointer ${
                      isActive
                        ? 'bg-[#A31F4B] text-white border border-[#A31F4B] shadow-xs'
                        : 'bg-white text-[#2A1418] border border-[#F0D0DA] hover:border-[#A31F4B]/50'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Sticky Filter / Sort Bar (mobile only, pt-3 clearance above bar) */}
      <div className="md:hidden sticky top-14 z-20 mt-3 bg-[#FFF9F3]/95 backdrop-blur-md px-3 py-2 border-b border-[#F3DDD8] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={openFilterSheet}
          aria-haspopup="dialog"
          aria-expanded={isFilterOpen}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium min-h-[34px] shrink-0 transition-colors motion-reduce:transition-none cursor-pointer ${
            activeFilterCount > 0
              ? 'border-[#A31F4B] bg-[#FFF0F4] text-[#8C1C45]'
              : 'border-[#F0D0DA] bg-white text-[#2A1418]'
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

        <span
          className="text-[11px] font-medium text-[#5C3D3A] tabular-nums whitespace-nowrap"
          data-testid="mobile-category-count"
        >
          {filteredCount} {filteredCount === 1 ? 'item' : 'items'}
        </span>

        <button
          type="button"
          onClick={() => setIsSortOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isSortOpen}
          className="inline-flex items-center gap-1 rounded-full border border-[#F0D0DA] bg-white px-3 py-1.5 text-xs font-medium text-[#2A1418] min-h-[34px] shrink-0 max-w-[148px] cursor-pointer"
        >
          <span className="truncate">{activeSortLabel}</span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#5C3D3A]" />
        </button>
      </div>

      {/* ================================================================ */}
      {/* MOBILE SORT BOTTOM SHEET                                         */}
      {/* ================================================================ */}
      {isSortOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Sort products"
        >
          <div
            className="absolute inset-0 bg-[#2A1418]/45 backdrop-blur-[2px]"
            onClick={() => setIsSortOpen(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-t-3xl px-5 pt-3 pb-7 shadow-[0_-12px_40px_rgba(42,20,24,0.18)] border-t border-[#F3DDD8]">
            <div className="w-10 h-1 rounded-full bg-[#EBD3CF] mx-auto mb-3" />
            <div className="flex items-center justify-between pb-3 border-b border-[#F3DDD8]">
              <h2 className="font-serif text-lg font-semibold text-[#2A1418]">
                Sort by
              </h2>
              <button
                type="button"
                onClick={() => setIsSortOpen(false)}
                aria-label="Close sort menu"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5C3D3A] hover:bg-[#FFF0F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-2 divide-y divide-[#F8ECE9]">
              {SORT_OPTIONS.map((option) => {
                const selected = sortBy === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onSortChange(option.id);
                      setIsSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between py-3.5 text-left text-sm min-h-[46px] transition-colors cursor-pointer ${
                      selected
                        ? 'font-semibold text-[#A31F4B]'
                        : 'font-medium text-[#2A1418]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {selected && <Check className="w-4 h-4 text-[#A31F4B] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MOBILE FILTER BOTTOM SHEET                                       */}
      {/* ================================================================ */}
      {isFilterOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="absolute inset-0 bg-[#2A1418]/45 backdrop-blur-[2px]"
            onClick={() => setIsFilterOpen(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-t-3xl px-5 pt-3 pb-7 shadow-[0_-12px_40px_rgba(42,20,24,0.18)] border-t border-[#F3DDD8] max-h-[82vh] overflow-y-auto">
            <div className="w-10 h-1 rounded-full bg-[#EBD3CF] mx-auto mb-3" />
            <div className="flex items-center justify-between pb-3 border-b border-[#F3DDD8]">
              <h2 className="font-serif text-lg font-semibold text-[#2A1418]">
                Filter {category.name}
              </h2>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filter menu"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5C3D3A] hover:bg-[#FFF0F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price Range */}
            <div className="pt-4 pb-3 border-b border-[#F8ECE9]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5C3D3A] mb-2.5">
                Price Range
              </h3>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGE_OPTIONS.map((opt) => {
                  const selected = draftPrice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftPrice(opt.id)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium border min-h-[38px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#A31F4B] text-white border-[#A31F4B]'
                          : 'bg-white text-[#2A1418] border-[#F0D0DA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rating */}
            <div className="pt-4 pb-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5C3D3A] mb-2.5">
                Customer Rating
              </h3>
              <div className="flex flex-wrap gap-2">
                {RATING_OPTIONS.map((opt) => {
                  const selected = draftRating === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftRating(opt.id)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium border min-h-[38px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#A31F4B] text-white border-[#A31F4B]'
                          : 'bg-white text-[#2A1418] border-[#F0D0DA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center gap-3 pt-3 border-t border-[#F3DDD8]">
              <button
                type="button"
                onClick={() => {
                  handleClearDraft();
                  if (activeFilterCount > 0 || activeSubCategory !== 'All') {
                    onResetFilters();
                  }
                }}
                className="flex-1 h-11 rounded-full border border-[#EBD3CF] bg-white text-[#2A1418] text-xs font-semibold hover:bg-[#FFF9F3] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleApplyFilters}
                className="flex-[2] h-11 rounded-full bg-[#A31F4B] hover:bg-[#82143A] text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                Show {draftCount} {draftCount === 1 ? 'item' : 'items'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
