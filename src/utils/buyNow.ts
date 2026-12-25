import {
  CartItem,
  CartTotals,
  Product,
  PromoCode,
  ShippingAddress,
} from '../types/ecommerce';
import { calculateCartTotals } from './cart';

export const BUY_NOW_STORAGE_KEY = 'giftora_buy_now_v1';

export interface BuyNowFormDraft {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  recipientName?: string;
  giftMessage?: string;
  deliveryDate?: string;
}

export interface BuyNowSession {
  productId: string;
  quantity: number;
  selectedOption?: string;
  giftWrap: boolean;
  recipientName?: string;
  giftMessage?: string;
  deliveryDate: string;
  pincode: string;
  couponCode?: string;
  appliedPromo?: PromoCode | null;
  formDraft?: Partial<BuyNowFormDraft>;
  sourceProductId?: string;
  createdAt: number;
}

export interface StartBuyNowInput {
  productId: string;
  quantity?: number;
  selectedOption?: string;
  giftWrap?: boolean;
  recipientName?: string;
  giftMessage?: string;
  deliveryDate?: string;
  pincode?: string;
}

export function getDeliveryDateISO(offsetDays = 1): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createBuyNowSession(input: StartBuyNowInput): BuyNowSession {
  const qty = Math.max(1, Math.min(20, Math.floor(input.quantity ?? 1)));
  return {
    productId: input.productId,
    quantity: qty,
    selectedOption: input.selectedOption?.trim() || undefined,
    giftWrap: Boolean(input.giftWrap),
    recipientName: input.recipientName?.trim() || '',
    giftMessage: input.giftMessage?.trim() || '',
    deliveryDate: input.deliveryDate || getDeliveryDateISO(1),
    pincode: (input.pincode || '').trim(),
    appliedPromo: null,
    couponCode: '',
    sourceProductId: input.productId,
    createdAt: Date.now(),
  };
}

export function buildBuyNowCartItem(
  product: Product,
  session: Pick<
    BuyNowSession,
    'quantity' | 'giftWrap' | 'giftMessage' | 'recipientName' | 'deliveryDate' | 'selectedOption'
  >
): CartItem {
  const safeQty = Math.max(1, Math.floor(session.quantity || 1));
  return {
    id: `buynow-${product.id}-${session.giftWrap ? 'wrap' : 'nowrap'}-${session.deliveryDate || 'standard'}`,
    productId: product.id,
    product: session.selectedOption
      ? { ...product, dimensions: session.selectedOption }
      : product,
    quantity: safeQty,
    price: product.price,
    giftWrap: Boolean(session.giftWrap),
    giftMessage: session.giftMessage || undefined,
    recipientName: session.recipientName || undefined,
    deliveryDate: session.deliveryDate || undefined,
  };
}

/**
 * Single source of truth for Buy Now totals.
 * Reuses calculateCartTotals so cart & Buy Now never diverge.
 */
export function calculateBuyNowTotals(
  product: Product | null,
  session: Pick<
    BuyNowSession,
    'quantity' | 'giftWrap' | 'giftMessage' | 'recipientName' | 'deliveryDate' | 'selectedOption'
  > | null,
  appliedPromo?: PromoCode | null
): CartTotals {
  if (!product || !session) {
    return calculateCartTotals([], appliedPromo);
  }
  const item = buildBuyNowCartItem(product, session);
  return calculateCartTotals([item], appliedPromo);
}

export function validateBuyNowAddress(
  address: Pick<
    ShippingAddress,
    'fullName' | 'phone' | 'email' | 'addressLine1' | 'city' | 'pincode'
  >
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!address.fullName || address.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = (address.phone || '').replace(/\D/g, '');
  const normalizedPhone =
    digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalizedPhone) && normalizedPhone.length !== 10) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  } else if (normalizedPhone.length !== 10) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!address.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim())) {
    errors.email = 'Enter a valid email address for your receipt.';
  }

  if (!address.addressLine1 || address.addressLine1.trim().length < 6) {
    errors.addressLine1 = 'Please enter the full delivery address.';
  }

  if (!address.city || address.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (!/^\d{6}$/.test((address.pincode || '').trim())) {
    errors.pincode = 'Enter a valid 6-digit Indian PIN code.';
  }

  return errors;
}

export function parseBuyNowProductIdFromPath(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, '');
  const match = clean.match(/^\/checkout\/buy-now\/([^/]+)$/);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return null;
}

export function parseOrderIdFromPath(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, '');
  const match = clean.match(/^\/order\/([^/]+)$/);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return null;
}

export function parseProductIdFromPath(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, '');
  const match = clean.match(/^\/product\/([^/]+)$/);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return null;
}

export function saveBuyNowSession(session: BuyNowSession): void {
  try {
    sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadBuyNowSession(): BuyNowSession | null {
  try {
    const raw = sessionStorage.getItem(BUY_NOW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.productId !== 'string' || !parsed.productId) {
      return null;
    }
    return parsed as BuyNowSession;
  } catch {
    return null;
  }
}

export function clearBuyNowSessionStorage(): void {
  try {
    sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
