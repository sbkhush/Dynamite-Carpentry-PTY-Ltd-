import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db } from '../lib/firebase';
import { listMyNotifications } from '../lib/workspaceService';
import { UserRole, WorkspaceNotification, WorkspaceUser } from '../types/workspace';

interface WorkspaceAuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: WorkspaceUser | null;
  role: UserRole | null;
  isActive: boolean;
  authError: string | null;
  notifications: WorkspaceNotification[];
  unreadCount: number;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const WorkspaceAuthContext = createContext<WorkspaceAuthContextValue | null>(null);
const googleProvider = new GoogleAuthProvider();

export function WorkspaceAuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<WorkspaceUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>([]);

  const resolveAccess = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      setRole(null);
      setIsActive(false);
      setNotifications([]);
      return;
    }

    try {
      let adminFlag = false;
      if (firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        adminFlag = true;
      } else if (firebaseUser.emailVerified) {
        const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
        adminFlag = adminSnap.exists();
      }

      const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
      const userData = userSnap.exists()
        ? ({ id: userSnap.id, ...(userSnap.data() as Omit<WorkspaceUser, 'id'>) })
        : null;

      setProfile(userData);

      if (adminFlag) {
        setRole('admin');
        setIsActive(true);
      } else if (userData) {
        setRole(userData.role);
        setIsActive(userData.accountStatus === 'active');
      } else {
        setRole(null);
        setIsActive(false);
      }

      const notifs = await listMyNotifications(firebaseUser.uid).catch(() => []);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error resolving workspace access:', err);
      setAuthError(err instanceof Error ? err.message : 'Unable to verify account role.');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthError(null);
      void resolveAccess(firebaseUser).finally(() => setAuthReady(true));
    });
    return unsub;
  }, [resolveAccess]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.');
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    await resolveAccess(auth.currentUser);
  }, [resolveAccess]);

  const refreshNotifications = useCallback(async () => {
    if (!auth.currentUser) return;
    const notifs = await listMyNotifications(auth.currentUser.uid).catch(() => []);
    setNotifications(notifs);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <WorkspaceAuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        role,
        isActive,
        authError,
        notifications,
        unreadCount,
        signIn,
        signOutUser,
        refreshProfile,
        refreshNotifications,
      }}
    >
      {children}
    </WorkspaceAuthContext.Provider>
  );
}

export function useWorkspaceAuth(): WorkspaceAuthContextValue {
  const ctx = useContext(WorkspaceAuthContext);
  if (!ctx) throw new Error('useWorkspaceAuth must be used inside WorkspaceAuthProvider');
  return ctx;
}
