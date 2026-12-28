import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Gift, Tag, Check } from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from './OptimizedImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cart,
    totals,
    updateQuantity,
    removeFromCart,
    appliedPromo,
    applyPromo,
    removePromo,
    navigateTo,
    showToast,
  } = useEcommerce();
  const { user, openAuthModal } = useAuth();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  if (!isCartDrawerOpen) return null;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    if (!promoInput.trim()) return;
    const res = await applyPromo(promoInput);
    if (!res.success) {
      setPromoError(res.message);
    } else {
      setPromoInput('');
    }
  };

  const handleCheckoutClick = () => {
    closeCartDrawer();
    if (!user) {
      showToast('Please sign in or create an account to complete checkout.');
      openAuthModal('login', { redirectTo: 'checkout' });
    } else {
      navigateTo('checkout');
    }
  };

  const handleViewFullCart = () => {
    closeCartDrawer();
    navigateTo('cart');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={closeCartDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFDFB] shadow-2xl border-l border-[#EBD3CF] flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-[#EBD3CF] flex items-center justify-between bg-[#FFFDFB]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#A81F4C]" />
              <h2 className="font-serif text-lg font-bold text-[#1A111C]">
                Your Shopping Bag
              </h2>
              <span className="text-xs bg-[#A81F4C] text-white px-2 py-0.5 rounded-full font-bold">
                {totals.itemCount}
              </span>
            </div>
            <button
              onClick={closeCartDrawer}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#463C49] hover:text-[#1A111C] hover:bg-pink-100 transition-colors cursor-pointer"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free delivery indicator progress bar */}
          <div className="bg-[#FBEBE6] px-5 py-3 border-b border-[#F3DDD8] text-xs">
            {totals.amountNeededForFreeDelivery > 0 ? (
              <div>
                <p className="text-[#832244] font-medium mb-1.5">
                  Add <span className="font-bold">{formatINR(totals.amountNeededForFreeDelivery)}</span> more to get <span className="font-bold">FREE Delivery</span>!
                </p>
                <div className="w-full h-1.5 bg-pink-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#A81F4C] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (totals.subtotal / totals.freeDeliveryThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-emerald-700 font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>You unlocked FREE Delivery on this order!</span>
              </p>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[#FFF0F5] flex items-center justify-center text-[#A81F4C] mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1A111C] mb-1">
                  Your bag is empty
                </h3>
                <p className="text-xs text-[#463C49] max-w-xs mb-6">
                  Explore our handcrafted cakes, chocolates, bouquets, and bespoke gifts.
                </p>
                <button
                  onClick={() => {
                    closeCartDrawer();
                    navigateTo('shop');
                  }}
                  className="bg-[#A81F4C] text-white text-xs font-semibold px-6 py-3 rounded-full hover:bg-[#82143A] transition-colors shadow-sm"
                >
                  Start Gifting
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 p-3 rounded-2xl bg-white border border-[#F3DDD8] hover:border-[#EBD3CF] transition-colors shadow-[0_4px_16px_rgba(140,28,69,0.06)]"
                >
                  {/* Thumbnail */}
                  <div
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center"
                    style={{ backgroundColor: item.product.pastelBgColor || '#FFF0F5' }}
                  >
                    <OptimizedImage
                      src={item.product.image}
                      alt={item.product.name}
                      width={80}
                      height={80}
                      sizes="80px"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-semibold text-sm text-[#1A111C] line-clamp-1">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#463C49] hover:text-red-500 p-1 transition-colors"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#463C49] mt-0.5">
                        <span className="font-serif font-bold text-[#1A111C] tabular-nums">
                          {formatINR(item.price)}
                        </span>
                        {item.giftWrap && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-[#A81F4C] bg-[#FFF0F5] px-1.5 py-0.5 rounded-md font-medium">
                            <Gift className="w-2.5 h-2.5" /> Gift Wrapped (+₹99)
                          </span>
                        )}
                      </div>

                      {item.recipientName && (
                        <p className="text-[11px] text-[#463C49] mt-0.5 italic">
                          For: {item.recipientName}
                        </p>
                      )}
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-pink-200 rounded-lg overflow-hidden bg-[#FFF0F5]/40">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 flex items-center justify-center text-[#1A111C] hover:bg-pink-100 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-[#1A111C] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 flex items-center justify-center text-[#1A111C] hover:bg-pink-100 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-serif font-bold text-sm text-[#1A111C] tabular-nums">
                        {formatINR(item.price * item.quantity + (item.giftWrap ? 99 * item.quantity : 0))}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Totals */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-[#EBD3CF] bg-[#FFF9F3] space-y-3.5">
              {/* Promo input */}
              {appliedPromo ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-800">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      Code <strong>{appliedPromo.code}</strong> applied ({appliedPromo.description})
                    </span>
                  </div>
                  <button
                    onClick={removePromo}
                    className="text-emerald-700 hover:text-red-600 font-semibold ml-2 underline text-[11px]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Coupon code (e.g. GIFTORA10)"
                    className="flex-1 bg-white border border-[#EBD3CF] rounded-xl px-3 py-2 text-xs uppercase text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                  <button
                    type="submit"
                    className="bg-[#1A111C] hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="text-xs text-red-500">{promoError}</p>}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-[#463C49] pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#1A111C] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                {totals.giftWrapTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Gift Wrapping</span>
                    <span className="font-medium text-[#1A111C] tabular-nums">
                      {formatINR(totals.giftWrapTotal)}
                    </span>
                  </div>
                )}
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-medium tabular-nums">
                      -{formatINR(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Delivery</span>
                  <span className="font-medium text-[#1A111C] tabular-nums">
                    {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1A111C] pt-2 border-t border-[#EBD3CF]">
                  <span>Total Amount</span>
                  <span className="font-serif tabular-nums text-[#A81F4C]">
                    {formatINR(totals.total)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleCheckoutClick}
                  className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleViewFullCart}
                  className="w-full bg-white hover:bg-pink-50 border border-pink-200 text-[#1A111C] py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                >
                  View Full Cart Details
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
