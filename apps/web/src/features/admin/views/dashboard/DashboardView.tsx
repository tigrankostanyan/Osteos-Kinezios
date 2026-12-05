import { Calendar, Stethoscope, Trophy, Users } from 'lucide-react';
import { AdminStatCard } from '@/features/admin/components/ui/AdminStatCard';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { DashboardActivityChart } from '@/features/admin/views/dashboard/DashboardActivityChart';
import { DashboardDonutChart } from '@/features/admin/views/dashboard/DashboardDonutChart';
import { DashboardRecentPatients } from '@/features/admin/views/dashboard/DashboardRecentPatients';
import { DashboardServicesCard } from '@/features/admin/views/dashboard/DashboardServicesCard';

export function DashboardView() {
  const { bookings, services, consultations, testimonials, setActivePage } = useAdminStore();

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length + 960;
  const totalPatients = services.reduce((acc, s) => acc + s.patientsCount, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <AdminStatCard
          title="Ընդհանուր պացիենտներ"
          value={totalPatients}
          icon={Users}
          gradientClass="bg-gradient-to-br from-[#00b87c] via-[#02B0AF] to-[#019897]"
          footerLabel="Ավելացել է այս տարի"
          footerValue="1,520"
          onAction={() => setActivePage('bookings')}
        />

        <AdminStatCard
          title="Ծառայություններ"
          value={services.length}
          icon={Stethoscope}
          gradientClass="bg-gradient-to-br from-[#0284c7] via-[#0ea5e9] to-[#2563eb]"
          footerLabel="Վիդեո խորհրդատվություն"
          footerValue={`${consultations.length} հոլովակ`}
          onAction={() => setActivePage('services')}
        />

        <AdminStatCard
          title="Ընդհանուր այցեր"
          value={986 + bookings.length}
          icon={Calendar}
          gradientClass="bg-gradient-to-br from-[#8b5cf6] via-[#7c3aed] to-[#6d28d9]"
          breakdownRows={[
            { label: 'Ընթացիկ', value: confirmedCount },
            { label: 'Սպասվող', value: pendingCount },
            { label: 'Ավարտված', value: completedCount },
          ]}
          onAction={() => setActivePage('bookings')}
        />

        <AdminStatCard
          title="Կենտրոնի վարկանիշ"
          value="4.9 ★"
          icon={Trophy}
          gradientClass="bg-gradient-to-br from-[#fb923c] via-[#f97316] to-[#ea580c]"
          actionLabel="Տեսնել կարծիքները"
          footerLabel="Կարծիքներ (Բազա)"
          footerValue={testimonials.length > 0 ? `${testimonials.length} հաստատված` : 'Դեռ չկան'}
          onAction={() => setActivePage('testimonials')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        <div className="lg:col-span-7">
          <DashboardServicesCard />
        </div>
        <div className="lg:col-span-5">
          <DashboardActivityChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        <div className="lg:col-span-7">
          <DashboardRecentPatients />
        </div>
        <div className="lg:col-span-5">
          <DashboardDonutChart />
        </div>
      </div>
    </div>
  );
}
