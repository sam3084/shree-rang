import { ArrowRight, Phone, QrCode } from 'lucide-react';
import { HERO_IMAGE, MENU_ITEMS } from '../data/menu';
import { getStallOpenStatus, MerchantSettings } from '../utils/ordering';

interface HeroProps {
  merchant: MerchantSettings;
  tableNumber?: string;
  onExploreMenu: () => void;
  onOpenQrCard: () => void;
}

export function Hero({
  merchant,
  tableNumber,
  onExploreMenu,
  onOpenQrCard,
}: HeroProps) {
  const telHref = `tel:${merchant.phone.replace(/\s+/g, '')}`;
  const stallStatus = getStallOpenStatus();

  return (
    <section id="top" className="border-b border-[#E5E2DA] bg-[#FAF9F6]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex items-center gap-3">
              <img
                src="./assets/shreerang/logo.jpeg"
                alt={`${merchant.shopName} logo`}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-lg border border-[#E5E2DA] object-cover shrink-0"
              />
              <div className="text-xs font-medium leading-snug text-[#5C615E]">
                <p>{merchant.shopName} · Jahangirpura, Surat</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[#1B4D3E]">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      stallStatus.isOpen ? 'bg-[#16A34A]' : 'bg-[#D97706]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {stallStatus.label} · {stallStatus.detail}
                  </span>
                </p>
              </div>
            </div>

            {tableNumber && (
              <p className="mt-4 text-xs font-semibold tracking-wide text-[#1B4D3E]">
                ORDERING AT STALL · TABLE {tableNumber}
              </p>
            )}

            <h1 className="font-display mt-4 text-balance text-4xl font-bold leading-[1.1] tracking-tight text-[#141817] sm:text-5xl">
              Freshly pressed sandwiches &amp; authentic Kutchi Dabeli
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4A4F4D]">
              Made fresh to order at Shop No. 16, Doctor Park Road with house
              mint-coriander chutney, buttered crisp bread, and spiced potato
              masala. Order straight from your phone for dine-in, counter
              pickup, or local delivery.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#1B4D3E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#153C30] whitespace-nowrap shrink-0"
              >
                <span>Order from Menu</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenQrCard}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D4D0C8] bg-white px-4 py-3 text-sm font-semibold text-[#141817] transition-colors hover:bg-[#F2F0EB] whitespace-nowrap shrink-0"
              >
                <QrCode className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
                <span>Share Menu QR</span>
              </button>
              <a
                href={telHref}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#141817] hover:text-[#1B4D3E] whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
                <span className="tabular-nums">{merchant.phone}</span>
              </a>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#EFECE4]">
              <img
                src={HERO_IMAGE}
                alt="Freshly grilled Mumbai Veg Sandwich and spiced Kutchi Dabeli served with green mint and sweet tamarind chutney"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column customer highlight strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E5E2DA] pt-7 sm:grid-cols-4 sm:gap-6">
          <div>
            <p className="font-display text-lg font-semibold text-[#141817] tabular-nums">
              {MENU_ITEMS.length} Dishes
            </p>
            <p className="mt-0.5 text-sm text-[#5C615E]">
              Sandwiches, grills &amp; Dabeli
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#141817] tabular-nums">
              ₹30 – ₹230
            </p>
            <p className="mt-0.5 text-sm text-[#5C615E]">
              Honest stall menu pricing
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#141817]">
              100% Pure Veg
            </p>
            <p className="mt-0.5 text-sm text-[#5C615E]">
              Fresh mint &amp; tamarind chutney
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#141817]">
              Paytm UPI &amp; Cash
            </p>
            <p className="mt-0.5 text-sm text-[#5C615E]">
              Instant QR or pay at counter
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
