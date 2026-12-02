import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { MenuItem, VariantOption } from '../data/menu';
import { CartItem, formatRupees, getCartItemKey } from '../utils/ordering';
import { DishVisual } from './DishVisual';

interface MenuCardProps {
  item: MenuItem;
  cart: CartItem[];
  onUpdateQuantity: (
    item: MenuItem,
    variant: VariantOption,
    delta: number
  ) => void;
}

export function MenuCard({ item, cart, onUpdateQuantity }: MenuCardProps) {
  const [selectedVariant, setSelectedVariant] =
    useState<VariantOption>('regular');

  const hasCheeseOption = item.cheesePrice !== null;
  const activeVariant: VariantOption = hasCheeseOption
    ? selectedVariant
    : 'regular';
  const activePrice =
    activeVariant === 'cheese' && item.cheesePrice !== null
      ? item.cheesePrice
      : item.regularPrice;

  const cartEntry = cart.find(
    (entry) => entry.key === getCartItemKey(item.id, activeVariant)
  );
  const quantity = cartEntry?.quantity ?? 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E2DA] bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <DishVisual item={item} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-[#5C615E]">
          <span
            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#15803D] shrink-0"
            title="100% Pure Vegetarian"
            aria-label="Pure Veg"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
          </span>
          <span>{item.category}</span>
          {item.featuredTag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1B4D3E]">
                {item.featuredTag}
              </span>
            </>
          )}
        </div>

        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#141817]">
            {item.name}
          </h3>
          <span className="text-base font-semibold text-[#141817] tabular-nums shrink-0">
            {formatRupees(activePrice)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5C615E]">
          {item.description}
        </p>

        <div className="mt-auto pt-4">
          {hasCheeseOption ? (
            <div
              className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EB] p-1"
              role="group"
              aria-label={`Select size or cheese option for ${item.name}`}
            >
              <button
                type="button"
                onClick={() => setSelectedVariant('regular')}
                aria-pressed={activeVariant === 'regular'}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap ${
                  activeVariant === 'regular'
                    ? 'border border-[#D4D0C8] bg-white font-semibold text-[#141817]'
                    : 'border border-transparent font-medium text-[#5C615E] hover:text-[#141817]'
                }`}
              >
                Regular · {formatRupees(item.regularPrice)}
              </button>
              <button
                type="button"
                onClick={() => setSelectedVariant('cheese')}
                aria-pressed={activeVariant === 'cheese'}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap ${
                  activeVariant === 'cheese'
                    ? 'border border-[#D4D0C8] bg-white font-semibold text-[#141817]'
                    : 'border border-transparent font-medium text-[#5C615E] hover:text-[#141817]'
                }`}
              >
                Cheese · {formatRupees(item.cheesePrice!)}
              </button>
            </div>
          ) : (
            <p className="mb-3 text-xs font-medium text-[#5C615E]">
              {item.regularLabel} · {formatRupees(item.regularPrice)}
            </p>
          )}

          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => onUpdateQuantity(item, activeVariant, 1)}
              aria-label={`Add ${item.name} (${
                activeVariant === 'cheese' ? 'With Cheese' : item.regularLabel
              }) to bag`}
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1B4D3E] bg-white px-4 py-2 text-sm font-semibold text-[#1B4D3E] transition-colors hover:bg-[#1B4D3E] hover:text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add to Bag</span>
            </button>
          ) : (
            <div className="flex min-h-[42px] items-center justify-between rounded-lg bg-[#1B4D3E] px-2 text-white">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item, activeVariant, -1)}
                aria-label={`Decrease quantity of ${item.name} (${
                  activeVariant === 'cheese' ? 'With Cheese' : item.regularLabel
                })`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-[#153C30]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold tabular-nums">
                {quantity} in bag
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(item, activeVariant, 1)}
                aria-label={`Increase quantity of ${item.name} (${
                  activeVariant === 'cheese' ? 'With Cheese' : item.regularLabel
                })`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-[#153C30]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
