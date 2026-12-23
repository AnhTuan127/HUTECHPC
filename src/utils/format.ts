import type {
  AccountStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../models/types';

export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}₫`;
}

export function formatDateTime(date?: Date | null): string {
  if (!date) return '—';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function discountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị viên (admin)',
  user: 'Nhân viên (user)',
  customer: 'Khách hàng (customer)',
};

export const ROLE_SHORT_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  user: 'Nhân viên',
  customer: 'Khách hàng',
};

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  active: 'Hoạt động',
  locked: 'Đã khóa',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ tiếp nhận',
  processing: 'Đang xử lý',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const ORDER_STATUS_TONES: Record<OrderStatus, string> = {
  pending: 'text-amber-700',
  processing: 'text-sky-700',
  completed: 'text-emerald-700',
  cancelled: 'text-red-700',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng (COD)',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng (VietQR)',
  VNPAY: 'Cổng thanh toán VNPAY',
  MOMO: 'Ví điện tử MoMo',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Chưa thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thất bại',
  refunded: 'Đã hoàn tiền',
};

export function mapAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.';
    case 'auth/invalid-email':
      return 'Địa chỉ email không hợp lệ.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email hoặc mật khẩu không chính xác.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu. Vui lòng chọn tối thiểu 6 ký tự.';
    case 'auth/too-many-requests':
      return 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.';
    case 'auth/popup-closed-by-user':
      return 'Bạn đã đóng cửa sổ đăng nhập Google.';
    case 'auth/operation-not-allowed':
      return 'AUTH_EMAIL_DISABLED';
    default:
      return error instanceof Error ? error.message : 'Đã xảy ra lỗi xác thực.';
  }
}

export const VIETNAM_CITIES = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai',
  'Khánh Hòa',
  'Lâm Đồng',
  'Thừa Thiên Huế',
  'Bà Rịa - Vũng Tàu',
  'Nghệ An',
];
