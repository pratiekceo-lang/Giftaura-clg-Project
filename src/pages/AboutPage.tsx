import React from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { Sparkles, Heart, Award, ShieldCheck, ArrowRight, Flower2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useEcommerce();

  return (
    <div className="py-12 lg:py-20 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Story Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF0F5] border border-[#F7DDE8] text-[#A81F4C] text-xs font-semibold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 fill-[#A81F4C]" />
            <span>Our Founding Vision</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A111C] leading-tight">
            Crafting Heartfelt Celebrations Since 2021
          </h1>

          <p className="text-[#463C49] text-base sm:text-lg leading-relaxed">
            At Giftora, we believe every special moment deserves more than just an item—it
            deserves a meaningful memory. We blend artisanal patisserie baking, freshly handpicked
            botanicals, and personalized keepsakes into one seamless gifting experience.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center">
              <Flower2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#1A111C]">
              Fresh Floral Artistry
            </h3>
            <p className="text-xs text-[#463C49] leading-relaxed">
              Every stem of rose, hydrangea, and orchid is cut the very morning of delivery,
              transported in temperature-controlled hydration packs to arrive in peak bloom.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F9E5D4] text-[#A24419] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#1A111C]">
              Master Chocolatiers & Bakers
            </h3>
            <p className="text-xs text-[#463C49] leading-relaxed">
              Our celebration cakes and Belgian truffles are prepared in small artisanal batches
              using pure single-origin cocoa butter and natural Bourbon vanilla.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F0E5F5] text-[#6B21A8] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#1A111C]">
              Personalized Touch
            </h3>
            <p className="text-xs text-[#463C49] leading-relaxed">
              From laser-engraved acrylic keepsakes to handwritten calligraphy greeting cards, we
              ensure your personal sentiment shines through on every unwrapping.
            </p>
          </div>
        </div>

        {/* CTA banner */}
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-[#8C1C45] to-[#5E1030] text-white text-center space-y-4 shadow-[0_12px_40px_rgba(140,28,69,0.22)]">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold">
            Make Someone Smile Today
          </h2>
          <p className="text-pink-100 text-sm max-w-lg mx-auto">
            Choose from our curated collection of cakes, chocolates, fresh bouquets, and plush gifts.
          </p>
          <button
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-2 bg-white text-[#1A111C] hover:bg-pink-50 px-8 py-3.5 rounded-full font-semibold text-sm shadow-md transition-all cursor-pointer"
          >
            <span>Explore Boutique</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
