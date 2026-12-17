"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Loader2, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

interface CustomField {
  id: string;
  field_type: string;
  name: string;
  placeholder: string;
  required: boolean;
  order: number;
}

interface CustomFieldsModalProps {
  fields: CustomField[];
  onComplete: (responses: Record<string, any>) => void;
  loading?: boolean;
}

export default function CustomFieldsModal({
  fields,
  onComplete,
  loading = false
}: CustomFieldsModalProps) {
  const t = useTranslations('checkout');
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isClosing, setIsClosing] = useState(false);

  const sortedFields = [...fields].sort((a, b) => a.order - b.order);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    sortedFields.forEach((field) => {
      if (field.required && !responses[field.name]?.trim()) {
        newErrors[field.name] = t('modal.required');
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsClosing(true);
    setTimeout(() => {
      onComplete(responses);
    }, 400);
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100 animate-in fade-in'}`}>
      <div className={`w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden transition-all duration-500 ${isClosing ? 'scale-95 opacity-0 translate-y-8' : 'animate-in zoom-in-95'}`}>
        <div className="p-5">
          <h2 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">{t('modal.title')}</h2>
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">{t('modal.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 pt-0 space-y-6">
          <div className="space-y-5 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
            {sortedFields.map((field) => (
              <div key={field.id} className="space-y-2">
                <label className=" text-zinc-700 dark:text-zinc-300 ml-1">
                  {field.name} {field.required && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  placeholder={field.placeholder}
                  value={responses[field.name] || ""}
                  onChange={(e) => {
                    setResponses({ ...responses, [field.name]: e.target.value });
                    if (errors[field.name]) {
                      const newErrors = { ...errors };
                      delete newErrors[field.name];
                      setErrors(newErrors);
                    }
                  }}
                  className={`w-full mt-2 px-4 h-[40px] bg-zinc-50 dark:bg-zinc-900 border ${errors[field.name] ? "border-red-500" : "border-zinc-200 dark:border-zinc-800"
                    } rounded-lg focus:ring-2 focus:ring-zinc-900/5 dark:focus:ring-zinc-100/5 focus:border-zinc-900 dark:focus:border-zinc-100 outline-none transition-all placeholder:text-zinc-400`}
                />
                {errors[field.name] && (
                  <p className="text-xs text-red-500 ml-2 ">{errors[field.name]}</p>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || isClosing}
            className="w-full h-[40px] bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  text-[16px] hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-zinc-900/10 dark:shadow-none mt-4"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {t('button.continue')}
              </>
            )}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
