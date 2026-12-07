import { Suspense, lazy } from 'react';
import '@/styles/admin.css';
import { AdminAuthProvider, useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { AdminStoreProvider } from '@/features/admin/context/AdminStoreContext';
import type { PublicAdminUser } from '@/lib/authApi';

const AdminPanel = lazy(() =>
  import('@/features/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const AdminLoginPage = lazy(() =>
  import('@/features/admin/auth/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);

interface ProtectedAdminViewProps {
  adminUser: PublicAdminUser | null;
}

function AdminGate() {
  const { adminUser, setAdminUser } = useAdminAuth();

  if (!adminUser) {
    return (
      <Suspense fallback={null}>
        <AdminLoginPage onAuthenticated={setAdminUser} />
      </Suspense>
    );
  }

  return (
    <AdminStoreProvider mode="admin">
      <Suspense fallback={null}>
        <AdminPanel />
      </Suspense>
    </AdminStoreProvider>
  );
}

export function ProtectedAdminView({ adminUser }: ProtectedAdminViewProps) {
  return (
    <AdminAuthProvider initialUser={adminUser}>
      <AdminGate />
    </AdminAuthProvider>
  );
}
