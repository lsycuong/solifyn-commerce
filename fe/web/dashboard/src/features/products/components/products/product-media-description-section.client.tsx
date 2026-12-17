"use client";

import { Sparkles, UploadCloud, Loader2 } from "lucide-react";
import { Section } from "./product-section-wrapper.client";

interface MediaDescriptionSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploading: boolean;
  errors: Record<string, string>;
  t: any;
}

export function MediaDescriptionSection({
  form,
  setForm,
  isOpen,
  onToggle,
  fileInputRef,
  handleImageUpload,
  uploading,
  errors,
  t
}: MediaDescriptionSectionProps) {
  return (
    <Section
      id="media"
      title={t('sections.media')}
      description={t('sections.mediaDesc')}
      icon={<Sparkles className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-8 grid gap-8 grid-cols-1 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.description')}</label>
          <textarea
            rows={4}
            placeholder={t('fields.descriptionPlaceholder')}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full min-h-[185px] px-3 py-2.5 mt-1.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 "
          />
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1">{t('fields.descriptionDesc')}</p>
        </div>

        <div className="space-y-4" id="error-imageUrl">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.image')}</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`relative mt-1 group cursor-pointer border-2 border-dashed ${errors.imageUrl ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} hover:border-zinc-400 dark:hover:border-zinc-600 rounded-xl p-6 transition-all bg-zinc-50/30 dark:bg-zinc-900/10`}
          >
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

            {form.imageUrl ? (
              <div className="relative  aspect-video w-full max-w-md mx-auto rounded-xl overflow-hidden">
                <img
                  src={form.imageUrl.startsWith('http') ? form.imageUrl : (() => {
                    const isLive = typeof window !== 'undefined' ? !document.cookie.includes('solifyn_is_live=false') : true;
                    const apiBase = isLive
                      ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
                      : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
                    return `${apiBase}${form.imageUrl}`;
                  })()}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-xs text-zinc-200 ">{t('fields.clickToChange')}</p>
                </div>
                {uploading && (
                  <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-zinc-900 animate-spin" />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center text-center py-4">
                <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center  mb-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">
                  {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                </div>
                <h3 className=" text-zinc-900 dark:text-zinc-200 mb-1">{t('fields.clickToUpload')}</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 ">{t('fields.imageSpecs')}</p>
              </div>
            )}
          </div>
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1">{t('fields.imageDesc')}</p>
        </div>
      </div>
    </Section>
  );
}
