import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import {
  logoutAdmin as logoutAdminApi,
  verifyAdminSession,
  type PublicAdminUser,
} from '@/lib/authApi';

interface AdminAuthContextValue {
  adminUser: PublicAdminUser | null;
  setAdminUser: (user: PublicAdminUser | null) => void;
  refreshAdminSession: () => Promise<PublicAdminUser | null>;
  logoutAdmin: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  initialUser = null,
  children,
}: {
  initialUser?: PublicAdminUser | null;
  children: ReactNode;
}) {
  // Stored in React memory only (never in localStorage or sessionStorage)
  const [adminUser, setAdminUser] = useState<PublicAdminUser | null>(initialUser);

  const refreshAdminSession = useCallback(async () => {
    try {
      const res = await verifyAdminSession();
      const nextUser = res.authenticated ? res.user : null;
      setAdminUser(nextUser);
      return nextUser;
    } catch {
      setAdminUser(null);
      return null;
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    await logoutAdminApi();
    setAdminUser(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        setAdminUser,
        refreshAdminSession,
        logoutAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
