import React from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '../../controllers/StoreController';
import type { Product } from '../../models/types';
import { discountPercent, formatVND } from '../../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onOpen: (id: string) => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const { addToCart } = useStore();
  const discount = discountPercent(product.price, product.originalPrice);

  return (
    <article className="group flex flex-col bg-white border border-line rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpen(product.id)}
        className="relative aspect-[4/3] w-full bg-surface overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <ProductVisual
          imageUrl={product.imageUrl}
          visualKey={product.visualKey}
          alt={product.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-2">
        <div className="flex items-center gap-1.5 text-xs text-ink-muted truncate">
          <span className="font-medium text-ink/80">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.category}</span>
          {product.stock > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 whitespace-nowrap">Còn hàng</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-brand whitespace-nowrap">Hết hàng</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpen(product.id)}
          className="text-left font-display text-[15px] leading-snug font-semibold text-ink hover:text-brand transition-colors line-clamp-2 min-h-[2.6em] cursor-pointer"
        >
          {product.title}
        </button>

        <p className="text-xs text-ink-muted line-clamp-1">{product.shortSpecs}</p>

        <div className="mt-auto pt-3 flex items-end justify-between gap-3 border-t border-line/70">
          <div className="min-w-0">
            <div className="font-display text-base font-bold text-brand tabular-nums">
              {formatVND(product.price)}
            </div>
            {discount > 0 ? (
              <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                <span className="line-through">{formatVND(product.originalPrice)}</span>
                <span className="font-medium text-brand">-{discount}%</span>
              </div>
            ) : (
              <div className="text-xs text-ink-muted">BH {product.warrantyMonths} tháng</div>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            aria-label={`Thêm ${product.title} vào giỏ`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-ink bg-surface hover:bg-brand hover:text-white disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm</span>
          </button>
        </div>
      </div>
    </article>
  );
}
