import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategory,
  MenuItem,
  VariantOption,
} from './data/menu';
import {
  calculateCartTotals,
  CartItem,
  DEFAULT_MERCHANT_SETTINGS,
  formatRupees,
  KitchenPreferences,
  OrderType,
  PlacedOrder,
  upsertCartItem,
} from './utils/ordering';
import { ActiveSection, Header } from './components/Header';
import { Hero } from './components/Hero';
import { MenuCard } from './components/MenuCard';
import { CartDrawer } from './components/CartDrawer';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { OrdersView } from './components/OrdersView';
import { QrCardModal } from './components/QrCardModal';
import { KitchenAboutSection } from './components/KitchenAboutSection';

const STORAGE_CART_KEY = 'db_cart_v1';
const STORAGE_ORDERS_KEY = 'db_orders_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readInitialTable(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('table') || '').trim();
  } catch {
    return '';
  }
}

export default function App() {
  const tableNumber = useMemo(() => readInitialTable(), []);
  const merchant = DEFAULT_MERCHANT_SETTINGS;

  const [activeView, setActiveView] = useState<ActiveSection>('menu');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    const validIds = new Set(MENU_ITEMS.map((item) => item.id));
    return readStoredJson<CartItem[]>(STORAGE_CART_KEY, []).filter((entry) =>
      validIds.has(entry.itemId)
    );
  });
  const [orderType, setOrderType] = useState<OrderType>(() =>
    tableNumber ? 'dinein' : 'takeaway'
  );
  const [kitchenPrefs, setKitchenPrefs] = useState<KitchenPreferences>(() => ({
    spiceLevel: 'Medium',
    prepPreference: 'Standard',
    tableNumber,
  }));
  const [orders, setOrders] = useState<PlacedOrder[]>(() =>
    readStoredJson<PlacedOrder[]>(STORAGE_ORDERS_KEY, [])
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const totals = useMemo(
    () => calculateCartTotals(cart, orderType),
    [cart, orderType]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const categoryMatches =
        selectedCategory === 'All' || item.category === selectedCategory;
      if (!categoryMatches) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleUpdateQuantity = (
    item: MenuItem,
    variant: VariantOption,
    delta: number
  ) => {
    setCart((prev) => upsertCartItem(prev, item, variant, delta));
  };

  const handleUpdateItemByKey = (
    itemId: string,
    variant: VariantOption,
    delta: number
  ) => {
    const item = MENU_ITEMS.find((m) => m.id === itemId);
    if (!item) return;
    setCart((prev) => upsertCartItem(prev, item, variant, delta));
  };

  const handleQuickAddItem = (item: MenuItem) => {
    setCart((prev) => upsertCartItem(prev, item, 'regular', 1));
  };

  const handleOrderCompleted = (order: PlacedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleReorder = (order: PlacedOrder) => {
    let nextCart: CartItem[] = [];
    for (const entry of order.items) {
      const menuItem = MENU_ITEMS.find((m) => m.id === entry.itemId);
      if (menuItem) {
        nextCart = upsertCartItem(
          nextCart,
          menuItem,
          entry.variant,
          entry.quantity
        );
      }
    }
    setCart(nextCart);
    setOrderType(order.orderType);
    setActiveView('menu');
    setCartOpen(true);
  };

  const scrollToMenu = () => {
    setActiveView('menu');
    setTimeout(() => {
      document
        .getElementById('menu-catalog')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#141817]">
      <Header
        shopName={merchant.shopName}
        cartCount={totals.itemCount}
        ordersCount={orders.length}
        activeView={activeView}
        onNavigateView={setActiveView}
        onOpenCart={() => setCartOpen(true)}
        onOpenQrCard={() => setQrModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'menu' ? (
          <>
            <Hero
              merchant={merchant}
              tableNumber={tableNumber}
              onExploreMenu={scrollToMenu}
              onOpenQrCard={() => setQrModalOpen(true)}
            />

            {/* Menu Section */}
            <section
              id="menu-catalog"
              className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#141817]">
                    Our Fresh Menu
                  </h2>
                  <p className="mt-1 text-sm text-[#5C615E]">
                    Choose Regular or Cheese on sandwiches and toasts. Kutchi
                    Dabeli is served classic style.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-72">
                  <label htmlFor="menu-search" className="sr-only">
                    Search menu items
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C615E]"
                    aria-hidden="true"
                  />
                  <input
                    id="menu-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Dabeli, Paneer, Toast..."
                    className="min-h-[42px] w-full rounded-lg border border-[#D4D0C8] bg-white py-2 pr-3.5 pl-10 text-sm text-[#141817] placeholder:text-[#7A7F7C] focus:border-[#1B4D3E] focus:outline-none"
                  />
                </div>
              </div>

              {/* Category Tabs */}
              <div
                className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E5E2DA] pb-4"
                role="tablist"
                aria-label="Filter menu by category"
              >
                {MENU_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`min-h-[38px] cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1B4D3E] text-white'
                          : 'border border-[#E5E2DA] bg-white text-[#4A4F4D] hover:bg-[#F2F0EB] hover:text-[#141817]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* 3-Column Menu Grid */}
              {filteredItems.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-[#E5E2DA] bg-white p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[#141817]">
                    No dishes match &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="mt-1 text-sm text-[#5C615E]">
                    Clear your search or switch to All categories to see every
                    item.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="mt-4 cursor-pointer rounded-lg border border-[#D4D0C8] bg-white px-4 py-2 text-sm font-semibold text-[#141817] hover:bg-[#F2F0EB]"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      cart={cart}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  ))}
                </div>
              )}
            </section>

            <KitchenAboutSection merchant={merchant} />
          </>
        ) : (
          <OrdersView
            orders={orders}
            merchant={merchant}
            onBrowseMenu={() => setActiveView('menu')}
            onReorder={handleReorder}
          />
        )}
      </main>

      {/* Compact Sticky Mobile Checkout Strip when bag has items */}
      {totals.itemCount > 0 && !cartOpen && !checkoutOpen && (
        <div className="fixed inset-x-0 bottom-3 z-30 mx-auto max-w-md px-4 md:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-xl bg-[#1B4D3E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
              </span>
            </span>
            <span className="tabular-nums">
              View Bag · {formatRupees(totals.total)}
            </span>
          </button>
        </div>
      )}

      {/* Clean Customer Footer */}
      <footer className="border-t border-[#E5E2DA] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#5C615E] sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-display font-semibold text-[#141817]">
              {merchant.shopName} · {merchant.owners}
            </p>
            <p className="mt-0.5 text-xs">{merchant.address}</p>
            <p className="mt-1 text-xs tabular-nums">
              {merchant.phone} · {merchant.instagramHandle} · {merchant.hours}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="cursor-pointer hover:text-[#141817]"
            >
              Share Menu QR
            </button>
            <a
              href={merchant.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#141817]"
            >
              Directions
            </a>
            <span>
              © {new Date().getFullYear()} {merchant.shopName}
            </span>
          </div>
        </div>
      </footer>

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        cart={cart}
        orderType={orderType}
        kitchenPrefs={kitchenPrefs}
        totals={totals}
        onClose={() => setCartOpen(false)}
        onChangeOrderType={setOrderType}
        onChangeKitchenPrefs={setKitchenPrefs}
        onUpdateItemByKey={handleUpdateItemByKey}
        onQuickAddItem={handleQuickAddItem}
        onClearCart={() => setCart([])}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {checkoutOpen && (
        <PaymentGatewayModal
          open={checkoutOpen}
          cart={cart}
          totals={totals}
          orderType={orderType}
          kitchenPrefs={kitchenPrefs}
          merchant={merchant}
          onClose={() => setCheckoutOpen(false)}
          onOrderCompleted={handleOrderCompleted}
          onViewOrders={() => setActiveView('orders')}
        />
      )}

      {qrModalOpen && (
        <QrCardModal
          open={qrModalOpen}
          merchant={merchant}
          onClose={() => setQrModalOpen(false)}
        />
      )}
    </div>
  );
}
