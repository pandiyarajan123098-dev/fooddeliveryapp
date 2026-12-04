import { describe, expect, it } from 'vitest';
import {
  buildCartItemKey,
  calculateCartTotals,
  calculateUnitPrice,
  sanitizeText,
  validateEmail,
  validateIndianPhone,
  validateQuantity,
} from './formatters';

describe('Food Shop Pricing & Cart Calculations', () => {
  it('calculates unit price with size and multiple addons', () => {
    const sizes = [
      { label: 'Small (8")', extraPrice: 0 },
      { label: 'Medium (10")', extraPrice: 120 },
    ];
    const addons = [
      { name: 'Extra Mozzarella Burst', price: 85 },
      { name: 'Roasted Garlic & Chili Oil', price: 35 },
    ];

    const price = calculateUnitPrice(
      399,
      sizes,
      'Medium (10")',
      addons,
      ['Extra Mozzarella Burst', 'Roasted Garlic & Chili Oil']
    );
    expect(price).toBe(639);
  });

  it('calculates subtotal, delivery fee, tax, and free delivery threshold', () => {
    const items = [{ unitPrice: 299, quantity: 1 }];
    const totals = calculateCartTotals(items);
    expect(totals.subtotal).toBe(299);
    expect(totals.deliveryFee).toBe(40);
    expect(totals.tax).toBe(15);
    expect(totals.total).toBe(354);
    expect(totals.freeDeliveryRemaining).toBe(200);
  });

  it('grants free delivery above ₹499 and applies FRESH20 coupon', () => {
    const items = [{ unitPrice: 300, quantity: 2 }]; // subtotal = 600
    const totals = calculateCartTotals(items, 'fresh20');
    expect(totals.subtotal).toBe(600);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.discount).toBe(120); // 20% of 600
    expect(totals.tax).toBe(24); // 5% of (600 - 120)
    expect(totals.total).toBe(504);
  });

  it('builds deterministic cart item keys regardless of addon order', () => {
    const k1 = buildCartItemKey('p1', {
      size: 'Large',
      spiceLevel: 'Hot',
      addons: ['Cheese', 'Olives'],
      instructions: 'Extra crisp',
    });
    const k2 = buildCartItemKey('p1', {
      size: 'Large',
      spiceLevel: 'Hot',
      addons: ['Olives', 'Cheese'],
      instructions: '  extra crisp ',
    });
    expect(k1).toBe(k2);
  });
});

describe('Input Validation & Sanitization', () => {
  it('validates Indian mobile numbers strictly', () => {
    expect(validateIndianPhone('9876543210')).toBe(true);
    expect(validateIndianPhone('5123456789')).toBe(false);
    expect(validateIndianPhone('98765')).toBe(false);
  });

  it('validates email and quantity bounds', () => {
    expect(validateEmail('diner@example.com')).toBe(true);
    expect(validateEmail('bad-email')).toBe(false);
    expect(validateQuantity(1)).toBe(true);
    expect(validateQuantity(20)).toBe(true);
    expect(validateQuantity(0)).toBe(false);
    expect(validateQuantity(21)).toBe(false);
    expect(validateQuantity(1.5)).toBe(false);
  });

  it('strips angle brackets to prevent basic HTML injection', () => {
    expect(sanitizeText('  <script>alert(1)</script>  ')).toBe('scriptalert(1)/script');
  });
});

