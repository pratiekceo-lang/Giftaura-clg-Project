import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Gift,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { ShippingAddress } from '../types/ecommerce';
import { PaymentMethod } from '../types/database';
import { GIFT_WRAP_FEE, formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  calculateBuyNowTotals,
  getDeliveryDateISO,
  validateBuyNowAddress,
} from '../utils/buyNow';
import { couponService } from '../services/couponService';
import { CheckoutAddressForm } from '../components/checkout/CheckoutAddressForm';
import { CheckoutPaymentMethods } from '../components/checkout/CheckoutPaymentMethods';

export const BuyNowCheckoutPage: React.FC = () => {
  const {
    products,
    productsLoading,
    buyNowSession,
    updateBuyNowSession,
    placeBuyNowOrder,
    userProfile,
    lastOrder,
    navigateTo,
    showToast,
  } = useEcommerce();
  const { user, profile, openAuthModal } = useAuth();

  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [couponInput, setCouponInput] = useState(
    buyNowSession?.couponCode || buyNowSession?.appliedPromo?.code || ''
  );
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('giftora@okaxis');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authPromptVisible, setAuthPromptVisible] = useState(false);
  const submittingRef = useRef(false);
  const redirectedRef = useRef(false);

  const product = useMemo(() => {
    if (!buyNowSession?.productId) return null;
    return products.find((p) => p.id === buyNowSession.productId) || null;
  }, [products, buyNowSession?.productId]);

  const savedAddr = userProfile.savedAddresses[0] || lastOrder?.shippingAddress;

  const [address, setAddress] = useState<ShippingAddress>(() => ({
    fullName:
      buyNowSession?.formDraft?.fullName ||
      savedAddr?.fullName ||
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      '',
    phone:
      buyNowSession?.formDraft?.phone ||
      savedAddr?.phone ||
      profile?.phone ||
      user?.user_metadata?.phone ||
      '',
    email:
      buyNowSession?.formDraft?.email ||
      savedAddr?.email ||
      profile?.email ||
      user?.email ||
      '',
    addressLine1:
      buyNowSession?.formDraft?.addressLine1 || savedAddr?.addressLine1 || '',
    addressLine2:
      buyNowSession?.formDraft?.addressLine2 || savedAddr?.addressLine2 || '',
    city: buyNowSession?.formDraft?.city || savedAddr?.city || '',
    state: buyNowSession?.formDraft?.state || savedAddr?.state || '',
    pincode:
      buyNowSession?.formDraft?.pincode ||
      buyNowSession?.pincode ||
      savedAddr?.pincode ||
      '',
    recipientName:
      buyNowSession?.formDraft?.recipientName ??
      buyNowSession?.recipientName ??
      '',
    giftMessage:
      buyNowSession?.formDraft?.giftMessage ?? buyNowSession?.giftMessage ?? '',
    deliveryDate:
      buyNowSession?.formDraft?.deliveryDate ||
      buyNowSession?.deliveryDate ||
      getDeliveryDateISO(1),
  }));

  // Prefill from account/saved address when auth or profile loads
  useEffect(() => {
    if (user || profile || savedAddr) {
      setAddress((prev) => ({
        ...prev,
        fullName:
          prev.fullName ||
          savedAddr?.fullName ||
          profile?.full_name ||
          user?.user_metadata?.full_name ||
          '',
        email: prev.email || savedAddr?.email || profile?.email || user?.email || '',
        phone:
          prev.phone ||
          savedAddr?.phone ||
          profile?.phone ||
          user?.user_metadata?.phone ||
          '',
        addressLine1: prev.addressLine1 || savedAddr?.addressLine1 || '',
        city: prev.city || savedAddr?.city || '',
        state: prev.state || savedAddr?.state || '',
        pincode: prev.pincode || savedAddr?.pincode || '',
      }));
    }
    if (user) {
      setAuthPromptVisible(false);
    }
  }, [user, profile, savedAddr]);

  // Redirect to shop if opened directly without a valid product once products have loaded
  useEffect(() => {
    if (productsLoading || redirectedRef.current) return;
    if (!buyNowSession || !product) {
      redirectedRef.current = true;
      showToast('Please select a gift to continue with Buy Now.');
      navigateTo('shop');
    }
  }, [productsLoading, buyNowSession, product, navigateTo, showToast]);

  // Mirror form values into sessionStorage so refresh & back navigation preserve them
  const syncFormDraft = (next: ShippingAddress) => {
    updateBuyNowSession({
      pincode: next.pincode,
      recipientName: next.recipientName,
      giftMessage: next.giftMessage,
      deliveryDate: next.deliveryDate || getDeliveryDateISO(1),
      formDraft: next,
    });
  };

  const totals = useMemo(
    () =>
      calculateBuyNowTotals(
        product,
        buyNowSession,
        buyNowSession?.appliedPromo || null
      ),
    [product, buyNowSession]
  );

  if (productsLoading || !buyNowSession || !product) {
    return (
      <div className="min-h-[65vh] bg-[#FFF9F3] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] p-8 text-center max-w-sm w-full space-y-3">
          <Loader2 className="w-7 h-7 text-[#A31F4B] animate-spin motion-reduce:animate-none mx-auto" />
          <p className="font-serif text-lg font-bold text-[#2A1418]">
            Preparing your order…
          </p>
          <p className="text-xs text-[#5C3D3A]">
            Checking availability for your selected gift.
          </p>
        </div>
      </div>
    );
  }

  const handleBackToProduct = () => {
    if (buyNowSession.sourceProductId) {
      navigateTo('product', { productId: buyNowSession.sourceProductId });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateTo('shop');
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setAddress((prev) => {
      const next = { ...prev, [name]: value };
      syncFormDraft(next);
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleFieldChange = (name: keyof ShippingAddress, value: string) => {
    setAddress((prev) => {
      const next = { ...prev, [name]: value };
      syncFormDraft(next);
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleQuantityChange = (delta: number) => {
    const nextQty = Math.max(1, Math.min(20, buyNowSession.quantity + delta));
    updateBuyNowSession({ quantity: nextQty });
  };

  const handleToggleGiftWrap = () => {
    updateBuyNowSession({ giftWrap: !buyNowSession.giftWrap });
  };

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponMessage({ type: 'error', text: 'Enter a coupon code like GIFTORA10.' });
      return;
    }
    setCouponLoading(true);
    setCouponMessage(null);
    try {
      const res = await couponService.validateCoupon(clean, totals.subtotal);
      if (res.valid && res.promo) {
        updateBuyNowSession({
          couponCode: res.promo.code,
          appliedPromo: res.promo,
        });
        setCouponInput(res.promo.code);
        setCouponMessage({ type: 'success', text: res.message });
      } else {
        setCouponMessage({ type: 'error', text: res.message });
      }
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    updateBuyNowSession({ couponCode: '', appliedPromo: null });
    setCouponInput('');
    setCouponMessage(null);
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const validationErrors = validateBuyNowAddress(address);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setActiveStep(1);
      const firstKey = Object.keys(validationErrors)[0];
      const el = document.getElementById(`checkout-${firstKey}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus();
      showToast('Please check the highlighted delivery fields.');
      return;
    }

    if (!user) {
      setAuthPromptVisible(true);
      showToast('Please sign in to place your order. Your details are saved.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setActiveStep(2);
    try {
      await placeBuyNowOrder(
        address,
        paymentMethod,
        { ...buyNowSession, formDraft: address },
        buyNowSession.appliedPromo || null
      );
    } catch (err: any) {
      showToast(
        err?.message || 'Unable to place your order. Please try again.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const appliedPromo = buyNowSession.appliedPromo;
  const itemLinePrice = product.price * buyNowSession.quantity;

  // Shared inner content of the Order Summary card (rendered expanded on desktop, collapsible on mobile)
  const summaryDetailsContent = (
    <div className="space-y-4">
      {/* Product Row */}
      <div className="flex items-start gap-3">
        <div
          className="w-18 h-18 rounded-2xl overflow-hidden shrink-0 border border-[#F3DDD8] bg-[#F8E7E4]"
          style={{ backgroundColor: product.pastelBgColor || '#F8E7E4' }}
        >
          <OptimizedImage
            src={product.image}
            alt={product.name}
            width={72}
            height={72}
            sizes="72px"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B8893A]">
            {product.categoryLabel}
          </span>
          <h3 className="font-serif text-base font-bold text-[#2A1418] leading-snug line-clamp-2">
            {product.name}
          </h3>
          {(buyNowSession.selectedOption || product.dimensions) && (
            <p className="text-[11.5px] text-[#5C3D3A] mt-0.5 truncate">
              {buyNowSession.selectedOption || product.dimensions}
            </p>
          )}
          <p className="text-xs font-semibold text-[#A31F4B] mt-1 tabular-nums">
            {formatINR(product.price)} each
          </p>
        </div>
      </div>

      {/* Quantity Stepper + Gift Wrap Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F3DDD8]">
        <div className="inline-flex items-center rounded-full border border-[#EBD3CF] bg-[#FFF9F3] h-11 px-1">
          <button
            type="button"
            onClick={() => handleQuantityChange(-1)}
            disabled={buyNowSession.quantity <= 1}
            aria-label="Decrease quantity"
            className="w-10 h-10 rounded-full flex items-center justify-center text-base font-semibold text-[#2A1418] hover:text-[#A31F4B] disabled:opacity-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B]"
          >
            −
          </button>
          <span
            data-testid="buynow-qty"
            className="min-w-[28px] text-center text-sm font-bold text-[#2A1418] tabular-nums"
          >
            {buyNowSession.quantity}
          </span>
          <button
            type="button"
            onClick={() => handleQuantityChange(1)}
            disabled={buyNowSession.quantity >= 20}
            aria-label="Increase quantity"
            className="w-10 h-10 rounded-full flex items-center justify-center text-base font-semibold text-[#2A1418] hover:text-[#A31F4B] disabled:opacity-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B]"
          >
            +
          </button>
        </div>

        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-2xl bg-[#F8E7E4]/70 border border-[#F3DDD8] cursor-pointer text-xs font-medium text-[#2A1418]">
          <input
            type="checkbox"
            checked={buyNowSession.giftWrap}
            onChange={handleToggleGiftWrap}
            className="accent-[#A31F4B] w-4 h-4"
          />
          <Gift className="w-3.5 h-3.5 text-[#A31F4B] shrink-0" />
          <span>Gift wrap (+₹{GIFT_WRAP_FEE})</span>
        </label>
      </div>

      {/* Coupon Field */}
      <div className="pt-3 border-t border-[#F3DDD8] space-y-2">
        <label
          htmlFor="buynow-coupon"
          className="block text-xs font-semibold text-[#2A1418]"
        >
          Have a coupon?
        </label>
        {appliedPromo ? (
          <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <span>{appliedPromo.code} applied</span>
            </span>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              aria-label="Remove coupon"
              className="w-7 h-7 rounded-full hover:bg-emerald-100 text-emerald-800 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              id="buynow-coupon"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="GIFTORA10"
              className="flex-1 min-w-0 h-11 bg-white border border-[#EBD3CF] rounded-2xl px-3.5 text-sm text-[#2A1418] uppercase placeholder:normal-case placeholder:text-[#5C3D3A]/60 focus:outline-none focus:border-[#A31F4B] focus:ring-2 focus:ring-[#A31F4B]/15"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={couponLoading}
              className="h-11 px-4 rounded-2xl bg-[#2A1418] hover:bg-[#3d2025] text-white text-xs font-semibold transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-60 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B]"
            >
              {couponLoading ? 'Applying…' : 'Apply'}
            </button>
          </div>
        )}
        {couponMessage && (
          <p
            className={`text-[11.5px] font-medium ${
              couponMessage.type === 'success'
                ? 'text-emerald-700'
                : 'text-[#A31F4B]'
            }`}
          >
            {couponMessage.text}
          </p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="pt-3 border-t border-[#F3DDD8] space-y-2 text-xs text-[#5C3D3A]">
        <div className="flex justify-between">
          <span>
            Item price ({buyNowSession.quantity} × {formatINR(product.price)})
          </span>
          <span className="font-semibold text-[#2A1418] tabular-nums">
            {formatINR(itemLinePrice)}
          </span>
        </div>

        {totals.giftWrapTotal > 0 && (
          <div className="flex justify-between">
            <span>Boutique gift wrapping</span>
            <span className="font-semibold text-[#2A1418] tabular-nums">
              {formatINR(totals.giftWrapTotal)}
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span>Delivery</span>
          <span className="font-semibold text-[#2A1418] tabular-nums">
            {totals.deliveryFee === 0 ? (
              <span className="text-emerald-700">FREE</span>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </span>
        </div>

        {totals.discount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Discount ({appliedPromo?.code})</span>
            <span className="font-semibold tabular-nums">
              −{formatINR(totals.discount)}
            </span>
          </div>
        )}

        <div className="flex justify-between items-baseline pt-2.5 border-t border-[#F3DDD8]">
          <span className="text-sm font-bold text-[#2A1418]">Total</span>
          <span
            data-testid="buynow-total"
            className="font-serif text-xl font-bold text-[#A31F4B] tabular-nums"
          >
            {formatINR(totals.total)}
          </span>
        </div>

        {totals.amountNeededForFreeDelivery > 0 && (
          <p className="text-[11px] text-[#B8893A] font-medium">
            Add {formatINR(totals.amountNeededForFreeDelivery)} more to unlock free delivery.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-[#FFF9F3] min-h-screen pt-6 pb-28 lg:py-10">
      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar: Back link + 3-Step Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={handleBackToProduct}
            className="inline-flex items-center gap-1.5 min-h-[44px] self-start text-sm font-semibold text-[#5C3D3A] hover:text-[#A31F4B] transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] rounded-full pr-2"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to product</span>
          </button>

          {/* 3-Step Indicator: Address → Payment → Done */}
          <nav aria-label="Checkout progress" className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                activeStep === 1 ? 'text-[#A31F4B]' : 'text-[#B8893A]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                  activeStep === 1
                    ? 'bg-[#A31F4B] text-white'
                    : 'bg-[#B8893A] text-white'
                }`}
              >
                {activeStep > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
              </span>
              <span>Address</span>
            </span>

            <span className="w-6 h-[1.5px] bg-[#EBD3CF]" aria-hidden="true" />

            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                activeStep === 2 ? 'text-[#A31F4B]' : 'text-[#5C3D3A]/70'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border ${
                  activeStep === 2
                    ? 'bg-[#A31F4B] border-[#A31F4B] text-white'
                    : 'bg-white border-[#EBD3CF] text-[#5C3D3A]'
                }`}
              >
                2
              </span>
              <span>Payment</span>
            </span>

            <span className="w-6 h-[1.5px] bg-[#EBD3CF]" aria-hidden="true" />

            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5C3D3A]/70">
              <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold bg-white border border-[#EBD3CF] text-[#5C3D3A]">
                3
              </span>
              <span>Done</span>
            </span>
          </nav>
        </div>

        <div className="mb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2A1418] leading-tight">
            Complete Your Order
          </h1>
          <p className="text-xs sm:text-sm text-[#5C3D3A] mt-1">
            Express single-item checkout — your shopping bag stays untouched.
          </p>
        </div>

        {/* Inline sign-in notice (shown only if guest clicks Place Order — NO blur/modal overlay on page load) */}
        {authPromptVisible && !user && (
          <div className="mb-6 bg-white rounded-3xl p-5 border border-[#A31F4B]/30 shadow-[0_8px_24px_rgba(140,28,69,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF0F5] text-[#A31F4B] flex items-center justify-center shrink-0">
                <LogIn className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-bold text-[#2A1418]">
                  Sign in to confirm your order
                </h2>
                <p className="text-xs text-[#5C3D3A] mt-0.5">
                  Your delivery details and coupon are safely kept for this session.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal('login', { redirectTo: 'buy-now' })}
              className="min-h-[44px] px-6 rounded-full bg-[#A31F4B] hover:bg-[#82143A] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B]"
            >
              Sign In / Register
            </button>
          </div>
        )}

        <form id="buy-now-form" onSubmit={handleSubmitOrder} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* MOBILE COLLAPSIBLE ORDER SUMMARY (shown FIRST on < lg) */}
            <div className="lg:hidden bg-white rounded-3xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] overflow-hidden">
              <button
                type="button"
                onClick={() => setSummaryExpanded((prev) => !prev)}
                aria-expanded={summaryExpanded}
                className="w-full p-4 flex items-center gap-3 text-left min-h-[44px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A31F4B]"
              >
                <div
                  className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[#F3DDD8]"
                  style={{ backgroundColor: product.pastelBgColor || '#F8E7E4' }}
                >
                  <OptimizedImage
                    src={product.image}
                    alt={product.name}
                    width={48}
                    height={48}
                    sizes="48px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10.5px] font-semibold text-[#5C3D3A] uppercase tracking-wider block">
                    Order summary · Qty {buyNowSession.quantity}
                  </span>
                  <span className="font-serif text-sm font-bold text-[#2A1418] truncate block">
                    {product.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-serif text-base font-bold text-[#A31F4B] tabular-nums">
                    {formatINR(totals.total)}
                  </span>
                  {summaryExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[#5C3D3A]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#5C3D3A]" />
                  )}
                </div>
              </button>
              {summaryExpanded && (
                <div className="px-4 pb-5 pt-3 border-t border-[#F3DDD8]">
                  {summaryDetailsContent}
                </div>
              )}
            </div>

            {/* LEFT COLUMN (~60% on desktop): Delivery Details + Payment Methods */}
            <div className="lg:col-span-7 space-y-6 min-w-0">
              <CheckoutAddressForm
                address={address}
                onChange={handleInputChange}
                onFieldChange={handleFieldChange}
                errors={errors}
                stepNumber={1}
                showDeliveryChips
                showPincodeCheck
                onFocusSection={() => setActiveStep(1)}
              />

              <CheckoutPaymentMethods
                paymentMethod={paymentMethod}
                onChangeMethod={(m) => {
                  setPaymentMethod(m);
                  setActiveStep(2);
                }}
                upiId={upiId}
                onChangeUpiId={setUpiId}
                stepNumber={2}
                onFocusSection={() => setActiveStep(2)}
              />

              {/* Mobile Trust Row */}
              <div className="lg:hidden bg-white rounded-3xl p-4 border border-[#F3DDD8] grid grid-cols-3 gap-2 text-center text-[10.5px] font-medium text-[#5C3D3A]">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#A31F4B]" />
                  <span>100% Quality Inspected</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-[#A31F4B]" />
                  <span>Same-day delivery</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Lock className="w-4 h-4 text-[#A31F4B]" />
                  <span>Secure payment</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (~40% on desktop): Sticky Order Summary Card */}
            <aside className="hidden lg:block lg:col-span-5 sticky top-24">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-5">
                <h2 className="font-serif text-xl font-bold text-[#2A1418]">
                  Order summary
                </h2>

                {summaryDetailsContent}

                {/* Place Order Button */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-13 rounded-full bg-[#A31F4B] hover:bg-[#82143A] disabled:opacity-65 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                        <span>Placing your order…</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Place order · {formatINR(totals.total)}</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-[#5C3D3A] flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3 text-[#B8893A]" />
                    <span>Secure checkout</span>
                  </p>
                </div>

                {/* Trust Row */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#F3DDD8] text-center text-[10.5px] font-medium text-[#5C3D3A]">
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-[#A31F4B]" />
                    <span>100% Quality Inspected</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Truck className="w-4 h-4 text-[#A31F4B]" />
                    <span>Same-day delivery</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Lock className="w-4 h-4 text-[#A31F4B]" />
                    <span>Secure payment</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>

      {/* MOBILE STICKY BOTTOM BAR (solid surface — no blur, BottomTabBar hidden on this page) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDFB] border-t border-[#EBD3CF] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(42,20,24,0.08)]">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-[10.5px] font-medium text-[#5C3D3A] leading-none">
              Total payable
            </span>
            <span className="font-serif text-xl font-bold text-[#A31F4B] tabular-nums leading-tight">
              {formatINR(totals.total)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleSubmitOrder()}
            disabled={isSubmitting}
            className="h-12 px-7 rounded-full bg-[#A31F4B] hover:bg-[#82143A] disabled:opacity-65 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors motion-reduce:transition-none cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                <span>Placing…</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 shrink-0" />
                <span>Place order</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
