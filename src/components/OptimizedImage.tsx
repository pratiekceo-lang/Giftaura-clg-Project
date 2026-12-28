import React, { useEffect, useRef, useState } from 'react';

const THUMB_600_BASENAMES = new Set([
  'Cute_Food_Gift_Basket_Ideas____c4df5f13.webp',
  'Perfect_Chocolate_Cake_Designs_for_Celebrations_93d952fb.webp',
  'The_plant_7228f68d.webp',
  'WhatsApp_Image_2026-12-17_at_7.18.00_PM_26178170.webp',
  'download__1__8df48498.webp',
  'download_e4b8e147.webp',
  'category_celebration_cake_1797684392463.webp',
  'category_cute_teddy_1797684395852.webp',
  'category_fresh_bouquets_1797684394096.webp',
  'category_indoor_plants_1797684395751.webp',
  'category_luxury_chocolates_1797684393809.webp',
  'hero_gift_collection_1797684395222.webp',
  'occasion_thumb_anniversary_1797867486502.webp',
  'occasion_thumb_birthday_1797867485505.webp',
  'occasion_thumb_festivals_1797867485765.webp',
  'occasion_thumb_wedding_1797867485146.webp',
]);

export function getResponsiveWebpSrcSet(src: string | undefined): string | undefined {
  if (!src) return undefined;
  const cleanSrc = src.split('?')[0];
  if (!cleanSrc.endsWith('.webp')) return undefined;
  const fileName = cleanSrc.slice(cleanSrc.lastIndexOf('/') + 1);
  if (!THUMB_600_BASENAMES.has(fileName)) return undefined;
  const thumbSrc = src.replace(/\.webp(\?.*)?$/i, '-600.webp$1');
  return `${thumbSrc} 600w, ${src} 1600w`;
}

export interface OptimizedImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src?: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  disableFade?: boolean;
  disableSrcSet?: boolean;
}

export const OptimizedImage = React.forwardRef<HTMLImageElement, OptimizedImageProps>(
  (
    {
      src,
      alt,
      width,
      height,
      priority = false,
      sizes = '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw',
      className = '',
      style,
      loading,
      decoding = 'async',
      referrerPolicy = 'no-referrer',
      disableFade = false,
      disableSrcSet = false,
      onLoad,
      onError,
      ...rest
    },
    forwardedRef
  ) => {
    const innerRef = useRef<HTMLImageElement | null>(null);
    const [isLoaded, setIsLoaded] = useState(priority || disableFade);

    const setRefs = (node: HTMLImageElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    useEffect(() => {
      if (priority || disableFade) {
        setIsLoaded(true);
        return;
      }
      const img = innerRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setIsLoaded(true);
      } else {
        setIsLoaded(false);
      }
    }, [src, priority, disableFade]);

    const resolvedSrcSet = disableSrcSet ? undefined : getResponsiveWebpSrcSet(src);
    const hasFadeClasses = !priority && !disableFade;
    const opacityClass = hasFadeClasses
      ? `transition-opacity duration-300 motion-reduce:transition-none ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`
      : '';

    const mergedStyle: React.CSSProperties = {
      ...(hasFadeClasses && !isLoaded ? { backgroundColor: '#F8E7E4' } : null),
      ...style,
    };

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoaded(true);
      onLoad?.(e);
    };

    const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoaded(true);
      onError?.(e);
    };

    return (
      <img
        ref={setRefs}
        src={src}
        srcSet={resolvedSrcSet}
        sizes={resolvedSrcSet ? sizes : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={loading ?? (priority ? 'eager' : 'lazy')}
        decoding={decoding}
        fetchPriority={priority ? 'high' : undefined}
        referrerPolicy={referrerPolicy}
        onLoad={handleLoad}
        onError={handleError}
        style={Object.keys(mergedStyle).length > 0 ? mergedStyle : undefined}
        className={`${className} ${opacityClass}`.trim()}
        {...rest}
      />
    );
  }
);

OptimizedImage.displayName = 'OptimizedImage';
