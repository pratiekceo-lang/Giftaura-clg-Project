import React, { useEffect } from 'react';
import { Gift, X, ChevronRight, Heart, User } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { CategoryId } from '../types/ecommerce';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_LINKS: { label: string; categoryId?: CategoryId; page?: 'home' }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Cakes', categoryId: 'cakes' },
  { label: 'Chocolates', categoryId: 'chocolates' },
  { label: 'Teddy Bears', categoryId: 'teddy-bears' },
  { label: 'Live Plants', categoryId: 'live-plants' },
  { label: 'Bouquets', categoryId: 'bouquets' },
  { label: 'Personalized Gifts', categoryId: 'personalized-gifts' },
];

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const { activePage, selectedCategory, wishlist, navigateTo } = useEcommerce();
  const { user, profile } = useAuth();

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleLinkClick = (item: { categoryId?: CategoryId; page?: 'home' }) => {
    onClose();
    if (item.page === 'home') {
      navigateTo('home');
    } else if (item.categoryId) {
      navigateTo('category', { categoryId: item.categoryId });
    }
  };

  return (
    <div
      className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Semi-transparent dark backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
      />

      {/* Slide-in Drawer from Left */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation Menu"
        className={`relative z-10 h-full w-[85%] max-w-xs bg-[#FFFDFB] shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-[#EBD3CF] shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigateTo('home');
            }}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-[#FFF0F5] flex items-center justify-center text-[#A81F4C]">
              <Gift className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg font-bold text-[#A81F4C] leading-none">
                Giftora
              </span>
              <span className="text-[9px] tracking-[0.16em] uppercase text-[#463C49] leading-none mt-0.5 font-sans">
                Curated Gifts
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-full text-[#1A111C] hover:bg-[#FFF0F5] hover:text-[#A81F4C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <nav className="flex flex-col gap-0.5" aria-label="Categories">
            {CATEGORY_LINKS.map((item) => {
              const isActive =
                (item.page === 'home' && activePage === 'home') ||
                (item.categoryId &&
                  activePage === 'category' &&
                  selectedCategory === item.categoryId);

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item)}
                  className={`flex items-center justify-between w-full min-h-[44px] px-3 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF0F5] text-[#A81F4C] font-semibold'
                      : 'text-[#1A111C] hover:bg-[#FFF0F5]/60 hover:text-[#A81F4C]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#463C49]/60" />
                </button>
              );
            })}
          </nav>

          <div className="my-3 border-t border-[#EBD3CF]" />

          {/* Account & Wishlist Links */}
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateTo('account');
              }}
              className={`flex items-center justify-between w-full min-h-[44px] px-3 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                activePage === 'account'
                  ? 'bg-[#FFF0F5] text-[#A81F4C] font-semibold'
                  : 'text-[#1A111C] hover:bg-[#FFF0F5]/60 hover:text-[#A81F4C]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#A81F4C]" />
                <span>
                  {user
                    ? profile?.full_name?.split(' ')[0] || 'Account'
                    : 'Account'}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#463C49]/60" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigateTo('wishlist');
              }}
              className={`flex items-center justify-between w-full min-h-[44px] px-3 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                activePage === 'wishlist'
                  ? 'bg-[#FFF0F5] text-[#A81F4C] font-semibold'
                  : 'text-[#1A111C] hover:bg-[#FFF0F5]/60 hover:text-[#A81F4C]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-[#A81F4C]" />
                <span>Wishlist</span>
              </span>
              <span className="flex items-center gap-1.5">
                {wishlist.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0F5] text-[#A81F4C] text-xs font-semibold">
                    {wishlist.length}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#463C49]/60" />
              </span>
            </button>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 border-t border-[#EBD3CF] bg-[#FFFDFB] shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigateTo('shop');
            }}
            className="w-full h-12 rounded-full bg-[#A81F4C] hover:bg-[#82143A] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Shop Now
          </button>
        </div>
      </aside>
    </div>
  );
};
