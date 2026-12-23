import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartModel } from '../models/cartModel';
import { orderModel } from '../models/orderModel';
import { productModel } from '../models/productModel';
import { LOCAL_PREVIEW_ITEMS } from '../models/seedData';
import type {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductInput,
} from '../models/types';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  products: Product[];
  isUsingPreviewCatalog: boolean;
  productsLoading: boolean;
  productsError: string | null;
  cart: CartItem[];
  cartOpen: boolean;
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTotal: number;
  toast: ToastMessage | null;
  setCartOpen: (open: boolean) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  reloadProducts: () => Promise<void>;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    note: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
  createItem: (input: ProductInput) => Promise<Product>;
  updateItem: (id: string, input: ProductInput) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  seedDemoItems: () => Promise<number>;
  updateOrderStatus: (
    orderId: string,
    updates: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }
  ) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { authReady, firebaseUser, isStaff } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isUsingPreviewCatalog, setIsUsingPreviewCatalog] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => cartModel.load());
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const reloadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const rows = isStaff
        ? await productModel.listAllForStaff(100)
        : await productModel.listPublished(60);
      if (rows.length === 0) {
        setProducts(LOCAL_PREVIEW_ITEMS);
        setIsUsingPreviewCatalog(true);
      } else {
        setProducts(rows);
        setIsUsingPreviewCatalog(false);
      }
    } catch (error) {
      console.error('Failed to load items:', error);
      setProducts(LOCAL_PREVIEW_ITEMS);
      setIsUsingPreviewCatalog(true);
      setProductsError('Chưa kết nối được danh mục từ Firestore — đang hiển thị bản xem trước.');
    } finally {
      setProductsLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    if (authReady) {
      void reloadProducts();
    }
  }, [authReady, reloadProducts]);

  useEffect(() => {
    cartModel.save(cart);
  }, [cart]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          const nextQty = Math.min(20, Math.min(product.stock || 20, existing.quantity + quantity));
          return prev.map((i) =>
            i.productId === product.id
              ? {
                  ...i,
                  quantity: nextQty,
                  price: product.price,
                  title: product.title,
                  isLocalPreview: product.isLocalPreview,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            sku: product.sku,
            title: product.title,
            brand: product.brand,
            price: product.price,
            originalPrice: product.originalPrice,
            stock: product.stock,
            quantity: Math.max(1, Math.min(20, quantity)),
            imageUrl: product.imageUrl,
            visualKey: product.visualKey,
            isLocalPreview: product.isLocalPreview,
          },
        ];
      });
      showToast(`Đã thêm "${product.title}" vào giỏ hàng`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    cartModel.clear();
  }, []);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);
  const cartShipping = useMemo(
    () => (cart.length === 0 ? 0 : orderModel.computeShipping(cartSubtotal)),
    [cart.length, cartSubtotal]
  );
  const cartTotal = cartSubtotal + cartShipping;

  const placeOrder = useCallback(
    async (params: {
      customerName: string;
      customerPhone: string;
      shippingAddress: string;
      city: string;
      note: string;
      paymentMethod: PaymentMethod;
    }) => {
      if (!firebaseUser || !firebaseUser.email) {
        throw new Error('Vui lòng đăng nhập để đặt hàng.');
      }
      if (isUsingPreviewCatalog || cart.some((item) => item.isLocalPreview)) {
        throw new Error(
          'Kho sản phẩm trên Firestore đang trống. Vui lòng đăng nhập Admin/Nhân viên và nhấn "Khởi tạo 10 sản phẩm mẫu" trước khi thanh toán.'
        );
      }
      const order = await orderModel.createOrder({
        customerId: firebaseUser.uid,
        customerEmail: firebaseUser.email,
        ...params,
        cartItems: cart,
      });
      clearCart();
      showToast(`Đặt hàng thành công: ${order.orderCode}`);
      return order;
    },
    [firebaseUser, isUsingPreviewCatalog, cart, clearCart, showToast]
  );

  const createItem = useCallback(
    async (input: ProductInput) => {
      if (!firebaseUser) throw new Error('Bạn chưa đăng nhập.');
      const created = await productModel.create(input, firebaseUser.uid);
      await reloadProducts();
      showToast(`Đã thêm sản phẩm ${created.title}`);
      return created;
    },
    [firebaseUser, reloadProducts, showToast]
  );

  const updateItem = useCallback(
    async (id: string, input: ProductInput) => {
      await productModel.update(id, input);
      await reloadProducts();
      showToast('Đã cập nhật sản phẩm');
    },
    [reloadProducts, showToast]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      await productModel.remove(id);
      await reloadProducts();
      showToast('Đã xóa vĩnh viễn sản phẩm');
    },
    [reloadProducts, showToast]
  );

  const seedDemoItems = useCallback(async () => {
    if (!firebaseUser) throw new Error('Bạn chưa đăng nhập.');
    const count = await productModel.seedInitialItems(firebaseUser.uid);
    await reloadProducts();
    showToast(`Đã khởi tạo ${count} sản phẩm lên collection items`);
    return count;
  }, [firebaseUser, reloadProducts, showToast]);

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      updates: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }
    ) => {
      if (!firebaseUser) throw new Error('Bạn chưa đăng nhập.');
      await orderModel.updateStatus(orderId, firebaseUser.uid, updates);
      showToast('Đã cập nhật trạng thái đơn hàng');
    },
    [firebaseUser, showToast]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      await orderModel.remove(orderId);
      showToast('Đã xóa đơn hàng');
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        isUsingPreviewCatalog,
        productsLoading,
        productsError,
        cart,
        cartOpen,
        cartCount,
        cartSubtotal,
        cartShipping,
        cartTotal,
        toast,
        setCartOpen,
        showToast,
        dismissToast,
        reloadProducts,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        createItem,
        updateItem,
        deleteItem,
        seedDemoItems,
        updateOrderStatus,
        deleteOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
