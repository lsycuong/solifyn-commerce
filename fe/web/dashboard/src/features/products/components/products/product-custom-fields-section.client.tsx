"use client";

import { Plus, Trash2, GripVertical, Settings2 } from "lucide-react";
import { Section } from "./product-section-wrapper.client";

interface CustomField {
  id: string;
  field_type: "text";
  name: string;
  placeholder: string;
  required: boolean;
  order: number;
}

interface CustomFieldsSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  t: any;
}

export function CustomFieldsSection({
  form,
  setForm,
  isOpen,
  onToggle,
  t
}: CustomFieldsSectionProps) {
  const customFields: CustomField[] = form.customFields || [];

  const addField = () => {
    const newField: CustomField = {
      id: crypto.randomUUID(),
      field_type: "text",
      name: "",
      placeholder: "",
      required: false,
      order: customFields.length
    };
    setForm({ ...form, customFields: [...customFields, newField] });
  };

  const removeField = (id: string) => {
    setForm({
      ...form,
      customFields: customFields.filter((f) => f.id !== id)
    });
  };

  const updateField = (id: string, updates: Partial<CustomField>) => {
    setForm({
      ...form,
      customFields: customFields.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      )
    });
  };

  return (
    <Section
      id="custom-fields"
      title={t('customFields.title')}
      description={t('customFields.description')}
      icon={<Settings2 className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-6">
        {customFields.length === 0 ? (
          <div onClick={addField} className="cursor-pointer text-center py-8 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('customFields.noFields')}</p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2  text-zinc-900 dark:text-zinc-200 hover:opacity-70 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              {t('customFields.addFirstField')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {customFields.sort((a, b) => a.order - b.order).map((field, index) => (
              <div
                key={field.id}
                className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-zinc-400 cursor-move" />
                    <span className="text-xs   text-zinc-400">
                      {t('customFields.fieldLabel', { index: index + 1 })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeField(field.id)}
                    className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1">
                      {t('customFields.fieldName')}
                    </label>
                    <input
                      type="text"
                      placeholder={t('customFields.fieldNamePlaceholder')}
                      value={field.name}
                      onChange={(e) => updateField(field.id, { name: e.target.value })}
                      className={`w-full px-3 py-2 mt-2 border ${field.name && customFields.some(f => f.id !== field.id && f.name.trim().toLowerCase() === field.name.trim().toLowerCase())
                        ? 'border-red-500 ring-1 ring-red-500'
                        : 'border-zinc-200 dark:border-zinc-800'
                        } rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200`}
                    />
                    {field.name && customFields.some(f => f.id !== field.id && f.name.trim().toLowerCase() === field.name.trim().toLowerCase()) && (
                      <p className="text-red-500 ml-1">{t('customFields.fieldNameError')}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1">
                      {t('customFields.placeholderLabel')}
                    </label>
                    <input
                      type="text"
                      placeholder={t('customFields.placeholderInput')}
                      value={field.placeholder}
                      onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                      className="w-full px-3 py-2 mt-2 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative inline-flex items-center">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(field.id, { required: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-zinc-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:after:bg-zinc-400 after:border-zinc-300 dark:after:border-zinc-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-900 dark:peer-checked:bg-zinc-100 dark:peer-checked:after:bg-zinc-900"></div>
                    </div>
                    <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">
                      {t('customFields.requiredField')}
                    </span>
                  </label>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addField}
              className="w-full py-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-center gap-2  text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all"
            >
              <Plus className="w-4 h-4" />
              {t('customFields.addAnotherField')}
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}
