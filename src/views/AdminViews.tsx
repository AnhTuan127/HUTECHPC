import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Database, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import { orderModel } from '../models/orderModel';
import { userModel } from '../models/userModel';
import type {
  AccountStatus,
  AppRoute,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductInput,
  UserProfile,
  UserRole,
} from '../models/types';
import {
  ACCOUNT_STATUS_LABELS,
  formatDateTime,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  ROLE_SHORT_LABELS,
} from '../utils/format';
import { ItemFormModal } from './components/ItemFormModal';

interface AdminNavProps {
  navigate: (route: AppRoute) => void;
}

export function AdminDashboardView({ navigate }: AdminNavProps) {
  const { products } = useStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([userModel.listAllUsers(100), orderModel.listAll(100)])
      .then(([uList, oList]) => {
        setUsers(uList);
        setOrders(oList);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled' && (o.paymentStatus === 'paid' || o.status === 'completed'))
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const statusBreakdown = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      processing: 0,
      completed: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    const max = Math.max(1, ...Object.values(counts));
    return { counts, max };
  }, [orders]);

  const roleBreakdown = useMemo(() => {
    return {
      admin: users.filter((u) => u.role === 'admin').length,
      user: users.filter((u) => u.role === 'user').length,
      customer: users.filter((u) => u.role === 'customer').length,
    };
  }, [users]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-medium text-brand">Quản trị tối cao (role: admin)</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            Tổng quan hệ thống
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate({ name: 'admin-users' })}
            className="px-4 py-2 text-xs font-semibold text-ink bg-white border border-line hover:bg-surface rounded-md cursor-pointer"
          >
            Quản lý người dùng
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'admin-items' })}
            className="px-4 py-2 text-xs font-semibold text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
          >
            Quản lý kho hàng
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Tổng doanh số (đã thu / hoàn tất)</div>
          <div className="font-display text-2xl font-bold text-brand tabular-nums">
            {loading ? '—' : formatVND(totalRevenue)}
          </div>
        </div>
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Tổng số tài khoản</div>
          <div className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? '—' : users.length}
          </div>
        </div>
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Tổng lượng đơn hàng</div>
          <div className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? '—' : orders.length}
          </div>
        </div>
        <div className="bg-surface/60 border border-line rounded-lg p-5 space-y-1">
          <div className="text-xs text-ink-muted">Sản phẩm Firestore</div>
          <div className="font-display text-2xl font-bold text-ink tabular-nums">
            {products.filter((p) => !p.isLocalPreview).length}
          </div>
        </div>
      </div>

      {/* Simple Data-Driven Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-line rounded-lg p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-ink">Phân bổ đơn hàng theo trạng thái</h2>
          <div className="space-y-3">
            {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => {
              const count = statusBreakdown.counts[st];
              const pct = Math.round((count / statusBreakdown.max) * 100);
              return (
                <div key={st} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{ORDER_STATUS_LABELS[st]}</span>
                    <span className="tabular-nums text-ink-muted">{count} đơn</span>
                  </div>
                  <div className="w-full h-2.5 bg-surface rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-300 ${
                        st === 'completed'
                          ? 'bg-emerald-600'
                          : st === 'processing'
                            ? 'bg-sky-600'
                            : st === 'cancelled'
                              ? 'bg-red-600'
                              : 'bg-brand'
                      }`}
                      style={{ width: `${count === 0 ? 0 : Math.max(6, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-ink">Cơ cấu vai trò tài khoản (RBAC)</h2>
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-surface/60 rounded-md space-y-1">
              <div className="text-xs text-ink-muted">Admin</div>
              <div className="font-display text-2xl font-bold text-brand tabular-nums">
                {roleBreakdown.admin}
              </div>
            </div>
            <div className="p-4 bg-surface/60 rounded-md space-y-1">
              <div className="text-xs text-ink-muted">Nhân viên</div>
              <div className="font-display text-2xl font-bold text-ink tabular-nums">
                {roleBreakdown.user}
              </div>
            </div>
            <div className="p-4 bg-surface/60 rounded-md space-y-1">
              <div className="text-xs text-ink-muted">Khách hàng</div>
              <div className="font-display text-2xl font-bold text-ink tabular-nums">
                {roleBreakdown.customer}
              </div>
            </div>
          </div>
          <p className="text-xs text-ink-muted pt-2">
            Dữ liệu đọc trực tiếp từ Cloud Firestore collections: <code className="font-mono">users</code>, <code className="font-mono">items</code>, <code className="font-mono">orders</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersView() {
  const { firebaseUser } = useAuth();
  const { showToast } = useStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await userModel.listAllUsers(100);
      setUsers(list);
    } catch (error) {
      console.error(error);
      showToast('Không thể tải danh sách người dùng', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return users;
    return users.filter((u) => `${u.fullName} ${u.email} ${u.role}`.toLowerCase().includes(kw));
  }, [users, search]);

  const handleRoleChange = async (target: UserProfile, nextRole: UserRole) => {
    if (target.uid === firebaseUser?.uid && nextRole !== 'admin') {
      showToast('Không thể tự hạ quyền Admin của chính mình', 'error');
      return;
    }
    try {
      await userModel.updateUserRoleAndStatus(target.uid, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, role: nextRole } : u)));
      showToast(`Đã chuyển ${target.email} sang quyền ${ROLE_SHORT_LABELS[nextRole]}`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi phân quyền', 'error');
    }
  };

  const handleStatusToggle = async (target: UserProfile) => {
    if (target.uid === firebaseUser?.uid) {
      showToast('Không thể tự khóa tài khoản của chính mình', 'error');
      return;
    }
    const nextStatus: AccountStatus = target.status === 'active' ? 'locked' : 'active';
    try {
      await userModel.updateUserRoleAndStatus(target.uid, { status: nextStatus });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, status: nextStatus } : u))
      );
      showToast(
        nextStatus === 'locked'
          ? `Đã khóa tài khoản ${target.email}`
          : `Đã mở khóa tài khoản ${target.email}`
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi cập nhật trạng thái', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-medium text-brand">Admin · Phân quyền RBAC</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            Quản lý người dùng &amp; Vai trò
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm email hoặc họ tên..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
          />
        </div>
      </div>

      <div className="border border-line rounded-lg overflow-x-auto bg-white">
        {loading ? (
          <div className="h-40 animate-pulse bg-surface/50" />
        ) : (
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="bg-surface text-xs font-semibold text-ink-muted border-b border-line">
              <tr>
                <th className="py-3 px-4">Họ tên</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Vai trò (role)</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Ngày tạo</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((u) => {
                const isSelf = u.uid === firebaseUser?.uid;
                return (
                  <tr key={u.uid} className="hover:bg-surface/40">
                    <td className="py-3 px-4 font-medium text-ink">
                      {u.fullName} {isSelf && <span className="text-xs text-ink-muted">(Bạn)</span>}
                    </td>
                    <td className="py-3 px-4 text-ink-muted">{u.email}</td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Vai trò của ${u.email}`}
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                        className="h-8 px-2 text-xs font-semibold bg-white border border-line rounded-md disabled:opacity-50 cursor-pointer"
                      >
                        <option value="customer">customer (Khách hàng)</option>
                        <option value="user">user (Nhân viên)</option>
                        <option value="admin">admin (Quản trị viên)</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span
                        className={
                          u.status === 'active'
                            ? 'text-emerald-700 font-medium'
                            : 'text-red-700 font-medium'
                        }
                      >
                        {ACCOUNT_STATUS_LABELS[u.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-muted tabular-nums">
                      {formatDateTime(u.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => void handleStatusToggle(u)}
                        className="text-xs font-semibold text-ink hover:text-brand disabled:opacity-30 cursor-pointer"
                      >
                        {u.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function AdminItemsView() {
  const {
    products,
    isUsingPreviewCatalog,
    createItem,
    updateItem,
    deleteItem,
    seedDemoItems,
    showToast,
  } = useStore();
  const [search, setSearch] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return products;
    return products.filter((p) =>
      `${p.title} ${p.sku} ${p.brand} ${p.category}`.toLowerCase().includes(kw)
    );
  }, [products, search]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDemoItems();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi khởi tạo sản phẩm', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSubmit = async (data: ProductInput, editingId: string | null) => {
    if (editingId) {
      await updateItem(editingId, data);
    } else {
      await createItem(data);
    }
  };

  const handleDelete = async (p: Product) => {
    if (p.isLocalPreview) return;
    if (!window.confirm(`Xóa vĩnh viễn "${p.title}" khỏi Firestore?`)) return;
    try {
      await deleteItem(p.id);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi xóa sản phẩm', 'error');
    }
  };

  const handleTogglePublished = async (p: Product) => {
    if (p.isLocalPreview) return;
    try {
      await updateItem(p.id, {
        sku: p.sku,
        title: p.title,
        category: p.category,
        brand: p.brand,
        price: p.price,
        originalPrice: p.originalPrice,
        stock: p.stock,
        warrantyMonths: p.warrantyMonths,
        imageUrl: p.imageUrl,
        visualKey: p.visualKey,
        shortSpecs: p.shortSpecs,
        description: p.description,
        specs: p.specs,
        featured: p.featured,
        isPublished: !p.isPublished,
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi cập nhật trạng thái', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-medium text-brand">Admin · Toàn quyền CRUD collection items</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            Quản lý kho sản phẩm
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {isUsingPreviewCatalog && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-ink bg-white border border-ink hover:bg-surface disabled:opacity-50 rounded-md cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Đang khởi tạo...' : 'Khởi tạo 10 sản phẩm mẫu'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm sản phẩm</span>
          </button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Lọc mã SKU hoặc tên sản phẩm..."
          className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
        />
      </div>

      <div className="border border-line rounded-lg overflow-x-auto bg-white">
        <table className="w-full text-sm text-left min-w-[820px]">
          <thead className="bg-surface text-xs font-semibold text-ink-muted border-b border-line">
            <tr>
              <th className="py-3 px-4">SKU</th>
              <th className="py-3 px-4">Tên sản phẩm</th>
              <th className="py-3 px-4">Danh mục</th>
              <th className="py-3 px-4 text-right">Giá bán</th>
              <th className="py-3 px-4 text-right">Tồn kho</th>
              <th className="py-3 px-4">Hiển thị</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-surface/40">
                <td className="py-3 px-4 font-mono text-xs text-ink-muted">{p.sku}</td>
                <td className="py-3 px-4 font-medium text-ink max-w-[260px] truncate">{p.title}</td>
                <td className="py-3 px-4 text-ink-muted">{p.category}</td>
                <td className="py-3 px-4 text-right font-semibold text-brand tabular-nums">
                  {formatVND(p.price)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">{p.stock}</td>
                <td className="py-3 px-4 text-xs">
                  {p.isLocalPreview ? (
                    <span className="text-amber-700 font-medium">Chưa đồng bộ</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleTogglePublished(p)}
                      className={`font-medium underline-offset-2 hover:underline cursor-pointer ${
                        p.isPublished ? 'text-emerald-700' : 'text-ink-muted'
                      }`}
                    >
                      {p.isPublished ? 'Công khai' : 'Đang ẩn'}
                    </button>
                  )}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    disabled={p.isLocalPreview}
                    onClick={() => {
                      setEditingItem(p);
                      setModalOpen(true);
                    }}
                    aria-label={`Sửa ${p.title}`}
                    className="inline-flex items-center justify-center w-8 h-8 text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={p.isLocalPreview}
                    onClick={() => void handleDelete(p)}
                    aria-label={`Xóa ${p.title}`}
                    className="inline-flex items-center justify-center w-8 h-8 text-ink-muted hover:text-brand disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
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

export function AdminOrdersView() {
  const { firebaseUser } = useAuth();
  const { updateOrderStatus, deleteOrder, showToast } = useStore();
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

  const handleDelete = async (order: Order) => {
    if (!window.confirm(`Xóa vĩnh viễn đơn hàng ${order.orderCode}?`)) return;
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi xóa đơn', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium text-brand">Admin · Toàn quyền quản lý vòng đời đơn hàng</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
          Quản lý đơn hàng ({orders.length})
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
                        {order.customerEmail} · {order.customerPhone} ·{' '}
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display font-bold text-brand tabular-nums mr-1">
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
                        {isExpanded ? 'Ẩn' : 'Xem SP'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDelete(order)}
                        aria-label={`Xóa đơn ${order.orderCode}`}
                        className="inline-flex items-center justify-center w-8 h-8 text-ink-muted hover:text-brand cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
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
                              {item.sku} · {item.title} × <strong className="tabular-nums">{item.quantity}</strong>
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
