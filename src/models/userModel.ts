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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { userProfileUpdateSchema } from './schemas';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  type AccountStatus,
  type UserProfile,
  type UserRole,
} from './types';

const COLLECTION = 'users';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  return null;
}

function mapUser(uid: string, data: Record<string, unknown>): UserProfile {
  const rawRole = String(data.role ?? 'customer');
  const role: UserRole =
    rawRole === 'admin' || rawRole === 'user' || rawRole === 'customer'
      ? rawRole
      : 'customer';
  const rawStatus = String(data.status ?? 'active');
  const status: AccountStatus = rawStatus === 'locked' ? 'locked' : 'active';
  return {
    uid: String(data.uid ?? uid),
    email: String(data.email ?? ''),
    fullName: String(data.fullName ?? data.displayName ?? ''),
    phone: String(data.phone ?? ''),
    address: String(data.address ?? ''),
    city: String(data.city ?? ''),
    role,
    status,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export const userModel = {
  async getProfile(uid: string): Promise<UserProfile | null> {
    const path = `${COLLECTION}/${uid}`;
    try {
      const snap = await getDoc(doc(db, COLLECTION, uid));
      if (!snap.exists()) return null;
      return mapUser(snap.id, snap.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async ensureProfile(
    uid: string,
    email: string,
    fullName: string,
    emailVerified: boolean
  ): Promise<UserProfile> {
    const path = `${COLLECTION}/${uid}`;
    try {
      const isBootstrapAdmin =
        emailVerified && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

      const snap = await getDoc(doc(db, COLLECTION, uid));
      if (snap.exists()) {
        const raw = snap.data() as Record<string, unknown>;
        const mapped = mapUser(snap.id, raw);

        const missingSchemaFields =
          typeof raw.fullName !== 'string' ||
          raw.fullName.trim().length === 0 ||
          typeof raw.role !== 'string' ||
          typeof raw.status !== 'string';

        const needsAdminUpgrade = isBootstrapAdmin && mapped.role !== 'admin';

        if (needsAdminUpgrade || (isBootstrapAdmin && missingSchemaFields)) {
          const cleanName = (
            mapped.fullName ||
            fullName ||
            email.split('@')[0] ||
            'Admin'
          ).slice(0, 100);
          // Write all fields validated by isValidUserFields so legacy docs (using displayName) migrate cleanly
          await updateDoc(doc(db, COLLECTION, uid), {
            fullName: cleanName,
            phone: mapped.phone || '',
            address: mapped.address || '',
            city: mapped.city || '',
            role: 'admin',
            status: 'active',
            updatedAt: serverTimestamp(),
          });
          return {
            ...mapped,
            fullName: cleanName,
            role: 'admin',
            status: 'active',
            updatedAt: new Date(),
          };
        }

        return mapped;
      }

      const initialRole: UserRole = isBootstrapAdmin ? 'admin' : 'customer';
      const cleanName = (fullName || email.split('@')[0] || 'Khách hàng').slice(0, 100);

      await setDoc(doc(db, COLLECTION, uid), {
        uid,
        email,
        fullName: cleanName,
        phone: '',
        address: '',
        city: '',
        role: initialRole,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        uid,
        email,
        fullName: cleanName,
        phone: '',
        address: '',
        city: '',
        role: initialRole,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateOwnProfile(
    uid: string,
    payload: { fullName: string; phone: string; address: string; city: string }
  ): Promise<void> {
    const parsed = userProfileUpdateSchema.parse(payload);
    const path = `${COLLECTION}/${uid}`;
    try {
      await updateDoc(doc(db, COLLECTION, uid), {
        fullName: parsed.fullName,
        phone: parsed.phone,
        address: parsed.address,
        city: parsed.city,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async listAllUsers(maxItems = 100): Promise<UserProfile[]> {
    try {
      const q = query(collection(db, COLLECTION), limit(maxItems));
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => mapUser(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      return rows;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    }
  },

  async updateUserRoleAndStatus(
    uid: string,
    updates: { role?: UserRole; status?: AccountStatus }
  ): Promise<void> {
    const path = `${COLLECTION}/${uid}`;
    try {
      await updateDoc(doc(db, COLLECTION, uid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteUser(uid: string): Promise<void> {
    const path = `${COLLECTION}/${uid}`;
    try {
      await deleteDoc(doc(db, COLLECTION, uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },
};
