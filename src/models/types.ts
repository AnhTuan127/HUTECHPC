export type UserRole = 'admin' | 'user' | 'customer';
export type AccountStatus = 'active' | 'locked';

export type ProductCategory =
  | 'PC Gaming'
  | 'Laptop Gaming'
  | 'VGA'
  | 'CPU'
  | 'Màn hình'
  | 'Bàn phím & Chuột'
  | 'Mainboard'
  | 'RAM & SSD';

export type VisualKey =
  | 'pc'
  | 'laptop'
  | 'gpu'
  | 'cpu'
  | 'monitor'
  | 'keyboard'
  | 'motherboard'
  | 'ram'
  | 'ssd';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'PC Gaming',
  'Laptop Gaming',
  'VGA',
  'CPU',
  'Màn hình',
  'Bàn phím & Chuột',
  'Mainboard',
  'RAM & SSD',
];

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  brand: string;
  price: number;
  originalPrice: number;
  stock: number;
  warrantyMonths: number;
  imageUrl: string;
  visualKey: VisualKey;
  shortSpecs: string;
  description: string;
  specs: Record<string, string>;
  featured: boolean;
  isPublished: boolean;
  createdBy: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  /** True only when rendered as a read-only preview before seeding Firestore /items. */
  isLocalPreview?: boolean;
}

export interface ProductInput {
  sku: string;
  title: string;
  category: ProductCategory;
  brand: string;
  price: number;
  originalPrice: number;
  stock: number;
  warrantyMonths: number;
  imageUrl: string;
  visualKey: VisualKey;
  shortSpecs: string;
  description: string;
  specs: Record<string, string>;
  featured: boolean;
  isPublished: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  role: UserRole;
  status: AccountStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export type PaymentMethod = 'COD' | 'BANK_TRANSFER' | 'VNPAY' | 'MOMO';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  sku: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  visualKey: VisualKey;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  note: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  updatedBy: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface CartItem {
  productId: string;
  sku: string;
  title: string;
  brand: string;
  price: number;
  originalPrice: number;
  stock: number;
  quantity: number;
  imageUrl: string;
  visualKey: VisualKey;
  isLocalPreview?: boolean;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'catalog'; category?: ProductCategory | 'ALL'; query?: string }
  | { name: 'product'; id: string }
  | { name: 'login'; next?: string }
  | { name: 'register' }
  | { name: 'verify-email' }
  | { name: '403' }
  | { name: 'checkout' }
  | { name: 'order-success'; orderCode: string; totalAmount: number; paymentMethod: PaymentMethod }
  | { name: 'my-orders' }
  | { name: 'profile' }
  | { name: 'staff-dashboard' }
  | { name: 'staff-items' }
  | { name: 'staff-orders' }
  | { name: 'admin-dashboard' }
  | { name: 'admin-users' }
  | { name: 'admin-items' }
  | { name: 'admin-orders' };

export const HERO_IMAGE_PATH = '/src/assets/images/hero_gaming_pc_setup_1797989908921.jpg';
export const ADMIN_BOOTSTRAP_EMAIL = 'nhoctuan127@gmail.com';
export const FREE_SHIPPING_THRESHOLD = 2_000_000;
export const STANDARD_SHIPPING_FEE = 35_000;
