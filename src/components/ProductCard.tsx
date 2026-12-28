import React, { useEffect, useRef, useState } from 'react';
import { Heart, Star, ShoppingBag, Eye, Zap, Truck, Check } from 'lucide-react';
import { Product } from '../types/ecommerce';
import { useEcommerce } from '../context/EcommerceContext';
import { FREE_DELIVERY_THRESHOLD, formatINR } from '../utils/cart';
import { getDiscountPercent } from '../utils/categoryFilters';
import { OptimizedImage } from './OptimizedImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    navigateTo,
    addToCart,
    startBuyNow,
    toggleWishlist,
    isWishlisted,
    openQuickView,
    showToast,
  } = useEcommerce();

  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const wishlisted = isWishlisted(product.id);
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const hasFreeDelivery = product.price >= FREE_DELIVERY_THRESHOLD;

  const handleOpenProduct = () => {
    navigateTo('product', { productId: product.id });
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleMobileAddToBag = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, 1);
    showToast('Added to bag');
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    startBuyNow({
      productId: product.id,
      quantity: 1,
      giftWrap: false,
      selectedOption: product.dimensions,
    });
  };

  return (
    <div className="group min-w-0 w-full h-full flex flex-col bg-white rounded-[22px] md:rounded-[22px] border border-[#F3DDD8] overflow-hidden shadow-[0_8px_24px_rgba(140,28,69,0.08)] md:shadow-[0_8px_24px_rgba(140,28,69,0.08)] md:hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(140,28,69,0.14)] hover:border-[#EBD3CF] transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none relative">
      {/* ================================================================ */}
      {/* MOBILE IMAGE AREA (below md)                                     */}
      {/* ================================================================ */}
      <div
        className="md:hidden bg-[#F8E7E4] p-2 cursor-pointer"
        onClick={handleOpenProduct}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F3DDD8]/40">
          <OptimizedImage
            src={product.image}
            alt={product.name}
            sizes="(max-width: 767px) 50vw, 25vw"
            className="w-full h-full object-cover"
          />

          {/* Badge (top-left) */}
          {product.badge && (
            <div className="absolute top-1.5 left-1.5 bg-white/95 backdrop-blur-sm text-[#A31F4B] text-[9px] font-semibold tracking-wide px-2 py-1 rounded-full shadow-xs uppercase leading-none">
              {product.badge}
            </div>
          )}

          {/* Wishlist Heart — nudged down 28px below badge on narrow (<360px) screens so they never collide */}
          <button
            type="button"
            onClick={handleWishlistClick}
            className={`absolute right-1.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors motion-reduce:transition-none cursor-pointer ${
              product.badge ? 'top-[34px] min-[360px]:top-1.5' : 'top-1.5'
            } ${
              wishlisted
                ? 'bg-[#A31F4B] text-white'
                : 'bg-white text-[#A31F4B]'
            }`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* Rating Pill (bottom-left of image) */}
          <div className="absolute bottom-1.5 left-1.5 bg-white/90 backdrop-blur-[2px] rounded-full px-2 py-0.5 text-[10.5px] flex items-center gap-0.5 shadow-xs text-[#2A1418] leading-tight">
            <Star className="w-2.5 h-2.5 fill-[#F2A81D] text-[#F2A81D] shrink-0" />
            <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="font-normal text-[#5C3D3A] tabular-nums">({product.reviewCount})</span>
          </div>

          {!product.inStock && (
            <div className="absolute bottom-1.5 right-1.5 bg-[#2A1418]/90 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Sold Out
            </div>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* DESKTOP IMAGE AREA (md and above)                                */}
      {/* ================================================================ */}
      <div
        className="hidden md:block bg-[#F8E7E4] p-2.5 cursor-pointer"
        onClick={handleOpenProduct}
      >
        <div className="relative h-[190px] w-full overflow-hidden rounded-2xl bg-[#F3DDD8]/40">
          <OptimizedImage
            src={product.image}
            alt={product.name}
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none"
          />

          {/* Top-left badge */}
          {product.badge && (
            <div className="absolute top-2 left-2 bg-white text-[#A31F4B] text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-xs leading-none">
              {product.badge}
            </div>
          )}

          {/* Top-right wishlist heart (34px white circle, never overlapping badge) */}
          <button
            type="button"
            onClick={handleWishlistClick}
            className={`absolute top-2 right-2 w-[34px] h-[34px] rounded-full flex items-center justify-center transition-colors duration-200 shadow-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1 ${
              wishlisted
                ? 'bg-[#A31F4B] text-white'
                : 'bg-white text-[#A31F4B] hover:bg-[#FFF0F4]'
            }`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* Bottom-left rating pill */}
          <div className="absolute bottom-2 left-2 bg-white/90 rounded-full px-2 py-0.5 text-[11px] font-semibold flex items-center gap-1 shadow-xs text-[#2A1418] leading-tight">
            <Star className="w-3 h-3 fill-[#F2A81D] text-[#F2A81D] shrink-0" />
            <span className="tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="font-normal text-[#5C3D3A] tabular-nums">
              ({product.reviewCount})
            </span>
          </div>

          {!product.inStock && (
            <div className="absolute bottom-2 right-2 bg-[#2A1418]/90 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
              Sold Out
            </div>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* MOBILE CARD CONTENT (below md)                                   */}
      {/* ================================================================ */}
      <div className="md:hidden px-2.5 pt-2 pb-3 flex-1 flex flex-col min-w-0 bg-white">
        <span className="text-[9.5px] tracking-[0.12em] font-semibold uppercase text-[#966C24] truncate">
          {product.categoryLabel}
        </span>

        <h3
          onClick={handleOpenProduct}
          className="font-serif text-[14.5px] leading-tight font-semibold text-[#2A1418] line-clamp-2 min-h-[35px] mt-0.5 cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Price Row */}
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 mt-1.5">
          <span className="font-serif text-[19px] font-semibold text-[#2A1418] tabular-nums leading-none">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-[#6B5258] line-through tabular-nums leading-none">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="text-[9.5px] font-semibold text-[#2F6B3A] bg-[#E3F3E4] rounded-full px-1.5 py-0.5 leading-tight whitespace-nowrap">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Free delivery note when eligible */}
        {hasFreeDelivery && (
          <div className="mt-1 flex items-center gap-1 text-[10.5px] font-medium text-[#5C3D3A]">
            <Truck className="w-3 h-3 text-[#2F6B3A] shrink-0" />
            <span className="truncate">Free delivery</span>
          </div>
        )}

        {/* Dedicated Actions Row */}
        <div className="mt-auto pt-2.5 flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={handleMobileAddToBag}
            disabled={!product.inStock}
            aria-label="Add to bag"
            title={product.inStock ? 'Add to bag' : 'Out of Stock'}
            className={`w-[38px] h-[38px] shrink-0 rounded-full border-[1.5px] flex items-center justify-center transition-colors motion-reduce:transition-none active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
              justAdded
                ? 'border-[#2F6B3A] bg-[#E3F3E4] text-[#2F6B3A]'
                : 'border-[#2A1418] bg-white text-[#2A1418]'
            }`}
          >
            {justAdded ? (
              <Check className="w-[18px] h-[18px]" strokeWidth={2.25} />
            ) : (
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.85} />
            )}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!product.inStock}
            aria-label={`Buy ${product.name} now`}
            className="flex-1 min-w-0 h-[38px] rounded-full bg-[#A31F4B] hover:bg-[#82143A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[12px] min-[360px]:text-[12.5px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1 px-2 active:scale-95 transition-transform motion-reduce:transition-none cursor-pointer"
          >
            {product.inStock && (
              <Zap className="hidden min-[340px]:inline-block w-3.5 h-3.5 shrink-0 fill-current" />
            )}
            <span>{product.inStock ? 'Buy Now' : 'Sold Out'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* DESKTOP CARD CONTENT (md and above)                              */}
      {/* ================================================================ */}
      <div className="hidden md:flex px-4 pt-3 pb-4 flex-col flex-1 min-w-0 bg-white">
        <span className="text-[10px] tracking-[0.13em] font-semibold uppercase text-[#B8893A] truncate">
          {product.categoryLabel}
        </span>

        <h3
          onClick={handleOpenProduct}
          className="font-serif text-[15.5px] leading-snug font-semibold text-[#2A1418] group-hover:text-[#A31F4B] transition-colors line-clamp-2 min-h-[38px] mt-1 cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Price Row */}
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-2">
          <span className="font-serif text-[20px] font-semibold text-[#2A1418] tabular-nums leading-none">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#6B5258] line-through tabular-nums leading-none">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="text-[10px] font-semibold text-[#2F6B3A] bg-[#E3F3E4] rounded-full px-2 py-0.5 leading-tight whitespace-nowrap">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Free delivery note when eligible */}
        {hasFreeDelivery && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-[#5C3D3A]">
            <Truck className="w-3.5 h-3.5 text-[#2F6B3A] shrink-0" />
            <span>Free delivery</span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto pt-3 flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!product.inStock) return;
              addToCart(product, 1);
            }}
            disabled={!product.inStock}
            aria-label={`Add ${product.name} to bag`}
            title={product.inStock ? 'Add to Bag' : 'Out of Stock'}
            className="w-10 h-10 shrink-0 rounded-full border-[1.5px] border-[#2A1418] bg-white text-[#2A1418] hover:bg-[#2A1418] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!product.inStock}
            aria-label={`Buy ${product.name} now`}
            className="flex-1 min-w-0 h-10 rounded-full bg-[#A31F4B] hover:bg-[#82143A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] focus-visible:ring-offset-1"
          >
            {product.inStock && (
              <Zap className="w-3.5 h-3.5 shrink-0 fill-current" />
            )}
            <span>{product.inStock ? 'Buy Now' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
