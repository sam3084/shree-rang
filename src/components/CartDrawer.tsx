import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { MENU_ITEMS, MenuItem, VariantOption } from '../data/menu';
import {
  CartItem,
  CartTotals,
  formatRupees,
  KitchenPreferences,
  OrderType,
  PrepPreference,
  SpiceLevel,
} from '../utils/ordering';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  orderType: OrderType;
  kitchenPrefs: KitchenPreferences;
  totals: CartTotals;
  onClose: () => void;
  onChangeOrderType: (type: OrderType) => void;
  onChangeKitchenPrefs: (prefs: KitchenPreferences) => void;
  onUpdateItemByKey: (
    itemId: string,
    variant: VariantOption,
    delta: number
  ) => void;
  onQuickAddItem: (item: MenuItem) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

const SPICE_OPTIONS: SpiceLevel[] = ['Mild', 'Medium', 'Teekha'];
const PREP_OPTIONS: PrepPreference[] = [
  'Standard',
  'Extra Mint Chutney',
  'No Onion & Garlic',
];
const QUICK_PAIRING_IDS = ['dabeli', 'bread-butter-toast', 'nutella-slice'];

export function CartDrawer({
  open,
  cart,
  orderType,
  kitchenPrefs,
  totals,
  onClose,
  onChangeOrderType,
  onChangeKitchenPrefs,
  onUpdateItemByKey,
  onQuickAddItem,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const cartItemIds = new Set(cart.map((c) => c.itemId));
  const pairings = QUICK_PAIRING_IDS.map((id) =>
    MENU_ITEMS.find((item) => item.id === id)
  ).filter((item): item is MenuItem => Boolean(item && !cartItemIds.has(item.id)));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5E2DA] bg-[#FAF9F6] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-white px-5 py-4">
          <div>
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-bold text-[#141817]"
            >
              Your Order Bag
            </h2>
            <p className="text-xs text-[#5C615E] tabular-nums">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}{' '}
              selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order bag"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#4A4F4D] hover:bg-[#F2F0EB] hover:text-[#141817]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Order type selector */}
        <div className="border-b border-[#E5E2DA] bg-white px-5 py-3">
          <div
            className="grid grid-cols-3 gap-1 rounded-lg bg-[#F2F0EB] p-1"
            role="group"
            aria-label="Order fulfillment type"
          >
            <button
              type="button"
              onClick={() => onChangeOrderType('takeaway')}
              aria-pressed={orderType === 'takeaway'}
              className={`min-h-[38px] cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors ${
                orderType === 'takeaway'
                  ? 'bg-white text-[#141817] shadow-xs'
                  : 'text-[#5C615E] hover:text-[#141817]'
              }`}
            >
              Pickup
            </button>
            <button
              type="button"
              onClick={() => onChangeOrderType('dinein')}
              aria-pressed={orderType === 'dinein'}
              className={`min-h-[38px] cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors ${
                orderType === 'dinein'
                  ? 'bg-white text-[#141817] shadow-xs'
                  : 'text-[#5C615E] hover:text-[#141817]'
              }`}
            >
              At Stall
            </button>
            <button
              type="button"
              onClick={() => onChangeOrderType('delivery')}
              aria-pressed={orderType === 'delivery'}
              className={`min-h-[38px] cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors ${
                orderType === 'delivery'
                  ? 'bg-white text-[#141817] shadow-xs'
                  : 'text-[#5C615E] hover:text-[#141817]'
              }`}
            >
              Delivery
            </button>
          </div>
          {orderType === 'delivery' && totals.itemCount > 0 && (
            <p className="mt-2 text-xs text-[#5C615E] tabular-nums">
              {totals.amountToFreeDelivery > 0
                ? `Add ${formatRupees(totals.amountToFreeDelivery)} more for free delivery (₹20 fee below ₹200).`
                : 'Free local delivery unlocked on this order.'}
            </p>
          )}
        </div>

        {/* Cart items & Street-Food Customizations */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F0EB] text-[#5C615E]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-display mt-4 text-base font-semibold text-[#141817]">
                Your order bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#5C615E]">
                Add sandwiches, toasted specials, or Kutchi Dabeli from the menu
                to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 cursor-pointer rounded-lg border border-[#D4D0C8] bg-white px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="divide-y divide-[#E5E2DA]">
                {cart.map((entry) => {
                  const menuItem = MENU_ITEMS.find(
                    (m) => m.id === entry.itemId
                  );
                  return (
                    <li
                      key={entry.key}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#141817]">
                          {entry.name}
                        </p>
                        <p className="text-xs text-[#5C615E] tabular-nums">
                          {entry.variantLabel} · {formatRupees(entry.unitPrice)}{' '}
                          each
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center rounded-lg border border-[#E5E2DA] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              menuItem &&
                              onUpdateItemByKey(entry.itemId, entry.variant, -1)
                            }
                            aria-label={`Remove one ${entry.name} (${entry.variantLabel})`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#4A4F4D] hover:text-[#141817]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#141817]">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              menuItem &&
                              onUpdateItemByKey(entry.itemId, entry.variant, 1)
                            }
                            aria-label={`Add one more ${entry.name} (${entry.variantLabel})`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#4A4F4D] hover:text-[#141817]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="w-14 text-right text-sm font-semibold tabular-nums text-[#141817]">
                          {formatRupees(entry.unitPrice * entry.quantity)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Spice & Prep Customization */}
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-4">
                <p className="text-xs font-semibold text-[#141817]">
                  Taste &amp; Spice Preference
                </p>
                <div
                  className="mt-2 grid grid-cols-3 gap-1.5"
                  role="group"
                  aria-label="Spice level"
                >
                  {SPICE_OPTIONS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        onChangeKitchenPrefs({
                          ...kitchenPrefs,
                          spiceLevel: level,
                        })
                      }
                      aria-pressed={kitchenPrefs.spiceLevel === level}
                      className={`cursor-pointer rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                        kitchenPrefs.spiceLevel === level
                          ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                          : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#4A4F4D] hover:text-[#141817]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                <p className="mt-3 text-xs font-semibold text-[#141817]">
                  Preparation Note
                </p>
                <div
                  className="mt-2 flex flex-wrap gap-1.5"
                  role="group"
                  aria-label="Preparation preference"
                >
                  {PREP_OPTIONS.map((prep) => (
                    <button
                      key={prep}
                      type="button"
                      onClick={() =>
                        onChangeKitchenPrefs({
                          ...kitchenPrefs,
                          prepPreference: prep,
                        })
                      }
                      aria-pressed={kitchenPrefs.prepPreference === prep}
                      className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        kitchenPrefs.prepPreference === prep
                          ? 'border-[#1B4D3E] bg-[#EFF7F3] font-semibold text-[#1B4D3E]'
                          : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#4A4F4D] hover:text-[#141817]'
                      }`}
                    >
                      {prep}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Street-Food Pairings */}
              {pairings.length > 0 && (
                <div className="rounded-xl border border-[#E5E2DA] bg-white p-4">
                  <p className="text-xs font-semibold text-[#141817]">
                    Pair with your order
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {pairings.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-medium text-[#141817]">
                            {item.name}
                          </span>
                          <span className="ml-2 font-semibold text-[#5C615E] tabular-nums">
                            {formatRupees(item.regularPrice)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAddItem(item)}
                          aria-label={`Quick add ${item.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#1B4D3E] px-2.5 py-1 text-xs font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-white"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5E2DA] bg-white px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C615E]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatRupees(totals.subtotal)}
                </span>
              </div>
              {orderType === 'delivery' && (
                <div className="flex justify-between text-[#5C615E]">
                  <span>Delivery fee</span>
                  <span className="tabular-nums">
                    {totals.deliveryFee === 0
                      ? 'Free'
                      : formatRupees(totals.deliveryFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E5E2DA] pt-2 text-base font-bold text-[#141817]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatRupees(totals.total)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={onClearCart}
                aria-label="Clear order bag"
                className="flex min-h-[44px] w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E5E2DA] text-[#5C615E] transition-colors hover:bg-[#F2F0EB] hover:text-[#141817]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCheckout}
                className="min-h-[44px] flex-1 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#153C30]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
