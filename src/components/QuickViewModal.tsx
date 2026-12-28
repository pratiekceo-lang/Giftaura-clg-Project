import React, { useState } from 'react';
import { X, Star, Heart, ShoppingBag, ShieldCheck, Gift, Check, ArrowRight } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from './OptimizedImage';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
    navigateTo,
  } = useEcommerce();

  const [quantity, setQuantity] = useState(1);
  const [giftWrap, setGiftWrap] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');

  if (!quickViewProduct) return null;

  const wishlisted = isWishlisted(quickViewProduct.id);

  const handleAddToCart = () => {
    addToCart(quickViewProduct, quantity, {
      giftWrap,
      recipientName: recipientName.trim() || undefined,
      giftMessage: giftMessage.trim() || undefined,
    });
    closeQuickView();
  };

  const handleViewFullDetails = () => {
    closeQuickView();
    navigateTo('product', { productId: quickViewProduct.id });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={closeQuickView}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-pink-100 z-10 animate-in zoom-in-95 duration-200">
        <button
          onClick={closeQuickView}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#463C49] hover:text-[#1A111C] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Product Image */}
          <div
            className="p-6 flex items-center justify-center relative"
            style={{ backgroundColor: quickViewProduct.pastelBgColor || '#FFF0F5' }}
          >
            <div className="aspect-square w-full rounded-2xl overflow-hidden bg-white/70 p-2 shadow-sm">
              <OptimizedImage
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                sizes="(max-width: 767px) 100vw, 336px"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            {quickViewProduct.badge && (
              <span className="absolute top-6 left-6 bg-white/95 text-[#A81F4C] text-xs font-bold px-3 py-1 rounded-full shadow-sm border border-pink-100">
                {quickViewProduct.badge}
              </span>
            )}
          </div>

          {/* Right Product Details */}
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-[#463C49] mb-1">
                <span className="uppercase font-semibold text-[#A81F4C]">
                  {quickViewProduct.categoryLabel}
                </span>
                <div className="flex items-center gap-1 text-[#1A111C]">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold">{quickViewProduct.rating.toFixed(1)}</span>
                  <span>({quickViewProduct.reviewCount})</span>
                </div>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1A111C]">
                {quickViewProduct.name}
              </h3>

              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-serif text-2xl font-bold text-[#A81F4C] tabular-nums">
                  {formatINR(quickViewProduct.price)}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-sm text-[#463C49] line-through tabular-nums">
                    {formatINR(quickViewProduct.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs text-[#463C49] leading-relaxed mt-2.5">
                {quickViewProduct.description}
              </p>

              {/* Gift Wrap option */}
              <div className="mt-4 pt-3 border-t border-pink-100">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#1A111C]">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="accent-[#A81F4C] w-4 h-4 rounded"
                  />
                  <Gift className="w-4 h-4 text-[#A81F4C]" />
                  <span>Add Luxury Gift Wrap with Satin Bow (+₹99)</span>
                </label>
              </div>
            </div>

            {/* Quantity and Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-pink-200 rounded-xl px-2 py-1 bg-[#FFF0F5]/40">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-2 py-1 text-sm font-bold text-[#1A111C] hover:text-[#A81F4C]"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-[#1A111C] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-2 py-1 text-sm font-bold text-[#1A111C] hover:text-[#A81F4C]"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#A81F4C] hover:bg-[#82143A] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>

                <button
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  className={`w-10 h-10 rounded-xl border border-pink-200 flex items-center justify-center transition-colors cursor-pointer ${
                    wishlisted
                      ? 'bg-[#A81F4C] text-white'
                      : 'bg-white text-[#1A111C] hover:bg-pink-50'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                onClick={handleViewFullDetails}
                className="w-full text-center text-xs font-semibold text-[#463C49] hover:text-[#A81F4C] flex items-center justify-center gap-1 py-1"
              >
                <span>View Complete Product Details & Customizations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
