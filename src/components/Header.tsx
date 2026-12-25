import React, { useState } from 'react';
import {
  Gift,
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { CategoryId } from '../types/ecommerce';
import { MobileMenu } from './MobileMenu';

export const Header: React.FC = () => {
  const {
    activePage,
    navigateTo,
    totals,
    wishlist,
    openCartDrawer,
    searchQuery,
    setSearchQuery,
  } = useEcommerce();
  const { user, profile, openAuthModal } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const navCategories: { label: string; categoryId?: CategoryId }[] = [
    { label: 'Home' },
    { label: 'Cakes', categoryId: 'cakes' },
    { label: 'Chocolates', categoryId: 'chocolates' },
    { label: 'Teddy Bears', categoryId: 'teddy-bears' },
    { label: 'Live Plants', categoryId: 'live-plants' },
    { label: 'Bouquets', categoryId: 'bouquets' },
    { label: 'Personalized Gifts', categoryId: 'personalized-gifts' },
  ];

  const handleNavClick = (item: { label: string; categoryId?: CategoryId }) => {
    setIsMobileMenuOpen(false);
    if (item.label === 'Home') {
      navigateTo('home');
    } else if (item.label === 'Shop') {
      navigateTo('shop');
    } else if (item.categoryId) {
      navigateTo('category', { categoryId: item.categoryId });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('shop');
      setIsSearchOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFDFB]/90 backdrop-blur-md border-b border-[#EBD3CF] shadow-[0_2px_16px_-4px_rgba(140,28,69,0.07)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile Header (< 768px) */}
          <div className="flex md:hidden items-center justify-between h-14">
            {/* Left: Hamburger + Clean Logo */}
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-full text-[#1A111C] hover:text-[#A81F4C] hover:bg-[#FFF0F5] transition-colors cursor-pointer shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="flex items-center gap-2 text-left focus:outline-none cursor-pointer min-w-0"
                aria-label="Giftora Home"
              >
                <div className="w-8 h-8 rounded-full bg-[#FFF0F5] flex items-center justify-center text-[#A81F4C] shrink-0">
                  <Gift className="w-4 h-4 text-[#A81F4C]" />
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-xl font-bold tracking-tight text-[#A81F4C] leading-none">
                    Giftora
                  </span>
                  <span className="text-[9px] tracking-[0.16em] text-[#463C49] uppercase leading-none mt-0.5 font-sans">
                    CURATED GIFTS
                  </span>
                </div>
              </button>
            </div>

            {/* Right: Search + Cart */}
            <div className="flex items-center shrink-0 -mr-1.5">
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-[#FFF0F5] transition-colors cursor-pointer"
                aria-label="Search gifts"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={openCartDrawer}
                className="relative min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-[#FFF0F5] transition-colors cursor-pointer"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totals.itemCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A81F4C] text-white text-[10px] font-bold flex items-center justify-center">
                    {totals.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Input Bar */}
          {isSearchOpen && (
            <div className="md:hidden pb-3 pt-1">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search cakes, flowers, bears..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="w-full h-11 bg-white border border-[#EBD3CF] rounded-xl pl-9 pr-4 text-sm text-[#2A1418] placeholder-[#5C3D3A] focus:outline-none focus:border-[#8C1C45]"
                  />
                  <Search className="w-4 h-4 text-[#463C49] absolute left-3 top-3.5" />
                </div>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#463C49] hover:text-[#A81F4C]"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>
            </div>
          )}

          {/* Desktop & Tablet Header (>= 768px — untouched) */}
          <div className="hidden md:flex items-center justify-between h-20 gap-4">
            {/* Left: Brand Logo */}
            <button
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none shrink-0"
              aria-label="Giftora Home"
            >
              <div className="w-10 h-10 rounded-full bg-[#FFF0F5] border border-[#F7DDE8] flex items-center justify-center text-[#A81F4C] group-hover:scale-105 transition-transform">
                <Gift className="w-5 h-5 text-[#A81F4C]" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-tight text-[#1A111C] group-hover:text-[#A81F4C] transition-colors">
                  Giftora
                </span>
                <span className="text-[10px] tracking-widest text-[#463C49] uppercase -mt-1 font-sans">
                  Curated Gifts
                </span>
              </div>
            </button>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center space-x-6 text-sm font-medium text-[#1A111C]/80">
              {navCategories.map((item) => {
                const isActive =
                  (item.label === 'Home' && activePage === 'home') ||
                  (item.label === 'Shop' && activePage === 'shop');

                return (
                  <button
                    key={item.label}
                    onClick={() => handleNavClick(item)}
                    className={`relative py-2 text-sm tracking-normal transition-colors whitespace-nowrap hover:text-[#A81F4C] cursor-pointer focus:outline-none ${
                      isActive ? 'text-[#A81F4C] font-semibold' : 'text-[#1A111C]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A81F4C] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Search Toggle */}
              <div className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-pink-50 transition-colors cursor-pointer"
                  aria-label="Search gifts"
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Search dropdown */}
                {isSearchOpen && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-[#F3DDD8] rounded-2xl shadow-[0_12px_36px_rgba(140,28,69,0.12)] p-3 z-50 animate-in fade-in slide-in-from-top-2">
                    <form onSubmit={handleSearchSubmit} className="relative">
                      <input
                        type="text"
                        placeholder="Search cakes, flowers, bears..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="w-full bg-white border border-[#EBD3CF] rounded-xl pl-9 pr-4 py-2 text-sm text-[#2A1418] placeholder-[#5C3D3A] focus:outline-none focus:border-[#8C1C45]"
                      />
                      <Search className="w-4 h-4 text-[#463C49] absolute left-3 top-2.5" />
                    </form>
                    <div className="mt-2 pt-2 border-t border-pink-50 flex items-center justify-between text-xs text-[#463C49]">
                      <span>Popular: Roses, Belgian Truffle, Teddy</span>
                      <button
                        type="button"
                        onClick={() => setIsSearchOpen(false)}
                        className="text-pink-600 hover:underline"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Account Icon / Profile Pill */}
              {user ? (
                <button
                  onClick={() => navigateTo('account')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF0F5] border border-pink-200 text-[#A81F4C] hover:bg-pink-100 transition-colors text-xs font-semibold cursor-pointer"
                  title={`Signed in as ${profile?.full_name || user.email}`}
                  aria-label="User Account"
                >
                  <div className="w-5 h-5 rounded-full bg-[#A81F4C] text-white flex items-center justify-center text-[10px] font-bold">
                    {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[80px] truncate">
                    {profile?.full_name?.split(' ')[0] || user.email?.split('@')[0]}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => openAuthModal('login')}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-pink-50 transition-colors cursor-pointer"
                  aria-label="Sign In or Register"
                  title="Sign In / Register"
                >
                  <User className="w-5 h-5" />
                </button>
              )}

              {/* Wishlist Icon with badge */}
              <button
                onClick={() => navigateTo('wishlist')}
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-pink-50 transition-colors cursor-pointer"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#A81F4C] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Shopping Bag Icon with badge */}
              <button
                onClick={openCartDrawer}
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C] hover:bg-pink-50 transition-colors cursor-pointer"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totals.itemCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#A81F4C] text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {totals.itemCount}
                  </span>
                )}
              </button>

              {/* Shop Now Primary Button */}
              <button
                onClick={() => navigateTo('shop')}
                className="hidden md:inline-flex items-center justify-center bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all cursor-pointer whitespace-nowrap"
              >
                Shop Now
              </button>

              {/* Tablet menu toggle (768px - 1279px) */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="xl:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#1A111C] hover:bg-pink-50 transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Tablet Drawer Navigation (768px - 1279px — untouched) */}
        {isMobileMenuOpen && (
          <div className="hidden md:block xl:hidden bg-[#FFFDFB] border-b border-[#EBD3CF] px-4 pt-3 pb-6 shadow-xl animate-in slide-in-from-top-4 duration-200">
            <div className="mb-4">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search gifts, cakes, flowers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-[#EBD3CF] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#2A1418] focus:outline-none focus:border-[#8C1C45]"
                />
                <Search className="w-4 h-4 text-[#463C49] absolute left-3 top-3" />
              </form>
            </div>

            <nav className="flex flex-col space-y-1">
              {navCategories.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item)}
                  className="flex items-center justify-between w-full py-2.5 px-3 rounded-xl text-left text-sm font-medium text-[#1A111C] hover:bg-pink-50 hover:text-[#A81F4C] transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#463C49]/50" />
                </button>
              ))}
            </nav>

            <div className="mt-4 pt-4 border-t border-pink-100 flex flex-col gap-2">
              {user ? (
                <div className="flex items-center justify-between p-2.5 bg-pink-50/50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#A81F4C] text-white flex items-center justify-center text-xs font-bold">
                      {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1A111C] leading-tight">
                        {profile?.full_name || 'Valued Member'}
                      </p>
                      <p className="text-[10px] text-[#463C49] truncate max-w-[170px]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigateTo('account');
                    }}
                    className="text-xs font-semibold text-[#A81F4C] hover:underline"
                  >
                    My Account
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full bg-[#FFF0F5] border border-pink-200 text-[#A81F4C] py-2.5 text-center rounded-xl text-sm font-semibold hover:bg-pink-100 transition-colors flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </button>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigateTo('shop');
                  }}
                  className="flex-1 bg-[#A81F4C] text-white py-2.5 text-center rounded-xl text-sm font-semibold shadow-sm hover:bg-[#82143A]"
                >
                  Explore Shop
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigateTo('account');
                  }}
                  className="flex-1 border border-pink-200 text-[#1A111C] py-2.5 text-center rounded-xl text-sm font-semibold hover:bg-pink-50"
                >
                  My Account
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-In Drawer (< 768px) */}
      <MobileMenu
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
      />
    </>
  );
};
