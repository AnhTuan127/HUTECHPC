import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { checkoutFormSchema } from './schemas';
import type {
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './types';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './types';

const COLLECTION = 'orders';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  return null;
}

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `HPC-${yy}${mm}${dd}-${rand}`;
}

function mapOrderItem(raw: unknown): OrderItem {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: String(d.id ?? ''),
    sku: String(d.sku ?? ''),
    title: String(d.title ?? d.name ?? ''),
    price: Number(d.price ?? 0),
    quantity: Number(d.quantity ?? 1),
    imageUrl: String(d.imageUrl ?? ''),
    visualKey: (d.visualKey as OrderItem['visualKey']) ?? 'pc',
  };
}

function mapOrder(id: string, data: Record<string, unknown>): Order {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return {
    id,
    orderCode: String(data.orderCode ?? ''),
    customerId: String(data.customerId ?? data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    shippingAddress: String(data.shippingAddress ?? ''),
    city: String(data.city ?? ''),
    note: String(data.note ?? ''),
    paymentMethod: data.paymentMethod as PaymentMethod,
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'pending',
    items: rawItems.map(mapOrderItem),
    subtotal: Number(data.subtotal ?? 0),
    shippingFee: Number(data.shippingFee ?? 0),
    totalAmount: Number(data.totalAmount ?? data.total ?? 0),
    status: (data.status as OrderStatus) || 'pending',
    updatedBy: String(data.updatedBy ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export interface CreateOrderParams {
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  note: string;
  paymentMethod: PaymentMethod;
  cartItems: CartItem[];
}

export const orderModel = {
  computeShipping(subtotal: number): number {
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  },

  async createOrder(params: CreateOrderParams): Promise<Order> {
    const validated = checkoutFormSchema.parse({
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      shippingAddress: params.shippingAddress,
      city: params.city,
      note: params.note,
      paymentMethod: params.paymentMethod,
    });

    if (params.cartItems.length === 0) {
      throw new Error('Giỏ hàng trống.');
    }

    const boundedItems: OrderItem[] = params.cartItems.slice(0, 20).map((c) => ({
      id: c.productId,
      sku: c.sku,
      title: c.title,
      price: c.price,
      quantity: c.quantity,
      imageUrl: c.imageUrl,
      visualKey: c.visualKey,
    }));

    const subtotal = boundedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = orderModel.computeShipping(subtotal);
    const totalAmount = subtotal + shippingFee;
    const orderCode = generateOrderCode();
    const orderId = `${orderCode.toLowerCase()}-${Date.now().toString(36)}`;
    const path = `${COLLECTION}/${orderId}`;

    try {
      await setDoc(doc(db, COLLECTION, orderId), {
        orderCode,
        customerId: params.customerId,
        customerName: validated.customerName,
        customerEmail: params.customerEmail,
        customerPhone: validated.customerPhone,
        shippingAddress: validated.shippingAddress,
        city: validated.city,
        note: validated.note,
        paymentMethod: validated.paymentMethod,
        paymentStatus: 'pending',
        items: boundedItems,
        subtotal,
        shippingFee,
        totalAmount,
        status: 'pending',
        updatedBy: params.customerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        id: orderId,
        orderCode,
        customerId: params.customerId,
        customerName: validated.customerName,
        customerEmail: params.customerEmail,
        customerPhone: validated.customerPhone,
        shippingAddress: validated.shippingAddress,
        city: validated.city,
        note: validated.note,
        paymentMethod: validated.paymentMethod,
        paymentStatus: 'pending',
        items: boundedItems,
        subtotal,
        shippingFee,
        totalAmount,
        status: 'pending',
        updatedBy: params.customerId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async listByCustomer(customerId: string): Promise<Order[]> {
    try {
      const q = query(
        collection(db, COLLECTION),
        where('customerId', '==', customerId),
        limit(50)
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => mapOrder(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      return rows;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    }
  },

  async listAll(maxItems = 100): Promise<Order[]> {
    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'), limit(maxItems));
      const snap = await getDocs(q);
      return snap.docs.map((d) => mapOrder(d.id, d.data() as Record<string, unknown>));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    }
  },

  async cancelByCustomer(orderId: string, customerUid: string): Promise<void> {
    const path = `${COLLECTION}/${orderId}`;
    try {
      await updateDoc(doc(db, COLLECTION, orderId), {
        status: 'cancelled',
        updatedBy: customerUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async updateStatus(
    orderId: string,
    actorUid: string,
    updates: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }
  ): Promise<void> {
    const path = `${COLLECTION}/${orderId}`;
    try {
      await updateDoc(doc(db, COLLECTION, orderId), {
        ...updates,
        updatedBy: actorUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async remove(orderId: string): Promise<void> {
    const path = `${COLLECTION}/${orderId}`;
    try {
      await deleteDoc(doc(db, COLLECTION, orderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },
};
