import React from 'react';
import { Home, Store, Heart, ShoppingBag, User } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';

export const BottomTabBar: React.FC = () => {
  const { activePage, navigateTo, wishlist, totals, openCartDrawer } =
    useEcommerce();

  const isShopActive =
    activePage === 'shop' ||
    activePage === 'category' ||
    activePage === 'product';

  const isCartActive = activePage === 'cart' || activePage === 'checkout';

  const tabs = [
    {
      id: 'home',
      label: 'Home',
      Icon: Home,
      isActive: activePage === 'home',
      onClick: () => navigateTo('home'),
      badge: 0,
    },
    {
      id: 'shop',
      label: 'Shop',
      Icon: Store,
      isActive: isShopActive,
      onClick: () => navigateTo('shop'),
      badge: 0,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      Icon: Heart,
      isActive: activePage === 'wishlist',
      onClick: () => navigateTo('wishlist'),
      badge: wishlist.length,
    },
    {
      id: 'cart',
      label: 'Cart',
      Icon: ShoppingBag,
      isActive: isCartActive,
      onClick: () => openCartDrawer(),
      badge: totals.itemCount,
    },
    {
      id: 'account',
      label: 'Account',
      Icon: User,
      isActive: activePage === 'account',
      onClick: () => navigateTo('account'),
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDFB]/95 backdrop-blur-md border-t border-[#EBD3CF] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_rgba(140,28,69,0.08)]"
    >
      <div className="h-14 grid grid-cols-5 items-center">
        {tabs.map(({ id, label, Icon, isActive, onClick, badge }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] w-full cursor-pointer focus:outline-none transition-colors ${
              isActive ? 'text-[#A81F4C]' : 'text-[#463C49] hover:text-[#A81F4C]'
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.75} />
              {badge > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#A81F4C] text-white text-[9px] font-bold flex items-center justify-center">
                  {badge}
                </span>
              )}
            </span>
            <span
              className={`text-[10px] leading-none ${
                isActive ? 'font-semibold' : 'font-medium'
              }`}
            >
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
