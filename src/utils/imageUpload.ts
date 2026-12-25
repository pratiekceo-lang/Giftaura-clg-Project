import { supabase } from '../lib/supabase';
import { CategoryId } from '../types/ecommerce';

export const PRODUCT_IMAGES_BUCKET = 'product-images';
export const MAX_IMAGE_DIMENSION = 1200;

export interface CompressedImageResult {
  blob: Blob;
  mimeType: string;
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

export interface UploadedImageResult {
  publicUrl: string;
  storagePath: string;
  width: number;
  height: number;
  compressedSize: number;
  extension: 'webp' | 'jpg';
}

/**
 * Pure helper: calculate aspect-ratio-preserving dimensions capped at maxSize x maxSize.
 */
export function computeResizedDimensions(
  width: number,
  height: number,
  maxSize = MAX_IMAGE_DIMENSION
): { width: number; height: number } {
  if (width <= 0 || height <= 0 || maxSize <= 0) {
    return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
  }

  if (width <= maxSize && height <= maxSize) {
    return { width: Math.round(width), height: Math.round(height) };
  }

  const ratio = Math.min(maxSize / width, maxSize / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

/**
 * Extract the object path inside a Supabase Storage public URL for cleanup on replace/delete.
 */
export function extractStoragePathFromPublicUrl(
  publicUrl: string,
  bucket = PRODUCT_IMAGES_BUCKET
): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = publicUrl.slice(idx + marker.length).split('?')[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

const CATEGORY_MAP: Record<string, { id: CategoryId; label: string; pastel: string }> = {
  cakes: { id: 'cakes', label: 'Cakes', pastel: '#FFF0F5' },
  cake: { id: 'cakes', label: 'Cakes', pastel: '#FFF0F5' },
  chocolates: { id: 'chocolates', label: 'Chocolates', pastel: '#F9E5D4' },
  chocolate: { id: 'chocolates', label: 'Chocolates', pastel: '#F9E5D4' },
  'teddy-bears': { id: 'teddy-bears', label: 'Teddy Bears', pastel: '#FFF1D7' },
  'teddy bears': { id: 'teddy-bears', label: 'Teddy Bears', pastel: '#FFF1D7' },
  teddy: { id: 'teddy-bears', label: 'Teddy Bears', pastel: '#FFF1D7' },
  'live-plants': { id: 'live-plants', label: 'Live Plants', pastel: '#E4F2E4' },
  'live plants': { id: 'live-plants', label: 'Live Plants', pastel: '#E4F2E4' },
  plants: { id: 'live-plants', label: 'Live Plants', pastel: '#E4F2E4' },
  bouquets: { id: 'bouquets', label: 'Bouquets', pastel: '#F0E5F5' },
  bouquet: { id: 'bouquets', label: 'Bouquets', pastel: '#F0E5F5' },
  flowers: { id: 'bouquets', label: 'Bouquets', pastel: '#F0E5F5' },
  'personalized-gifts': { id: 'personalized-gifts', label: 'Personalized Gifts', pastel: '#F7DDE8' },
  'personalized gifts': { id: 'personalized-gifts', label: 'Personalized Gifts', pastel: '#F7DDE8' },
  personalized: { id: 'personalized-gifts', label: 'Personalized Gifts', pastel: '#F7DDE8' },
  hampers: { id: 'hampers', label: 'Hampers', pastel: '#FFF0F5' },
  'birthday-gifts': { id: 'birthday-gifts', label: 'Birthday Gifts', pastel: '#F7DDE8' },
  'birthday gifts': { id: 'birthday-gifts', label: 'Birthday Gifts', pastel: '#F7DDE8' },
};

export function normalizeCategoryId(rawCategory: string | null | undefined): CategoryId {
  const key = (rawCategory || '').trim().toLowerCase();
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key].id;
  const slug = key.replace(/\s+/g, '-');
  if (CATEGORY_MAP[slug]) return CATEGORY_MAP[slug].id;
  return (slug || 'cakes') as CategoryId;
}

export function formatCategoryLabel(rawCategory: string | null | undefined): string {
  const key = (rawCategory || '').trim().toLowerCase();
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key].label;
  const slug = key.replace(/\s+/g, '-');
  if (CATEGORY_MAP[slug]) return CATEGORY_MAP[slug].label;
  return rawCategory?.trim() || 'Gifts';
}

export function getCategoryPastelColor(rawCategory: string | null | undefined): string {
  const key = (rawCategory || '').trim().toLowerCase();
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key].pastel;
  const slug = key.replace(/\s+/g, '-');
  if (CATEGORY_MAP[slug]) return CATEGORY_MAP[slug].pastel;
  return '#FFF0F5';
}

/**
 * Detect whether the current browser supports canvas WebP encoding.
 */
export function supportsWebPEncoding(): boolean {
  try {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext) return false;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

function loadImageElement(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resize image to max 1200x1200 and compress to WebP when supported (JPEG fallback otherwise).
 */
export async function compressAndResizeImage(
  file: File,
  maxSize = MAX_IMAGE_DIMENSION,
  quality = 0.85
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WebP, etc.).');
  }

  const { img, objectUrl } = await loadImageElement(file);
  try {
    const { width, height } = computeResizedDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      maxSize
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context unavailable for image compression.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const webpSupported = supportsWebPEncoding();
    let mimeType = webpSupported ? 'image/webp' : 'image/jpeg';
    let extension: 'webp' | 'jpg' = webpSupported ? 'webp' : 'jpg';

    let blob = await canvasToBlob(canvas, mimeType, quality);
    if (!blob && webpSupported) {
      mimeType = 'image/jpeg';
      extension = 'jpg';
      blob = await canvasToBlob(canvas, mimeType, quality);
    }

    if (!blob) {
      throw new Error('Image compression failed. Please try another image.');
    }

    return {
      blob,
      mimeType,
      extension,
      width,
      height,
      originalSize: file.size,
      compressedSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Upload an image file (already compressed/resized or raw File) to the `product-images` bucket
 * and return its public URL.
 */
export async function uploadProductImage(
  input: File | CompressedImageResult
): Promise<UploadedImageResult> {
  const compressed =
    input instanceof File ? await compressAndResizeImage(input) : input;

  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const storagePath = `products/${uniqueSuffix}.${compressed.extension}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(storagePath, compressed.blob, {
      contentType: compressed.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data: urlData } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(storagePath);

  if (!urlData?.publicUrl) {
    throw new Error('Image uploaded but public URL could not be generated.');
  }

  return {
    publicUrl: urlData.publicUrl,
    storagePath,
    width: compressed.width,
    height: compressed.height,
    compressedSize: compressed.compressedSize,
    extension: compressed.extension,
  };
}

/**
 * Best-effort delete of an old product image from `product-images` Storage bucket.
 */
export async function deleteProductImageByUrl(imageUrl: string): Promise<void> {
  const storagePath = extractStoragePathFromPublicUrl(imageUrl, PRODUCT_IMAGES_BUCKET);
  if (!storagePath) return;
  try {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([storagePath]);
  } catch {
    // Non-fatal cleanup
  }
}
