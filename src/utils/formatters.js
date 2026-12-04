export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;
export const TAX_RATE = 0.05; // 5% GST on restaurant food

export const VALID_COUPONS = {
  FRESH20: {
    code: 'FRESH20',
    type: 'percent',
    value: 20,
    minSubtotal: 299,
    maxDiscount: 150,
    label: '20% off (up to ₹150) on orders ₹299+',
  },
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    maxDiscount: 100,
    label: '10% off (up to ₹100)',
  },
};

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(num));
}

export function calculateUnitPrice(basePrice, sizes = [], selectedSizeLabel = '', addons = [], selectedAddons = []) {
  const sizeObj = sizes.find((s) => s.label === selectedSizeLabel);
  const sizeExtra = sizeObj ? Number(sizeObj.extraPrice || 0) : 0;
  const addonExtra = addons
    .filter((a) => selectedAddons.includes(a.name))
    .reduce((sum, a) => sum + Number(a.price || 0), 0);
  return Math.max(0, Number(basePrice) + sizeExtra + addonExtra);
}

export function calculateCartTotals(items, couponCode = '') {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
    0
  );

  if (items.length === 0 || subtotal <= 0) {
    return {
      subtotal: 0,
      deliveryFee: 0,
      discount: 0,
      tax: 0,
      total: 0,
      appliedCoupon: null,
      couponMessage: '',
      freeDeliveryRemaining: FREE_DELIVERY_THRESHOLD,
    };
  }

  const normalizedCode = couponCode.trim().toUpperCase();
  let discount = 0;
  let appliedCoupon = null;
  let couponMessage = '';

  if (normalizedCode) {
    const coupon = VALID_COUPONS[normalizedCode];
    if (!coupon) {
      couponMessage = 'Invalid coupon code.';
    } else if (subtotal < coupon.minSubtotal) {
      couponMessage = `Add ${formatINR(coupon.minSubtotal - subtotal)} more to use ${coupon.code}.`;
    } else {
      discount = Math.min(
        Math.round((subtotal * coupon.value) / 100),
        coupon.maxDiscount
      );
      appliedCoupon = coupon;
      couponMessage = `Applied ${coupon.code}: Saved ${formatINR(discount)}`;
    }
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableAmount * TAX_RATE);
  const total = Math.max(0, taxableAmount + deliveryFee + tax);
  const freeDeliveryRemaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    subtotal,
    deliveryFee,
    discount,
    tax,
    total,
    appliedCoupon,
    couponMessage,
    freeDeliveryRemaining,
  };
}

export function buildCartItemKey(productId, customizations = {}) {
  const size = customizations.size || '';
  const spice = customizations.spiceLevel || '';
  const addons = Array.isArray(customizations.addons)
    ? [...customizations.addons].sort().join(',')
    : '';
  const instructions = (customizations.instructions || '').trim().toLowerCase();
  return `${productId}::${size}::${spice}::${addons}::${instructions}`;
}

export function sanitizeText(value) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .trim();
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validateIndianPhone(phone) {
  return /^[6-9]\d{9}$/.test(String(phone || '').trim());
}

export function validateQuantity(qty) {
  const num = Number(qty);
  return Number.isInteger(num) && num >= 1 && num <= 20;
}

export function resolveAsset(path) {
  if (!path) return `${import.meta.env.BASE_URL || '/'}images/hero-feast.jpg`;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

