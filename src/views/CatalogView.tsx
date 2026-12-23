import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import {
  PRODUCT_CATEGORIES,
  type AppRoute,
  type ProductCategory,
} from '../models/types';
import { ProductCard } from './components/ProductCard';

interface CatalogViewProps {
  initialCategory?: ProductCategory | 'ALL';
  initialQuery?: string;
  navigate: (route: AppRoute) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc';

export function CatalogView({
  initialCategory = 'ALL',
  initialQuery = '',
  navigate,
}: CatalogViewProps) {
  const { products, productsLoading } = useStore();
  const [category, setCategory] = useState<ProductCategory | 'ALL'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [brand, setBrand] = useState('ALL');
  const [sort, setSort] = useState<SortOption>('newest');

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  React.useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const activeProducts = useMemo(() => products.filter((p) => p.isPublished), [products]);

  const availableBrands = useMemo(() => {
    const set = new Set(activeProducts.map((p) => p.brand));
    return ['ALL', ...Array.from(set).sort()];
  }, [activeProducts]);

  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (brand !== 'ALL' && p.brand !== brand) return false;
      if (kw) {
        const hay = `${p.title} ${p.sku} ${p.brand} ${p.category} ${p.shortSpecs}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [activeProducts, category, brand, query, sort]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs text-ink-muted">Danh mục sản phẩm</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            {category === 'ALL' ? 'Tất cả linh kiện & PC' : category}
          </h1>
        </div>
        <p className="text-sm text-ink-muted tabular-nums">
          Hiển thị <strong className="text-ink">{filtered.length}</strong> sản phẩm
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory('ALL')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            category === 'ALL'
              ? 'bg-ink text-white'
              : 'bg-surface text-ink-muted hover:text-ink'
          }`}
        >
          Tất cả
        </button>
        {PRODUCT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              category === cat
                ? 'bg-ink text-white'
                : 'bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Toolbar: Search + Brand + Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên, mã SKU hoặc thông số..."
            className="w-full h-10 pl-10 pr-4 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <select
              aria-label="Lọc thương hiệu"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="h-10 px-3 text-sm text-ink bg-white border border-line rounded-md focus:outline-none focus:border-brand cursor-pointer"
            >
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b === 'ALL' ? 'Mọi thương hiệu' : b}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Sắp xếp sản phẩm"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="h-10 px-3 text-sm text-ink bg-white border border-line rounded-md focus:outline-none focus:border-brand cursor-pointer"
          >
            <option value="newest">Mới nhất</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {productsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-surface rounded-lg h-[360px] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-line rounded-lg bg-surface/40 space-y-3">
          <p className="font-display text-lg font-semibold text-ink">
            Không tìm thấy sản phẩm phù hợp
          </p>
          <p className="text-sm text-ink-muted">
            Thử thay đổi từ khóa tìm kiếm hoặc chọn lại danh mục khác.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('ALL');
              setBrand('ALL');
              setQuery('');
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={(id) => navigate({ name: 'product', id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
