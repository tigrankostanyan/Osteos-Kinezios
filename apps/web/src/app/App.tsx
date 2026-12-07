import { RouterProvider } from '@tanstack/react-router';
import { router } from '@/app/router';
import { NotificationProvider } from '@/context/NotificationContext';

export function App() {
  return (
    <NotificationProvider>
      <RouterProvider router={router} />
    </NotificationProvider>
  );
}
