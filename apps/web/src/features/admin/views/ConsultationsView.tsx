import { useState } from 'react';
import { Edit3, ExternalLink, Play, Trash2 } from 'lucide-react';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';

const consult1 = DEFAULT_MEDIA_URLS.consultations.consult1;
import {
  DEFAULT_YOUTUBE_URL,
  extractYouTubeId,
  safeExternalUrl,
  safeThumbnailUrl,
} from '@/data/consultations';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import { AdminInput } from '@/features/admin/components/ui/AdminFormField';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { ENTITY_LIMITS } from '@/features/admin/constants/fieldLimits';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminConsultationItem } from '@/features/admin/types';

export function ConsultationsView() {
  const { consultations, searchQuery, saveConsultation, deleteConsultation } = useAdminStore();
  const [editing, setEditing] = useState<AdminConsultationItem | null>(null);

  const filtered = consultations.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.patientName.toLowerCase().includes(q) ||
      c.diagnosis.toLowerCase().includes(q)
    );
  });

  const handleOpenNew = () => {
    setEditing({
      id: `consult-${Date.now()}`,
      title: '',
      patientName: '',
      diagnosis: '',
      duration: '04:30',
      youtubeUrl: DEFAULT_YOUTUBE_URL,
      youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
      thumbnail: consult1,
      heightClass: 'h-[360px] sm:h-[420px]',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    saveConsultation({
      ...editing,
      youtubeUrl: safeExternalUrl(editing.youtubeUrl, DEFAULT_YOUTUBE_URL),
      youtubeId: extractYouTubeId(editing.youtubeUrl || editing.youtubeId),
      thumbnail: safeThumbnailUrl(editing.thumbnail, consult1),
    });
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="Իրական խորհրդատվություններ (YouTube)"
        subtitle="Կառավարեք վիդեո քեյսերը, YouTube հղումները և պացիենտների ախտորոշումները"
        count={consultations.length}
        actionLabel="Ավելացնել վիդեո"
        onAction={handleOpenNew}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="group rounded-[24px] bg-white overflow-hidden border border-slate-200/75 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                <img
                  src={safeThumbnailUrl(item.thumbnail, consult1)}
                  alt={item.title}
                  className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <AdminBadge
                    label={item.diagnosis}
                    tone="teal"
                    className="bg-[#02B0AF] text-white border-none"
                  />
                </div>
                <span className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {item.duration}
                </span>
                <a
                  href={safeExternalUrl(item.youtubeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-lg hover:scale-105 transition-transform"
                >
                  <Play className="h-4 w-4 fill-current translate-x-0.5" />
                </a>
                <div className="absolute bottom-3 left-3 right-14">
                  <div className="text-xs font-bold text-teal-200">{item.patientName}</div>
                  <div className="text-xs font-extrabold text-white line-clamp-1">{item.title}</div>
                </div>
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold text-slate-400 truncate">
                  YouTube ID: <span className="font-bold text-slate-600">{item.youtubeId}</span>
                </div>
              </div>
            </div>

            <div className="px-4 pb-4 flex flex-wrap items-center justify-between gap-2">
              <a
                href={safeExternalUrl(item.youtubeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#02B0AF] hover:underline"
              >
                <span>Դիտել YouTube-ում</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Խմբագրել</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteConsultation(item.id)}
                  aria-label="Ջնջել"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={Boolean(editing)}
        title="Վիդեո խորհրդատվության խմբագրում"
        subtitle="Տեղադրեք YouTube հղումը կամ 11-նիշանոց ID-ն"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-3.5">
            <AdminInput
              label="Վերնագիր"
              value={editing.title}
              maxLength={ENTITY_LIMITS.consultation.title}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  title: e.target.value.slice(0, ENTITY_LIMITS.consultation.title),
                })
              }
              required
            />
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <AdminInput
                label="Պացիենտի անուն"
                value={editing.patientName}
                maxLength={ENTITY_LIMITS.consultation.patientName}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    patientName: e.target.value.slice(0, ENTITY_LIMITS.consultation.patientName),
                  })
                }
                required
              />
              <AdminInput
                label="Ախտորոշում"
                value={editing.diagnosis}
                maxLength={ENTITY_LIMITS.consultation.diagnosis}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    diagnosis: e.target.value.slice(0, ENTITY_LIMITS.consultation.diagnosis),
                  })
                }
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <AdminInput
                  label="YouTube Հղում (URL)"
                  value={editing.youtubeUrl}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      youtubeUrl: e.target.value,
                      youtubeId: extractYouTubeId(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <AdminInput
                label="Տևողություն"
                value={editing.duration}
                maxLength={ENTITY_LIMITS.consultation.duration}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    duration: e.target.value.slice(0, ENTITY_LIMITS.consultation.duration),
                  })
                }
              />
            </div>
            <AdminInput
              label="Նկարի հղում (Thumbnail URL)"
              value={editing.thumbnail}
              onChange={(e) => setEditing({ ...editing, thumbnail: e.target.value })}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 cursor-pointer"
            >
              Պահպանել վիդեոն
            </button>
          </form>
        )}
      </AdminModal>
    </div>
  );
}
