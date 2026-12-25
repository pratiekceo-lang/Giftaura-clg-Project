import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatINR,
  calculateCartTotals,
  validatePromoCode,
  checkPincodeDelivery,
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  GIFT_WRAP_FEE,
} from './cart';
import { CartItem, Product } from '../types/ecommerce';

const mockProduct: Product = {
  id: 'cake-1',
  name: 'Pink Celebration Cake',
  category: 'cakes',
  categoryLabel: 'Cakes',
  price: 899,
  rating: 4.9,
  reviewCount: 142,
  image: '/src/assets/images/category_celebration_cake.jpg',
  description: 'A delicious cake',
  shortDescription: 'Delicate pink cake',
  inStock: true,
};

test('formatINR formats currency properly', () => {
  const formatted = formatINR(899);
  assert.ok(formatted.includes('899'));
});

test('calculateCartTotals calculates subtotal and applies delivery fee under threshold', () => {
  const items: CartItem[] = [
    {
      id: 'cake-1',
      productId: 'cake-1',
      product: mockProduct,
      quantity: 1,
      price: 899,
      giftWrap: false,
    },
  ];

  const totals = calculateCartTotals(items, null);
  assert.equal(totals.subtotal, 899);
  assert.equal(totals.giftWrapTotal, 0);
  assert.equal(totals.deliveryFee, STANDARD_DELIVERY_FEE);
  assert.equal(totals.total, 899 + STANDARD_DELIVERY_FEE);
  assert.equal(totals.amountNeededForFreeDelivery, FREE_DELIVERY_THRESHOLD - 899);
});

test('calculateCartTotals gives free delivery when subtotal >= threshold', () => {
  const items: CartItem[] = [
    {
      id: 'cake-1',
      productId: 'cake-1',
      product: mockProduct,
      quantity: 2,
      price: 899,
      giftWrap: true,
    },
  ];

  const totals = calculateCartTotals(items, null);
  assert.equal(totals.subtotal, 1798);
  assert.equal(totals.giftWrapTotal, GIFT_WRAP_FEE * 2);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, 1798 + GIFT_WRAP_FEE * 2);
  assert.equal(totals.amountNeededForFreeDelivery, 0);
});

test('validatePromoCode validates GIFTORA10 and applies discount', () => {
  const validation = validatePromoCode('GIFTORA10', 1000);
  assert.equal(validation.valid, true);
  assert.ok(validation.promo);
  assert.equal(validation.promo?.discountPercent, 10);

  const items: CartItem[] = [
    {
      id: 'item-1',
      productId: 'cake-1',
      product: mockProduct,
      quantity: 1,
      price: 1000,
    },
  ];

  const totals = calculateCartTotals(items, validation.promo);
  assert.equal(totals.subtotal, 1000);
  assert.equal(totals.discount, 100);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, 900);
});

test('checkPincodeDelivery validates correctly', () => {
  assert.equal(checkPincodeDelivery('invalid').serviceable, false);
  assert.equal(checkPincodeDelivery('110001').serviceable, true);
  assert.equal(checkPincodeDelivery('110001').estimatedDays, 1);
  assert.equal(checkPincodeDelivery('248001').serviceable, true);
});
