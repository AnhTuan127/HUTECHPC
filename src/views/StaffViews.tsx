import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Edit3, Plus, Search } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import { orderModel } from '../models/orderModel';
import type {
  AppRoute,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductInput,
} from '../models/types';
import {
  formatDateTime,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../utils/format';
import { ItemFormModal } from './components/ItemFormModal';

interface StaffPageProps {
  navigate: (route: AppRoute) => void;
}

export function StaffDashboardView({ navigate }: StaffPageProps) {
  const { products } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void orderModel
      .listAll(100)
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const processingOrders = orders.filter((o) => o.status === 'processing');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium text-brand">Khu vực Nhân viên (role: user)</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
          Bàn làm việc nghiệp vụ
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Đơn mới cần tiếp nhận</div>
          <div className="font-display text-3xl font-bold text-brand tabular-nums">
            {loading ? '—' : pendingOrders.length}
          </div>
        </div>
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Đang xử lý</div>
          <div className="font-display text-3xl font-bold text-ink tabular-nums">
            {loading ? '—' : processingOrders.length}
          </div>
        </div>
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Sản phẩm trong kho</div>
          <div className="font-display text-3xl font-bold text-ink tabular-nums">
            {products.filter((p) => !p.isLocalPreview).length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => navigate({ name: 'staff-orders' })}
          className="text-left p-6 bg-white border border-line hover:border-ink rounded-lg transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Xử lý đơn hàng</h2>
            <ArrowRight className="w-4 h-4 text-ink-muted" />
          </div>
          <p className="text-sm text-ink-muted">
            Tiếp nhận đơn mới và cập nhật tiến độ từ pending → processing → completed.
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ name: 'staff-items' })}
          className="text-left p-6 bg-white border border-line hover:border-ink rounded-lg transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Quản lý nội dung sản phẩm</h2>
            <ArrowRight className="w-4 h-4 text-ink-muted" />
          </div>
          <p className="text-sm text-ink-muted">
            Thêm mới và chỉnh sửa thông tin sản phẩm trong collection items (không có quyền xóa cứng).
          </p>
        </button>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-ink">Đơn hàng mới chờ tiếp nhận</h2>
        {loading ? (
          <div className="h-32 bg-surface rounded-lg animate-pulse" />
        ) : pendingOrders.length === 0 ? (
          <div className="p-8 text-center border border-line rounded-lg text-sm text-ink-muted bg-surface/40">
            Hiện không có đơn hàng nào đang chờ xử lý.
          </div>
        ) : (
          <div className="border border-line rounded-lg divide-y divide-line bg-white">
            {pendingOrders.slice(0, 5).map((o) => (
              <div key={o.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-mono font-bold text-ink">{o.orderCode}</span>
                  <span className="text-ink-muted mx-2">·</span>
                  <span>{o.customerName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-brand tabular-nums">{formatVND(o.totalAmount)}</span>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'staff-orders' })}
                    className="text-xs font-semibold text-ink hover:text-brand cursor-pointer"
                  >
                    Xử lý
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function StaffItemsView() {
  const { products, createItem, updateItem } = useStore();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return products;
    return products.filter((p) =>
      `${p.title} ${p.sku} ${p.brand} ${p.category}`.toLowerCase().includes(kw)
    );
  }, [products, search]);

  const handleSubmit = async (data: ProductInput, editingId: string | null) => {
    if (editingId) {
      await updateItem(editingId, data);
    } else {
      await createItem(data);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-medium text-brand">Nhân viên · Quyền Thêm &amp; Sửa (Ẩn nút Xóa)</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            Quản lý dữ liệu sản phẩm
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-md cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm sản phẩm</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo SKU hoặc tên..."
          className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
        />
      </div>

      <div className="border border-line rounded-lg overflow-x-auto bg-white">
        <table className="w-full text-sm text-left min-w-[740px]">
          <thead className="bg-surface text-xs font-semibold text-ink-muted border-b border-line">
            <tr>
              <th className="py-3 px-4">SKU</th>
              <th className="py-3 px-4">Tên sản phẩm</th>
              <th className="py-3 px-4">Danh mục</th>
              <th className="py-3 px-4 text-right">Giá bán</th>
              <th className="py-3 px-4 text-right">Tồn kho</th>
              <th className="py-3 px-4">Hiển thị</th>
              <th className="py-3 px-4 text-right">Chỉnh sửa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-surface/40">
                <td className="py-3 px-4 font-mono text-xs text-ink-muted">{p.sku}</td>
                <td className="py-3 px-4 font-medium text-ink max-w-[280px] truncate">{p.title}</td>
                <td className="py-3 px-4 text-ink-muted">{p.category}</td>
                <td className="py-3 px-4 text-right font-semibold text-brand tabular-nums">
                  {formatVND(p.price)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">{p.stock}</td>
                <td className="py-3 px-4 text-xs">
                  {p.isLocalPreview ? (
                    <span className="text-amber-700 font-medium">Bản xem trước</span>
                  ) : p.isPublished ? (
                    <span className="text-emerald-700 font-medium">Công khai</span>
                  ) : (
                    <span className="text-ink-muted">Ẩn</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    disabled={p.isLocalPreview}
                    onClick={() => {
                      setEditingItem(p);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-brand disabled:opacity-30 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ItemFormModal
          editingItem={editingItem}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export function StaffOrdersView() {
  const { firebaseUser } = useAuth();
  const { updateOrderStatus, showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await orderModel.listAll(100);
      setOrders(list);
    } catch (error) {
      console.error(error);
      showToast('Không thể tải danh sách đơn hàng', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleUpdate = async (
    orderId: string,
    updates: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    try {
      await updateOrderStatus(orderId, updates);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, ...updates, updatedBy: firebaseUser?.uid || '' } : o
        )
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi cập nhật đơn', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium text-brand">Nhân viên · Cập nhật tiến độ xử lý</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
          Xử lý đơn hàng khách hàng
        </h1>
      </div>

      <div className="border border-line rounded-lg overflow-hidden bg-white">
        {loading ? (
          <div className="h-40 animate-pulse bg-surface/50" />
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">Chưa có đơn hàng nào.</div>
        ) : (
          <div className="divide-y divide-line">
            {orders.map((order) => {
              const isExpanded = expandedId === order.id;
              return (
                <div key={order.id} className="p-5 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-mono font-bold text-ink">{order.orderCode}</span>
                        <span aria-hidden="true" className="text-ink-muted">·</span>
                        <span className="font-medium text-ink">{order.customerName}</span>
                        <span aria-hidden="true" className="text-ink-muted">·</span>
                        <span className="text-xs text-ink-muted tabular-nums">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted">
                        {order.customerPhone} · {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display font-bold text-brand tabular-nums mr-2">
                        {formatVND(order.totalAmount)}
                      </span>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleUpdate(order.id, { status: e.target.value as OrderStatus })
                        }
                        className={`h-9 px-2.5 text-xs font-semibold bg-white border border-line rounded-md cursor-pointer ${ORDER_STATUS_TONES[order.status]}`}
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st} className="text-ink">
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>

                      <select
                        value={order.paymentStatus}
                        onChange={(e) =>
                          void handleUpdate(order.id, {
                            paymentStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className="h-9 px-2.5 text-xs font-medium text-ink bg-white border border-line rounded-md cursor-pointer"
                      >
                        {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((ps) => (
                          <option key={ps} value={ps}>
                            {PAYMENT_STATUS_LABELS[ps]}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : order.id)}
                        className="text-xs font-semibold text-ink hover:text-brand cursor-pointer"
                      >
                        {isExpanded ? 'Ẩn' : 'Chi tiết'}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-line space-y-2 text-xs">
                      <p className="text-ink-muted">
                        Địa chỉ: <span className="text-ink">{order.shippingAddress}, {order.city}</span>
                        {order.note ? ` · Ghi chú: ${order.note}` : ''}
                      </p>
                      <div className="bg-surface/60 rounded-md px-3 divide-y divide-line/60">
                        {order.items.map((item, idx) => (
                          <div key={`${item.id}-${idx}`} className="py-2 flex justify-between gap-2">
                            <span className="text-ink">
                              {item.title} × <strong className="tabular-nums">{item.quantity}</strong>
                            </span>
                            <span className="font-semibold text-ink tabular-nums">
                              {formatVND(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
