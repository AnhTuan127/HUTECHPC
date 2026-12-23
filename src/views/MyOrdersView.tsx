import React, { useCallback, useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import { orderModel } from '../models/orderModel';
import type { AppRoute, Order } from '../models/types';
import {
  formatDateTime,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../utils/format';

interface MyOrdersViewProps {
  navigate: (route: AppRoute) => void;
}

export function MyOrdersView({ navigate }: MyOrdersViewProps) {
  const { firebaseUser } = useAuth();
  const { showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const rows = await orderModel.listByCustomer(firebaseUser.uid);
      setOrders(rows);
    } catch (error) {
      console.error(error);
      showToast('Không thể tải lịch sử đơn hàng', 'error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, showToast]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleCancel = async (orderId: string) => {
    if (!firebaseUser) return;
    if (!window.confirm('Bạn muốn hủy đơn hàng này?')) return;
    try {
      await orderModel.cancelByCustomer(orderId, firebaseUser.uid);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: 'cancelled', updatedBy: firebaseUser.uid } : o
        )
      );
      showToast('Đã hủy đơn hàng');
    } catch (error) {
      console.error(error);
      showToast('Không thể hủy đơn hàng này', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Đơn hàng của tôi
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Hiển thị tất cả đơn hàng có <code className="font-mono text-xs">customerId</code> thuộc tài khoản của bạn.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-sm text-ink-muted tabular-nums">
          <Package className="w-4 h-4 text-brand" />
          <span>{orders.length} đơn hàng</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 bg-surface rounded-lg animate-pulse" />
          <div className="h-24 bg-surface rounded-lg animate-pulse" />
        </div>
      ) : orders.length === 0 ? (
        <div className="p-14 text-center border border-line rounded-lg bg-surface/40 space-y-3">
          <p className="font-display text-lg font-semibold text-ink">Bạn chưa có đơn hàng nào</p>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'ALL' })}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
          >
            Khám phá sản phẩm
          </button>
        </div>
      ) : (
        <div className="border border-line rounded-lg divide-y divide-line bg-white overflow-hidden">
          {orders.map((order) => {
            const isExpanded = expandedId === order.id;
            const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div key={order.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-mono font-bold text-ink">{order.orderCode}</span>
                      <span aria-hidden="true" className="text-ink-muted">·</span>
                      <span className={`font-semibold ${ORDER_STATUS_TONES[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span aria-hidden="true" className="text-ink-muted">·</span>
                      <span className="text-xs text-ink-muted">
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-1 tabular-nums">
                      {formatDateTime(order.createdAt)} · {totalQty} sản phẩm ·{' '}
                      {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-base font-bold text-brand tabular-nums">
                      {formatVND(order.totalAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : order.id)}
                      className="text-xs font-semibold text-ink hover:text-brand cursor-pointer whitespace-nowrap"
                    >
                      {isExpanded ? 'Ẩn chi tiết' : 'Chi tiết'}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-line space-y-3 text-sm">
                    <p className="text-xs text-ink-muted">
                      Người nhận: <strong className="text-ink">{order.customerName}</strong> ({order.customerPhone}) — {order.shippingAddress}, {order.city}
                    </p>
                    <div className="divide-y divide-line/60 bg-surface/60 rounded-md px-3">
                      {order.items.map((item, idx) => (
                        <div key={`${item.id}-${idx}`} className="py-2 flex justify-between gap-3 text-xs">
                          <span className="text-ink">
                            {item.title} × <strong className="tabular-nums">{item.quantity}</strong>
                          </span>
                          <span className="font-semibold text-ink tabular-nums shrink-0">
                            {formatVND(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {order.status === 'pending' && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void handleCancel(order.id)}
                          className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          Hủy đơn hàng
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
