import React, { useState, useEffect } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { formatINR, checkPincodeDelivery, GIFT_WRAP_FEE } from '../utils/cart';
import { ProductCard } from '../components/ProductCard';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  Star,
  Heart,
  ShoppingBag,
  Gift,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Package,
  Zap,
  Loader2,
} from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const {
    products,
    productsLoading,
    selectedProductId,
    addToCart,
    startBuyNow,
    toggleWishlist,
    isWishlisted,
    navigateTo,
  } = useEcommerce();

  const product =
    products.find((p) => p.id === selectedProductId) || products[0] || null;

  const [activeImage, setActiveImage] = useState(product?.image || '');
  const [quantity, setQuantity] = useState(1);
  const [giftWrap, setGiftWrap] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [activeAction, setActiveAction] = useState<'cart' | 'buy' | null>(null);

  useEffect(() => {
    if (product?.image) {
      setActiveImage(product.image);
    }
    setQuantity(1);
  }, [product?.id, product?.image]);

  // Pincode state
  const [pincode, setPincode] = useState('560038');
  const [pincodeResult, setPincodeResult] = useState<{
    checked: boolean;
    serviceable: boolean;
    message: string;
  } | null>(null);

  if (productsLoading && !product) {
    return (
      <div className="py-16 bg-[#FFF9F3] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] p-8 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 aspect-square rounded-2xl bg-[#FBEBE6]" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-4 w-24 bg-[#FBEBE6] rounded" />
              <div className="h-10 w-3/4 bg-[#FBEBE6] rounded" />
              <div className="h-8 w-32 bg-[#FBEBE6] rounded" />
              <div className="h-24 w-full bg-[#FBEBE6] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 bg-[#FFF9F3] min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-10 text-center border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-md space-y-4">
          <Package className="w-10 h-10 text-[#A81F4C] mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-[#1A111C]">Product Not Found</h1>
          <p className="text-xs text-[#463C49]">
            This gift may have been removed or is currently unavailable.
          </p>
          <button
            onClick={() => navigateTo('shop')}
            className="bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-6 py-3 rounded-full cursor-pointer"
          >
            Back to Gift Shop
          </button>
        </div>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkPincodeDelivery(pincode);
    setPincodeResult({
      checked: true,
      serviceable: res.serviceable,
      message: res.message,
    });
  };

  const liveTotal = (product.price + (giftWrap ? GIFT_WRAP_FEE : 0)) * quantity;

  const handleAddToCart = async () => {
    if (!product.inStock || activeAction) return;
    setActiveAction('cart');
    try {
      await Promise.resolve(
        addToCart(product, quantity, {
          giftWrap,
          recipientName: recipientName.trim() || undefined,
          giftMessage: giftMessage.trim() || undefined,
          deliveryDate,
        })
      );
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    } finally {
      setActiveAction(null);
    }
  };

  const handleBuyNow = () => {
    if (!product.inStock || activeAction) return;
    setActiveAction('buy');
    try {
      startBuyNow({
        productId: product.id,
        quantity,
        giftWrap,
        selectedOption: product.dimensions,
        recipientName: recipientName.trim() || undefined,
        giftMessage: giftMessage.trim() || undefined,
        deliveryDate,
        pincode: pincode.trim() || undefined,
      });
    } finally {
      setActiveAction(null);
    }
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="relative overflow-hidden pt-10 pb-24 md:py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      {/* Decorative soft blurred circles behind top heading area */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#F9D3DC] blur-3xl opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -right-28 w-80 h-80 rounded-full bg-[#FCE1C8] blur-3xl opacity-40"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463C49] hover:text-[#A81F4C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>
          <div className="text-xs text-[#463C49] flex items-center gap-1.5">
            <span
              onClick={() => navigateTo('home')}
              className="hover:text-[#A81F4C] cursor-pointer"
            >
              Home
            </span>
            <span>/</span>
            <span
              onClick={() => navigateTo('category', { categoryId: product.category })}
              className="hover:text-[#A81F4C] cursor-pointer"
            >
              {product.categoryLabel}
            </span>
            <span>/</span>
            <span className="text-[#1A111C] font-semibold truncate max-w-xs">
              {product.name}
            </span>
          </div>
        </div>

        {/* Main Product Container: Two-Column Split */}
        <div className="bg-white rounded-3xl border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] p-6 sm:p-8 lg:p-10 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Image Gallery & Zoom */}
            <div className="lg:col-span-6 space-y-4">
              <div
                className="relative aspect-square w-full rounded-2xl overflow-hidden p-3 border border-[#F3DDD8] group cursor-crosshair"
                style={{ backgroundColor: product.pastelBgColor || '#FFF0F5' }}
              >
                <OptimizedImage
                  src={activeImage || product.image}
                  alt={product.name}
                  priority
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-115"
                />

                {product.badge && (
                  <span className="absolute top-4 left-4 bg-white/95 text-[#A81F4C] text-xs font-bold px-3 py-1 rounded-full shadow-sm border border-[#F3DDD8] uppercase tracking-wider">
                    {product.badge}
                  </span>
                )}

                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm text-[11px] text-[#463C49] px-2.5 py-1 rounded-full shadow-xs">
                  Hover to inspect details
                </div>
              </div>

              {/* Thumbnails */}
              {product.thumbnailImages && product.thumbnailImages.length > 1 && (
                <div className="flex gap-3">
                  {product.thumbnailImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-20 h-20 rounded-xl overflow-hidden border-2 p-1 transition-all cursor-pointer ${
                        activeImage === img ? 'border-[#A81F4C] scale-102' : 'border-transparent bg-pink-50'
                      }`}
                    >
                      <OptimizedImage
                        src={img}
                        alt={`Thumbnail ${idx + 1}`}
                        width={72}
                        height={72}
                        sizes="80px"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#F3DDD8] text-xs text-[#463C49]">
                <div className="flex items-center gap-2 bg-[#FBEBE6] border border-[#F3DDD8] rounded-xl px-3 py-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#A81F4C] shrink-0" />
                  <span>100% Quality Inspected</span>
                </div>
                <div className="flex items-center gap-2 bg-[#FBEBE6] border border-[#F3DDD8] rounded-xl px-3 py-2.5">
                  <Truck className="w-4 h-4 text-[#A81F4C] shrink-0" />
                  <span>Temperature Controlled Transit</span>
                </div>
              </div>
            </div>

            {/* Right Column: Pricing, Customizations, Delivery, Actions */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between text-xs text-[#463C49] mb-1">
                  <span className="uppercase tracking-wider font-bold text-[#A81F4C]">
                    {product.categoryLabel}
                  </span>
                  <div className="flex items-center gap-1.5 text-[#1A111C]">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="font-bold">{product.rating.toFixed(1)}</span>
                    <span className="text-[#463C49]">({product.reviewCount} customer reviews)</span>
                  </div>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C] leading-snug">
                  {product.name}
                </h1>

                {/* Price & Stock block */}
                <div className="flex flex-wrap items-baseline gap-2 mt-2">
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-[#A81F4C] tabular-nums">
                    {formatINR(product.price)}
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="text-base text-[#463C49] line-through tabular-nums">
                        {formatINR(product.originalPrice)}
                      </span>
                      <span className="bg-[#FFF0F5] text-[#A81F4C] text-xs font-bold px-2 py-0.5 rounded-full border border-pink-200">
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                  <span className="text-xs text-[#463C49]">Inclusive of all taxes</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      product.inStock
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {product.inStock
                      ? typeof product.stock === 'number'
                        ? `In Stock (${product.stock} left)`
                        : 'In Stock'
                      : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-[#463C49] leading-relaxed">
                {product.description}
              </p>

              {/* Highlights */}
              {product.features && product.features.length > 0 && (
                <div className="bg-[#FBEBE6] rounded-2xl p-3.5 border border-[#F3DDD8] space-y-1.5 text-xs">
                  <p className="font-semibold text-[#1A111C] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#A81F4C]" />
                    <span>Gifting Highlights:</span>
                  </p>
                  <ul className="space-y-1 text-[#463C49] pl-5 list-disc">
                    {product.features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                    {product.dimensions && <li>{product.dimensions}</li>}
                  </ul>
                </div>
              )}

              {/* Gifting Customizations Box */}
              <div className="bg-white rounded-2xl p-4 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.06)] space-y-3">
                <h3 className="font-semibold text-sm text-[#1A111C] flex items-center gap-2 mb-3">
                  <Gift className="w-4 h-4 text-[#A81F4C]" />
                  <span>Personalize This Gift</span>
                </h3>

                {/* Gift Wrapping checkbox */}
                <label className="flex items-start gap-2 p-3 rounded-xl bg-[#FBEBE6] border border-[#F3DDD8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="accent-[#A81F4C] w-4 h-4 mt-0.5 shrink-0"
                  />
                  <div>
                    <span className="text-sm font-semibold text-[#1A111C] block leading-snug">
                      Add Boutique Gift Wrapping (+₹99)
                    </span>
                    <span className="text-xs text-[#463C49]">
                      Hand-wrapped in delicate pastel parchment with embossed silk bow and custom seal.
                    </span>
                  </div>
                </label>

                {/* Recipient Name & Delivery Date side by side on desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-[#1A111C] mb-1">
                      Recipient&apos;s Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Maya Roy"
                      className="w-full h-10 bg-white border border-[#EBD3CF] rounded-xl px-3.5 text-sm text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#1A111C] mb-1">
                      Select Delivery Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="w-full h-10 bg-white border border-[#EBD3CF] rounded-xl px-3.5 text-sm text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                      />
                    </div>
                  </div>
                </div>

                {/* Greeting Card Message (full width below) */}
                <div>
                  <label className="block text-sm font-semibold text-[#1A111C] mb-1">
                    Personalized Message Card (Included Free)
                  </label>
                  <textarea
                    rows={2}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write your sweet heartfelt message here..."
                    className="w-full min-h-[64px] resize-none bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2 text-sm text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>
              </div>

              {/* Delivery Pincode Checker */}
              <div>
                <label className="block text-sm font-semibold text-[#1A111C] mb-1.5 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#A81F4C]" />
                  <span>Check Delivery Availability</span>
                </label>
                <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={pincode}
                    maxLength={6}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit Pincode"
                    className="flex-1 h-10 bg-white border border-[#EBD3CF] rounded-xl px-3.5 text-sm text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                  <button
                    type="submit"
                    className="h-10 bg-[#1A111C] hover:bg-black text-white text-sm font-semibold px-5 rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    Check
                  </button>
                </form>
                {pincodeResult && (
                  <p
                    className={`text-xs mt-1.5 font-medium ${
                      pincodeResult.serviceable ? 'text-emerald-700' : 'text-red-500'
                    }`}
                  >
                    {pincodeResult.message}
                  </p>
                )}
              </div>

              {/* Purchase Actions: Row 1 (Quantity Stepper + Live Total) & Row 2 (Add to Bag, Buy Now, Wishlist) */}
              <div>
                {/* Row 1: Quantity Stepper + Live Total */}
                <div className="flex items-center justify-between gap-4">
                  <div
                    className={`inline-flex items-center rounded-full border border-[#EBD3CF] h-10 px-3.5 gap-4 bg-white ${
                      !product.inStock ? 'opacity-60' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={!product.inStock || quantity <= 1}
                      aria-label="Decrease quantity"
                      className="min-w-[40px] min-h-[40px] -ml-3 flex items-center justify-center rounded-full text-base font-medium text-[#1A111C] hover:text-[#A81F4C] disabled:text-gray-300 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C]"
                    >
                      −
                    </button>
                    <span className="min-w-[16px] text-center text-sm font-semibold text-[#1A111C] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={!product.inStock}
                      aria-label="Increase quantity"
                      className="min-w-[40px] min-h-[40px] -mr-3 flex items-center justify-center rounded-full text-base font-medium text-[#1A111C] hover:text-[#A81F4C] disabled:text-gray-300 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C]"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-medium text-[#463C49]">Total</span>
                    <span className="font-serif text-xl font-bold text-[#A81F4C] tabular-nums">
                      {formatINR(liveTotal)}
                    </span>
                  </div>
                </div>

                {/* Row 2: Add to Bag, Buy Now, Wishlist (all 44px height) */}
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!product.inStock || activeAction !== null}
                    className="flex-1 h-11 rounded-full bg-[#A81F4C] hover:bg-[#82143A] disabled:bg-gray-200 disabled:text-[#463C49] disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 shadow-sm transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C] focus-visible:ring-offset-2"
                  >
                    {activeAction === 'cart' ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                    )}
                    <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!product.inStock || activeAction !== null}
                    className="flex-1 h-11 rounded-full bg-white border-[1.5px] border-[#2A1F26] text-[#2A1F26] hover:bg-[#2A1F26] hover:text-white disabled:bg-gray-100 disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-gray-100 disabled:hover:text-gray-400 disabled:cursor-not-allowed text-sm font-medium inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A1F26] focus-visible:ring-offset-2"
                  >
                    {activeAction === 'buy' ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <Zap className="w-4 h-4 shrink-0" />
                    )}
                    <span>Buy Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    aria-pressed={wishlisted}
                    className={`w-11 h-11 shrink-0 rounded-full border border-[#EBD3CF] flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C] focus-visible:ring-offset-2 ${
                      wishlisted
                        ? 'bg-[#FFF0F5] text-[#A81F4C] border-[#A81F4C]/40'
                        : 'bg-white text-[#A81F4C] hover:bg-[#FFF0F5]'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <div className="mb-6">
              <span className="text-xs font-semibold text-[#A81F4C] uppercase tracking-wider">
                Pair With Delight
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#1A111C] mt-1">
                You May Also Adore
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Purchase Bar (replaces BottomTabBar on Product Detail page) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDFB]/95 backdrop-blur-md border-t border-[#EBD3CF] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_-6px_rgba(140,28,69,0.1)]">
        <div className="flex items-center justify-between gap-3">
          <div className="shrink-0">
            <span className="block text-[10px] font-medium text-[#463C49] leading-none">
              Total
            </span>
            <span className="font-serif text-lg font-bold text-[#A81F4C] tabular-nums leading-tight">
              {formatINR(liveTotal)}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock || activeAction !== null}
              className="flex-1 max-w-[140px] h-11 rounded-full bg-[#A81F4C] hover:bg-[#82143A] disabled:bg-gray-200 disabled:text-[#463C49] disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 px-3 shadow-sm transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A81F4C] focus-visible:ring-offset-2"
            >
              {activeAction === 'cart' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : null}
              <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!product.inStock || activeAction !== null}
              className="flex-1 max-w-[120px] h-11 rounded-full bg-white border-[1.5px] border-[#2A1F26] text-[#2A1F26] hover:bg-[#2A1F26] hover:text-white disabled:bg-gray-100 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium inline-flex items-center justify-center gap-1.5 px-3 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A1F26] focus-visible:ring-offset-2"
            >
              {activeAction === 'buy' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : null}
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
