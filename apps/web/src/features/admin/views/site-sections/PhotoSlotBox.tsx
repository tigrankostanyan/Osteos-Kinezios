import { useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import type { SiteMediaSlot } from '@/features/admin/context/AdminStoreContext';

export interface PhotoSlotBoxProps {
  src: string;
  slot: SiteMediaSlot;
  label: string;
  className?: string;
  imgClassName?: string;
  compact?: boolean;
  onUpload: (slot: SiteMediaSlot, file: File) => Promise<void>;
  uploadingSlot: SiteMediaSlot | null;
}

export function PhotoSlotBox({
  src,
  slot,
  label,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  compact = false,
  onUpload,
  uploadingSlot,
}: PhotoSlotBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isUploading = uploadingSlot === slot;

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (file) void onUpload(slot, file);
      }}
    />
  );

  if (compact) {
    return (
      <div className="relative shrink-0">
        {fileInput}
        <div
          onClick={() => !isUploading && inputRef.current?.click()}
          className={`relative overflow-hidden cursor-pointer ${className}`}
        >
          <img src={src} alt={label} className={imgClassName} />
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0c232c]/45 text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
        </div>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          title={`Փոխել՝ ${label}`}
          aria-label={`Փոխել՝ ${label}`}
          className="absolute -bottom-1.5 -right-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-md ring-2 ring-white hover:bg-[#019897] transition-colors cursor-pointer"
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Camera className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => !isUploading && inputRef.current?.click()}
      className={`group relative overflow-hidden cursor-pointer ${className}`}
    >
      {fileInput}
      <img src={src} alt={label} className={imgClassName} />
      {isUploading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5 bg-[#0c232c]/45 text-white">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
            Վերբեռնվում է...
          </span>
        </div>
      )}
      <button
        type="button"
        disabled={isUploading}
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#02B0AF] px-3 py-1.5 text-[11px] font-bold text-white shadow-md hover:bg-[#019897] transition-colors cursor-pointer z-10"
      >
        {isUploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Camera className="h-3.5 w-3.5" />
        )}
        <span>{isUploading ? 'Վերբեռնվում է...' : 'Փոխել նկարը'}</span>
      </button>
    </div>
  );
}
