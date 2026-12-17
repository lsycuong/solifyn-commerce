"use client";

import { Settings, Trash } from "lucide-react";
import { Section } from "./product-section-wrapper.client";

interface AdvancedSettingsSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  onTaxToggle: () => void;
  onPayToggle: () => void;
  t: any;
}

export function AdvancedSettingsSection({
  form,
  setForm,
  isOpen,
  onToggle,
  onTaxToggle,
  onPayToggle,
  t
}: AdvancedSettingsSectionProps) {
  return (
    <Section
      id="advanced"
      title={t('sections.advanced')}
      description={t('sections.advancedDesc')}
      icon={<Settings className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
      isLast={true}
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 gap-10">
          {form.pricingType === "SINGLE_PAYMENT" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.payWhatYouWant')}</label>
                <div
                  onClick={onPayToggle}
                  className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${form.payWhatYouWant ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 transition-all ${form.payWhatYouWant ? "left-7" : "left-1"}`} />
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.payWhatYouWantDesc')}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.showOnStorefront')}</label>
              <div
                onClick={() => setForm({ ...form, isListed: !form.isListed })}
                className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${form.isListed ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 transition-all ${form.isListed ? "left-7" : "left-1"}`} />
              </div>
            </div>
            <p className="text-zinc-600 dark:text-zinc-300">{t('fields.showOnStorefrontDesc')}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.taxInclusive')}</label>
              <div
                onClick={onTaxToggle}
                className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${form.isTaxInclusive ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 transition-all ${form.isTaxInclusive ? "left-7" : "left-1"}`} />
              </div>
            </div>
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.taxInclusiveDesc')}</p>
          </div>

          <div className="space-y-4 ">
            <div className="flex flex-col gap-2">
              <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.stockQuantity')}</label>
              <input
                type="number"
                placeholder={t('fields.unlimited')}
                value={form.stock === null || form.stock === undefined ? '' : form.stock}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : parseInt(e.target.value);
                  setForm({ ...form, stock: val });
                }}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200"
              />
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.stockQuantityDesc')}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.statementDescriptor')}</label>
              <input
                type="text"
                maxLength={22}
                placeholder="e.g. SOLIFYN"
                value={form.statementDescriptor || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^a-zA-Z0-9 ]/g, "").toUpperCase();
                  setForm({ ...form, statementDescriptor: val });
                }}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 "
              />
              <p className="text-zinc-600 dark:text-zinc-300">
                {t('fields.statementDescriptorDesc')}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-zinc-950 dark:text-zinc-200 ">{t('fields.metadata')}</label>
          <div className="space-y-3 mt-3">
            {form.metadata.map((item: any, idx: number) => (
              <div key={idx} className="flex gap-3">
                <input
                  placeholder={t('fields.metadataKey')}
                  value={item.key}
                  onChange={(e) => {
                    const newMeta = [...form.metadata];
                    newMeta[idx].key = e.target.value;
                    setForm({ ...form, metadata: newMeta });
                  }}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200"
                />
                <input
                  placeholder={t('fields.metadataValue')}
                  value={item.value}
                  onChange={(e) => {
                    const newMeta = [...form.metadata];
                    newMeta[idx].value = e.target.value;
                    setForm({ ...form, metadata: newMeta });
                  }}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    setForm({ ...form, metadata: form.metadata.filter((_: any, i: number) => i !== idx) });
                  }}
                  className="px-3 py-2 text-zinc-400 bg-zinc-100 dark:bg-zinc-800 hover:opacity-70 hover:text-red-500 rounded-lg transition-colors"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setForm({ ...form, metadata: [...form.metadata, { key: "", value: "" }] })}
              className=" text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 w-full justify-center transition-all"
            >
              {t('fields.addMetadata')}
            </button>
          </div>
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.metadataDesc')}</p>
        </div>
      </div>
    </Section>
  );
}

