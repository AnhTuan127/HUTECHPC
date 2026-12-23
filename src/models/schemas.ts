import { z } from 'zod';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const SKU_REGEX = /^[A-Z0-9_-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const PHONE_REGEX = /^[0-9+\-\s]+$/;
export const ORDER_CODE_REGEX = /^HPC-[0-9A-Z-]+$/;

export const productCategorySchema = z.enum([
  'PC Gaming',
  'Laptop Gaming',
  'VGA',
  'CPU',
  'Màn hình',
  'Bàn phím & Chuột',
  'Mainboard',
  'RAM & SSD',
]);

export const visualKeySchema = z.enum([
  'pc',
  'laptop',
  'gpu',
  'cpu',
  'monitor',
  'keyboard',
  'motherboard',
  'ram',
  'ssd',
]);

export const itemInputSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, 'Mã SKU tối thiểu 2 ký tự')
    .max(40, 'Mã SKU tối đa 40 ký tự')
    .regex(SKU_REGEX, 'SKU chỉ gồm chữ IN HOA, số, dấu gạch ngang hoặc gạch dưới'),
  title: z
    .string()
    .trim()
    .min(2, 'Tên sản phẩm tối thiểu 2 ký tự')
    .max(140, 'Tên sản phẩm tối đa 140 ký tự'),
  category: productCategorySchema,
  brand: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập thương hiệu')
    .max(40, 'Thương hiệu tối đa 40 ký tự'),
  price: z.number().finite().min(0, 'Giá phải >= 0').max(500_000_000, 'Giá tối đa 500.000.000₫'),
  originalPrice: z
    .number()
    .finite()
    .min(0, 'Giá gốc phải >= 0')
    .max(500_000_000, 'Giá gốc tối đa 500.000.000₫'),
  stock: z.number().int().min(0, 'Tồn kho phải >= 0').max(10_000, 'Tồn kho tối đa 10.000'),
  warrantyMonths: z
    .number()
    .int()
    .min(0, 'Bảo hành phải >= 0')
    .max(120, 'Bảo hành tối đa 120 tháng'),
  imageUrl: z
    .string()
    .trim()
    .max(500, 'URL ảnh tối đa 500 ký tự')
    .refine(
      (val) =>
        val === '' ||
        /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(val) ||
        /^https:\/\/.*/.test(val),
      'URL ảnh phải là đường dẫn nội bộ hoặc https://'
    ),
  visualKey: visualKeySchema,
  shortSpecs: z.string().trim().max(240, 'Thông số tóm tắt tối đa 240 ký tự'),
  description: z.string().trim().max(2000, 'Mô tả tối đa 2000 ký tự'),
  specs: z.record(z.string().max(60), z.string().max(200)),
  featured: z.boolean(),
  isPublished: z.boolean(),
});

export const userProfileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ tên')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  phone: z
    .string()
    .trim()
    .max(20, 'Số điện thoại tối đa 20 ký tự')
    .refine((v) => v === '' || (v.length >= 8 && PHONE_REGEX.test(v)), 'Số điện thoại không hợp lệ'),
  address: z.string().trim().max(300, 'Địa chỉ tối đa 300 ký tự'),
  city: z.string().trim().max(80, 'Tỉnh/Thành phố tối đa 80 ký tự'),
});

export const checkoutFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ tên người nhận')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Số điện thoại tối thiểu 8 ký tự')
    .max(20, 'Số điện thoại tối đa 20 ký tự')
    .regex(PHONE_REGEX, 'Số điện thoại chỉ gồm số và dấu +, -'),
  shippingAddress: z
    .string()
    .trim()
    .min(5, 'Vui lòng nhập địa chỉ giao hàng đầy đủ')
    .max(300, 'Địa chỉ tối đa 300 ký tự'),
  city: z
    .string()
    .trim()
    .min(2, 'Vui lòng chọn Tỉnh/Thành phố')
    .max(80, 'Tỉnh/Thành phố tối đa 80 ký tự'),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
  paymentMethod: z.enum(['COD', 'BANK_TRANSFER', 'VNPAY', 'MOMO']),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').max(120),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập họ tên')
      .max(100, 'Họ tên tối đa 100 ký tự'),
    email: z.string().trim().email('Email không hợp lệ').max(120),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128),
    confirmPassword: z.string().min(6, 'Vui lòng xác nhận mật khẩu').max(128),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  });
