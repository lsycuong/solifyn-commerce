"use client";

import { Info, Layers, ChevronDown, Camera, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CollectionDetailsSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  t: any;
  fileInputRef: any;
  handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploading: boolean;
  errors?: Record<string, string>;
}

export function CollectionDetailsSection({
  form,
  setForm,
  isOpen,
  onToggle,
  t,
  fileInputRef,
  handleUpload,
  uploading,
  errors = {}
}: CollectionDetailsSectionProps) {
  return (
    <section className="border-b border-zinc-200 dark:border-zinc-800 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-5 flex items-center justify-between hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors group text-left"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-900 dark:text-zinc-200 group-hover:scale-110 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">
              {t('sections.details')}
            </h3>
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
              {t('fields.basicInfo')}
            </p>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-8 pt-2 space-y-6">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className=" text-zinc-700 dark:text-zinc-300 ml-1 tracking-wide">
                    {t('fields.name')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t('fields.namePlaceholder')}
                    className={`w-full px-4 mt-2 py-2.5 bg-transparent border ${errors.name ? 'border-red-500 dark:border-red-500/50' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 `}
                  />
                  {errors.name && (
                    <p className="text-red-500 mt-1 ml-1">{errors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Image Section */}
                  <div className="space-y-2">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1 tracking-wide">
                      {t('fields.image')}
                    </label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="relative mt-2 aspect-video md:aspect-[4/3] rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden bg-zinc-50/50 dark:bg-zinc-900/20 group"
                    >
                      <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
                      {form.imageUrl ? (
                        <>
                          <img
                            src={form.imageUrl.startsWith('http') ? form.imageUrl : (() => {
                              const isLive = typeof window !== 'undefined' ? !document.cookie.includes('solifyn_is_live=false') : true;
                              const apiBase = isLive
                                ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
                                : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
                              return `${apiBase}${form.imageUrl}`;
                            })()}
                            alt="Collection"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Camera className="w-6 h-6 text-zinc-200" />
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-zinc-400">
                          <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                            <Camera className="w-5 h-5" />
                          </div>
                          <div className="text-center px-2">
                            <span className=" block text-zinc-900 dark:text-zinc-200">
                              {t('actions.uploadImage')}
                            </span>
                          </div>
                        </div>
                      )}
                      {uploading && (
                        <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center">
                          <RefreshCw className="w-5 h-5 animate-spin text-zinc-900 dark:text-zinc-200" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description Section */}
                  <div className="md:col-span-2 space-y-2">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1 tracking-wide">
                      {t('fields.description')}
                    </label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder={t('fields.descriptionPlaceholder')}
                      className="w-full px-4 mt-2 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  resize-none h-[calc(100%-28px)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
