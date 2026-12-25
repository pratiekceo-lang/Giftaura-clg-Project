import React from 'react';
import { Gift, Instagram, Facebook, Heart, Shield, Truck, Award } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { CategoryId } from '../types/ecommerce';
import { Reveal } from './Reveal';

export const Footer: React.FC = () => {
  const { navigateTo } = useEcommerce();

  const handleCategoryClick = (catId: CategoryId) => {
    navigateTo('category', { categoryId: catId });
  };

  return (
    <footer className="bg-[#3A0F20] text-white pt-16 border-t border-[#521A30]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust Badges Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 mb-12 border-b border-[#521A30]">
          <Reveal variant="up" delay={0}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#4C162B] border border-[#63213A] flex items-center justify-center text-[#E6C27A] shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-white">Same-Day & Scheduled Delivery</h4>
                <p className="text-xs text-[#F5D5DD] mt-0.5">Delivered fresh right to their doorstep</p>
              </div>
            </div>
          </Reveal>

          <Reveal variant="up" delay={75}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#4C162B] border border-[#63213A] flex items-center justify-center text-[#E6C27A] shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-white">100% Quality & Freshness Guarantee</h4>
                <p className="text-xs text-[#F5D5DD] mt-0.5">Handpicked premium blooms & artisanal bakes</p>
              </div>
            </div>
          </Reveal>

          <Reveal variant="up" delay={150}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#4C162B] border border-[#63213A] flex items-center justify-center text-[#E6C27A] shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-white">Secure UPI & Card Payments</h4>
                <p className="text-xs text-[#F5D5DD] mt-0.5">256-bit encrypted checkout protection</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* 4-column Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12">
          {/* Column 1: Brand & Bio */}
          <Reveal variant="up" delay={0} className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-[#8C1C45] flex items-center justify-center text-white">
                <Gift className="w-5 h-5" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                Giftora
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#F5D5DD] leading-relaxed">
              Curating heartfelt surprises, luxury celebration cakes, fresh floral
              arrangements, and memorable personalized gifts across India.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-full bg-[#4C162B] flex items-center justify-center text-[#F5D5DD] hover:text-[#2D0B18] hover:bg-[#E6C27A] transition-colors"
                aria-label="Giftora Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-full bg-[#4C162B] flex items-center justify-center text-[#F5D5DD] hover:text-[#2D0B18] hover:bg-[#E6C27A] transition-colors"
                aria-label="Giftora Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#pinterest"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-full bg-[#4C162B] flex items-center justify-center text-[#F5D5DD] hover:text-[#2D0B18] hover:bg-[#E6C27A] transition-colors"
                aria-label="Giftora Pinterest"
              >
                <Heart className="w-4 h-4" />
              </a>
            </div>
          </Reveal>

          {/* Column 2: Shop Links */}
          <Reveal variant="up" delay={60}>
            <h4 className="font-serif text-base font-bold text-white mb-4">
              Shop Collections
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#F5D5DD]">
              <li>
                <button
                  onClick={() => handleCategoryClick('cakes')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Celebration Cakes
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('chocolates')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Artisanal Chocolates
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('bouquets')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Fresh Floral Bouquets
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('teddy-bears')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Cute Plush Bears
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('live-plants')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Indoor Plants & Bonsai
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('personalized-gifts')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Personalized Keepsakes
                </button>
              </li>
            </ul>
          </Reveal>

          {/* Column 3: Customer Care & Info */}
          <Reveal variant="up" delay={120}>
            <h4 className="font-serif text-base font-bold text-white mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#F5D5DD]">
              <li>
                <button
                  onClick={() => navigateTo('about')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  About Our Boutique
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Contact & Help Desk
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('account')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Shipping & Return Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#E6C27A] transition-colors cursor-pointer"
                >
                  Frequently Asked Questions
                </button>
              </li>
            </ul>
          </Reveal>

          {/* Column 4: Contact & Hours */}
          <Reveal variant="up" delay={180}>
            <h4 className="font-serif text-base font-bold text-white mb-4">
              Boutique Concierge
            </h4>
            <p className="text-xs sm:text-sm text-[#F5D5DD] leading-relaxed mb-3">
              Need custom wedding favors, bulk corporate hampers, or bespoke floral styling?
            </p>
            <div className="bg-[#4C162B] border border-[#63213A] p-4 rounded-2xl space-y-1.5 text-xs">
              <p className="text-[#E6C27A] font-semibold">Concierge Line:</p>
              <p className="text-white font-mono">+91 (80) 4123-8890</p>
              <p className="text-[#F5D5DD] pt-1">Mon - Sun: 8:00 AM - 10:00 PM</p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Bottom Bar: Slightly darker burgundy (#2D0B18) */}
      <div className="bg-[#2D0B18] border-t border-[#4C162B] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F5D5DD] gap-4">
          <p>© {new Date().getFullYear()} Giftora Boutique. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigateTo('admin-login')}
              className="text-[#F5D5DD] hover:text-[#E6C27A] transition-colors text-[11px] cursor-pointer"
            >
              Admin Login
            </button>
            <p className="flex items-center gap-1">
              <span>Crafted with</span>
              <Heart className="w-3.5 h-3.5 fill-[#E6C27A] text-[#E6C27A]" />
              <span>for life's sweetest celebrations</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
