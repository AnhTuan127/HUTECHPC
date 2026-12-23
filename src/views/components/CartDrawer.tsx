import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../../controllers/AuthContext';
import { useStore } from '../../controllers/StoreController';
import type { AppRoute } from '../../models/types';
import { FREE_SHIPPING_THRESHOLD } from '../../models/types';
import { formatVND } from '../../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  navigate: (route: AppRoute) => void;
}

export function CartDrawer({ navigate }: CartDrawerProps) {
  const {
    cart,
    cartOpen,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartTotal,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const { firebaseUser } = useAuth();

  if (!cartOpen) return null;

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  const handleCheckout = () => {
    setCartOpen(false);
    if (!firebaseUser) {
      navigate({ name: 'login', next: 'checkout' });
      return;
    }
    navigate({ name: 'checkout' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Giỏ hàng">
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-line">
        <div className="px-6 py-4 flex items-center justify-between border-b border-line">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-ink" />
            <h2 className="font-display text-base font-bold text-ink">
              Giỏ hàng <span className="text-ink-muted font-medium tabular-nums">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Đóng giỏ hàng"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-ink-muted hover:text-ink hover:bg-surface cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-surface flex items-center justify-center text-ink-muted">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-base font-semibold text-ink">Giỏ hàng đang trống</p>
              <p className="text-sm text-ink-muted mt-1">
                Khám phá PC Gaming, VGA, Laptop và phụ kiện chính hãng tại HUTECHPC.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate({ name: 'catalog', category: 'ALL' });
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md transition-colors cursor-pointer"
            >
              Xem sản phẩm
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-surface border-b border-line text-xs text-ink-muted">
              {remainingForFreeShip === 0 ? (
                <span className="text-emerald-700 font-medium">
                  Đơn hàng đủ điều kiện miễn phí vận chuyển toàn quốc.
                </span>
              ) : (
                <span>
                  Mua thêm <strong className="text-ink tabular-nums">{formatVND(remainingForFreeShip)}</strong> để được miễn phí vận chuyển.
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line">
              {cart.map((item) => (
                <div key={item.productId} className="px-6 py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate({ name: 'product', id: item.productId });
                    }}
                    className="w-20 h-20 rounded-md bg-surface overflow-hidden shrink-0 border border-line cursor-pointer"
                  >
                    <ProductVisual
                      imageUrl={item.imageUrl}
                      visualKey={item.visualKey}
                      alt={item.title}
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          navigate({ name: 'product', id: item.productId });
                        }}
                        className="text-left text-sm font-semibold text-ink hover:text-brand line-clamp-2 cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Xóa ${item.title}`}
                        className="text-ink-muted hover:text-brand p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-line rounded-md">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                          aria-label="Giảm số lượng"
                          className="w-7 h-7 inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                          aria-label="Tăng số lượng"
                          className="w-7 h-7 inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-sm font-bold text-ink tabular-nums">
                        {formatVND(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-line bg-white space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>Tạm tính</span>
                  <span className="tabular-nums text-ink">{formatVND(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Vận chuyển</span>
                  <span className="tabular-nums text-ink">
                    {cartShipping === 0 ? 'Miễn phí' : formatVND(cartShipping)}
                  </span>
                </div>
                <div className="flex justify-between font-display text-base font-bold text-ink pt-2 border-t border-line">
                  <span>Tổng thanh toán</span>
                  <span className="text-brand tabular-nums">{formatVND(cartTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                Tiến hành thanh toán
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
