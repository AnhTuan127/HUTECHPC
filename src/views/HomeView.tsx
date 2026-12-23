import React, { useState } from 'react';
import { ArrowRight, Search, ShieldCheck, Truck, RefreshCw, CreditCard } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import {
  HERO_IMAGE_PATH,
  PRODUCT_CATEGORIES,
  type AppRoute,
} from '../models/types';
import { ProductCard } from './components/ProductCard';

interface HomeViewProps {
  navigate: (route: AppRoute) => void;
}

export function HomeView({ navigate }: HomeViewProps) {
  const { products, productsLoading } = useStore();
  const [searchText, setSearchText] = useState('');

  const featuredProducts = products.filter((p) => p.isPublished && p.featured).slice(0, 6);
  const displayFeatured =
    featuredProducts.length > 0 ? featuredProducts : products.filter((p) => p.isPublished).slice(0, 6);
  const componentProducts = products
    .filter((p) => p.isPublished && !displayFeatured.some((f) => f.id === p.id))
    .slice(0, 3);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ name: 'catalog', category: 'ALL', query: searchText.trim() });
  };

  return (
    <div className="space-y-16">
      {/* Section 1: Flagship Storefront Hero */}
      <section className="bg-[#0e1015] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[460px] lg:min-h-[520px]">
          <div className="lg:col-span-5 py-12 lg:py-16 pr-0 lg:pr-10 flex flex-col justify-center gap-6">
            <p className="text-xs font-medium tracking-wider text-white/65">
              HUTECHPC · Chính hãng 100%
            </p>
            <h1
              className="font-display font-extrabold leading-[1.08] tracking-tight text-white"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              Xây dựng cấu hình PC hiệu năng cao
            </h1>
            <p className="text-[15px] leading-relaxed text-white/75 max-w-md">
              Linh kiện máy tính, laptop gaming và thiết bị ngoại vi tuyển chọn. Lắp ráp chuẩn kỹ thuật, bảo hành chính hãng và giao hàng toàn quốc.
            </p>

            <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Tìm VGA, CPU, Laptop, màn hình..."
                  className="w-full h-11 pl-10 pr-4 text-sm bg-white/10 text-white placeholder:text-white/45 border border-white/15 rounded-md focus:outline-none focus:border-brand"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tìm kiếm
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <button
                type="button"
                onClick={() => navigate({ name: 'catalog', category: 'PC Gaming' })}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-brand transition-colors cursor-pointer"
              >
                <span>Khám phá PC Gaming</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
                className="text-sm font-medium text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                Xem toàn bộ sản phẩm
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[260px] lg:min-h-full overflow-hidden">
            <img
              src={HERO_IMAGE_PATH}
              alt="Dàn PC Gaming custom HUTECHPC tại bàn làm việc tối giản"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0e1015] to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Full-width category quick rail beneath hero */}
        <div className="border-t border-white/10 bg-[#14171f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto">
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => navigate({ name: 'catalog', category })}
                className="px-3.5 py-2 text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Featured Products */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Sản phẩm nổi bật
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Những linh kiện và bộ máy được khách hàng lựa chọn nhiều nhất.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-brand transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Tất cả</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-surface rounded-lg h-[360px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {displayFeatured.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={(id) => navigate({ name: 'product', id })}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Secondary Hardware Selection + Trust Guarantees */}
      {componentProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                Linh kiện nâng cấp cấu hình
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Bo mạch chủ, RAM DDR5 và ổ cứng NVMe tốc độ cao sẵn hàng.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'RAM & SSD' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-brand transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Xem linh kiện</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {componentProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={(id) => navigate({ name: 'product', id })}
              />
            ))}
          </div>
        </section>
      )}

      {/* Trust & Service Strip */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="border-t border-b border-line py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            <ShieldCheck className="w-5 h-5 text-brand" />
            <h3 className="font-display text-base font-bold text-ink">Bảo hành chính hãng</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Cam kết 100% linh kiện nguyên seal, bảo hành từ 12 đến 60 tháng theo tiêu chuẩn hãng.
            </p>
          </div>
          <div className="space-y-2">
            <Truck className="w-5 h-5 text-brand" />
            <h3 className="font-display text-base font-bold text-ink">Giao hàng miễn phí</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Miễn phí vận chuyển toàn quốc cho đơn hàng từ <span className="tabular-nums font-medium text-ink">2.000.000₫</span>.
            </p>
          </div>
          <div className="space-y-2">
            <RefreshCw className="w-5 h-5 text-brand" />
            <h3 className="font-display text-base font-bold text-ink">Đổi mới 30 ngày</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Hỗ trợ đổi mới nhanh chóng khi sản phẩm phát sinh lỗi kỹ thuật từ nhà sản xuất.
            </p>
          </div>
          <div className="space-y-2">
            <CreditCard className="w-5 h-5 text-brand" />
            <h3 className="font-display text-base font-bold text-ink">Thanh toán linh hoạt</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Hỗ trợ COD khi nhận hàng, chuyển khoản VietQR, VNPAY và ví điện tử MoMo.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
