import { CartItem, CartTotals, PromoCode } from '../types/ecommerce';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 99;
export const GIFT_WRAP_FEE = 99;

export const VALID_PROMO_CODES: Record<string, PromoCode> = {
  GIFTORA10: {
    code: 'GIFTORA10',
    discountPercent: 10,
    description: '10% off your entire order',
    minSpend: 0,
  },
  SWEET20: {
    code: 'SWEET20',
    discountPercent: 20,
    description: '20% off orders above ₹1,200',
    minSpend: 1200,
  },
  MAGIC50: {
    code: 'MAGIC50',
    discountPercent: 0,
    flatDiscount: 150,
    description: 'Flat ₹150 off on celebratory gifts',
    minSpend: 800,
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateCartTotals(
  items: CartItem[],
  appliedPromo?: PromoCode | null
): CartTotals {
  let subtotal = 0;
  let giftWrapTotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const itemSubtotal = item.price * item.quantity;
    subtotal += itemSubtotal;
    itemCount += item.quantity;
    if (item.giftWrap) {
      giftWrapTotal += GIFT_WRAP_FEE * item.quantity;
    }
  }

  const baseForDiscount = subtotal;
  let discount = 0;

  if (appliedPromo) {
    const minSpend = appliedPromo.minSpend || 0;
    if (baseForDiscount >= minSpend) {
      if (appliedPromo.discountPercent > 0) {
        discount = Math.round(baseForDiscount * (appliedPromo.discountPercent / 100));
      } else if (appliedPromo.flatDiscount) {
        discount = Math.min(appliedPromo.flatDiscount, baseForDiscount);
      }
    }
  }

  const totalBeforeDelivery = subtotal + giftWrapTotal - discount;
  const deliveryFee =
    subtotal >= FREE_DELIVERY_THRESHOLD || items.length === 0 ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, totalBeforeDelivery + deliveryFee);

  const amountNeededForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    giftWrapTotal,
    discount,
    deliveryFee,
    total,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountNeededForFreeDelivery,
  };
}

export function validatePromoCode(
  code: string,
  subtotal: number
): { valid: boolean; promo?: PromoCode; message: string } {
  const normalized = code.trim().toUpperCase();
  const promo = VALID_PROMO_CODES[normalized];

  if (!promo) {
    return {
      valid: false,
      message: 'Invalid promo code. Try GIFTORA10 for 10% off.',
    };
  }

  if (promo.minSpend && subtotal < promo.minSpend) {
    return {
      valid: false,
      message: `Minimum order value of ${formatINR(promo.minSpend)} required for this coupon.`,
    };
  }

  return {
    valid: true,
    promo,
    message: `Promo applied: ${promo.description}`,
  };
}

export function checkPincodeDelivery(pincode: string): {
  serviceable: boolean;
  message: string;
  estimatedDays: number;
} {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) {
    return {
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian PIN code.',
      estimatedDays: 0,
    };
  }

  const metroPrefixes = ['11', '40', '56', '50', '60', '70', '41'];
  const isMetro = metroPrefixes.some((p) => clean.startsWith(p));

  if (isMetro) {
    return {
      serviceable: true,
      message: 'Express Delivery Available: Guaranteed tomorrow by 5:00 PM!',
      estimatedDays: 1,
    };
  }

  return {
    serviceable: true,
    message: 'Standard Delivery: Expected within 2-3 business days.',
    estimatedDays: 3,
  };
}
