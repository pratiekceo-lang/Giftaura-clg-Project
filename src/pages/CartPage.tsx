import React, { useState } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Gift,
  Tag,
  ArrowRight,
  ArrowLeft,
  Check,
  ShieldCheck,
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const {
    cart,
    totals,
    updateQuantity,
    removeFromCart,
    clearCart,
    appliedPromo,
    applyPromo,
    removePromo,
    navigateTo,
    showToast,
  } = useEcommerce();
  const { user, openAuthModal } = useAuth();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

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

  return (
    <div className="py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463C49] hover:text-[#A81F4C]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </button>
          <div className="text-xs text-[#463C49]">
            <span>Home</span> / <span className="text-[#1A111C] font-semibold">Shopping Bag</span>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C]">
            Your Shopping Bag
          </h1>
          <p className="text-sm text-[#463C49] mt-1">
            {totals.itemCount} {totals.itemCount === 1 ? 'gift' : 'gifts'} selected for memorable celebrations.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#F3DDD8] max-w-lg mx-auto shadow-[0_8px_30px_rgba(140,28,69,0.08)]">
            <div className="w-20 h-20 rounded-full bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#1A111C] mb-2">
              Your bag is currently empty
            </h2>
            <p className="text-sm text-[#463C49] mb-8">
              Looks like you haven&apos;t added any gifts yet. Discover our fresh cakes, luxury chocolates, and romantic bouquets.
            </p>
            <button
              onClick={() => navigateTo('shop')}
              className="bg-[#A81F4C] hover:bg-[#82143A] text-white text-sm font-semibold px-8 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              Explore Gifts Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: Items Table */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free delivery banner */}
              <div className="bg-[#FBEBE6] border border-[#F3DDD8] rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm">
                {totals.amountNeededForFreeDelivery > 0 ? (
                  <div>
                    <span className="text-[#832244] font-medium">
                      Add <strong>{formatINR(totals.amountNeededForFreeDelivery)}</strong> more for <strong>FREE Delivery</strong> across India.
                    </span>
                  </div>
                ) : (
                  <div className="text-emerald-700 font-semibold flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Hooray! Your order qualifies for FREE Express Delivery!</span>
                  </div>
                )}
                <button
                  onClick={() => navigateTo('shop')}
                  className="text-[#A81F4C] font-semibold hover:underline hidden sm:inline"
                >
                  Add More Items →
                </button>
              </div>

              {/* Items Card List */}
              <div className="bg-white rounded-3xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] divide-y divide-[#F3DDD8] overflow-hidden">
                {cart.map((item) => (
                  <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex gap-4 items-center">
                      <div
                        className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 p-1 flex items-center justify-center cursor-pointer"
                        style={{ backgroundColor: item.product.pastelBgColor || '#FFF0F5' }}
                        onClick={() => navigateTo('product', { productId: item.product.id })}
                      >
                        <OptimizedImage
                          src={item.product.image}
                          alt={item.product.name}
                          width={80}
                          height={80}
                          sizes="80px"
                          className="w-full h-full object-cover rounded-xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-[#A81F4C] uppercase tracking-wider">
                          {item.product.categoryLabel}
                        </span>
                        <h3
                          onClick={() => navigateTo('product', { productId: item.product.id })}
                          className="font-serif font-bold text-base sm:text-lg text-[#1A111C] hover:text-[#A81F4C] cursor-pointer"
                        >
                          {item.product.name}
                        </h3>

                        <div className="flex items-center gap-2 text-xs text-[#463C49]">
                          <span className="font-serif font-bold text-[#1A111C] tabular-nums">
                            {formatINR(item.price)}
                          </span>
                          {item.giftWrap && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#A81F4C] bg-[#FFF0F5] px-2 py-0.5 rounded-full font-medium">
                              <Gift className="w-3 h-3" /> Gift Wrapped (+₹99)
                            </span>
                          )}
                        </div>

                        {item.recipientName && (
                          <p className="text-xs text-[#463C49]">
                            Recipient: <span className="font-medium text-[#1A111C]">{item.recipientName}</span>
                          </p>
                        )}
                        {item.giftMessage && (
                          <p className="text-xs text-[#463C49] italic line-clamp-1">
                            &ldquo;{item.giftMessage}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#F3DDD8]">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#EBD3CF] rounded-xl px-2 py-1 bg-[#FBEBE6]/60">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-[#1A111C] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 flex items-center justify-center text-[#1A111C] hover:text-[#A81F4C]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line Item Total */}
                      <span className="font-serif font-bold text-base sm:text-lg text-[#1A111C] tabular-nums min-w-[70px] text-right">
                        {formatINR(item.price * item.quantity + (item.giftWrap ? 99 * item.quantity : 0))}
                      </span>

                      {/* Delete */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#463C49] hover:text-red-500 p-1.5 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={clearCart}
                  className="text-xs text-[#463C49] hover:text-red-600 underline font-medium"
                >
                  Clear Entire Bag
                </button>
              </div>
            </div>

            {/* Right 4 Cols: Order Summary */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-6">
              <h2 className="font-serif text-xl font-bold text-[#1A111C]">
                Order Summary
              </h2>

              {/* Coupon input */}
              {appliedPromo ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-bold">{appliedPromo.code}</span>
                      <p className="text-[11px] text-emerald-700">{appliedPromo.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={removePromo}
                    className="text-emerald-700 hover:text-red-600 font-semibold underline text-xs"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo Code (e.g. GIFTORA10)"
                      className="flex-1 bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs uppercase text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                    />
                    <button
                      type="submit"
                      className="bg-[#1A111C] hover:bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && <p className="text-xs text-red-500">{promoError}</p>}
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-2.5 text-xs sm:text-sm text-[#463C49] pt-2 border-t border-[#F3DDD8]">
                <div className="flex justify-between">
                  <span>Bag Subtotal ({totals.itemCount} items)</span>
                  <span className="font-semibold text-[#1A111C] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                {totals.giftWrapTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Luxury Gift Wrapping</span>
                    <span className="font-semibold text-[#1A111C] tabular-nums">
                      {formatINR(totals.giftWrapTotal)}
                    </span>
                  </div>
                )}
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Promotional Discount</span>
                    <span className="font-semibold tabular-nums">
                      -{formatINR(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping & Delivery</span>
                  <span className="font-semibold text-[#1A111C] tabular-nums">
                    {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base sm:text-lg font-bold text-[#1A111C] pt-3 border-t border-[#F3DDD8]">
                  <span>Grand Total</span>
                  <span className="font-serif tabular-nums text-[#A81F4C]">
                    {formatINR(totals.total)}
                  </span>
                </div>
              </div>

              {/* Proceed to Checkout CTA */}
              <button
                onClick={() => {
                  if (!user) {
                    showToast('Please sign in or create an account to complete checkout.');
                    openAuthModal('login', { redirectTo: 'checkout' });
                  } else {
                    navigateTo('checkout');
                  }
                }}
                className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-[#463C49] pt-1">
                <ShieldCheck className="w-4 h-4 text-[#A81F4C]" />
                <span>Encrypted 256-bit Secure Checkout</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
