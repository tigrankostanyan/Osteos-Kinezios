import { Award, Clock, Edit3, Mail, MapPin, Phone } from 'lucide-react';
import type { AdminSiteSettings } from '@/features/admin/types';

interface ContactsSettingsCardProps {
  settings: AdminSiteSettings;
  onEdit: () => void;
}

export function ContactsSettingsCard({ settings, onEdit }: ContactsSettingsCardProps) {
  return (
    <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/75 shadow-[0_4px_20px_rgba(12,35,44,0.03)] flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50/90 text-[#02B0AF] shadow-2xs">
              <Award className="h-5 w-5 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight truncate">
                Կոնտակտներ և Ժամեր
              </h3>
              <p className="text-[11.5px] font-medium text-slate-400 truncate">
                Հեռախոս, հասցե և աշխատանքային գրաֆիկ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Խմբագրել</span>
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Phone className="h-4 w-4 text-[#02B0AF] shrink-0" />
              <span className="text-xs font-semibold text-slate-500">Հեռախոս</span>
            </div>
            <span className="text-xs font-black text-[#112327] truncate">
              {settings.phoneDisplay}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Mail className="h-4 w-4 text-[#02B0AF] shrink-0" />
              <span className="text-xs font-semibold text-slate-500">Էլ. փոստ</span>
            </div>
            <span className="text-xs font-black text-[#112327] truncate">{settings.email}</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="h-4 w-4 text-[#02B0AF] shrink-0" />
              <span className="text-xs font-semibold text-slate-500">Հասցե</span>
            </div>
            <span className="text-xs font-bold text-[#112327] truncate">{settings.address}</span>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#112327] mb-2">
              <Clock className="h-3.5 w-3.5 text-[#02B0AF]" />
              <span>Աշխատանքային ժամեր</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-xl bg-white p-2 border border-slate-100 text-center">
                <div className="font-semibold text-slate-400">Երկ – Ուրբ</div>
                <div className="font-extrabold text-[#112327] mt-0.5">
                  {settings.hoursWeekdays}
                </div>
              </div>
              <div className="rounded-xl bg-white p-2 border border-slate-100 text-center">
                <div className="font-semibold text-slate-400">Շաբաթ</div>
                <div className="font-extrabold text-[#02B0AF] mt-0.5">
                  {settings.hoursSaturday}
                </div>
              </div>
              <div className="rounded-xl bg-white p-2 border border-slate-100 text-center">
                <div className="font-semibold text-slate-400">Կիրակի</div>
                <div className="font-bold text-slate-500 mt-0.5">{settings.hoursSunday}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
