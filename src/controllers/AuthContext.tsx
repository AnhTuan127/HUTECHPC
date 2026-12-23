import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../models/firebase';
import { userModel } from '../models/userModel';
import type { AccountStatus, UserProfile, UserRole } from '../models/types';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  accountStatus: AccountStatus;
  isVerified: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<UserProfile>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile>;
  loginWithGoogle: () => Promise<UserProfile>;
  sendVerification: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  refreshProfile: () => Promise<UserProfile | null>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateOwnProfile: (data: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  const syncUserState = useCallback(async (user: User | null): Promise<UserProfile | null> => {
    setFirebaseUser(user);
    if (!user || !user.email) {
      setProfile(null);
      setIsVerified(false);
      return null;
    }

    const verified = Boolean(user.emailVerified);
    setIsVerified(verified);

    try {
      const prof = await userModel.ensureProfile(
        user.uid,
        user.email,
        user.displayName || '',
        verified
      );
      setProfile(prof);
      return prof;
    } catch (error) {
      console.error('Failed to sync user profile:', error);
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void syncUserState(user).finally(() => setAuthReady(true));
    });
    return unsubscribe;
  }, [syncUserState]);

  const registerWithEmail = useCallback(
    async (fullName: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      // Send verification email right after signup
      try {
        await sendEmailVerification(cred.user);
      } catch (err) {
        console.warn('Could not send verification email:', err);
      }
      // Immediately create Firestore users/{uid} document with role: 'customer', status: 'active'
      const prof = await userModel.ensureProfile(
        cred.user.uid,
        cred.user.email || email.trim(),
        fullName.trim(),
        false
      );
      setFirebaseUser(cred.user);
      setIsVerified(Boolean(cred.user.emailVerified));
      setProfile(prof);
      return prof;
    },
    []
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const prof = await userModel.ensureProfile(
        cred.user.uid,
        cred.user.email || email.trim(),
        cred.user.displayName || '',
        Boolean(cred.user.emailVerified)
      );
      setFirebaseUser(cred.user);
      setIsVerified(Boolean(cred.user.emailVerified));
      setProfile(prof);
      return prof;
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const prof = await userModel.ensureProfile(
      cred.user.uid,
      cred.user.email || '',
      cred.user.displayName || '',
      Boolean(cred.user.emailVerified)
    );
    setFirebaseUser(cred.user);
    setIsVerified(Boolean(cred.user.emailVerified));
    setProfile(prof);
    return prof;
  }, []);

  const sendVerification = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    await syncUserState(auth.currentUser);
    return Boolean(auth.currentUser.emailVerified);
  }, [syncUserState]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return null;
    return syncUserState(auth.currentUser);
  }, [syncUserState]);

  const requestPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const updateOwnProfile = useCallback(
    async (data: { fullName: string; phone: string; address: string; city: string }) => {
      if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
      await userModel.updateOwnProfile(auth.currentUser.uid, data);
      await updateProfile(auth.currentUser, { displayName: data.fullName });
      setProfile((prev) => (prev ? { ...prev, ...data, updatedAt: new Date() } : prev));
    },
    []
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setIsVerified(false);
  }, []);

  const role: UserRole | null = profile?.role ?? null;
  const accountStatus: AccountStatus = profile?.status ?? 'active';
  const isAdmin = role === 'admin' && accountStatus === 'active';
  const isStaff = (role === 'user' || role === 'admin') && accountStatus === 'active';

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        role,
        accountStatus,
        isVerified,
        isAdmin,
        isStaff,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        sendVerification,
        refreshVerificationStatus,
        refreshProfile,
        requestPasswordReset,
        updateOwnProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
