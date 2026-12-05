import { useState } from 'react';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { CustomTimePicker } from '@/components/ui/CustomTimePicker';
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
} from '@/features/admin/components/ui/AdminFormField';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { ENTITY_LIMITS } from '@/features/admin/constants/fieldLimits';
import type { AdminBookingItem, AdminServiceItem } from '@/features/admin/types';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';
import { validateBookingInput } from '@/lib/validation';

const patient1Img = DEFAULT_MEDIA_URLS.testimonials.patient1;

interface CreateBookingModalProps {
  open: boolean;
  services: AdminServiceItem[];
  onClose: () => void;
  onCreate: (
    item: Omit<AdminBookingItem, 'id' | 'patientCode' | 'serviceCode' | 'createdAt' | 'progress'>,
  ) => Promise<void>;
}

export function CreateBookingModal({
  open,
  services,
  onClose,
  onCreate,
}: CreateBookingModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+374 ');
  const [serviceId, setServiceId] = useState(services[0]?.id || 'kinesitherapy');
  const [visitType, setVisitType] = useState<'clinic' | 'online'>('clinic');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const foundService = services.find((s) => s.id === serviceId);
    const validated = validateBookingInput(
      {
        name,
        phone,
        serviceId,
        serviceTitle: foundService?.title || 'Կինեզիթերապիա',
        visitType,
        date: date || 'Առաջիկա օր',
        time: time || '12:00',
        notes: notes || undefined,
      },
      { requireConsent: false },
    );
    if (!validated.ok) {
      setErrorMsg(validated.error || 'Ստուգեք մուտքագրված տվյալները');
      return;
    }

    try {
      await onCreate({
        ...validated.value,
        status: 'confirmed',
        avatar: patient1Img,
      });
      setName('');
      setPhone('+374 ');
      setNotes('');
      setErrorMsg('');
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Չհաջողվեց ստեղծել գրանցումը',
      );
    }
  };

  return (
    <AdminModal
      open={open}
      title="Ավելացնել նոր գրանցում"
      subtitle="Գրանցեք պացիենտի այցը կլինիկայում կամ առցանց"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}
        <AdminInput
          label="Պացիենտի Անուն Ազգանուն"
          value={name}
          maxLength={ENTITY_LIMITS.booking.name}
          onChange={(e) => setName(e.target.value.slice(0, ENTITY_LIMITS.booking.name))}
          required
        />
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
          <AdminInput
            label="Հեռախոսահամար"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <AdminSelect
            label="Այցի ձևաչափ"
            value={visitType}
            onValueChange={(val) => setVisitType(val as 'clinic' | 'online')}
            options={[
              { value: 'clinic', label: 'Կլինիկայում (Երևան)', dotColor: '#10b981' },
              { value: 'online', label: 'Առցանց խորհրդատվություն', dotColor: '#8b5cf6' },
            ]}
          />
        </div>
        <AdminSelect
          label="Ծառայություն"
          value={serviceId}
          onValueChange={(val) => setServiceId(val)}
          options={services.map((s) => ({ value: s.id, label: s.title, dotColor: '#02B0AF' }))}
        />
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Օր
            </label>
            <CustomDatePicker value={date} onChange={setDate} placement="top" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Ժամ
            </label>
            <CustomTimePicker value={time} onChange={setTime} placement="top" />
          </div>
        </div>
        <AdminTextarea
          label="Նշումներ"
          value={notes}
          maxLength={ENTITY_LIMITS.booking.notes}
          onChange={(e) => setNotes(e.target.value.slice(0, ENTITY_LIMITS.booking.notes))}
        />
        <button
          type="submit"
          className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 cursor-pointer"
        >
          Պահպանել գրանցումը
        </button>
      </form>
    </AdminModal>
  );
}
