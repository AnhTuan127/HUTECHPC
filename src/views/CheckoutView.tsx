import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Landmark, Smartphone, Truck } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import { checkoutFormSchema } from '../models/schemas';
import type { AppRoute, PaymentMethod } from '../models/types';
import {
  formatVND,
  PAYMENT_METHOD_LABELS,
  VIETNAM_CITIES,
} from '../utils/format';
import { ProductVisual } from './components/ProductVisual';

interface CheckoutViewProps {
  navigate: (route: AppRoute) => void;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'COD',
    title: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Kiểm tra ngoại quan hàng hóa trước khi thanh toán tiền mặt.',
    icon: <Truck className="w-5 h-5" />,
  },
  {
    id: 'BANK_TRANSFER',
    title: 'Chuyển khoản ngân hàng (VietQR)',
    desc: 'Hiển thị thông tin chuyển khoản Vietcombank sau khi xác nhận.',
    icon: <Landmark className="w-5 h-5" />,
  },
  {
    id: 'VNPAY',
    title: 'Cổng thanh toán VNPAY',
    desc: 'Hỗ trợ quét mã QR ứng dụng ngân hàng & thẻ nội địa ATM/Visa.',
    icon: <CreditCard className="w-5 h-5" />,
  },
  {
    id: 'MOMO',
    title: 'Ví điện tử MoMo',
    desc: 'Xác nhận thanh toán nhanh qua ví MoMo trên điện thoại.',
    icon: <Smartphone className="w-5 h-5" />,
  },
];

export function CheckoutView({ navigate }: CheckoutViewProps) {
  const { firebaseUser, profile, isVerified } = useAuth();
  const {
    cart,
    cartSubtotal,
    cartShipping,
    cartTotal,
    isUsingPreviewCatalog,
    placeOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState(
    profile?.fullName || firebaseUser?.displayName || ''
  );
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(profile?.address || '');
  const [city, setCity] = useState(profile?.city || 'TP. Hồ Chí Minh');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      if (!customerName && profile.fullName) setCustomerName(profile.fullName);
      if (!customerPhone && profile.phone) setCustomerPhone(profile.phone);
      if (!shippingAddress && profile.address) setShippingAddress(profile.address);
      if (profile.city) setCity(profile.city);
    }
  }, [profile]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink">Giỏ hàng đang trống</h1>
        <p className="text-sm text-ink-muted">Hãy thêm sản phẩm vào giỏ trước khi thanh toán.</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
          className="px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
        >
          Xem sản phẩm
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = checkoutFormSchema.safeParse({
      customerName,
      customerPhone,
      shippingAddress,
      city,
      note,
      paymentMethod,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Vui lòng kiểm tra lại thông tin giao hàng.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder(parsed.data);
      navigate({
        name: 'order-success',
        orderCode: order.orderCode,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
      });
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Không thể tạo đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <button
        type="button"
        onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Tiếp tục mua sắm</span>
      </button>

      <div className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Xác nhận đặt hàng
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Đơn hàng gắn với tài khoản <strong className="text-ink">{firebaseUser?.email}</strong>
          {!isVerified && (
            <>
              {' '}·{' '}
              <button
                type="button"
                onClick={() => navigate({ name: 'verify-email' })}
                className="text-amber-700 underline cursor-pointer"
              >
                Xác minh email
              </button>
            </>
          )}
        </p>
      </div>

      {isUsingPreviewCatalog && (
        <div className="p-4 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-md">
          Kho sản phẩm Firestore đang trống (đang hiển thị bản xem trước). Admin cần vào <strong>/admin/items</strong> nhấn <strong>Khởi tạo 10 sản phẩm mẫu</strong> trước khi khách đặt hàng.
        </div>
      )}

      {errorMsg && (
        <div className="p-4 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">1. Thông tin giao hàng</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="chk-name" className="block text-xs font-medium text-ink">
                  Họ và tên người nhận *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="chk-phone" className="block text-xs font-medium text-ink">
                  Số điện thoại *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0901234567"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="chk-city" className="block text-xs font-medium text-ink">
                Tỉnh / Thành phố *
              </label>
              <select
                id="chk-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand cursor-pointer"
              >
                {VIETNAM_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="chk-address" className="block text-xs font-medium text-ink">
                Địa chỉ nhận hàng cụ thể *
              </label>
              <input
                id="chk-address"
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện"
                className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="chk-note" className="block text-xs font-medium text-ink">
                Ghi chú giao hàng
              </label>
              <textarea
                id="chk-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Giao giờ hành chính, xuất hóa đơn VAT..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand resize-none"
              />
            </div>
          </section>

          <section className="space-y-4 border-t border-line pt-6">
            <h2 className="font-display text-lg font-bold text-ink">2. Phương thức thanh toán</h2>
            <div className="divide-y divide-line border border-line rounded-lg overflow-hidden bg-white">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3.5 p-4 cursor-pointer transition-colors ${
                      selected ? 'bg-brand-soft/60' : 'hover:bg-surface/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-[#d91424]"
                    />
                    <span className={`mt-0.5 ${selected ? 'text-brand' : 'text-ink-muted'}`}>
                      {opt.icon}
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-ink">{opt.title}</div>
                      <div className="text-xs text-ink-muted">{opt.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 bg-surface/60 border border-line rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-ink">Tóm tắt đơn hàng</h2>

          <div className="divide-y divide-line max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.productId} className="py-3 flex items-center gap-3">
                <div className="w-14 h-14 bg-white border border-line rounded-md overflow-hidden shrink-0">
                  <ProductVisual
                    imageUrl={item.imageUrl}
                    visualKey={item.visualKey}
                    alt={item.title}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink truncate">{item.title}</div>
                  <div className="text-xs text-ink-muted tabular-nums">
                    SL: {item.quantity} × {formatVND(item.price)}
                  </div>
                </div>
                <div className="text-sm font-semibold text-ink tabular-nums shrink-0">
                  {formatVND(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Tạm tính</span>
              <span className="tabular-nums text-ink">{formatVND(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Phí vận chuyển</span>
              <span className="tabular-nums text-ink">
                {cartShipping === 0 ? 'Miễn phí' : formatVND(cartShipping)}
              </span>
            </div>
            <div className="flex justify-between font-display text-lg font-bold text-ink pt-3 border-t border-line">
              <span>Tổng cộng</span>
              <span className="text-brand tabular-nums">{formatVND(cartTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-50 rounded-md transition-colors cursor-pointer"
          >
            {submitting ? 'Đang tạo đơn hàng...' : 'Xác nhận đặt hàng'}
          </button>
        </aside>
      </form>
    </div>
  );
}

export function OrderSuccessView({
  orderCode,
  totalAmount,
  paymentMethod,
  navigate,
}: {
  orderCode: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  navigate: (route: AppRoute) => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="bg-white border border-line rounded-lg p-8 space-y-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-ink">Đặt hàng thành công</h1>
          <p className="text-sm text-ink-muted">
            Đơn hàng đã được lưu vào Firestore với trạng thái <strong>Chờ tiếp nhận (pending)</strong>.
          </p>
        </div>

        <div className="bg-surface rounded-md p-4 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-muted">Mã đơn hàng</span>
            <span className="font-mono font-semibold text-ink">{orderCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Phương thức</span>
            <span className="font-medium text-ink">{PAYMENT_METHOD_LABELS[paymentMethod]}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-line">
            <span className="text-ink-muted">Tổng thanh toán</span>
            <span className="font-display font-bold text-brand tabular-nums">
              {formatVND(totalAmount)}
            </span>
          </div>
        </div>

        {paymentMethod !== 'COD' && (
          <div className="p-4 border border-line rounded-md text-left text-xs space-y-1.5 text-ink-muted">
            <p className="font-semibold text-ink text-sm">Hướng dẫn thanh toán trực tuyến</p>
            <p>Ngân hàng: <strong className="text-ink">Vietcombank — CN TP.HCM</strong></p>
            <p>Số tài khoản: <strong className="font-mono text-ink">1024888999</strong></p>
            <p>Chủ tài khoản: <strong className="text-ink">CONG TY TNHH HUTECHPC</strong></p>
            <p>Nội dung: <strong className="font-mono text-brand">{orderCode}</strong></p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate({ name: 'my-orders' })}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
          >
            Xem đơn hàng của tôi
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
            className="px-5 py-2.5 text-sm font-medium text-ink bg-white border border-line hover:bg-surface rounded-md cursor-pointer"
          >
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    </div>
  );
}
