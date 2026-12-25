import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBuyNowCartItem,
  calculateBuyNowTotals,
  createBuyNowSession,
  parseBuyNowProductIdFromPath,
  parseOrderIdFromPath,
  parseProductIdFromPath,
  validateBuyNowAddress,
} from './buyNow';
import { VALID_PROMO_CODES } from './cart';
import { Product } from '../types/ecommerce';

const SAMPLE_PRODUCT: Product = {
  id: 'cake-truffle-1',
  name: 'Belgian Truffle Cake',
  category: 'cakes',
  categoryLabel: 'Cakes',
  price: 800,
  rating: 4.9,
  reviewCount: 48,
  image: '/sample.jpg',
  description: 'Rich chocolate cake',
  shortDescription: 'Rich cake',
  inStock: true,
};

test('createBuyNowSession clamps quantity and trims text options', () => {
  const session = createBuyNowSession({
    productId: 'cake-truffle-1',
    quantity: 0,
    giftWrap: true,
    recipientName: '  Ananya ',
    giftMessage: '  Happy Birthday! ',
    deliveryDate: '2026-12-25',
    pincode: ' 560038 ',
    selectedOption: ' 1 kg ',
  });

  assert.equal(session.quantity, 1);
  assert.equal(session.giftWrap, true);
  assert.equal(session.recipientName, 'Ananya');
  assert.equal(session.giftMessage, 'Happy Birthday!');
  assert.equal(session.pincode, '560038');
  assert.equal(session.selectedOption, '1 kg');
});

test('calculateBuyNowTotals matches cart pricing rules for quantity, gift wrap, delivery, and GIFTORA10', () => {
  const session = createBuyNowSession({
    productId: SAMPLE_PRODUCT.id,
    quantity: 1,
    giftWrap: true,
    deliveryDate: '2026-12-25',
  });

  // Below free delivery threshold (800 < 999) => delivery 99, giftWrap 99
  const base = calculateBuyNowTotals(SAMPLE_PRODUCT, session, null);
  assert.equal(base.subtotal, 800);
  assert.equal(base.giftWrapTotal, 99);
  assert.equal(base.deliveryFee, 99);
  assert.equal(base.discount, 0);
  assert.equal(base.total, 998);

  // With GIFTORA10 (10% off subtotal = 80)
  const discounted = calculateBuyNowTotals(
    SAMPLE_PRODUCT,
    session,
    VALID_PROMO_CODES.GIFTORA10
  );
  assert.equal(discounted.discount, 80);
  assert.equal(discounted.total, 918);

  // Qty 2 => subtotal 1600 (>= 999 => free delivery), giftWrap 198, discount 160
  const qty2 = calculateBuyNowTotals(
    SAMPLE_PRODUCT,
    { ...session, quantity: 2 },
    VALID_PROMO_CODES.GIFTORA10
  );
  assert.equal(qty2.subtotal, 1600);
  assert.equal(qty2.giftWrapTotal, 198);
  assert.equal(qty2.deliveryFee, 0);
  assert.equal(qty2.discount, 160);
  assert.equal(qty2.total, 1638);
});

test('buildBuyNowCartItem preserves selected option and never mutates product', () => {
  const session = createBuyNowSession({
    productId: SAMPLE_PRODUCT.id,
    quantity: 2,
    selectedOption: '500g',
  });
  const item = buildBuyNowCartItem(SAMPLE_PRODUCT, session);
  assert.equal(item.quantity, 2);
  assert.equal(item.product.dimensions, '500g');
  assert.equal(SAMPLE_PRODUCT.dimensions, undefined);
});

test('validateBuyNowAddress flags missing/invalid fields and accepts valid Indian details', () => {
  const invalid = validateBuyNowAddress({
    fullName: '',
    phone: '12345',
    email: 'not-an-email',
    addressLine1: '12',
    city: '',
    pincode: '5600',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.email);
  assert.ok(invalid.addressLine1);
  assert.ok(invalid.city);
  assert.ok(invalid.pincode);

  const valid = validateBuyNowAddress({
    fullName: 'Ananya Sharma',
    phone: '+91 98765 43210',
    email: 'ananya@example.com',
    addressLine1: 'B-402, Lotus Grandeur, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
  });
  assert.deepEqual(valid, {});
});

test('route parsers extract productId and orderId cleanly', () => {
  assert.equal(
    parseBuyNowProductIdFromPath('/checkout/buy-now/cake-truffle-1'),
    'cake-truffle-1'
  );
  assert.equal(parseBuyNowProductIdFromPath('/buy-now'), null);
  assert.equal(parseOrderIdFromPath('/order/GIF-48219'), 'GIF-48219');
  assert.equal(parseProductIdFromPath('/product/cake-truffle-1'), 'cake-truffle-1');
});
