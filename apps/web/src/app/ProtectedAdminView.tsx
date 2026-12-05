import { Suspense, lazy } from 'react';
import '@/styles/admin.css';
import { AdminAuthProvider } from '@/features/admin/auth/AdminAuthContext';
import { AdminStoreProvider } from '@/features/admin/context/AdminStoreContext';
import type { PublicAdminUser } from '@/lib/authApi';

const AdminPanel = lazy(() =>
  import('@/features/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

interface ProtectedAdminViewProps {
  adminUser: PublicAdminUser;
}

export function ProtectedAdminView({ adminUser }: ProtectedAdminViewProps) {
  return (
    <AdminAuthProvider initialUser={adminUser}>
      <AdminStoreProvider mode="admin">
        <Suspense fallback={null}>
          <AdminPanel />
        </Suspense>
      </AdminStoreProvider>
    </AdminAuthProvider>
  );
}
