import { useEffect, useState } from 'react';
import {
  Activity,
  Bone,
  Brain,
  Dumbbell,
  HeartPulse,
  Sparkles,
  Stethoscope,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { AdminInput } from '@/features/admin/components/ui/AdminFormField';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminServiceItem } from '@/features/admin/types';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';
import { AdminServiceCard } from './services/AdminServiceCard';
import { ServiceEditModal, type ServiceIconOption } from './services/ServiceEditModal';

const kinesitherapyImg = DEFAULT_MEDIA_URLS.services.kinesitherapy;

const SERVICE_ICON_OPTIONS: ReadonlyArray<ServiceIconOption> = [
  { name: 'Activity', label: 'Կինեզիթերապիա', icon: Activity },
  { name: 'HeartPulse', label: 'Վերականգնում', icon: HeartPulse },
  { name: 'Sparkles', label: 'Մերսում', icon: Sparkles },
  { name: 'UserCheck', label: 'Կեցվածք', icon: UserCheck },
  { name: 'Bone', label: 'Ողնաշար / Հոդեր', icon: Bone },
  { name: 'Brain', label: 'Նյարդաբանություն', icon: Brain },
  { name: 'Dumbbell', label: 'Սպորտային', icon: Dumbbell },
  { name: 'Stethoscope', label: 'Դիագնոստիկա', icon: Stethoscope },
];

// eslint-disable-next-line react-refresh/only-export-components
export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  Activity,
  HeartPulse,
  Sparkles,
  UserCheck,
  Bone,
  Brain,
  Dumbbell,
  Stethoscope,
};

const EMPTY_SERVICE: AdminServiceItem = {
  id: '',
  iconName: 'Activity',
  title: '',
  description: '',
  badge: '10+ Մասնագետ',
  price: '15,000 ֏',
  duration: '1ժ 00ր',
  patientsCount: 120,
  specialistName: 'Դր. Արմեն Հակոբյան',
  status: 'ongoing',
  image: kinesitherapyImg,
  active: true,
};

export function ServicesView() {
  const { services, searchQuery, saveService, deleteService, settings, updateSettings } =
    useAdminStore();
  const [standardPriceDraft, setStandardPriceDraft] = useState(settings.standardTreatmentPrice);
  const [kinezoPriceDraft, setKinezoPriceDraft] = useState(settings.kinezoPrice);

  useEffect(() => {
    setStandardPriceDraft(settings.standardTreatmentPrice);
  }, [settings.standardTreatmentPrice]);

  useEffect(() => {
    setKinezoPriceDraft(settings.kinezoPrice);
  }, [settings.kinezoPrice]);

  const [editing, setEditing] = useState<AdminServiceItem | null>(null);

  const filtered = services.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.badge.toLowerCase().includes(q)
    );
  });

  const handleOpenNew = () => {
    setEditing({ ...EMPTY_SERVICE, id: `srv-${Date.now()}` });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    saveService(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ծառայությունների կառավարում"
        subtitle="Քարտերը ցուցադրված են ճիշտ այն դիզայնով, ինչպես երևում են կայքում՝ հեշտ և տեսանելի կառավարման համար"
        count={services.length}
        actionLabel="Նոր ծառայություն"
        onAction={handleOpenNew}
      />

      <div className="rounded-[24px] bg-white p-4 sm:p-6 border border-slate-200/70 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#02B0AF]">
            Համեմատության բլոկի գներ (Կայքում)
          </span>
          <h4 className="text-sm sm:text-base font-black text-[#112327] mt-0.5">
            Ստանդարտ բուժում VS KINEZO Կենտրոն
          </h4>
        </div>

        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[420px]">
          <AdminInput
            label="Ստանդարտ բուժման գին"
            value={standardPriceDraft}
            maxLength={getSettingLimit('standardTreatmentPrice')}
            onChange={(e) =>
              setStandardPriceDraft(
                e.target.value.slice(0, getSettingLimit('standardTreatmentPrice')),
              )
            }
            onBlur={() => {
              if (standardPriceDraft !== settings.standardTreatmentPrice) {
                updateSettings({ standardTreatmentPrice: standardPriceDraft });
              }
            }}
          />
          <AdminInput
            label="KINEZO 1 այցի գին"
            value={kinezoPriceDraft}
            maxLength={getSettingLimit('kinezoPrice')}
            onChange={(e) =>
              setKinezoPriceDraft(e.target.value.slice(0, getSettingLimit('kinezoPrice')))
            }
            onBlur={() => {
              if (kinezoPriceDraft !== settings.kinezoPrice) {
                updateSettings({ kinezoPrice: kinezoPriceDraft });
              }
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => (
          <AdminServiceCard
            key={item.id}
            item={item}
            icon={SERVICE_ICON_MAP[item.iconName] || Activity}
            onEdit={setEditing}
            onDelete={deleteService}
          />
        ))}
      </div>

      <ServiceEditModal
        editing={editing}
        iconOptions={SERVICE_ICON_OPTIONS}
        iconMap={SERVICE_ICON_MAP}
        onChange={setEditing}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
      />
    </div>
  );
}
