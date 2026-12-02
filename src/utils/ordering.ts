import { MenuItem, VariantOption } from '../data/menu';

export interface CartItem {
  key: string;
  itemId: string;
  name: string;
  variant: VariantOption;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export type OrderType = 'takeaway' | 'dinein' | 'delivery';
export type PaymentMethod = 'upi' | 'card' | 'razorpay' | 'counter';
export type SpiceLevel = 'Mild' | 'Medium' | 'Teekha';
export type PrepPreference =
  | 'Standard'
  | 'Extra Mint Chutney'
  | 'No Onion & Garlic';

export interface KitchenPreferences {
  spiceLevel: SpiceLevel;
  prepPreference: PrepPreference;
  tableNumber?: string;
}

export interface MerchantSettings {
  shopName: string;
  owners: string;
  phone: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  mapsUrl: string;
  hours: string;
  upiId: string;
  razorpayKeyId: string;
  whatsappNumber: string;
  address: string;
}

export const DEFAULT_MERCHANT_SETTINGS: MerchantSettings = {
  shopName: 'Shree Rang',
  owners: 'Smit & Kruti',
  phone: '+91 7567781184',
  email: 'trivedikruti0310@gmail.com',
  instagramHandle: '@shree_rang_panipuri_sandwich',
  instagramUrl:
    'https://www.instagram.com/shree_rang_panipuri_sandwich?igsh=dWc0a280Njdjd3Zj',
  mapsUrl: 'https://maps.app.goo.gl/PmovwTTZGh7BVFyu7?g_st=ac',
  hours: 'Monday to Sunday · 4:00 PM to 10:00 PM',
  upiId: 'paytm.s27n5mg@pty',
  razorpayKeyId: '',
  whatsappNumber: '917567781184',
  address:
    'Shop no. 16, Sai Sidhdhi apartment, Doctor park road, Near vijay dairy, Jahangirpura, Surat 395005',
};

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
  total: number;
}

export interface CheckoutFormInput {
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryAddress: string;
  notes: string;
  paymentMethod: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  upiTransactionRef?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface PlacedOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryAddress: string;
  notes: string;
  items: CartItem[];
  totals: CartTotals;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pay at Counter';
  transactionId: string;
  orderStatus: 'Confirmed' | 'Preparing' | 'Ready';
}

export const FREE_DELIVERY_THRESHOLD = 200;
export const DELIVERY_FEE = 20;

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getCartItemKey(itemId: string, variant: VariantOption): string {
  return `${itemId}::${variant}`;
}

export function getVariantPrice(item: MenuItem, variant: VariantOption): number {
  if (variant === 'cheese') {
    if (item.cheesePrice === null) {
      throw new Error(`Cheese variant is not available for ${item.name}`);
    }
    return item.cheesePrice;
  }
  return item.regularPrice;
}

export function getVariantDisplayLabel(
  item: MenuItem,
  variant: VariantOption
): string {
  if (variant === 'cheese' && item.cheesePrice !== null) {
    return 'With Cheese';
  }
  return item.regularLabel || 'Regular';
}

export function calculateCartTotals(
  items: CartItem[],
  orderType: OrderType
): CartTotals {
  const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = items.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const qualifiesFree = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    orderType === 'delivery' && itemCount > 0 && !qualifiesFree
      ? DELIVERY_FEE
      : 0;
  const amountToFreeDelivery =
    orderType === 'delivery' && subtotal < FREE_DELIVERY_THRESHOLD
      ? FREE_DELIVERY_THRESHOLD - subtotal
      : 0;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
    total: subtotal + deliveryFee,
  };
}

export function upsertCartItem(
  cart: CartItem[],
  item: MenuItem,
  variant: VariantOption,
  delta: number
): CartItem[] {
  const unitPrice = getVariantPrice(item, variant);
  const key = getCartItemKey(item.id, variant);
  const existing = cart.find((entry) => entry.key === key);

  if (!existing) {
    if (delta <= 0) return cart;
    return [
      ...cart,
      {
        key,
        itemId: item.id,
        name: item.name,
        variant,
        variantLabel: getVariantDisplayLabel(item, variant),
        unitPrice,
        quantity: delta,
      },
    ];
  }

  const nextQty = existing.quantity + delta;
  if (nextQty <= 0) {
    return cart.filter((entry) => entry.key !== key);
  }

  return cart.map((entry) =>
    entry.key === key ? { ...entry, quantity: nextQty } : entry
  );
}

export function buildUpiPaymentUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  orderId: string;
}): string {
  const cleanUpi = params.upiId.trim();
  if (!cleanUpi || !cleanUpi.includes('@')) {
    throw new Error('Valid merchant UPI ID is required');
  }
  if (!Number.isFinite(params.amount) || params.amount <= 0) {
    throw new Error('Payment amount must be greater than zero');
  }

  const query = new URLSearchParams({
    pa: cleanUpi,
    pn: params.payeeName.trim() || 'Shree Rang',
    am: params.amount.toFixed(2),
    cu: 'INR',
    tn: `Order ${params.orderId}`,
  });

  return `upi://pay?${query.toString()}`;
}

export function getShareableMenuUrl(locationLike?: {
  origin: string;
  pathname: string;
}): string {
  const loc =
    locationLike ??
    (typeof window !== 'undefined'
      ? { origin: window.location.origin, pathname: window.location.pathname }
      : { origin: 'https://sam3084.github.io', pathname: '/shree-rang/' });

  const cleanOrigin = loc.origin.replace(/\/+$/, '');
  const cleanPath = (loc.pathname || '/').replace(/\/index\.html$/i, '/');
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${cleanOrigin}${normalizedPath}`;
}

export function getStallOpenStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
  detail: string;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
    const isOpen = hour >= 16 && hour < 22;
    return isOpen
      ? {
          isOpen: true,
          label: 'Open Now',
          detail: 'Serving fresh until 10:00 PM',
        }
      : {
          isOpen: false,
          label: 'Opens at 4:00 PM',
          detail: 'Pre-orders open · Daily 4:00 PM – 10:00 PM',
        };
  } catch {
    return {
      isOpen: true,
      label: 'Daily Evening Stall',
      detail: '4:00 PM – 10:00 PM',
    };
  }
}

export function formatPreferencesNote(prefs: KitchenPreferences): string {
  const parts: string[] = [`Spice: ${prefs.spiceLevel}`];
  if (prefs.prepPreference !== 'Standard') {
    parts.push(prefs.prepPreference);
  }
  if (prefs.tableNumber && prefs.tableNumber.trim()) {
    parts.push(`Table ${prefs.tableNumber.trim()}`);
  }
  return parts.join(' · ');
}

export function validateCheckoutForm(input: CheckoutFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your name (at least 2 characters).';
  }

  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length !== 10) {
    errors.customerPhone = 'Enter a valid 10-digit mobile number.';
  }

  if (
    input.orderType === 'delivery' &&
    input.deliveryAddress.trim().length < 8
  ) {
    errors.deliveryAddress =
      'Enter a complete delivery address (at least 8 characters).';
  }

  if (input.paymentMethod === 'card') {
    const cardDigits = (input.cardNumber || '').replace(/\D/g, '');
    if (cardDigits.length < 12 || cardDigits.length > 19) {
      errors.cardNumber = 'Enter a valid 12 to 19 digit card number.';
    }
    const expiry = (input.cardExpiry || '').trim();
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      errors.cardExpiry = 'Use MM/YY format.';
    }
    const cvv = (input.cardCvv || '').replace(/\D/g, '');
    if (cvv.length < 3 || cvv.length > 4) {
      errors.cardCvv = 'Enter 3 or 4 digit CVV.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderId(seedNumber?: number): string {
  const code =
    seedNumber !== undefined
      ? seedNumber
      : Math.floor(1000 + Math.random() * 9000);
  return `SR-${code}`;
}

export function generateTransactionId(method: PaymentMethod): string {
  const randomSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const prefix =
    method === 'upi'
      ? 'UPI'
      : method === 'razorpay'
        ? 'RZP'
        : method === 'card'
          ? 'TXN'
          : 'PAY';
  return `${prefix}-${Date.now().toString().slice(-5)}-${randomSuffix}`;
}

export function getOrderTypeLabel(orderType: OrderType): string {
  if (orderType === 'delivery') return 'Local Delivery';
  if (orderType === 'dinein') return 'Eat at Stall';
  return 'Counter Pickup';
}

export function buildWhatsappOrderMessage(order: PlacedOrder): string {
  const typeText =
    order.orderType === 'delivery'
      ? `Local Delivery — ${order.deliveryAddress}`
      : order.orderType === 'dinein'
        ? 'Eat at Stall'
        : 'Counter Pickup (Takeaway)';

  const lines = [
    `*New Order — ${order.orderId} (Shree Rang)*`,
    `Customer: ${order.customerName} (${order.customerPhone})`,
    `Mode: ${typeText}`,
    '',
    '*Items:*',
    ...order.items.map(
      (i) =>
        `• ${i.name} (${i.variantLabel}) × ${i.quantity} = ${formatRupees(i.unitPrice * i.quantity)}`
    ),
    '',
    `Total: ${formatRupees(order.totals.total)}`,
    `Payment: ${order.paymentStatus} (${order.paymentMethod.toUpperCase()} · ${order.transactionId})`,
  ];
  if (order.notes.trim()) {
    lines.push(`Kitchen Notes: ${order.notes.trim()}`);
  }
  return lines.join('\n');
}
