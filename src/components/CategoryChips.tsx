import React from 'react';
import { Cake, Candy, Heart, Sprout, Flower2 } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { CategoryId } from '../types/ecommerce';

const CHIP_CATEGORIES: {
  label: string;
  categoryId: CategoryId;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
}[] = [
  { label: 'Cakes', categoryId: 'cakes', Icon: Cake },
  { label: 'Chocolates', categoryId: 'chocolates', Icon: Candy },
  { label: 'Teddies', categoryId: 'teddy-bears', Icon: Heart },
  { label: 'Plants', categoryId: 'live-plants', Icon: Sprout },
  { label: 'Bouquets', categoryId: 'bouquets', Icon: Flower2 },
];

export const CategoryChips: React.FC = () => {
  const { activePage, selectedCategory, navigateTo } = useEcommerce();

  return (
    <section
      aria-label="Quick Categories"
      className="md:hidden bg-[#FFFDFB] px-3 pt-2.5 pb-3 border-b border-[#EBD3CF]"
    >
      <div className="flex items-center justify-between gap-2 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CHIP_CATEGORIES.map(({ label, categoryId, Icon }) => {
          const isActive =
            activePage === 'category' && selectedCategory === categoryId;

          return (
            <button
              key={categoryId}
              type="button"
              onClick={() => navigateTo('category', { categoryId })}
              className="snap-start shrink-0 flex flex-col items-center justify-center gap-1 min-w-[58px] min-h-[44px] py-0.5 cursor-pointer focus:outline-none group"
            >
              <span
                className={`w-[46px] h-[46px] rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? 'bg-[#A81F4C] text-white shadow-sm'
                    : 'bg-[#FFF0F5] text-[#A81F4C] group-active:bg-[#FFE0EC]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <span
                className={`text-[11px] leading-tight whitespace-nowrap ${
                  isActive
                    ? 'font-semibold text-[#A81F4C]'
                    : 'font-medium text-[#1A111C]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
