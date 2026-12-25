import React from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { ProductCard } from '../components/ProductCard';
import { Heart, ArrowLeft } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { products, wishlist, navigateTo } = useEcommerce();

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463C49] hover:text-[#A81F4C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>
          <div className="text-xs text-[#463C49]">
            <span>Home</span> / <span className="text-[#1A111C] font-semibold">Wishlist</span>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C] flex items-center gap-3">
            <span>My Saved Wishlist</span>
            <span className="text-xs font-sans font-bold bg-[#FFF0F5] text-[#A81F4C] px-3 py-1 rounded-full border border-pink-200">
              {wishlistedProducts.length} {wishlistedProducts.length === 1 ? 'item' : 'items'}
            </span>
          </h1>
          <p className="text-sm text-[#463C49] mt-1">
            Keep track of thoughtful surprises you love and send them whenever celebrations arrive.
          </p>
        </div>

        {wishlistedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#F3DDD8] max-w-md mx-auto shadow-[0_8px_30px_rgba(140,28,69,0.08)] my-8">
            <div className="w-16 h-16 rounded-full bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#1A111C] mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-xs text-[#463C49] mb-6">
              Tap the heart icon on any cake, flower bouquet, or teddy bear to save it here for later.
            </p>
            <button
              onClick={() => navigateTo('shop')}
              className="bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-6 py-3 rounded-full transition-colors shadow-sm cursor-pointer"
            >
              Explore Gifts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishlistedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
