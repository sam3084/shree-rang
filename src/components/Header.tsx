import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

export type ActiveSection = 'menu' | 'orders';

interface HeaderProps {
  shopName: string;
  cartCount: number;
  ordersCount: number;
  activeView: ActiveSection;
  onNavigateView: (view: ActiveSection) => void;
  onOpenCart: () => void;
  onOpenQrCard: () => void;
}

export function Header({
  shopName,
  cartCount,
  ordersCount,
  activeView,
  onNavigateView,
  onOpenCart,
  onOpenQrCard,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    onNavigateView('menu');
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E2DA] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateView('menu');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-[#141817] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E]"
        >
          {shopName}
        </a>

        {/* Zone 2: Customer navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4F4D]"
        >
          <button
            type="button"
            onClick={() => scrollToSection('menu-catalog')}
            className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-[#141817] ${
              activeView === 'menu'
                ? 'text-[#141817] underline decoration-[#1B4D3E] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('visit-us')}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-[#141817]"
          >
            Visit &amp; Chaat
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigateView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-[#141817] ${
              activeView === 'orders'
                ? 'text-[#141817] underline decoration-[#1B4D3E] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            {ordersCount > 0 ? `My Orders (${ordersCount})` : 'My Orders'}
          </button>
          <button
            type="button"
            onClick={onOpenQrCard}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-[#141817]"
          >
            Share QR
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open order bag, ${cartCount} items`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#153C30] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Order Bag</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E5E2DA] bg-white text-[#141817] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1 text-sm font-medium text-[#141817]">
            <button
              type="button"
              onClick={() => scrollToSection('menu-catalog')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left hover:bg-[#F2F0EB]"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('visit-us')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left hover:bg-[#F2F0EB]"
            >
              Visit &amp; Chaat
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateView('orders');
                setMobileMenuOpen(false);
              }}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left hover:bg-[#F2F0EB]"
            >
              {ordersCount > 0 ? `My Orders (${ordersCount})` : 'My Orders'}
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenQrCard();
                setMobileMenuOpen(false);
              }}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left hover:bg-[#F2F0EB]"
            >
              Share QR
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
