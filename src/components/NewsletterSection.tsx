import React, { useState } from 'react';
import { Mail, CheckCircle2, Gift } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { Reveal } from './Reveal';
import { OptimizedImage } from './OptimizedImage';

const NEWSLETTER_BANNER_IMAGE =
  '/assets/aistudio/Gemini_Generated_Image_76521713519a3842_3be4a7a7.webp';

export const NewsletterSection: React.FC = () => {
  const { applyPromo, showToast } = useEcommerce();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }

    setSubscribed(true);
    applyPromo('GIFTORA10');
    showToast('🎉 You subscribed! Coupon code GIFTORA10 applied for 10% off.');
  };

  return (
    <section className="py-14 lg:py-20 bg-[#FFF9F3]">
      <div className="max-w-7xl mx-auto md:px-6 lg:px-8">
        {/* Mobile Stacked Card (< 768px) */}
        <Reveal variant="scale" className="md:hidden">
        <div
          style={{ background: 'linear-gradient(135deg, #8C1C45, #5E1030)' }}
          className="mx-4 rounded-3xl overflow-hidden text-white border border-[#F3DDD8]/30 shadow-[0_14px_40px_rgba(94,16,48,0.22)]"
        >
          {/* Top Image Area */}
          <div className="relative w-full h-44 overflow-hidden">
            <OptimizedImage
              src={NEWSLETTER_BANNER_IMAGE}
              alt="Curated gift boxes, plush teddy bear, fresh flowers, macarons, and cake"
              sizes="100vw"
              disableSrcSet
              className="w-full h-full object-cover object-center"
            />
            {/* Bottom-only fade into card burgundy gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#7A163B]"
            />
            {/* Centered Pill at bottom of image above the fade */}
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-[11px] font-semibold uppercase tracking-wide">
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <span>Special Welcome Offer</span>
              </div>
            </div>
          </div>

          {/* Bottom Text & Form Area */}
          <div className="px-5 pt-2 pb-6 text-center">
            <h2 className="font-serif text-[26px] font-bold leading-tight text-white">
              Get 10% off your first order
            </h2>

            <p className="text-sm text-pink-100 mt-2 leading-relaxed">
              Join our gifting community for special surprises and exclusive offers.
            </p>

            {subscribed ? (
              <div className="mt-5 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl p-4 flex items-center justify-center gap-2.5 text-white">
                <CheckCircle2 className="w-5 h-5 text-pink-200 shrink-0" />
                <span className="text-xs font-semibold text-left">
                  You are in! Coupon code{' '}
                  <span className="underline decoration-pink-300 font-bold">
                    GIFTORA10
                  </span>{' '}
                  is ready in your cart.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5">
                <div className="relative w-full">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    aria-label="Enter your email address"
                    className="w-full h-12 bg-white text-[#1A111C] placeholder-[#463C49] rounded-full pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/80 shadow-inner"
                  />
                  <Mail className="w-4 h-4 text-[#463C49] absolute left-4 top-4 pointer-events-none" />
                </div>

                <button
                  type="submit"
                  className="w-full mt-2.5 h-12 rounded-full bg-[#1A111C] hover:bg-black text-white font-medium text-sm shadow-md transition-colors cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}

            <p className="text-xs text-pink-300 mt-3 whitespace-nowrap">
              No spam, ever. Unsubscribe anytime.
            </p>
          </div>
        </div>
        </Reveal>

        {/* Desktop Banner (>= 768px — untouched) */}
        <Reveal variant="scale" className="hidden md:block">
        <div
          className="relative overflow-hidden rounded-[32px] text-white p-8 sm:p-12 lg:p-16 border border-[#F3DDD8]/30 shadow-[0_14px_40px_rgba(94,16,48,0.22)]"
          style={{
            backgroundImage: `url('${NEWSLETTER_BANNER_IMAGE}'), linear-gradient(135deg, #8C1C45, #5E1030)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Subtle contrast overlay for readability across viewports */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#5E1030]/20 via-[#8C1C45]/45 to-[#5E1030]/25"
          />

          <div className="relative max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-pink-100 text-xs font-semibold uppercase tracking-wider mb-4">
              <Gift className="w-3.5 h-3.5" />
              <span>Special Welcome Offer</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
              Get 10% off your first order
            </h2>

            <p className="text-pink-100 text-sm sm:text-base leading-relaxed mb-8 max-w-xl mx-auto">
              Join our gifting community and discover special surprises, exclusive
              offers, and thoughtful inspiration.
            </p>

            {subscribed ? (
              <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl p-4 flex items-center justify-center gap-3 text-white">
                <CheckCircle2 className="w-6 h-6 text-pink-200" />
                <span className="text-sm font-semibold">
                  You are in! Coupon code <span className="underline decoration-pink-300 font-bold">GIFTORA10</span> is ready in your cart.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="w-full bg-white text-[#1A111C] placeholder-[#463C49] rounded-full px-5 py-3.5 pl-11 text-sm focus:outline-none focus:ring-2 focus:ring-white/80 shadow-inner"
                  />
                  <Mail className="w-4 h-4 text-[#463C49] absolute left-4 top-4" />
                </div>
                <button
                  type="submit"
                  className="bg-[#1A111C] hover:bg-black text-white font-semibold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}

            <p className="text-[11px] text-pink-200/80 mt-4">
              No spam, ever. Unsubscribe anytime with a single click.
            </p>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
};
