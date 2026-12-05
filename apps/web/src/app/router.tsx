import { Suspense, lazy } from 'react';
import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { PublicLayout } from '@/app/PublicLayout';
import { PublicSiteView } from '@/app/PublicSiteView';
import { ServicesPage } from '@/app/pages/ServicesPage';
import { PricingPage } from '@/app/pages/PricingPage';
import { BookingPage } from '@/app/pages/BookingPage';
import { ContactPage } from '@/app/pages/ContactPage';

const ProtectedAdminView = lazy(() =>
  import('@/app/ProtectedAdminView').then((m) => ({ default: m.ProtectedAdminView }))
);
const AdminLoginPage = lazy(() =>
  import('@/features/admin/auth/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);

const rootRoute = createRootRoute({
  component: Outlet,
});

const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/',
  component: PublicSiteView,
});

const servicesRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/services',
  component: ServicesPage,
});

const pricingRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/pricing',
  component: PricingPage,
});

const bookingRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/booking',
  component: BookingPage,
});

const contactRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/contact',
  component: ContactPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: async () => {
    const { verifyAdminSession } = await import('@/lib/authApi');
    const session = await verifyAdminSession();
    if (session.authenticated && session.user) {
      throw redirect({ to: '/admin' });
    }
  },
  component: function LoginRouteComponent() {
    return (
      <Suspense fallback={null}>
        <AdminLoginPage />
      </Suspense>
    );
  },
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  beforeLoad: async () => {
    const { verifyAdminSession } = await import('@/lib/authApi');
    const session = await verifyAdminSession();
    if (!session.authenticated || !session.user) {
      throw redirect({ to: '/login' });
    }
    return {
      adminUser: session.user,
    };
  },
  component: function AdminRouteComponent() {
    const { adminUser } = adminRoute.useRouteContext();
    return (
      <Suspense fallback={null}>
        <ProtectedAdminView adminUser={adminUser} />
      </Suspense>
    );
  },
});

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([indexRoute, servicesRoute, pricingRoute, bookingRoute, contactRoute]),
  loginRoute,
  adminRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultNotFoundComponent: function NotFoundComponent() {
    return (
      <div className="min-h-screen bg-[#071113] text-white flex flex-col items-center justify-center px-6 text-center">
        <span className="inline-flex items-center rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/30 px-3.5 py-1 text-xs font-extrabold tracking-widest text-[#3ee0df]">
          404
        </span>
        <h1 className="mt-4 text-2xl sm:text-4xl font-black tracking-tight text-white">
          Էջը չի գտնվել
        </h1>
        <p className="mt-2.5 max-w-md text-sm text-slate-400">
          Հնարավոր է հղումը սխալ է կամ էջը տեղափոխվել է։
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(2,176,175,0.34)] hover:brightness-110 transition-all"
        >
          Վերադառնալ գլխավոր էջ
        </a>
      </div>
    );
  },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
