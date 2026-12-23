import React from 'react';
import type { AppRoute } from '../../models/types';

interface FooterProps {
  navigate: (route: AppRoute) => void;
}

export function Footer({ navigate }: FooterProps) {
  return (
    <footer className="border-t border-line bg-surface/60 mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="font-display text-xl font-extrabold tracking-tight text-ink">
            HUTECH<span className="text-brand">PC</span>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            Hệ thống chuyên doanh PC Gaming, linh kiện máy tính, laptop đồ họa và gaming gear chính hãng.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-ink">Danh mục nổi bật</h3>
          <div className="flex flex-col items-start gap-2 text-ink-muted">
            <button type="button" onClick={() => navigate({ name: 'catalog', category: 'PC Gaming' })} className="hover:text-ink cursor-pointer">
              PC Gaming lắp sẵn
            </button>
            <button type="button" onClick={() => navigate({ name: 'catalog', category: 'VGA' })} className="hover:text-ink cursor-pointer">
              Card màn hình VGA
            </button>
            <button type="button" onClick={() => navigate({ name: 'catalog', category: 'CPU' })} className="hover:text-ink cursor-pointer">
              Vi xử lý CPU
            </button>
            <button type="button" onClick={() => navigate({ name: 'catalog', category: 'Laptop Gaming' })} className="hover:text-ink cursor-pointer">
              Laptop Gaming
            </button>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-ink">Chính sách khách hàng</h3>
          <ul className="space-y-2 text-ink-muted">
            <li>Bảo hành chính hãng 12–60 tháng</li>
            <li>Đổi mới trong 30 ngày nếu lỗi NSX</li>
            <li>Miễn phí giao hàng từ 2.000.000₫</li>
            <li>Hỗ trợ lắp ráp &amp; vệ sinh trọn đời</li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-ink">Showroom &amp; Liên hệ</h3>
          <ul className="space-y-2 text-ink-muted">
            <li>475A Điện Biên Phủ, P.25, Q.Bình Thạnh, TP.HCM</li>
            <li>Hotline: <span className="tabular-nums text-ink font-medium">1900 1234</span></li>
            <li>Email: support@hutechpc.vn</li>
            <li>Giờ mở cửa: 08:30 – 21:00 hằng ngày</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>© {new Date().getFullYear()} HUTECHPC. Đã đăng ký bản quyền.</span>
          <span>Thanh toán an toàn · COD · VietQR · VNPAY · MoMo</span>
        </div>
      </div>
    </footer>
  );
}
