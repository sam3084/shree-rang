import { ExternalLink, Receipt, RotateCcw } from 'lucide-react';
import {
  buildWhatsappOrderMessage,
  formatRupees,
  getOrderTypeLabel,
  MerchantSettings,
  PlacedOrder,
} from '../utils/ordering';

interface OrdersViewProps {
  orders: PlacedOrder[];
  merchant: MerchantSettings;
  onBrowseMenu: () => void;
  onReorder: (order: PlacedOrder) => void;
}

export function OrdersView({
  orders,
  merchant,
  onBrowseMenu,
  onReorder,
}: OrdersViewProps) {
  const cleanWa = merchant.whatsappNumber.replace(/\D/g, '');

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E2DA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#141817]">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#5C615E]">
            Live order receipts placed from this phone or browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="cursor-pointer rounded-lg border border-[#D4D0C8] bg-white px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB]"
        >
          Back to Menu
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E5E2DA] bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F0EB] text-[#5C615E]">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[#141817]">
            No orders placed yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[#5C615E]">
            Add sandwiches or Kutchi Dabeli to your order bag and complete
            checkout to track your order here.
          </p>
          <button
            type="button"
            onClick={onBrowseMenu}
            className="mt-6 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153C30]"
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
              buildWhatsappOrderMessage(order)
            )}`;
            return (
              <article
                key={order.orderId}
                className="rounded-xl border border-[#E5E2DA] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E2DA] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C615E]">
                      <span className="font-mono font-semibold text-[#141817]">
                        {order.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getOrderTypeLabel(order.orderType)}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#141817]">
                      {order.customerName} ({order.customerPhone})
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-lg font-bold text-[#141817] tabular-nums">
                      {formatRupees(order.totals.total)}
                    </p>
                    <p className="text-xs font-medium text-[#1B4D3E]">
                      {order.paymentStatus} · {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Progress strip */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="rounded bg-[#EFF7F3] py-1.5 font-semibold text-[#1B4D3E]">
                    1. Order Placed
                  </div>
                  <div className="rounded border border-[#1B4D3E]/40 bg-white py-1.5 font-semibold text-[#1B4D3E]">
                    2. Preparing Fresh
                  </div>
                  <div className="rounded bg-[#F2F0EB] py-1.5 font-medium text-[#5C615E]">
                    3. Ready at Counter
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-[#4A4F4D]">
                  {order.items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-2">
                      <span>
                        {item.name} ({item.variantLabel}) × {item.quantity}
                      </span>
                      <span className="font-medium tabular-nums text-[#141817]">
                        {formatRupees(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {order.notes && (
                  <p className="mt-2 text-xs text-[#5C615E]">
                    Kitchen Notes: {order.notes}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DA] pt-3">
                  <span className="font-mono text-xs text-[#5C615E]">
                    Ref: {order.transactionId}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4D3E] px-3 py-1.5 text-xs font-semibold text-[#1B4D3E] hover:bg-[#EFF7F3]"
                    >
                      <span>Send on WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-[#141817] hover:bg-[#F2F0EB]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reorder Items</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
