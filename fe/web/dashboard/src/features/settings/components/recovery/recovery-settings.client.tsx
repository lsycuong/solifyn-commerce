"use client";

import { ShieldAlert } from "lucide-react";
import SettingsTabs from "../shared/settings-tabs.client";
import { Toast } from "@/components/ui/Toast";
import { useRecoverySettings } from "../../hooks/use-recovery-settings";
import RecoveryCard from "./recovery-card.client";
import EditTemplateModal from "./edit-template-modal.client";

interface RecoverySettingsClientProps {
    locale: string;
    initialData: {
        user: any;
    };
}

export default function RecoverySettingsClient({ locale }: RecoverySettingsClientProps) {
    const {
        t,
        toast,
        setToast,
        isViewer,
        settingsQuery,
        emailsQuery,
        selectedTemplate,
        setSelectedTemplate,
        expandedGroups,
        setExpandedGroups,
        abandonedCartOpen,
        setAbandonedCartOpen,
        dunningOpen,
        setDunningOpen,
        updateSettingsMutation,
        updateTemplateMutation,
        register,
        handleSubmit,
        setValue,
        isActiveValue,
        errors,
        onSaveTemplate,
    } = useRecoverySettings();

    const abandonedGroups = [
        { triggerType: "PAYMENT_FAILED", labelKey: "emailsFailed" },
        { triggerType: "CHECKOUT_INCOMPLETE", labelKey: "emailsIncomplete" },
    ];

    const dunningGroups = [
        { triggerType: "SUBSCRIPTION_ON_HOLD", labelKey: "emailsHold" },
        { triggerType: "SUBSCRIPTION_CANCELLED", labelKey: "emailsCancelled" },
    ];

    return (
        <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
            {/* Header */}
            <div className="flex flex-col gap-6">
                <SettingsTabs />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-xl text-zinc-900 dark:text-zinc-200 tracking-tighter">
                            {t('title')}
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-300">
                            {t('subtitle')}
                        </p>
                    </div>
                </div>
            </div>

            <div className="w-full space-y-6">
                {/* Viewer Mode Banner */}
                {isViewer && (
                    <div className="p-4 border border-amber-500/20 bg-amber-500/5 rounded-xl flex items-center gap-3 text-amber-600 dark:text-amber-400">
                        <ShieldAlert className="w-5 h-5 shrink-0" />
                        <span className=" ">{t('roleWarning')}</span>
                    </div>
                )}

                {/* Abandoned Cart Settings Card */}
                <RecoveryCard
                    title={t('abandonedCartTitle')}
                    description={t('abandonedCartDesc')}
                    enabledKey="abandonedCartEnabled"
                    isOpen={abandonedCartOpen}
                    setIsOpen={setAbandonedCartOpen}
                    settingsQuery={settingsQuery}
                    updateSettingsMutation={updateSettingsMutation}
                    isViewer={isViewer}
                    t={t}
                    emailsQuery={emailsQuery}
                    expandedGroups={expandedGroups}
                    setExpandedGroups={setExpandedGroups}
                    setSelectedTemplate={setSelectedTemplate}
                    updateTemplateMutation={updateTemplateMutation}
                    groups={abandonedGroups}
                />

                {/* Dunning Settings Card */}
                <RecoveryCard
                    title={t('dunningTitle')}
                    description={t('dunningDesc')}
                    enabledKey="dunningEnabled"
                    isOpen={dunningOpen}
                    setIsOpen={setDunningOpen}
                    settingsQuery={settingsQuery}
                    updateSettingsMutation={updateSettingsMutation}
                    isViewer={isViewer}
                    t={t}
                    emailsQuery={emailsQuery}
                    expandedGroups={expandedGroups}
                    setExpandedGroups={setExpandedGroups}
                    setSelectedTemplate={setSelectedTemplate}
                    updateTemplateMutation={updateTemplateMutation}
                    groups={dunningGroups}
                />
            </div>

            {/* Slide Modal for Editing Templates */}
            <EditTemplateModal
                selectedTemplate={selectedTemplate}
                setSelectedTemplate={setSelectedTemplate}
                t={t}
                isViewer={isViewer}
                register={register}
                handleSubmit={handleSubmit}
                setValue={setValue}
                isActiveValue={isActiveValue}
                errors={errors}
                onSaveTemplate={onSaveTemplate}
                updateTemplateMutation={updateTemplateMutation}
            />

            {/* Toast Alerts */}
            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </div>
    );
}
