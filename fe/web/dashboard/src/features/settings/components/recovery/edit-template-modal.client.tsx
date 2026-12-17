"use client";

import { SideModal } from "@/components/ui/SideModal";
import ToggleSwitch from "../shared/toggle-switch.client";
import { RefreshCw } from "lucide-react";
import { TemplateData } from "../../hooks/use-recovery-settings";
import TemplateFormFields from "./template-form-fields.client";

interface EditTemplateModalProps {
    selectedTemplate: TemplateData | null;
    setSelectedTemplate: (val: TemplateData | null) => void;
    t: any;
    isViewer: boolean;
    register: any;
    handleSubmit: any;
    setValue: any;
    isActiveValue: boolean;
    errors: any;
    onSaveTemplate: (formData: any) => void;
    updateTemplateMutation: any;
}

export default function EditTemplateModal({
    selectedTemplate,
    setSelectedTemplate,
    t,
    isViewer,
    register,
    handleSubmit,
    setValue,
    isActiveValue,
    errors,
    onSaveTemplate,
    updateTemplateMutation,
}: EditTemplateModalProps) {
    return (
        <SideModal
            isOpen={!!selectedTemplate}
            onClose={() => setSelectedTemplate(null)}
            title={t('editTitle')}
            description={t('editSubtitle')}
            maxWidth="max-w-xl"
        >
            {selectedTemplate && (
                <form onSubmit={handleSubmit(onSaveTemplate)} className="flex flex-col h-full justify-between space-y-6">
                    <div className="space-y-5">
                        {/* Active Toggle Switch */}
                        <div className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800/70 pb-4">
                            <span className="  text-zinc-700 dark:text-zinc-300">
                                {t('templateActive')}
                            </span>
                            <ToggleSwitch
                                id="template-active-switch"
                                checked={isActiveValue ?? false}
                                onChange={(val) => setValue('isActive', val)}
                                disabled={isViewer}
                            />
                        </div>

                        {/* Modular Form Fields */}
                        <TemplateFormFields
                            register={register}
                            isViewer={isViewer}
                            t={t}
                            errors={errors}
                        />
                    </div>

                    {/* Form Action Button */}
                    <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
                        {!isViewer ? (
                            <button
                                type="submit"
                                disabled={updateTemplateMutation.isPending}
                                className="w-full px-4 py-3 rounded-lg bg-zinc-950 dark:bg-zinc-50 text-zinc-200 dark:text-zinc-950   hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {updateTemplateMutation.isPending ? (
                                    <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving...</>
                                ) : (
                                    t('saveEmailBtn') || 'Save Email'
                                )}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setSelectedTemplate(null)}
                                className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-white/10  text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all cursor-pointer text-center"
                            >
                                {t('cancel') || 'Cancel'}
                            </button>
                        )}
                    </div>
                </form>
            )}
        </SideModal>
    );
}
