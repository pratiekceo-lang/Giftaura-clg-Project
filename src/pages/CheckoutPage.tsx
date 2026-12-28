import React, { useState, useEffect } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { ShippingAddress } from '../types/ecommerce';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import { CheckoutAddressForm } from '../components/checkout/CheckoutAddressForm';
import { CheckoutPaymentMethods } from '../components/checkout/CheckoutPaymentMethods';
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  LogIn,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { cart, totals, userProfile, placeOrder, navigateTo, showToast } =
    useEcommerce();
  const { user, profile, openAuthModal } = useAuth();

  const defaultAddr = userProfile.savedAddresses[0];

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: defaultAddr?.fullName || profile?.full_name || user?.user_metadata?.full_name || '',
    phone: defaultAddr?.phone || profile?.phone || user?.user_metadata?.phone || '',
    email: defaultAddr?.email || profile?.email || user?.email || '',
    addressLine1: defaultAddr?.addressLine1 || '',
    addressLine2: defaultAddr?.addressLine2 || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    pincode: defaultAddr?.pincode || '',
    recipientName: '',
    giftMessage: '',
    deliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
  });

  useEffect(() => {
    if (user || profile) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || profile?.full_name || user?.user_metadata?.full_name || '',
        email: prev.email || profile?.email || user?.email || '',
        phone: prev.phone || profile?.phone || user?.user_metadata?.phone || '',
      }));
    }
  }, [profile, user]);


  const [paymentMethod, setPaymentMethod] = useState<
    'upi' | 'card' | 'cod' | 'netbanking'
  >('upi');

  const [upiId, setUpiId] = useState('giftora@okaxis');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="py-20 bg-[#FFF9F3] min-h-screen text-center px-4 max-w-md mx-auto flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center mx-auto mb-4">
          <LogIn className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#1A111C] mb-2">
          Sign In Required to Checkout
        </h2>
        <p className="text-xs text-[#463C49] mb-6 leading-relaxed">
          To ensure secure order tracking and delivery updates, please sign in or create a Giftora account. Your cart items are safely preserved.
        </p>
        <div className="space-y-3 w-full">
          <button
            onClick={() => openAuthModal('login', { redirectTo: 'checkout' })}
            className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-3.5 rounded-full text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            Sign In / Register to Continue
          </button>
          <button
            onClick={() => navigateTo('shop')}
            className="w-full border border-pink-200 text-[#1A111C] py-3 rounded-full text-xs font-semibold hover:bg-pink-50 transition-colors cursor-pointer"
          >
            Continue Browsing Gifts
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="py-20 bg-[#FFF9F3] min-h-screen text-center px-4">
        <h2 className="font-serif text-2xl font-bold text-[#1A111C] mb-2">
          Your shopping bag is empty
        </h2>
        <p className="text-sm text-[#463C49] mb-6">
          Add a gift to your cart before proceeding to checkout.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="bg-[#A81F4C] text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#82143A]"
        >
          Explore Boutique
        </button>
      </div>
    );
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('Please sign in or create an account before placing an order.');
      openAuthModal('login', { redirectTo: 'checkout' });
      return;
    }

    if (!address.fullName || !address.phone || !address.email || !address.addressLine1 || !address.city || !address.pincode) {
      showToast('Please fill in all mandatory delivery address fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await placeOrder(address, paymentMethod);
    } catch (err: any) {
      showToast(err?.message || 'Unable to place your order. Please verify your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigateTo('cart')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463C49] hover:text-[#A81F4C]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shopping Bag</span>
          </button>
          <div className="text-xs text-[#463C49]">
            <span>Bag</span> / <span className="text-[#1A111C] font-semibold">Secure Checkout</span>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C] mb-6">
          Complete Your Order
        </h1>

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Cols: Address & Payment */}
            <div className="lg:col-span-7 space-y-6">
              <CheckoutAddressForm
                address={address}
                onChange={handleInputChange}
                stepNumber={1}
                showDeliveryChips={false}
                showPincodeCheck={false}
              />

              <CheckoutPaymentMethods
                paymentMethod={paymentMethod}
                onChangeMethod={setPaymentMethod}
                upiId={upiId}
                onChangeUpiId={setUpiId}
                stepNumber={2}
              />
            </div>

            {/* Right 5 Cols: Review & Place Order Button */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-6 sticky top-28">
              <h2 className="font-serif text-xl font-bold text-[#1A111C]">
                Review Your Order
              </h2>

              {/* Items summary */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#F3DDD8]">
                {cart.map((item) => (
                  <div key={item.id} className="pt-2 first:pt-0 flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center"
                      style={{ backgroundColor: item.product.pastelBgColor || '#FFF0F5' }}
                    >
                      <OptimizedImage
                        src={item.product.image}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        sizes="48px"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-[#1A111C] truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-[11px] text-[#463C49]">
                        Qty: {item.quantity} {item.giftWrap && '· Gift Wrapped'}
                      </p>
                    </div>
                    <span className="font-serif font-bold text-xs text-[#1A111C] tabular-nums">
                      {formatINR(item.price * item.quantity + (item.giftWrap ? 99 * item.quantity : 0))}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-2 text-xs text-[#463C49] pt-4 border-t border-[#F3DDD8]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#1A111C] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                {totals.giftWrapTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Gift Wrapping</span>
                    <span className="font-semibold text-[#1A111C] tabular-nums">
                      {formatINR(totals.giftWrapTotal)}
                    </span>
                  </div>
                )}
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span className="font-semibold tabular-nums">
                      -{formatINR(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-[#1A111C] tabular-nums">
                    {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#1A111C] pt-2 border-t border-[#F3DDD8]">
                  <span>Total Payable</span>
                  <span className="font-serif text-[#A81F4C] tabular-nums">
                    {formatINR(totals.total)}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Securing Your Order...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Place Order · {formatINR(totals.total)}</span>
                  </>
                )}
              </button>

              <div className="text-[11px] text-center text-[#463C49] space-y-1">
                <p>By placing order, you agree to Giftora Terms of Service.</p>
                <div className="flex items-center justify-center gap-1.5 text-[#A81F4C]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="font-medium">100% Guaranteed Fresh & On Time</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
