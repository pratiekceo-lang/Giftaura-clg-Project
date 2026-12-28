import React from 'react';
import {
  ArrowRight,
  Truck,
  Clock,
  Gift,
  Cake,
  Candy,
  Heart,
  Sprout,
  Flower2,
  type LucideIcon,
} from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { CategoryId } from '../types/ecommerce';
import { Reveal } from './Reveal';
import { OptimizedImage } from './OptimizedImage';
import { getStaggerDelay } from '../utils/motion';

export interface ShopByCategoryItem {
  id: CategoryId;
  name: string;
  subtitle: string;
  image: string;
  objectPosition: string;
  badge?: string;
  href: string;
  alt: string;
  fallbackGradient: string;
  FallbackIcon: LucideIcon;
  gridClasses: string;
  featured?: boolean;
  showArrow: 'always' | 'desktop' | 'never';
}

export const SHOP_BY_CATEGORIES: ShopByCategoryItem[] = [
  {
    id: 'cakes',
    name: 'Cakes',
    subtitle: 'Artisanal & freshly baked',
    image: '/assets/aistudio/Perfect_Chocolate_Cake_Designs_for_Celebrations_93d952fb.webp',
    objectPosition: 'object-[center_36%] md:object-[center_38%]',
    badge: 'Bestseller',
    href: '/category/cakes',
    alt: 'Two-tier chocolate ombre celebration cake decorated with gold leaves and chocolate swirls',
    fallbackGradient: 'from-[#F4DACF] to-[#D3A08E]',
    FallbackIcon: Cake,
    gridClasses: 'col-span-2 h-56 min-[400px]:h-60 md:col-span-2 md:row-span-2 md:h-auto',
    featured: true,
    showArrow: 'never',
  },
  {
    id: 'chocolates',
    name: 'Chocolates',
    subtitle: 'Belgian & Handcrafted',
    image: '/assets/aistudio/download_e4b8e147.webp',
    objectPosition: 'object-[center_54%]',
    href: '/category/chocolates',
    alt: 'Assorted handcrafted dark and milk chocolate truffles with nuts and coffee beans',
    fallbackGradient: 'from-[#B98062] to-[#6E3E26]',
    FallbackIcon: Candy,
    gridClasses: 'col-span-1 h-44 md:col-span-2 md:row-start-1 md:col-start-3 md:h-auto',
    showArrow: 'desktop',
  },
  {
    id: 'teddy-bears',
    name: 'Teddy Bears',
    subtitle: 'Plush & Huggable',
    image: '/assets/aistudio/download__1__8df48498.webp',
    objectPosition: 'object-[center_42%]',
    badge: 'New',
    href: '/category/teddy-bears',
    alt: 'Plush cream teddy bear wearing a burgundy plaid ribbon bow',
    fallbackGradient: 'from-[#EEDFCF] to-[#CDB59C]',
    FallbackIcon: Heart,
    gridClasses: 'col-span-1 h-44 md:col-span-2 md:row-start-1 md:col-start-5 md:h-auto',
    showArrow: 'desktop',
  },
  {
    id: 'live-plants',
    name: 'Live Plants',
    subtitle: 'Green Living',
    image: '/assets/aistudio/The_plant_7228f68d.webp',
    objectPosition: 'object-[center_62%]',
    href: '/category/live-plants',
    alt: 'Fresh indoor green plant in a minimalist white ceramic pot on a wooden table',
    fallbackGradient: 'from-[#A7CBA2] to-[#5E8C5A]',
    FallbackIcon: Sprout,
    gridClasses: 'col-span-1 h-40 md:col-span-1 md:row-start-2 md:col-start-3 md:h-auto',
    showArrow: 'never',
  },
  {
    id: 'bouquets',
    name: 'Bouquets',
    subtitle: 'Handpicked Blooms',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-17_at_7.18.00_PM_26178170.webp',
    objectPosition: 'object-[center_24%]',
    href: '/category/bouquets',
    alt: 'Peach and cream rose bouquet in a burgundy gift bag',
    fallbackGradient: 'from-[#F7E8C0] to-[#E4B96A]',
    FallbackIcon: Flower2,
    gridClasses: 'col-span-1 h-40 md:col-span-1 md:row-start-2 md:col-start-4 md:h-auto',
    showArrow: 'never',
  },
  {
    id: 'personalized-gifts',
    name: 'Personalized Gifts',
    subtitle: 'Engraved & Photo',
    image: '/assets/aistudio/Cute_Food_Gift_Basket_Ideas____c4df5f13.webp',
    objectPosition: 'object-[center_46%]',
    badge: 'Custom',
    href: '/category/personalized-gifts',
    alt: 'Custom gift hamper basket with snacks, mini cake, plush teddy bear, chocolates, flowers, and greeting cards',
    fallbackGradient: 'from-[#F7C3D0] to-[#E58AA5]',
    FallbackIcon: Gift,
    gridClasses: 'col-span-2 h-36 md:col-span-2 md:row-start-2 md:col-start-5 md:h-auto',
    showArrow: 'always',
  },
];

const TRUST_ITEMS = [
  {
    label: 'Free delivery on selected orders',
    Icon: Truck,
  },
  {
    label: 'Same-day gifting available',
    Icon: Clock,
  },
  {
    label: 'Premium gift wrapping',
    Icon: Gift,
  },
];

export const CategoryGrid: React.FC = () => {
  const { navigateTo, products } = useEcommerce();

  const itemCounts = products.reduce<Partial<Record<CategoryId, number>>>(
    (acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <section
      id="categories-section"
      className="relative py-12 md:py-16 lg:py-20 pb-20 md:pb-24 bg-[#FFF9F3] scroll-mt-16 md:scroll-mt-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 mb-7 md:mb-10">
          <Reveal variant="up">
            <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#A81F4C] mb-1.5">
              EXPLORE
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#1A111C] leading-tight">
              Shop by Category
            </h2>
            <p className="text-[#463C49] text-sm md:text-base font-sans mt-1.5">
              Find the perfect gift for every special moment.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="mt-2 inline-flex md:hidden items-center gap-1.5 bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-sm transition-colors cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Reveal>

          <Reveal variant="right" delay={100} className="hidden md:block shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="inline-flex items-center gap-1.5 bg-[#A81F4C] hover:bg-[#82143A] text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-colors cursor-pointer shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>

        {/* Bento Grid: 2 cols mobile, 6x2 bento desktop */}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-6 md:grid-rows-[180px_180px] lg:grid-rows-[200px_200px] md:gap-3 items-stretch">
          {SHOP_BY_CATEGORIES.map((cat, idx) => {
            const count = itemCounts[cat.id] || 0;
            const FallbackIcon = cat.FallbackIcon;
            const isCompactDesktop = cat.id === 'live-plants' || cat.id === 'bouquets';
            const isWideMobile = cat.id === 'personalized-gifts';

            const ariaLabel = count > 0 ? `${cat.name}, ${count} items` : cat.name;

            return (
              <Reveal
                key={cat.id}
                variant={cat.featured ? 'scale' : 'up'}
                delay={cat.featured ? 0 : getStaggerDelay(idx, 65)}
                className={cat.gridClasses}
              >
                <a
                  href={cat.href}
                  aria-label={ariaLabel}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('category', { categoryId: cat.id });
                  }}
                  className="group relative isolate block w-full h-full overflow-hidden rounded-[22px] shadow-[0_8px_22px_rgba(60,20,30,0.14)] transition active:scale-[0.98] md:hover:-translate-y-1 md:hover:shadow-[0_16px_34px_rgba(60,20,30,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:transform-none"
                >
                  {/* Bright, overlay-free photo or pastel gradient fallback */}
                  {cat.image ? (
                    <OptimizedImage
                      src={cat.image}
                      alt={cat.alt}
                      priority={Boolean(cat.featured)}
                      sizes={
                        cat.featured
                          ? '(max-width: 767px) 100vw, 33vw'
                          : '(max-width: 767px) 50vw, 25vw'
                      }
                      className={`absolute inset-0 w-full h-full object-cover ${cat.objectPosition} transition-transform duration-500 ease-out md:group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none`}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-br ${cat.fallbackGradient} flex items-center justify-center pb-14`}
                    >
                      <FallbackIcon
                        className={`${cat.featured ? 'w-20 h-20' : 'w-12 h-12'} text-white/80`}
                        strokeWidth={1.35}
                      />
                    </div>
                  )}

                  {/* Top-left badge (optional) */}
                  {cat.badge && (
                    <span className="absolute top-2 left-2 md:top-3 md:left-3 z-10 inline-flex items-center rounded-full bg-[#A31F4B] px-2 py-0.5 md:px-2.5 md:py-1 text-[9.5px] md:text-[10px] font-semibold text-white shadow-sm">
                      {cat.badge}
                    </span>
                  )}

                  {/* Top-right dynamic items chip (hidden when count is 0) */}
                  {count > 0 && (
                    <span className="absolute top-2 right-2 md:top-3 md:right-3 z-10 inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 md:px-2.5 md:py-1 text-[9.5px] md:text-[10px] font-semibold text-[#5C3D3A] shadow-sm">
                      {count} items
                    </span>
                  )}

                  {/* Bottom Frosted Label Bar */}
                  {cat.featured ? (
                    <div className="absolute left-2 right-2 bottom-2 md:left-3 md:right-3 md:bottom-3 z-10 flex flex-row items-center justify-between gap-2 md:flex-col md:items-start md:gap-0 rounded-[18px] bg-white/95 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur-md px-3.5 py-2.5 md:p-3.5 transition-colors duration-300 md:group-hover:bg-white/92 motion-reduce:transition-none">
                      <div className="min-w-0">
                        <h3 className="font-serif text-[20px] min-[390px]:text-[22px] md:text-[24px] font-semibold text-[#2A1418] leading-tight whitespace-nowrap truncate max-w-full">
                          {cat.name}
                        </h3>
                        <p className="font-sans text-[11px] min-[390px]:text-xs font-medium text-[#5C3D3A] line-clamp-1 mt-0.5">
                          {cat.subtitle}
                        </p>
                      </div>
                      <span className="md:mt-2.5 inline-flex h-9 md:h-auto items-center gap-1.5 rounded-full bg-[#A31F4B] px-3.5 min-[390px]:px-4 md:py-2 text-xs font-semibold text-white shadow-sm shrink-0 whitespace-nowrap transition-colors duration-300 md:group-hover:bg-[#82143A] motion-reduce:transition-none">
                        <span>Shop Cakes</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 md:group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:transform-none" />
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`absolute z-10 flex items-center justify-between gap-2 rounded-2xl bg-white/95 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur-md transition-colors duration-300 md:group-hover:bg-white/92 motion-reduce:transition-none ${
                        isCompactDesktop
                          ? 'left-1.5 right-1.5 bottom-1.5 px-2 min-[390px]:px-2.5 py-1.5 md:left-2.5 md:right-2.5 md:bottom-2.5 md:px-2.5 md:py-2'
                          : isWideMobile
                            ? 'left-2 right-2 bottom-2 px-3 py-2 md:left-3 md:right-3 md:bottom-3 md:px-3.5 md:py-2.5'
                            : 'left-1.5 right-1.5 bottom-1.5 px-2 min-[390px]:px-2.5 py-1.5 md:left-3 md:right-3 md:bottom-3 md:px-3.5 md:py-2.5'
                      }`}
                    >
                      <div className="min-w-0">
                        <h3
                          className={`font-serif font-semibold text-[#2A1418] leading-tight whitespace-nowrap truncate ${
                            isCompactDesktop
                              ? 'text-[13.5px] min-[390px]:text-[14px] md:text-sm'
                              : 'text-[13.5px] min-[390px]:text-[14px] md:text-[15px]'
                          }`}
                        >
                          {cat.name}
                        </h3>
                        <p
                          className={`font-sans font-medium text-[#5C3D3A] line-clamp-1 mt-0.5 ${
                            isCompactDesktop
                              ? 'text-[10px] min-[390px]:text-[10.5px] md:text-[11px]'
                              : isWideMobile
                                ? 'text-[11px]'
                                : 'text-[10px] min-[390px]:text-[10.5px] md:text-[11px]'
                          }`}
                        >
                          {cat.subtitle}
                        </p>
                      </div>

                      {cat.showArrow !== 'never' && (
                        <span
                          aria-hidden="true"
                          className={`${
                            cat.showArrow === 'desktop' ? 'hidden md:flex' : 'flex'
                          } w-[26px] h-[26px] rounded-full bg-[#A31F4B] text-white items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:transform-none`}
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  )}
                </a>
              </Reveal>
            );
          })}
        </div>

        {/* Trust Strip */}
        <Reveal variant="up" delay={120}>
          <div className="mt-4 md:mt-5 flex items-center gap-2.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
            {TRUST_ITEMS.map(({ label, Icon }) => (
              <div
                key={label}
                className="snap-start shrink-0 md:shrink flex items-center gap-2.5 bg-[#FBEBE6] border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] rounded-2xl px-3 py-2.5 md:px-4 md:py-3.5 text-xs md:text-sm font-medium text-[#2A1418] whitespace-nowrap md:whitespace-normal"
              >
                <Icon className="w-4 h-4 text-[#8C1C45] shrink-0" strokeWidth={1.75} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Soft 48px gradient fade into Bestselling (#FFFDFB) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-transparent to-[#FFFDFB]"
      />
    </section>
  );
};
