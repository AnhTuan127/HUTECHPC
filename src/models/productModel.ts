import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { itemInputSchema } from './schemas';
import { SEED_ITEM_INPUTS } from './seedData';
import type { Product, ProductInput } from './types';

const COLLECTION = 'items';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  return null;
}

function mapItem(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    sku: String(data.sku ?? ''),
    title: String(data.title ?? data.name ?? ''),
    category: data.category as Product['category'],
    brand: String(data.brand ?? ''),
    price: Number(data.price ?? 0),
    originalPrice: Number(data.originalPrice ?? 0),
    stock: Number(data.stock ?? 0),
    warrantyMonths: Number(data.warrantyMonths ?? 0),
    imageUrl: String(data.imageUrl ?? ''),
    visualKey: (data.visualKey as Product['visualKey']) ?? 'pc',
    shortSpecs: String(data.shortSpecs ?? ''),
    description: String(data.description ?? ''),
    specs:
      data.specs && typeof data.specs === 'object'
        ? (data.specs as Record<string, string>)
        : {},
    featured: Boolean(data.featured),
    isPublished: data.isPublished !== false,
    createdBy: String(data.createdBy ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function slugifyId(sku: string): string {
  const clean = sku
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${clean || 'sp'}-${Date.now().toString(36)}`;
}

export const productModel = {
  async listPublished(maxItems = 60): Promise<Product[]> {
    try {
      const q = query(
        collection(db, COLLECTION),
        where('isPublished', '==', true),
        limit(maxItems)
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => mapItem(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      return rows;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    }
  },

  async listAllForStaff(maxItems = 100): Promise<Product[]> {
    try {
      const q = query(collection(db, COLLECTION), limit(maxItems));
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => mapItem(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      return rows;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    }
  },

  async getById(id: string): Promise<Product | null> {
    const path = `${COLLECTION}/${id}`;
    try {
      const snap = await getDoc(doc(db, COLLECTION, id));
      if (!snap.exists()) return null;
      return mapItem(snap.id, snap.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async create(input: ProductInput, createdByUid: string): Promise<Product> {
    const parsed = itemInputSchema.parse(input);
    const id = slugifyId(parsed.sku);
    const path = `${COLLECTION}/${id}`;
    try {
      await setDoc(doc(db, COLLECTION, id), {
        ...parsed,
        createdBy: createdByUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        id,
        ...parsed,
        createdBy: createdByUid,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async update(id: string, input: ProductInput): Promise<void> {
    const parsed = itemInputSchema.parse(input);
    const path = `${COLLECTION}/${id}`;
    try {
      await updateDoc(doc(db, COLLECTION, id), {
        ...parsed,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async remove(id: string): Promise<void> {
    const path = `${COLLECTION}/${id}`;
    try {
      await deleteDoc(doc(db, COLLECTION, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async seedInitialItems(createdByUid: string): Promise<number> {
    try {
      const batch = writeBatch(db);
      for (const item of SEED_ITEM_INPUTS) {
        const parsed = itemInputSchema.parse(item.data);
        batch.set(doc(db, COLLECTION, item.id), {
          ...parsed,
          createdBy: createdByUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      return SEED_ITEM_INPUTS.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, COLLECTION);
    }
  },
};
