import React, { useMemo } from 'react';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { getStaggerDelay } from '../utils/motion';
import { useEcommerce } from '../context/EcommerceContext';
import { ArrowRight, RefreshCw, AlertCircle, Package } from 'lucide-react';

export const BestsellingSection: React.FC = () => {
  const { products, productsLoading, productsError, refreshProducts, navigateTo } = useEcommerce();

  const bestsellingProducts = useMemo(() => {
    const bestsellers = products.filter((p) => p.badge === 'Bestseller');
    const others = products.filter((p) => p.badge !== 'Bestseller');
    return [...bestsellers, ...others].slice(0, 8);
  }, [products]);

  return (
    <section id="bestsellers-section" className="relative py-16 lg:py-24 pb-24 lg:pb-28 bg-[#FFFDFB] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="relative flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-10 w-48 h-48 rounded-full bg-[#F9D3DC] blur-3xl opacity-40 -z-10" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-4 left-36 w-40 h-40 rounded-full bg-[#FCE1C8] blur-3xl opacity-40 -z-10" />
          <Reveal variant="up">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2A1418]">
              Bestselling Gifts
            </h2>
            <p className="text-[#463C49] text-sm sm:text-base mt-1 font-sans">
              Customer favorites, made for memorable moments.
            </p>
          </Reveal>

          <Reveal variant="right" delay={90} className="self-start md:self-auto">
            <button
              onClick={() => navigateTo('shop')}
              className="inline-flex items-center gap-2 bg-[#A81F4C] hover:bg-[#82143A] text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-colors cursor-pointer"
            >
              <span>View All Gifts</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>

        {/* Loading State */}
        {productsLoading && products.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square rounded-xl bg-pink-50" />
                <div className="h-3 w-20 bg-pink-50 rounded" />
                <div className="h-5 w-3/4 bg-pink-50 rounded" />
                <div className="h-4 w-1/2 bg-pink-50 rounded" />
              </div>
            ))}
          </div>
        ) : productsError && products.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-red-100 max-w-lg mx-auto space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-[#1A111C]">
              Unable to load gifts
            </h3>
            <p className="text-xs text-[#463C49]">{productsError}</p>
            <button
              onClick={() => refreshProducts()}
              className="inline-flex items-center gap-1.5 bg-[#A81F4C] text-white text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-[#82143A] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        ) : bestsellingProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-pink-100 max-w-md mx-auto space-y-3">
            <Package className="w-8 h-8 text-[#A81F4C] mx-auto" />
            <h3 className="font-serif text-lg font-bold text-[#1A111C]">
              Curated gifts arriving soon
            </h3>
            <p className="text-xs text-[#463C49]">
              Our boutique catalog is being updated with fresh creations. Check back shortly!
            </p>
          </div>
        ) : (
          /* 4-column product grid on desktop, 2-column on mobile */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {bestsellingProducts.map((product, idx) => (
              <Reveal
                key={product.id}
                variant="up"
                delay={getStaggerDelay(idx % 4, 65)}
                className="h-full"
              >
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Soft 48px gradient fade into Shop by Occasion (#FFF9F3) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-transparent to-[#FFF9F3]"
      />
    </section>
  );
};
