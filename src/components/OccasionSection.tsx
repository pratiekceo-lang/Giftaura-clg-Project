import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Cake,
  Flower2,
  Gem,
  Check,
  Plus,
} from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { CategoryId, Product } from '../types/ecommerce';
import { DiyaIcon } from './DiyaIcon';
import { PickIcon, PickIconKey } from './PickIcon';
import { Reveal } from './Reveal';
import { OptimizedImage } from './OptimizedImage';
import occasionThumbBirthday from '../assets/images/occasion_thumb_birthday_1797867485505.webp';
import occasionThumbAnniversary from '../assets/images/occasion_thumb_anniversary_1797867486502.webp';
import occasionThumbWedding from '../assets/images/occasion_thumb_wedding_1797867485146.webp';
import occasionThumbFestivals from '../assets/images/occasion_thumb_festivals_1797867485765.webp';

export interface OccasionPick {
  name: string;
  price: string;
  icon: PickIconKey;
  thumbBg: string;
}

export interface OccasionSpotlightItem {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  tag: string;
  desktopThumb: string;
  desktopThumbAlt: string;
  desktopThumbObjectPosition?: string;
  accent: string;
  bg: string;
  mobilePanelBg: string;
  mobileTopBg: string;
  mobileAccent: string;
  mobileCtaTextColor: string;
  mobileTint: string;
  mobileIsLightAccent?: boolean;
  mobileTagTextColor: string;
  mobilePickIconColor: string;
  mobilePickIconBg: string;
  mobileFeatures: string[];
  photo: string;
  alt: string;
  panelBgImage?: string;
  isDarkBanner?: boolean;
  ctaBg?: string;
  ctaTextColor?: string;
  bannerScrimDesktop?: string;
  bannerScrimMobile?: string;
  bannerFadeTop?: string;
  badgePositionDesktop?: string;
  picks: OccasionPick[];
  ctaLabel: string;
  badge: string;
  categoryFilter: CategoryId;
}

// Single editable data array preserving existing Giftora occasion images
export const OCCASION_SPOTLIGHT_DATA: OccasionSpotlightItem[] = [
  {
    id: 'birthday',
    number: '01',
    title: 'Birthday',
    tagline: 'Make it Special',
    description:
      'Cakes, balloons and joyful gift hampers to make the day unforgettable.',
    tag: 'Most gifted',
    desktopThumb: occasionThumbBirthday,
    desktopThumbAlt: 'Elegant birthday cake with lit golden candles',
    accent: '#A81F4C',
    bg: '#095A4C',
    mobilePanelBg: '#0B4A3C',
    mobileTopBg: '#12705B',
    mobileAccent: '#A31F4B',
    mobileCtaTextColor: '#FFFFFF',
    mobileTint: '#D2EAE0',
    mobileTagTextColor: '#A31F4B',
    mobilePickIconColor: '#A31F4B',
    mobilePickIconBg: '#E7F3EE',
    mobileFeatures: ['Free message card', 'Same-day'],
    photo: '/src/assets/images/category_celebration_cake_1797684392463.webp',
    alt: 'Chocolate cherry birthday cake on a white pedestal beside pink flowers, mint gift boxes with peach ribbons, and bunting flags on an emerald green background',
    panelBgImage:
      '/assets/aistudio/Gemini_Generated_Image_5f6514a756ac9452_b71d9e79.webp',
    isDarkBanner: true,
    picks: [
      { name: 'Rose Drip Cake', price: '₹899', icon: 'cake', thumbBg: '#FFE3EC' },
      { name: 'Balloon Hamper', price: '₹1,199', icon: 'balloon', thumbBg: '#F0E3F7' },
      { name: 'Teddy + Card', price: '₹649', icon: 'teddy', thumbBg: '#FFF0D2' },
    ],
    ctaLabel: 'Shop Birthday Gifts',
    badge: 'From ₹499',
    categoryFilter: 'cakes',
  },
  {
    id: 'anniversary',
    number: '02',
    title: 'Anniversary',
    tagline: 'Celebrate Together',
    description:
      'Romantic bouquets and keepsake gifts that say it all without a word.',
    tag: 'Romantic picks',
    desktopThumb: occasionThumbAnniversary,
    desktopThumbAlt: 'Golden wedding rings with romantic heart accents',
    accent: '#8C1D3F',
    ctaBg: '#DFAD4B',
    ctaTextColor: '#2A0712',
    bg: '#5B1829',
    mobilePanelBg: '#3F2257',
    mobileTopBg: '#5A3380',
    mobileAccent: '#D6457F',
    mobileCtaTextColor: '#FFFFFF',
    mobileTint: '#E6D8F2',
    mobileTagTextColor: '#B52F67',
    mobilePickIconColor: '#B02F68',
    mobilePickIconBg: '#F1E8F8',
    mobileFeatures: ['Free message card', 'Same-day'],
    photo: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    alt: 'Two-tier blush and cream floral anniversary cake on a white pedestal beside red and pink roses, champagne flutes, crimson gift boxes with gold satin ribbons, a velvet ring box, and gold bunting flags on a deep burgundy background',
    panelBgImage:
      '/assets/aistudio/clean_watermark-removed-Gemini_Generated_Image_8ba1755d7777d5b3_3dd66e89.webp',
    isDarkBanner: true,
    bannerScrimDesktop:
      'bg-gradient-to-r from-[#340916]/86 via-[#340916]/50 via-[45%] to-transparent to-[66%]',
    bannerScrimMobile:
      'bg-gradient-to-b from-[#3A0A18]/82 via-[#521426]/72 to-[#5B1829]',
    bannerFadeTop:
      'bg-gradient-to-b from-[#5B1829] via-[#5B1829]/55 to-transparent',
    badgePositionDesktop: 'right-[33%] xl:right-[36%]',
    picks: [
      { name: 'Peony Bouquet', price: '₹1,299', icon: 'bouquet', thumbBg: '#FFE3EC' },
      { name: 'Keepsake Frame', price: '₹799', icon: 'frame', thumbBg: '#F0E3F7' },
      { name: 'Choco Heart Box', price: '₹699', icon: 'heartbox', thumbBg: '#FBE6D3' },
    ],
    ctaLabel: 'Shop Anniversary Gifts',
    badge: 'From ₹699',
    categoryFilter: 'bouquets',
  },
  {
    id: 'wedding',
    number: '03',
    title: 'Wedding',
    tagline: 'A New Beginning',
    description:
      'Luxury hampers and bespoke mementos for the couple and their families.',
    tag: 'Most loved',
    desktopThumb: occasionThumbWedding,
    desktopThumbAlt: 'Romantic Indian wedding couple portrait',
    desktopThumbObjectPosition: 'object-[center_20%]',
    accent: '#8B2618',
    ctaBg: '#E6A832',
    ctaTextColor: '#2B0D08',
    bg: '#521E18',
    mobilePanelBg: '#5C2A14',
    mobileTopBg: '#84401F',
    mobileAccent: '#C9973F',
    mobileCtaTextColor: '#2A1408',
    mobileTint: '#F3DFCF',
    mobileIsLightAccent: true,
    mobileTagTextColor: '#5C2A14',
    mobilePickIconColor: '#8A5A12',
    mobilePickIconBg: '#F8ECE2',
    mobileFeatures: ['Free message card', 'Same-day'],
    photo: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    alt: 'Brass platter of traditional sweets beside glowing diyas, a brass vase of marigolds and red roses, a wicker dry-fruit hamper with gold ribbon, brocade potli bag, hanging lanterns, and marigold garlands on a deep mahogany background',
    panelBgImage:
      '/assets/aistudio/Gemini_Generated_Image_566e172ec0c6c781_42637e81.webp',
    isDarkBanner: true,
    bannerScrimDesktop:
      'bg-gradient-to-r from-[#2D0D09]/86 via-[#2D0D09]/50 via-[45%] to-transparent to-[66%]',
    bannerScrimMobile:
      'bg-gradient-to-b from-[#33100B]/82 via-[#491A14]/72 to-[#521E18]',
    bannerFadeTop:
      'bg-gradient-to-b from-[#521E18] via-[#521E18]/55 to-transparent',
    badgePositionDesktop: 'right-[33%] xl:right-[36%]',
    picks: [
      { name: 'Luxury Hamper', price: '₹2,499', icon: 'hamper', thumbBg: '#FFF0D2' },
      { name: 'Engraved Memento', price: '₹1,499', icon: 'ring', thumbBg: '#FBE6D3' },
      { name: 'Floral Arrangement', price: '₹1,899', icon: 'vase', thumbBg: '#FFE3EC' },
    ],
    ctaLabel: 'Shop Wedding Gifts',
    badge: 'From ₹1,499',
    categoryFilter: 'personalized-gifts',
  },
  {
    id: 'festivals',
    number: '04',
    title: 'Festivals',
    tagline: 'Spread Happiness',
    description:
      'Gourmet sweets, chocolates and living gifts to share the festive joy.',
    tag: 'Festive special',
    desktopThumb: occasionThumbFestivals,
    desktopThumbAlt: 'Festive Indian diyas with warm golden lighting and marigolds',
    accent: '#82222A',
    ctaBg: '#E8C98E',
    ctaTextColor: '#2B0A0D',
    bg: '#5B1F23',
    mobilePanelBg: '#5E1030',
    mobileTopBg: '#8C1C45',
    mobileAccent: '#E6C27A',
    mobileCtaTextColor: '#3A0F20',
    mobileTint: '#F5D5DD',
    mobileIsLightAccent: true,
    mobileTagTextColor: '#5E1030',
    mobilePickIconColor: '#8C1C45',
    mobilePickIconBg: '#FBECEF',
    mobileFeatures: ['Free message card', 'Same-day'],
    photo: '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
    alt: 'Two-tier ivory floral cake with gold leaf beside blush and ivory roses, champagne flutes, an embossed ivory gift chest with gold ribbon, an open velvet box with two gold rings, and lace bunting on a deep mahogany background',
    panelBgImage:
      '/assets/aistudio/Gemini_Generated_Image_ce06e6962dd75030_08691d9e.webp',
    isDarkBanner: true,
    bannerScrimDesktop:
      'bg-gradient-to-r from-[#310D10]/86 via-[#310D10]/50 via-[45%] to-transparent to-[66%]',
    bannerScrimMobile:
      'bg-gradient-to-b from-[#360F12]/82 via-[#4F1A1E]/72 to-[#5B1F23]',
    bannerFadeTop:
      'bg-gradient-to-b from-[#5B1F23] via-[#5B1F23]/55 to-transparent',
    badgePositionDesktop: 'right-[33%] xl:right-[36%]',
    picks: [
      { name: 'Gourmet Sweets Box', price: '₹799', icon: 'cloche', thumbBg: '#FFF0D2' },
      { name: 'Choco Collection', price: '₹999', icon: 'chocbar', thumbBg: '#FBE6D3' },
      { name: 'Lucky Plant Gift', price: '₹599', icon: 'plant', thumbBg: '#E3F3E4' },
    ],
    ctaLabel: 'Shop Festive Gifts',
    badge: 'From ₹599',
    categoryFilter: 'chocolates',
  },
];

const renderOccasionIcon = (id: string, className: string, size = 22) => {
  switch (id) {
    case 'birthday':
      return <Cake className={className} strokeWidth={1.75} />;
    case 'anniversary':
      return <Flower2 className={className} strokeWidth={1.75} />;
    case 'wedding':
      return <Gem className={className} strokeWidth={1.75} />;
    default:
      return <DiyaIcon size={size} className={`diya-icon ${className}`} />;
  }
};

export const OccasionSection: React.FC = () => {
  const { navigateTo, products, addToCart } = useEcommerce();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isContentVisible, setIsContentVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const desktopTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);

  const activeOccasion = OCCASION_SPOTLIGHT_DATA[activeIndex];

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Clean up any pending cross-fade timer
  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, []);



  const switchToIndex = useCallback(
    (nextIndex: number, fromUser: boolean) => {
      const normalized =
        (nextIndex + OCCASION_SPOTLIGHT_DATA.length) %
        OCCASION_SPOTLIGHT_DATA.length;
      if (fromUser) setUserInteracted(true);
      if (normalized === activeIndex) return;

      if (reducedMotion) {
        setActiveIndex(normalized);
        setIsContentVisible(true);
        return;
      }

      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
      setIsContentVisible(false);
      swapTimerRef.current = window.setTimeout(() => {
        setActiveIndex(normalized);
        setIsContentVisible(true);
      }, 150);
    },
    [activeIndex, reducedMotion]
  );

  // Optional auto-rotate every 6s; pauses on hover/focus/touch; stops after user interacts once
  useEffect(() => {
    if (reducedMotion || isPaused || userInteracted) return;
    const interval = window.setInterval(() => {
      switchToIndex(activeIndex + 1, false);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [activeIndex, isPaused, userInteracted, reducedMotion, switchToIndex]);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    isMobile: boolean
  ) => {
    const refs = isMobile ? mobileTabRefs : desktopTabRefs;
    const count = OCCASION_SPOTLIGHT_DATA.length;
    let targetIdx: number | null = null;

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      targetIdx = (idx + 1) % count;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      targetIdx = (idx - 1 + count) % count;
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = count - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      switchToIndex(idx, true);
      return;
    }

    if (targetIdx !== null) {
      e.preventDefault();
      switchToIndex(targetIdx, true);
      refs.current[targetIdx]?.focus();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    // Ignore touches starting inside the horizontal picks scroller so swiping cards doesn't change occasions
    if ((e.target as HTMLElement).closest('[data-picks-scroll="true"]')) {
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      return;
    }
    setIsPaused(true);
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(false);
    if (touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Trigger swipe only when horizontal gesture clearly dominates vertical scroll (50px threshold)
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        switchToIndex(activeIndex + 1, true);
      } else {
        switchToIndex(activeIndex - 1, true);
      }
    }
  };

  const handleNavigateOccasion = (occ: OccasionSpotlightItem) => {
    setUserInteracted(true);
    navigateTo('category', { categoryId: occ.categoryFilter });
  };

  const findMatchingProduct = (
    pickName: string,
    categoryFilter: CategoryId
  ): Product | undefined => {
    const normalized = pickName.toLowerCase();
    const byName = products.find(
      (p) =>
        p.inStock &&
        (p.name.toLowerCase().includes(normalized) ||
          normalized.includes(p.name.toLowerCase()))
    );
    if (byName) return byName;
    return undefined;
  };

  const handleMobilePickAdd = (
    e: React.MouseEvent<HTMLButtonElement>,
    occ: OccasionSpotlightItem,
    pick: OccasionPick
  ) => {
    e.stopPropagation();
    setUserInteracted(true);
    const match = findMatchingProduct(pick.name, occ.categoryFilter);
    if (match) {
      addToCart(match, 1);
    } else {
      navigateTo('category', { categoryId: occ.categoryFilter });
    }
  };

  return (
    <section
      aria-label="Shop by Occasion"
      className="relative py-12 md:py-16 lg:py-24 pb-16 md:pb-28 bg-mesh-soft overflow-x-hidden overflow-y-hidden"
    >
      <div className="max-w-6xl xl:max-w-[1280px] mx-auto md:px-6 lg:px-8 relative z-10 min-w-0">
        {/* Centered Section Header */}
        <Reveal
          variant="up"
          className="relative text-center max-w-2xl mx-auto mb-4 md:mb-11 px-4 md:px-0 min-w-0"
        >
          <div aria-hidden="true" className="pointer-events-none absolute -top-8 left-1/2 -translate-x-[65%] w-48 h-48 rounded-full bg-[#F9D3DC] blur-3xl opacity-40 -z-10" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-4 left-1/2 -translate-x-[15%] w-44 h-44 rounded-full bg-[#FCE1C8] blur-3xl opacity-40 -z-10" />
          <h2 className="font-serif text-[25px] md:text-4xl font-bold text-[#2A1418] leading-tight">
            Shop by Occasion
          </h2>
          <p className="md:hidden text-[#5C3D3A] text-[12.5px] font-medium font-sans mt-1.5">
            Pick a moment, we&apos;ll find the perfect gift.
          </p>
          <p className="hidden md:block text-[#463C49] md:text-base font-sans mt-2">
            Pick a moment, we&apos;ll show you the perfect gifts.
          </p>
        </Reveal>

        {/* Interactive Occasion Spotlight */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          className="md:grid md:grid-cols-[220px_1fr] lg:grid-cols-[276px_1fr] xl:grid-cols-[316px_1fr] md:gap-4 xl:gap-5 md:items-stretch"
        >
          {/* Mobile 4-Column Circular Icon Tabs (< md, no horizontal scrolling) */}
          <Reveal variant="up" delay={60} className="md:hidden">
          <div
            role="tablist"
            aria-label="Gift occasions"
            className="grid grid-cols-4 gap-1.5 mt-4 px-4 mb-4 min-w-0"
          >
            {OCCASION_SPOTLIGHT_DATA.map((occ, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={occ.id}
                  id={`occasion-tab-mobile-${occ.id}`}
                  ref={(el) => {
                    mobileTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`occasion-panel-mobile-${occ.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => switchToIndex(idx, true)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx, true)}
                  className={`min-w-0 min-h-[44px] flex flex-col items-center gap-1.5 py-1 rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1C45] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9F3] ${
                    occ.id === 'festivals' ? 'diya-tab' : ''
                  } ${occ.id === 'festivals' && isActive ? 'tab-active' : ''}`}
                >
                  <span
                    style={
                      isActive ? { backgroundColor: occ.mobilePanelBg } : undefined
                    }
                    className={`w-[50px] h-[50px] shrink-0 rounded-full flex items-center justify-center transition-all duration-300 motion-reduce:transition-none ${
                      isActive
                        ? 'text-white ring-2 ring-[#E6C27A] ring-offset-2 ring-offset-[#FFF9F3] shadow-md'
                        : `bg-white border border-[#F0D0DA] ${
                            occ.id === 'festivals'
                              ? 'text-[#A31F4B]'
                              : 'text-[#8C1C45]'
                          }`
                    }`}
                  >
                    {renderOccasionIcon(occ.id, 'w-[22px] h-[22px]', 22)}
                  </span>
                  <span
                    className={`block w-full text-center text-[11px] leading-tight truncate transition-colors duration-300 motion-reduce:transition-none ${
                      isActive
                        ? 'text-[#2A1418] font-semibold'
                        : 'text-[#5C3D3A] font-medium'
                    }`}
                  >
                    {occ.title}
                  </span>
                </button>
              );
            })}
          </div>
          </Reveal>

          {/* Mobile Spotlight Panel (< md) */}
          <Reveal variant="scale" delay={110} className="md:hidden">
          <div
            id={`occasion-panel-mobile-${activeOccasion.id}`}
            role="tabpanel"
            aria-labelledby={`occasion-tab-mobile-${activeOccasion.id}`}
            style={{ backgroundColor: activeOccasion.mobilePanelBg }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="mx-4 w-auto min-w-0 rounded-[26px] overflow-hidden transition-colors duration-500 motion-reduce:transition-none shadow-[0_14px_34px_rgba(42,20,24,0.16)]"
          >
            {/* a) Photo Header */}
            <div className="relative h-[150px] w-full overflow-hidden">
              {OCCASION_SPOTLIGHT_DATA.map((occ, idx) => (
                <OptimizedImage
                  key={occ.id}
                  src={occ.panelBgImage ?? occ.photo}
                  alt={occ.alt}
                  priority={idx === activeIndex}
                  disableFade
                  sizes="100vw"
                  aria-hidden={idx !== activeIndex}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 motion-reduce:transition-none ${
                    idx === activeIndex
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                />
              ))}

              {/* Subtle top vignette for crisp white tag contrast + bottom blend into panel color */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(to bottom, transparent 35%, ${activeOccasion.mobilePanelBg} 100%)`,
                }}
              />

              {/* Top-left tag pill */}
              <span
                style={{ color: activeOccasion.mobileTagTextColor }}
                className={`absolute top-3 left-3 z-10 bg-white text-[10px] font-medium uppercase tracking-wide rounded-full px-2.5 py-1 shadow-sm transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
                  isContentVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                }`}
              >
                {activeOccasion.tag}
              </span>

              {/* Bottom-left occasion title */}
              <h3
                className={`absolute left-3.5 bottom-2 z-10 font-serif text-[27px] min-[360px]:text-[32px] leading-none text-white font-semibold drop-shadow-sm transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
                  isContentVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                }`}
              >
                {activeOccasion.title}
              </h3>

              {/* Bottom-right gold price sticker */}
              <div
                className={`absolute right-3 bottom-2.5 z-10 bg-[#E6C27A] text-[#3A2A06] text-[10.5px] font-medium rounded-full px-2.5 py-1.5 -rotate-[4deg] shadow-md transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
                  isContentVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                }`}
              >
                {activeOccasion.badge}
              </div>
            </div>

            {/* b) Content Body */}
            <div
              className={`px-3.5 pb-4 pt-1 min-w-0 transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
                isContentVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2'
              }`}
            >
              {/* Description */}
              <p
                style={{ color: activeOccasion.mobileTint }}
                className="text-[12.5px] leading-relaxed"
              >
                {activeOccasion.description}
              </p>

              {/* Feature chips row */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {activeOccasion.mobileFeatures.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1 bg-white/15 border border-white/30 text-[10px] text-white rounded-full px-2.5 py-1"
                  >
                    <Check className="w-3 h-3 shrink-0" strokeWidth={2.2} />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>

              {/* Popular Picks label */}
              <span
                style={{ color: activeOccasion.mobileTint }}
                className="block text-[10px] tracking-[0.15em] font-medium uppercase mt-3.5 mb-2"
              >
                Popular Picks
              </span>

              {/* Swipeable Picks aligned with panel padding + right edge fade */}
              <div className="relative -mx-3.5">
                <div
                  data-picks-scroll="true"
                  className="flex gap-2 overflow-x-auto pl-3.5 pr-6 snap-x snap-mandatory scroll-px-3.5 no-scrollbar pb-0.5"
                >
                  {activeOccasion.picks.map((pick) => {
                    const matchedProduct = findMatchingProduct(
                      pick.name,
                      activeOccasion.categoryFilter
                    );
                    const iconColor = activeOccasion.mobilePickIconColor;
                    return (
                      <div
                        key={pick.name}
                        role="group"
                        aria-label={pick.name}
                        onClick={() => {
                          setUserInteracted(true);
                          if (matchedProduct) {
                            navigateTo('product', {
                              productId: matchedProduct.id,
                            });
                          } else {
                            navigateTo('category', {
                              categoryId: activeOccasion.categoryFilter,
                            });
                          }
                        }}
                        className="group shrink-0 w-[112px] snap-start bg-white rounded-2xl p-2 relative flex flex-col min-w-0 shadow-sm cursor-pointer"
                      >
                        <div
                          style={{
                            backgroundColor: pick.thumbBg,
                          }}
                          className="h-[62px] w-full rounded-xl overflow-hidden flex items-center justify-center mb-1.5"
                        >
                          {matchedProduct?.image ? (
                            <OptimizedImage
                              src={matchedProduct.image}
                              alt={pick.name}
                              sizes="112px"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <PickIcon
                              name={pick.icon}
                              size={30}
                              color={iconColor}
                              className="w-[28px] h-[28px] min-[360px]:w-[30px] min-[360px]:h-[30px] md:w-[34px] md:h-[34px] transition-transform duration-200 group-hover:scale-[1.08] group-active:scale-[1.08] motion-reduce:transition-none motion-reduce:transform-none"
                            />
                          )}
                        </div>

                        <p className="text-[11px] font-medium text-[#2A1418] leading-tight line-clamp-2 h-7">
                          {pick.name}
                        </p>

                        <div className="mt-1 flex items-center justify-between gap-1">
                          <span
                            style={{ color: iconColor }}
                            className="text-[12.5px] font-medium tabular-nums truncate"
                          >
                            {pick.price}
                          </span>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleMobilePickAdd(e, activeOccasion, pick)
                            }
                            aria-label={`Add ${pick.name}`}
                            style={{
                              backgroundColor: activeOccasion.mobileAccent,
                              color: activeOccasion.mobileCtaTextColor,
                            }}
                            className="relative z-10 w-6 h-6 shrink-0 rounded-full flex items-center justify-center shadow-xs transition-transform active:scale-95 cursor-pointer before:content-[''] before:absolute before:-inset-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1C45] focus-visible:ring-offset-1"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right edge fade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 bottom-0 w-6"
                  style={{
                    background: `linear-gradient(to right, transparent, ${activeOccasion.mobilePanelBg})`,
                  }}
                />
              </div>

              {/* CTA Button */}
              <button
                type="button"
                onClick={() => handleNavigateOccasion(activeOccasion)}
                style={{
                  backgroundColor: activeOccasion.mobileAccent,
                  color: activeOccasion.mobileCtaTextColor,
                }}
                className="w-full h-[46px] rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 shadow-lg mt-3.5 transition-opacity hover:opacity-95 active:scale-[0.99] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              >
                <span>{activeOccasion.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              {/* Same-day cutoff note */}
              <div
                style={{ color: activeOccasion.mobileTint }}
                className="mt-2.5 flex items-center justify-center gap-1.5 text-[11.5px]"
              >
                <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                <span>Order by 6 PM for same-day delivery</span>
              </div>
            </div>
          </div>
          </Reveal>

          {/* Mobile Pagination Dots (< md) */}
          <div className="md:hidden mt-3 flex gap-1.5 justify-center items-center">
            {OCCASION_SPOTLIGHT_DATA.map((occ, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={occ.id}
                  type="button"
                  aria-label={`Show ${occ.title} occasion`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => switchToIndex(idx, true)}
                  className="min-w-[28px] min-h-[44px] flex items-center justify-center cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1C45]"
                >
                  <span
                    style={
                      isActive
                        ? { backgroundColor: activeOccasion.mobileAccent }
                        : undefined
                    }
                    className={`block h-[6px] rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isActive ? 'w-[18px]' : 'w-[6px] bg-[#E5C8D0]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Desktop Vertical Gift-Tag Tabs (>= md) */}
          <Reveal variant="left" delay={60} className="hidden md:flex flex-col">
          <div
            role="tablist"
            aria-label="Gift occasions"
            aria-orientation="vertical"
            className="flex-1 flex flex-col gap-3 justify-between"
          >
            {OCCASION_SPOTLIGHT_DATA.map((occ, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={occ.id}
                  ref={(el) => {
                    desktopTabRefs.current[idx] = el;
                  }}
                  id={`occasion-tab-${occ.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`occasion-panel-${occ.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => switchToIndex(idx, true)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx, false)}
                  className={`group flex-1 flex items-center gap-3.5 rounded-2xl border px-4 py-3 lg:px-3 xl:px-3.5 lg:py-2.5 text-left transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none hover:translate-x-1 lg:hover:translate-x-0.5 lg:hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C] focus-visible:ring-offset-2 ${
                    isActive
                      ? 'bg-[#A81F4C] border-[#A81F4C] text-white shadow-[0_8px_24px_rgba(140,28,69,0.22)] lg:bg-gradient-to-br lg:from-[#A81F4C] lg:to-[#8C1C45] lg:shadow-[0_10px_26px_rgba(140,28,69,0.28)]'
                      : 'bg-white border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] text-[#2A1418] hover:border-[#8C1C45]/40 hover:shadow-[0_12px_32px_rgba(140,28,69,0.12)] lg:hover:border-[#C97B93] lg:hover:shadow-[0_12px_30px_rgba(140,28,69,0.14)]'
                  }`}
                >
                  {/* Tablet (md to lg) original gift-tag layout — unchanged */}
                  <div className="flex items-center gap-3.5 min-w-0 lg:hidden">
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full border-[1.5px] shrink-0 transition-colors ${
                        isActive ? 'border-white' : 'border-pink-300'
                      }`}
                    />
                    <div className="min-w-0">
                      <span
                        className={`block text-[10px] font-medium tracking-widest leading-none mb-1 ${
                          isActive ? 'text-pink-100' : 'text-[#463C49]'
                        }`}
                      >
                        {occ.number}
                      </span>
                      <span className="block font-serif text-lg font-bold leading-tight truncate">
                        {occ.title}
                      </span>
                    </div>
                  </div>

                  {/* Desktop (lg+) enhanced photo thumbnail + tagline + circular arrow layout */}
                  <div className="hidden lg:flex items-center gap-2.5 xl:gap-3.5 w-full min-w-0">
                    <div
                      className={`w-12 h-12 xl:w-[66px] xl:h-[66px] rounded-xl overflow-hidden shrink-0 shadow-sm ring-1 transition-all duration-300 ${
                        isActive ? 'ring-white/35' : 'ring-[#F3DDD8]'
                      }`}
                    >
                      <OptimizedImage
                        src={occ.desktopThumb}
                        alt={occ.desktopThumbAlt}
                        sizes="66px"
                        disableSrcSet
                        className={`w-full h-full object-cover ${
                          occ.desktopThumbObjectPosition ?? 'object-center'
                        } transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <span
                        className={`block font-serif text-[16px] xl:text-[18.5px] font-bold leading-tight truncate ${
                          isActive ? 'text-white' : 'text-[#2A1418]'
                        }`}
                      >
                        {occ.title}
                      </span>
                      <span
                        className={`block text-[11px] xl:text-[12.5px] font-sans font-medium leading-snug mt-0.5 truncate ${
                          isActive ? 'text-pink-100' : 'text-[#5C3D3A]'
                        }`}
                      >
                        {occ.tagline}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 xl:w-9 xl:h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:transform-none ${
                        isActive
                          ? 'bg-white text-[#8C1C45] shadow-sm'
                          : 'bg-[#FAF0F2] text-[#8C1C45] border border-[#F0D0DA] group-hover:bg-[#8C1C45] group-hover:text-white group-hover:border-[#8C1C45]'
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          </Reveal>

          {/* Spotlight Panel (Single accessible tabpanel; responsive stacked mobile / side-by-side desktop) */}
          <Reveal variant="right" delay={120} className="hidden md:flex">
          <div
            id={`occasion-panel-${activeOccasion.id}`}
            role="tabpanel"
            aria-labelledby={`occasion-tab-${activeOccasion.id}`}
            style={{ backgroundColor: activeOccasion.bg }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`flex w-full relative mx-4 md:mx-0 rounded-3xl p-5 md:p-7 min-h-[320px] transition-colors duration-500 motion-reduce:transition-none shadow-sm overflow-hidden ${
              activeOccasion.isDarkBanner
                ? 'flex-col-reverse gap-5 lg:flex-row-reverse lg:gap-7'
                : activeOccasion.panelBgImage
                  ? 'flex-col gap-5 lg:flex-row-reverse lg:gap-7'
                  : 'flex-col gap-5 md:flex-row-reverse md:gap-7'
            }`}
          >
            {/* Full-bleed dark emerald banner background (Birthday - desktop) */}
            {activeOccasion.panelBgImage && activeOccasion.isDarkBanner && (
              <>
                {/* Desktop full-bleed panoramic banner */}
                <div
                  aria-hidden="true"
                  className={`hidden lg:block pointer-events-none select-none absolute inset-0 overflow-hidden rounded-3xl transition-opacity duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <OptimizedImage
                    src={activeOccasion.panelBgImage}
                    alt=""
                    disableFade
                    sizes="(max-width: 1023px) 100vw, 60vw"
                    className="absolute inset-0 w-full h-full object-cover object-[78%_center]"
                  />
                  {/* Scrim so text stays crisp over the left side without washing out the cake & flowers */}
                  <div
                    className={`absolute inset-0 ${
                      activeOccasion.bannerScrimDesktop ??
                      'bg-gradient-to-r from-[#05332A]/85 via-[#05332A]/48 via-[45%] to-transparent to-[66%]'
                    }`}
                  />
                </div>

                {/* Mobile & tablet subtle patterned backdrop behind text area */}
                <div
                  aria-hidden="true"
                  className={`lg:hidden pointer-events-none select-none absolute inset-0 overflow-hidden rounded-3xl transition-opacity duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <OptimizedImage
                    src={activeOccasion.panelBgImage}
                    alt=""
                    disableFade
                    sizes="100vw"
                    className="absolute inset-0 w-full h-full object-cover object-left-top opacity-70"
                  />
                  <div
                    className={`absolute inset-0 ${
                      activeOccasion.bannerScrimMobile ??
                      'bg-gradient-to-b from-[#063A30]/82 via-[#095346]/72 to-[#095A4C]'
                    }`}
                  />
                </div>
              </>
            )}

            {/* Desktop full-bleed transparent cutout background (Anniversary, Wedding, Festivals) */}
            {activeOccasion.panelBgImage && !activeOccasion.isDarkBanner && (
              <div
                aria-hidden="true"
                className={`hidden lg:block pointer-events-none select-none absolute inset-0 overflow-hidden rounded-3xl transition-opacity duration-500 motion-reduce:transition-none ${
                  isContentVisible ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <OptimizedImage
                  src={activeOccasion.panelBgImage}
                  alt=""
                  disableFade
                  sizes="60vw"
                  className="absolute bottom-0 right-0 h-[88%] xl:h-[102%] w-auto max-w-none object-contain object-right-bottom"
                />
              </div>
            )}

            {/* IMAGE SIDE */}
            {activeOccasion.panelBgImage && activeOccasion.isDarkBanner ? (
              <div className="lg:hidden relative -mx-5 -mb-5 md:-mx-7 md:-mb-7 h-[215px] sm:h-[250px] md:h-[275px] shrink-0 overflow-hidden rounded-b-3xl">
                <OptimizedImage
                  src={activeOccasion.panelBgImage}
                  alt={activeOccasion.alt}
                  disableFade
                  sizes="100vw"
                  className={`absolute right-0 bottom-0 h-full w-auto max-w-none transition-all duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                  }`}
                />
                {/* Soft top edge blend so image flows seamlessly from the dark text zone */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-10 ${
                    activeOccasion.bannerFadeTop ??
                    'bg-gradient-to-b from-[#095A4C] via-[#095A4C]/55 to-transparent'
                  }`}
                />
                <div
                  style={{
                    backgroundColor: activeOccasion.ctaBg ?? activeOccasion.accent,
                    color: activeOccasion.ctaTextColor ?? '#FFFFFF',
                  }}
                  className={`absolute left-4 bottom-4 z-10 w-[62px] h-[62px] rounded-full text-[10px] font-semibold flex items-center justify-center text-center leading-tight px-1.5 -rotate-12 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                  }`}
                >
                  {activeOccasion.badge}
                </div>
              </div>
            ) : activeOccasion.panelBgImage ? (
              <div className="lg:hidden relative w-full h-48 sm:h-56 md:h-64 -mt-1 shrink-0">
                <div className="w-full h-full overflow-hidden">
                  <OptimizedImage
                    src={activeOccasion.panelBgImage}
                    alt={activeOccasion.alt}
                    disableFade
                    sizes="100vw"
                    className={`w-full h-full object-cover object-[86%_bottom] md:object-[88%_bottom] transition-all duration-500 motion-reduce:transition-none ${
                      isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                    }`}
                  />
                </div>
                <div
                  style={{ backgroundColor: activeOccasion.accent }}
                  className={`absolute left-1 md:left-4 bottom-2 z-10 w-[64px] h-[64px] rounded-full text-white text-[10px] font-medium flex items-center justify-center text-center leading-tight px-1.5 -rotate-12 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                  }`}
                >
                  {activeOccasion.badge}
                </div>
              </div>
            ) : (
              <div className="w-44 h-56 mx-auto md:mx-0 md:h-auto md:w-44 lg:w-52 shrink-0 relative">
                <div className="absolute inset-0 rounded-t-full rounded-b-2xl overflow-hidden shadow-md bg-white/60">
                  {OCCASION_SPOTLIGHT_DATA.map((occ, idx) => (
                    <OptimizedImage
                      key={occ.id}
                      src={occ.photo}
                      alt={occ.alt}
                      disableFade
                      sizes="220px"
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 motion-reduce:transition-none motion-reduce:transform-none ${
                        idx === activeIndex
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />
                  ))}
                </div>

                {/* Circular Sticker Badge overlapping bottom-left edge */}
                <div
                  style={{ backgroundColor: activeOccasion.accent }}
                  className={`absolute -left-4 md:-left-5 bottom-3 md:bottom-4 z-10 w-[68px] h-[68px] rounded-full text-white text-[10px] font-medium flex items-center justify-center text-center leading-tight px-1.5 -rotate-12 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
                    isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                  }`}
                >
                  {activeOccasion.badge}
                </div>
              </div>
            )}

            {/* Desktop sticker badge for panoramic background / cutout */}
            {activeOccasion.panelBgImage && (
              <div
                style={{
                  backgroundColor: activeOccasion.ctaBg ?? activeOccasion.accent,
                  color: activeOccasion.ctaTextColor ?? '#FFFFFF',
                }}
                className={`hidden lg:flex absolute bottom-5 ${
                  activeOccasion.isDarkBanner
                    ? (activeOccasion.badgePositionDesktop ?? 'right-[33%] xl:right-[36%]')
                    : 'right-[33%] xl:right-[36%]'
                } z-10 w-[62px] h-[62px] xl:w-[64px] xl:h-[64px] rounded-full text-[10px] font-semibold items-center justify-center text-center leading-tight px-1.5 -rotate-12 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
                  isContentVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                }`}
              >
                {activeOccasion.badge}
              </div>
            )}

            {/* TEXT SIDE */}
            <div
              className={`relative z-10 flex-1 min-w-0 flex flex-col justify-between transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
                activeOccasion.panelBgImage ? 'lg:max-w-[56%] xl:max-w-[52%] lg:mr-auto' : ''
              } ${
                isContentVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2'
              }`}
            >
              <div>
                {/* Tag Pill */}
                <span
                  style={{ color: activeOccasion.accent }}
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                    activeOccasion.isDarkBanner ? 'bg-white shadow-sm' : 'bg-white/75'
                  }`}
                >
                  {activeOccasion.tag}
                </span>

                {/* Title */}
                <h3
                  className={`font-serif text-3xl md:text-4xl font-bold mt-3 leading-tight ${
                    activeOccasion.isDarkBanner
                      ? 'text-white drop-shadow-sm'
                      : 'text-[#1A111C]'
                  }`}
                >
                  {activeOccasion.title}
                </h3>

                {/* Description */}
                <p
                  className={`text-sm mt-2 max-w-xs leading-relaxed font-sans ${
                    activeOccasion.isDarkBanner
                      ? 'text-white/95 font-medium drop-shadow-sm'
                      : 'text-[#261B28]'
                  }`}
                >
                  {activeOccasion.description}
                </p>

                {/* Popular Picks */}
                <div className="mt-5">
                  <span
                    className={`block text-[10px] font-semibold uppercase tracking-[0.15em] mb-2 ${
                      activeOccasion.isDarkBanner ? 'text-white/90' : 'text-[#1A111C]/70'
                    }`}
                  >
                    Popular Picks
                  </span>

                  <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-5 px-5 md:mx-0 md:px-0 md:overflow-visible">
                    {activeOccasion.picks.map((pick) => (
                      <button
                        key={pick.name}
                        type="button"
                        onClick={() => handleNavigateOccasion(activeOccasion)}
                        className="min-w-[130px] md:min-w-0 flex-1 snap-start bg-white rounded-xl p-2.5 lg:p-2 xl:p-2.5 text-left shadow-sm hover:shadow transition-shadow cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C]"
                      >
                        <p className="text-xs lg:text-[11px] xl:text-xs font-semibold text-[#1A111C] truncate">
                          {pick.name}
                        </p>
                        <p
                          style={{ color: activeOccasion.accent }}
                          className="text-xs font-semibold mt-0.5"
                        >
                          {pick.price}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom CTA Row */}
              <div
                className={`mt-5 flex flex-col gap-2.5 ${
                  activeOccasion.panelBgImage
                    ? 'md:flex-row md:items-center md:gap-4 lg:flex-col lg:items-start lg:gap-2.5 xl:flex-row xl:items-center xl:gap-4'
                    : 'md:flex-row md:items-center md:gap-4'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleNavigateOccasion(activeOccasion)}
                  style={{
                    backgroundColor: activeOccasion.ctaBg ?? activeOccasion.accent,
                    color: activeOccasion.ctaTextColor ?? '#FFFFFF',
                  }}
                  className="w-full md:w-auto h-12 md:h-auto md:px-6 md:py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 hover:shadow-lg transition-all cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
                >
                  <span>{activeOccasion.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <span
                  className={`inline-flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium whitespace-nowrap ${
                    activeOccasion.isDarkBanner ? 'text-white/95 drop-shadow-sm' : 'text-[#1A111C]/75'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Same-day delivery</span>
                </span>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </div>

      {/* Soft SVG wave divider before Newsletter section (#FFF9F3) */}
      <div aria-hidden="true" className="absolute bottom-0 inset-x-0 w-full leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-8 md:h-14"
        >
          <path
            d="M0 24C280 56 540 0 820 28C1080 54 1280 12 1440 24V56H0V24Z"
            fill="#FFF9F3"
          />
        </svg>
      </div>
    </section>
  );
};
