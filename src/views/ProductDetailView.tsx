import React, { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import type { AppRoute } from '../models/types';
import { discountPercent, formatVND } from '../utils/format';
import { ProductCard } from './components/ProductCard';
import { ProductVisual } from './components/ProductVisual';

interface ProductDetailViewProps {
  productId: string;
  navigate: (route: AppRoute) => void;
}

export function ProductDetailView({ productId, navigate }: ProductDetailViewProps) {
  const { products, addToCart, setCartOpen } = useStore();
  const { firebaseUser } = useAuth();
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === productId);
  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink">Không tìm thấy sản phẩm</h1>
        <p className="text-sm text-ink-muted">Sản phẩm có thể đã ngừng kinh doanh hoặc bị xóa.</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
          className="px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
        >
          Quay lại cửa hàng
        </button>
      </div>
    );
  }

  const discount = discountPercent(product.price, product.originalPrice);
  const specEntries = Object.entries(product.specs || {});
  const related = products
    .filter((p) => p.isPublished && p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const handleBuyNow = () => {
    addToCart(product, quantity);
    if (!firebaseUser) {
      navigate({ name: 'login', next: 'checkout' });
      return;
    }
    navigate({ name: 'checkout' });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-14">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate({ name: 'catalog', category: product.category })}
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{product.category}</span>
      </button>

      {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full bg-surface border border-line rounded-lg overflow-hidden">
            <ProductVisual
              imageUrl={product.imageUrl}
              visualKey={product.visualKey}
              alt={product.title}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2 border-b border-line pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="font-semibold text-ink">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span>Bảo hành {product.warrantyMonths} tháng</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight">
              {product.title}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">{product.shortSpecs}</p>
          </div>

          {/* Price Block */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-brand tabular-nums">
                {formatVND(product.price)}
              </span>
              {discount > 0 && (
                <span className="text-sm text-ink-muted line-through tabular-nums">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="text-xs text-ink-muted flex items-center gap-2">
              {discount > 0 && <span className="text-brand font-semibold">Tiết kiệm {discount}%</span>}
              {discount > 0 && <span aria-hidden="true">·</span>}
              {product.stock > 0 ? (
                <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Còn {product.stock} sản phẩm sẵn kho
                </span>
              ) : (
                <span className="text-brand font-medium">Tạm hết hàng</span>
              )}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-ink">Số lượng</span>
              <div className="inline-flex items-center border border-line rounded-md">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="w-10 h-10 inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 20, Math.min(20, q + 1)))
                  }
                  aria-label="Tăng số lượng"
                  className="w-10 h-10 inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="h-12 px-5 text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-40 rounded-md transition-colors cursor-pointer"
              >
                Mua ngay
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, quantity);
                  setCartOpen(true);
                }}
                className="h-12 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-ink bg-white border border-ink hover:bg-surface disabled:opacity-40 rounded-md transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Thêm vào giỏ</span>
              </button>
            </div>
          </div>

          {/* Delivery & Warranty Notes */}
          <div className="border-t border-line pt-5 space-y-2.5 text-sm text-ink-muted">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-ink shrink-0" />
              <span>Miễn phí giao hàng toàn quốc đơn từ 2.000.000₫</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-ink shrink-0" />
              <span>Bảo hành chính hãng {product.warrantyMonths} tháng · Đổi mới 30 ngày</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Technical Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-line pt-10">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">Mô tả sản phẩm</h2>
          <p className="text-[15px] leading-relaxed text-ink-muted max-w-[68ch] whitespace-pre-line">
            {product.description}
          </p>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">Thông số kỹ thuật</h2>
          <div className="border border-line rounded-lg overflow-hidden divide-y divide-line">
            {specEntries.length === 0 ? (
              <div className="p-4 text-sm text-ink-muted">Chưa cập nhật bảng thông số chi tiết.</div>
            ) : (
              specEntries.map(([label, value]) => (
                <div key={label} className="grid grid-cols-5 px-4 py-3 text-sm bg-white">
                  <span className="col-span-2 text-ink-muted pr-2">{label}</span>
                  <span className="col-span-3 text-ink font-medium">{value}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6 border-t border-line pt-10">
          <h2 className="font-display text-xl font-bold text-ink">Sản phẩm cùng danh mục</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onOpen={(id) => navigate({ name: 'product', id })}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
