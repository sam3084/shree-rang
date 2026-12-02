import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../data/menu';
import {
  buildUpiPaymentUri,
  calculateCartTotals,
  DEFAULT_MERCHANT_SETTINGS,
  formatPreferencesNote,
  getShareableMenuUrl,
  getStallOpenStatus,
  getVariantPrice,
  upsertCartItem,
  validateCheckoutForm,
} from './ordering';

test('default merchant settings use Shree Rang details and Paytm UPI ID', () => {
  assert.equal(DEFAULT_MERCHANT_SETTINGS.shopName, 'Shree Rang');
  assert.equal(DEFAULT_MERCHANT_SETTINGS.upiId, 'paytm.s27n5mg@pty');
  assert.equal(DEFAULT_MERCHANT_SETTINGS.phone, '+91 7567781184');
  assert.equal(
    DEFAULT_MERCHANT_SETTINGS.instagramHandle,
    '@shree_rang_panipuri_sandwich'
  );
  assert.ok(DEFAULT_MERCHANT_SETTINGS.address.includes('Shop no. 16'));
});

test('menu excludes French Fries, Rimzim, and Paneer Makhni Sandwich and includes Regular-only Dabeli', () => {
  const names = MENU_ITEMS.map((item) => item.name.toLowerCase());
  assert.equal(names.some((n) => n.includes('fries')), false);
  assert.equal(names.some((n) => n.includes('rimzim')), false);
  assert.equal(names.some((n) => n.includes('makhni')), false);

  const dabeli = MENU_ITEMS.find((item) => item.id === 'dabeli');
  assert.ok(dabeli, 'Dabeli must exist on the menu');
  assert.equal(dabeli.regularPrice, 30);
  assert.equal(dabeli.cheesePrice, null);
  assert.throws(() => getVariantPrice(dabeli, 'cheese'));
});

test('menu prices match the physical menu board', () => {
  const byId = Object.fromEntries(MENU_ITEMS.map((item) => [item.id, item]));
  assert.equal(byId['veg-sandwich'].regularPrice, 50);
  assert.equal(byId['veg-sandwich'].cheesePrice, 80);
  assert.equal(byId['paneer-grill-sandwich'].regularPrice, 200);
  assert.equal(byId['paneer-grill-sandwich'].cheesePrice, 230);
  assert.equal(byId['nutella-slice'].regularPrice, 60);
  assert.equal(byId['nutella-slice'].cheesePrice, 90);
  assert.equal(byId['nutella-slice-toast'].regularPrice, 70);
  assert.equal(byId['nutella-slice-toast'].cheesePrice, 100);
  assert.equal(byId['garlic-bread'].regularPrice, 100);
  assert.equal(byId['garlic-bread'].cheesePrice, null);
  assert.equal(MENU_ITEMS.length, 18);
});

test('cart calculations separate Regular and Cheese variants and apply delivery threshold', () => {
  const vegSandwich = MENU_ITEMS.find((i) => i.id === 'veg-sandwich')!;
  const dabeli = MENU_ITEMS.find((i) => i.id === 'dabeli')!;

  let cart = upsertCartItem([], vegSandwich, 'cheese', 1);
  cart = upsertCartItem(cart, dabeli, 'regular', 2);

  const takeaway = calculateCartTotals(cart, 'takeaway');
  assert.equal(takeaway.itemCount, 3);
  assert.equal(takeaway.subtotal, 80 + 60);
  assert.equal(takeaway.deliveryFee, 0);
  assert.equal(takeaway.total, 140);

  const dinein = calculateCartTotals(cart, 'dinein');
  assert.equal(dinein.deliveryFee, 0);
  assert.equal(dinein.total, 140);

  const deliveryBelowThreshold = calculateCartTotals(cart, 'delivery');
  assert.equal(deliveryBelowThreshold.deliveryFee, 20);
  assert.equal(deliveryBelowThreshold.amountToFreeDelivery, 60);
  assert.equal(deliveryBelowThreshold.total, 160);

  cart = upsertCartItem(cart, vegSandwich, 'regular', 2);
  const deliveryFree = calculateCartTotals(cart, 'delivery');
  assert.equal(deliveryFree.subtotal, 240);
  assert.equal(deliveryFree.deliveryFee, 0);
  assert.equal(deliveryFree.total, 240);
});

test('getShareableMenuUrl preserves GitHub Pages repository subfolder path', () => {
  assert.equal(
    getShareableMenuUrl({
      origin: 'https://sam3084.github.io',
      pathname: '/shree-rang/',
    }),
    'https://sam3084.github.io/shree-rang/'
  );
  assert.equal(
    getShareableMenuUrl({
      origin: 'https://sam3084.github.io',
      pathname: '/shree-rang/index.html',
    }),
    'https://sam3084.github.io/shree-rang/'
  );
});

test('getStallOpenStatus detects IST evening hours (4 PM - 10 PM)', () => {
  // 18:30 IST = 13:00 UTC
  const openEvening = new Date('2026-12-02T13:00:00Z');
  assert.equal(getStallOpenStatus(openEvening).isOpen, true);

  // 11:30 IST = 06:00 UTC
  const closedMorning = new Date('2026-12-02T06:00:00Z');
  assert.equal(getStallOpenStatus(closedMorning).isOpen, false);
});

test('formatPreferencesNote formats spice, prep, and table number cleanly', () => {
  assert.equal(
    formatPreferencesNote({
      spiceLevel: 'Teekha',
      prepPreference: 'Extra Mint Chutney',
      tableNumber: '3',
    }),
    'Spice: Teekha · Extra Mint Chutney · Table 3'
  );
});

test('UPI payment URI encodes payee, exact INR amount, and order ref', () => {
  const uri = buildUpiPaymentUri({
    upiId: 'paytm.s27n5mg@pty',
    payeeName: 'Shree Rang',
    amount: 140,
    orderId: 'SR-1042',
  });
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=paytm.s27n5mg%40pty'));
  assert.ok(uri.includes('am=140.00'));
  assert.ok(uri.includes('cu=INR'));
  assert.ok(uri.includes('Order+SR-1042'));
});

test('checkout validation enforces required fields and card format', () => {
  const invalid = validateCheckoutForm({
    customerName: 'A',
    customerPhone: '1234',
    orderType: 'delivery',
    deliveryAddress: 'short',
    notes: '',
    paymentMethod: 'card',
    cardNumber: '4242',
    cardExpiry: '99/99',
    cardCvv: '1',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerPhone);
  assert.ok(invalid.errors.deliveryAddress);
  assert.ok(invalid.errors.cardNumber);
  assert.ok(invalid.errors.cardExpiry);
  assert.ok(invalid.errors.cardCvv);

  const validUpi = validateCheckoutForm({
    customerName: 'Aarav Shah',
    customerPhone: '9876543210',
    orderType: 'takeaway',
    deliveryAddress: '',
    notes: 'Extra green chutney',
    paymentMethod: 'upi',
  });
  assert.equal(validUpi.valid, true);
});
