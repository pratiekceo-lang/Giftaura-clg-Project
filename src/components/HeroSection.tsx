import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { OptimizedImage } from './OptimizedImage';
import heroBoutiqueBg from '../assets/images/hero_boutique_lifestyle_1797700580835.webp';

const TRUST_HIGHLIGHTS = [
  'Thoughtful Gifting',
  'Beautifully Curated',
  'Made for Every Occasion',
];

const MOBILE_TRUST_PILLS = [
  'Thoughtful Gifting',
  'Beautifully Curated',
  'Every Occasion',
];

export const HeroSection: React.FC = () => {
  const { navigateTo } = useEcommerce();
  const mobileImgRef = useScrollParallax<HTMLImageElement>(22);
  const desktopImgRef = useScrollParallax<HTMLImageElement>(36);

  const handleExploreCollections = () => {
    const categoriesEl = document.getElementById('categories-section');
    if (categoriesEl) {
      categoriesEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigateTo('shop');
    }
  };

  return (
    <section aria-label="Giftora Featured Hero" className="relative overflow-hidden bg-mesh-hero">
      {/* Mobile Overlaid Hero (< 768px) */}
      <div className="md:hidden">
        <div className="relative w-full h-[400px] min-[400px]:h-[420px] overflow-hidden rounded-b-3xl bg-mesh-hero">
          {/* Full-bleed Hero Photo */}
          <OptimizedImage
            ref={mobileImgRef}
            src={heroBoutiqueBg}
            alt="Luxury curated gift boxes, fresh pink flowers in a ceramic vase, macarons, and a plush teddy bear on a table"
            priority
            decoding="sync"
            disableSrcSet
            className="absolute inset-0 w-full h-full object-cover object-[90%_bottom] will-change-transform"
          />

          {/* Left-to-Right Gradient Scrim (Right 32% stays completely clear) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFF7F9]/95 via-[#FFF7F9]/75 via-[44%] to-transparent to-[68%]"
          />

          {/* Left-Aligned Overlaid Text & Stacked CTAs */}
          <div className="absolute left-4 top-6 w-[58%] max-w-[260px] z-10 text-left">
            <h1 className="hero-float-heading font-serif text-[26px] min-[390px]:text-3xl leading-[1.12] font-medium text-[#1A111C] tracking-tight">
              Make Every Moment Unforgettable.
            </h1>
            <p className="hero-float-body text-[12.5px] leading-relaxed text-[#261B28] mt-2.5 max-w-[162px] min-[390px]:max-w-[175px] font-sans">
              Fresh flowers, cakes and thoughtful surprises for every occasion.
            </p>

            {/* Vertically Stacked CTAs */}
            <div className="hero-rise-cta mt-4 flex flex-col gap-2 max-w-[166px] min-[390px]:max-w-[180px]">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="w-full h-11 rounded-full bg-[#A81F4C] hover:bg-[#82143A] text-white text-[13px] font-medium inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>Shop Gifts</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleExploreCollections}
                className="w-full h-11 rounded-full bg-[#1A111C] hover:bg-[#322335] text-white text-[13px] font-semibold inline-flex items-center justify-center shadow-sm cursor-pointer whitespace-nowrap transition-colors"
              >
                Collections
              </button>
            </div>
          </div>

          {/* Bottom-Left Offer Pill */}
          <span className="hero-float-badge absolute left-4 bottom-3.5 z-10 bg-white text-[#8E2547] text-[11px] font-medium rounded-full px-3 py-1.5 shadow-sm">
            Code GIFTORA10 · 10% off
          </span>
        </div>

        {/* Horizontally Scrollable Trust Chips Below Hero */}
        <div className="hero-rise-trust flex items-center gap-2 px-4 py-3 bg-[#FFF9F3] overflow-x-auto flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MOBILE_TRUST_PILLS.map((pill) => (
            <span
              key={pill}
              className="text-[11px] font-medium bg-[#FBEBE6] border border-[#F3DDD8] text-[#8C1C45] rounded-full px-2.5 py-1 whitespace-nowrap shrink-0 shadow-[0_2px_10px_rgba(140,28,69,0.06)]"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Desktop Hero (>= 768px) */}
      <div className="hidden md:flex relative w-full min-h-[640px] lg:min-h-[690px] xl:min-h-[720px] items-center overflow-hidden bg-mesh-hero">
        {/* Full-bleed background image */}
        <OptimizedImage
          ref={desktopImgRef}
          src="/assets/aistudio/Gemini_Generated_Image_9b87b71c01651084_4f60b2a7.webp"
          alt="Two-tier chocolate ombre cake, potted green plant, handcrafted chocolates, custom gift hamper basket, and plush teddy bear arranged on a sunlit wooden table"
          priority
          decoding="sync"
          disableSrcSet
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        />

        {/* Soft left-side scrim so dark hero text stays crisp while gifts remain vivid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFF9F3]/95 via-[#FFF9F3]/82 via-[38%] to-transparent to-[60%]"
        />

        {/* Left-Aligned Hero Content Container */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="relative max-w-[460px] lg:max-w-[480px] xl:max-w-[540px] flex flex-col items-start text-left space-y-6 md:-mt-14 lg:-mt-16">
            {/* Subtle decorative blurred circles behind heading */}
            <div aria-hidden="true" className="pointer-events-none absolute -top-12 -left-16 w-56 h-56 rounded-full bg-[#F9D3DC] blur-3xl opacity-40 -z-10" />
            <div aria-hidden="true" className="pointer-events-none absolute top-16 left-28 w-44 h-44 rounded-full bg-[#FCE1C8] blur-3xl opacity-40 -z-10" />
            {/* Main Heading */}
            <h1 className="hero-float-heading font-serif text-4xl sm:text-5xl lg:text-[52px] xl:text-[58px] font-bold text-[#1A111C] leading-[1.08] tracking-tight max-w-[440px] xl:max-w-[520px] [text-wrap:balance]">
              Make Every Moment Unforgettable.
            </h1>

            {/* Description */}
            <p className="hero-float-body text-[#261B28] text-base sm:text-lg leading-relaxed max-w-[390px] xl:max-w-[440px] font-sans">
              Discover beautiful gifts, fresh flowers and thoughtful surprises for
              every special occasion.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-rise-cta flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full sm:w-auto pt-1">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="inline-flex items-center justify-center gap-2 bg-[#A81F4C] hover:bg-[#82143A] text-white text-sm sm:text-base font-semibold px-8 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Shop Gifts</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleExploreCollections}
                className="inline-flex items-center justify-center bg-[#1A111C] hover:bg-[#322335] text-white text-sm sm:text-base font-semibold px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Explore Collections</span>
              </button>
            </div>

            {/* 3 Small Trust Highlights */}
            <div className="hero-rise-trust pt-4 border-t border-[#1A111C]/12 w-full max-w-[520px] flex flex-wrap items-center gap-x-2.5 sm:gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium text-[#261B28]">
              {TRUST_HIGHLIGHTS.map((item, idx) => (
                <React.Fragment key={item}>
                  <span className="whitespace-nowrap">{item}</span>
                  {idx < TRUST_HIGHLIGHTS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`text-[#A81F4C]/60 ${idx === 1 ? 'hidden sm:inline' : ''}`}
                    >
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Soft SVG wave divider into Shop by Category (#FFF9F3) */}
      <div aria-hidden="true" className="relative z-10 w-full leading-none -mt-px bg-transparent md:absolute md:bottom-0 md:left-0 md:right-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-8 md:h-14"
        >
          <path
            d="M0 28C240 58 480 2 720 26C960 50 1200 10 1440 30V56H0V28Z"
            fill="#FFF9F3"
          />
        </svg>
      </div>
    </section>
  );
};
