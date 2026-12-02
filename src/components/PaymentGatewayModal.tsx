import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Lock,
  Smartphone,
  Store,
  X,
} from 'lucide-react';
import {
  buildUpiPaymentUri,
  buildWhatsappOrderMessage,
  CartItem,
  CartTotals,
  formatPreferencesNote,
  formatRupees,
  generateOrderId,
  generateTransactionId,
  getOrderTypeLabel,
  KitchenPreferences,
  MerchantSettings,
  OrderType,
  PaymentMethod,
  PlacedOrder,
  validateCheckoutForm,
} from '../utils/ordering';
import { QrCodeCanvas } from './QrCodeCanvas';

interface PaymentGatewayModalProps {
  open: boolean;
  cart: CartItem[];
  totals: CartTotals;
  orderType: OrderType;
  kitchenPrefs: KitchenPreferences;
  merchant: MerchantSettings;
  onClose: () => void;
  onOrderCompleted: (order: PlacedOrder) => void;
  onViewOrders: () => void;
}

type CheckoutStep = 'details' | 'gateway' | 'confirmed';

export function PaymentGatewayModal({
  open,
  cart,
  totals,
  orderType,
  kitchenPrefs,
  merchant,
  onClose,
  onOrderCompleted,
  onViewOrders,
}: PaymentGatewayModalProps) {
  const [step, setStep] = useState<CheckoutStep>('details');
  const [pendingOrderId] = useState<string>(() => generateOrderId());

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState(() => formatPreferencesNote(kitchenPrefs));

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiRef, setUpiRef] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(
    null
  );

  const activeUpiId = merchant.upiId || 'paytm.s27n5mg@pty';

  const upiUri = useMemo(() => {
    try {
      return buildUpiPaymentUri({
        upiId: activeUpiId,
        payeeName: merchant.shopName,
        amount: totals.total,
        orderId: pendingOrderId,
      });
    } catch {
      return '';
    }
  }, [activeUpiId, merchant.shopName, totals.total, pendingOrderId]);

  if (!open) return null;

  const handleContinueToGateway = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateCheckoutForm({
      customerName,
      customerPhone,
      orderType,
      deliveryAddress,
      notes,
      paymentMethod: 'upi',
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setStep('gateway');
  };

  const finalizeOrder = (method: PaymentMethod, txnOverride?: string) => {
    const order: PlacedOrder = {
      orderId: pendingOrderId,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.replace(/\D/g, ''),
      orderType,
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
      items: cart,
      totals,
      paymentMethod: method,
      paymentStatus: method === 'counter' ? 'Pay at Counter' : 'Paid',
      transactionId: txnOverride || generateTransactionId(method),
      orderStatus: 'Preparing',
    };
    setConfirmedOrder(order);
    setStep('confirmed');
    onOrderCompleted(order);
  };

  const handlePayNow = () => {
    const result = validateCheckoutForm({
      customerName,
      customerPhone,
      orderType,
      deliveryAddress,
      notes,
      paymentMethod,
      cardNumber,
      cardExpiry,
      cardCvv,
      upiTransactionRef: upiRef,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      finalizeOrder(
        paymentMethod,
        paymentMethod === 'upi' && upiRef.trim()
          ? `UPI-${upiRef.trim().toUpperCase()}`
          : undefined
      );
    }, 650);
  };

  const whatsappHref = (() => {
    if (!confirmedOrder) return '';
    const msg = encodeURIComponent(buildWhatsappOrderMessage(confirmedOrder));
    const cleanPhone = merchant.whatsappNumber.replace(/\D/g, '');
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-white px-6 py-4">
          <div>
            <h2
              id="checkout-modal-title"
              className="font-display text-lg font-bold text-[#141817]"
            >
              {step === 'details' && 'Order & Contact Details'}
              {step === 'gateway' && 'Choose Payment Method'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#5C615E] tabular-nums">
              {step !== 'confirmed'
                ? `${pendingOrderId} · Total ${formatRupees(totals.total)}`
                : `${confirmedOrder?.orderId} · ${confirmedOrder?.paymentStatus}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#4A4F4D] hover:bg-[#F2F0EB] hover:text-[#141817]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'details' && (
            <form
              id="checkout-details-form"
              onSubmit={handleContinueToGateway}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-sm font-medium text-[#141817]"
                >
                  Full Name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Aarav Shah"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-sm font-medium text-[#141817]"
                >
                  Mobile Number (10 digits)
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  inputMode="numeric"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#141817] tabular-nums focus:border-[#1B4D3E] focus:outline-none"
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.customerPhone}
                  </p>
                )}
              </div>

              {orderType === 'delivery' && (
                <div>
                  <label
                    htmlFor="delivery-address"
                    className="block text-sm font-medium text-[#141817]"
                  >
                    Delivery Address (Jahangirpura / Nearby Surat)
                  </label>
                  <textarea
                    id="delivery-address"
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Flat/Shop number, society, landmark"
                    className="mt-1.5 w-full rounded-lg border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                  />
                  {errors.deliveryAddress && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                      {errors.deliveryAddress}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-sm font-medium text-[#141817]"
                >
                  Kitchen Instructions (Spice / Chutney / Table)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Medium spice, extra green chutney"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                />
              </div>

              {/* Compact Order Summary */}
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-4">
                <p className="text-xs font-semibold text-[#5C615E]">
                  Order Summary ({totals.itemCount} items ·{' '}
                  {getOrderTypeLabel(orderType)})
                </p>
                <ul className="mt-2 space-y-1 text-sm text-[#141817]">
                  {cart.map((item) => (
                    <li key={item.key} className="flex justify-between gap-2">
                      <span>
                        {item.name} ({item.variantLabel}) × {item.quantity}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatRupees(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </form>
          )}

          {step === 'gateway' && (
            <div className="space-y-4">
              {/* Payment Method Tabs */}
              <div
                className="grid grid-cols-3 gap-2"
                role="tablist"
                aria-label="Choose payment method"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'upi'}
                  onClick={() => {
                    setPaymentMethod('upi');
                    setErrors({});
                  }}
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition-colors ${
                    paymentMethod === 'upi'
                      ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                      : 'border-[#E5E2DA] bg-white text-[#141817] hover:bg-[#F2F0EB]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>UPI QR / App</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'counter'}
                  onClick={() => {
                    setPaymentMethod('counter');
                    setErrors({});
                  }}
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition-colors ${
                    paymentMethod === 'counter'
                      ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                      : 'border-[#E5E2DA] bg-white text-[#141817] hover:bg-[#F2F0EB]'
                  }`}
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>Pay at Stall</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'card'}
                  onClick={() => {
                    setPaymentMethod('card');
                    setErrors({});
                  }}
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                      : 'border-[#E5E2DA] bg-white text-[#141817] hover:bg-[#F2F0EB]'
                  }`}
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Card</span>
                </button>
              </div>

              {/* UPI QR Panel */}
              {paymentMethod === 'upi' && (
                <div className="rounded-xl border border-[#E5E2DA] bg-white p-5">
                  <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-5">
                    {upiUri && (
                      <QrCodeCanvas
                        value={upiUri}
                        size={172}
                        alt={`UPI payment QR code for ${formatRupees(totals.total)}`}
                        className="shrink-0"
                      />
                    )}
                    <div className="mt-4 flex-1 sm:mt-0">
                      <p className="text-xs font-medium text-[#5C615E]">
                        Paytm · GPay · PhonePe · BHIM Accepted
                      </p>
                      <p className="font-display mt-1 text-xl font-bold text-[#141817] tabular-nums">
                        {formatRupees(totals.total)}
                      </p>
                      <p className="mt-1 text-xs text-[#5C615E]">
                        Scan the QR code to pay {merchant.shopName} directly.
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <span className="text-xs text-[#5C615E]">
                          UPI ID:{' '}
                          <span className="font-mono font-semibold text-[#141817]">
                            {activeUpiId}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(activeUpiId);
                              setUpiCopied(true);
                              setTimeout(() => setUpiCopied(false), 1800);
                            } catch {
                              // Ignore clipboard restriction
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#D4D0C8] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-semibold text-[#141817] hover:bg-[#F2F0EB]"
                        >
                          {upiCopied ? (
                            <>
                              <Check
                                className="h-3 w-3 text-[#1B4D3E]"
                                aria-hidden="true"
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {upiUri && (
                        <a
                          href={upiUri}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#1B4D3E] px-3 py-2 text-xs font-semibold text-[#1B4D3E] hover:bg-[#F2F0EB]"
                        >
                          <span>Open UPI App on Phone</span>
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}

                      <div className="mt-4">
                        <label
                          htmlFor="upi-ref"
                          className="block text-xs font-medium text-[#141817]"
                        >
                          UPI Reference / UTR (Optional)
                        </label>
                        <input
                          id="upi-ref"
                          type="text"
                          value={upiRef}
                          onChange={(e) => setUpiRef(e.target.value)}
                          placeholder="e.g. 432198765432"
                          className="mt-1 w-full rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-3 py-2 text-xs font-mono text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Pay at Stall Panel */}
              {paymentMethod === 'counter' && (
                <div className="rounded-xl border border-[#E5E2DA] bg-white p-5 text-sm text-[#4A4F4D]">
                  <p className="font-semibold text-[#141817]">
                    Pay cash or scan QR at the Shree Rang counter
                  </p>
                  <p className="mt-1.5 leading-relaxed">
                    Your order will be queued under Order ID{' '}
                    <span className="font-mono font-medium text-[#141817]">
                      {pendingOrderId}
                    </span>
                    . Pay{' '}
                    <span className="font-semibold text-[#141817] tabular-nums">
                      {formatRupees(totals.total)}
                    </span>{' '}
                    when picking up or when served at the stall.
                  </p>
                </div>
              )}

              {/* Card Panel */}
              {paymentMethod === 'card' && (
                <div className="space-y-3.5 rounded-xl border border-[#E5E2DA] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#141817]">
                      Debit / Credit Card Checkout
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#5C615E]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Secure Checkout
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="card-number"
                      className="block text-xs font-medium text-[#141817]"
                    >
                      Card Number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 1111"
                      className="mt-1 w-full rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                    />
                    {errors.cardNumber && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="card-expiry"
                        className="block text-xs font-medium text-[#141817]"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="mt-1 w-full rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                      />
                      {errors.cardExpiry && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                          {errors.cardExpiry}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="card-cvv"
                        className="block text-xs font-medium text-[#141817]"
                      >
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="123"
                        className="mt-1 w-full rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
                      />
                      {errors.cardCvv && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                          {errors.cardCvv}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-[#C7DFD3] bg-[#EFF7F3] p-4">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4D3E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-base font-bold text-[#141817]">
                    Thank you, {confirmedOrder.customerName}!
                  </p>
                  <p className="mt-0.5 text-sm text-[#355A4B]">
                    Order {confirmedOrder.orderId} is confirmed. Tap &ldquo;Send
                    Order on WhatsApp&rdquo; below so Smit &amp; Kruti start
                    preparing it right away.
                  </p>
                </div>
              </div>

              {/* 3-Step Live Kitchen Tracker */}
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-4">
                <p className="text-xs font-semibold text-[#5C615E]">
                  Kitchen Progress · {getOrderTypeLabel(confirmedOrder.orderType)}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-[#EFF7F3] px-2 py-2 font-semibold text-[#1B4D3E]">
                    1. Order Placed
                  </div>
                  <div className="rounded-lg border border-[#1B4D3E] bg-white px-2 py-2 font-semibold text-[#1B4D3E]">
                    2. Preparing Fresh
                  </div>
                  <div className="rounded-lg bg-[#F2F0EB] px-2 py-2 font-medium text-[#5C615E]">
                    3. Ready Soon
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2DA] bg-white p-4 text-sm">
                <div className="grid grid-cols-2 gap-3 border-b border-[#E5E2DA] pb-3 text-xs">
                  <div>
                    <p className="text-[#5C615E]">Transaction Reference</p>
                    <p className="mt-0.5 font-mono font-medium text-[#141817]">
                      {confirmedOrder.transactionId}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5C615E]">Payment Status</p>
                    <p className="mt-0.5 font-semibold text-[#1B4D3E]">
                      {confirmedOrder.paymentStatus}
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-2">
                      <span className="text-[#141817]">
                        {item.name} ({item.variantLabel}) × {item.quantity}
                      </span>
                      <span className="font-medium tabular-nums text-[#141817]">
                        {formatRupees(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {confirmedOrder.notes && (
                  <p className="mt-2.5 text-xs text-[#5C615E]">
                    Notes: {confirmedOrder.notes}
                  </p>
                )}

                <div className="mt-3 flex justify-between border-t border-[#E5E2DA] pt-3 font-bold text-[#141817]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatRupees(confirmedOrder.totals.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#153C30]"
                >
                  <span>Send Order on WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="min-h-[44px] flex-1 cursor-pointer rounded-lg border border-[#D4D0C8] bg-white px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB]"
                >
                  View My Orders
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        {step !== 'confirmed' && (
          <div className="flex items-center justify-between gap-3 border-t border-[#E5E2DA] bg-white px-6 py-4">
            {step === 'details' ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-[#D4D0C8] px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB]"
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  form="checkout-details-form"
                  className="min-h-[44px] flex-1 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#153C30]"
                >
                  Continue to Payment
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  disabled={processing}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-[#D4D0C8] px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB] disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={processing}
                  className="min-h-[44px] flex-1 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#153C30] disabled:opacity-60"
                >
                  {processing
                    ? 'Verifying Payment...'
                    : paymentMethod === 'counter'
                      ? `Confirm Order (${formatRupees(totals.total)})`
                      : `Complete Payment (${formatRupees(totals.total)})`}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
