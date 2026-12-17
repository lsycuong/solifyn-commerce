"use client";

import { ShieldAlert } from "lucide-react";
import SettingsTabs from "../shared/settings-tabs.client";
import { Toast } from "@/components/ui/Toast";
import { useCommunicationSettings } from "../../hooks/use-communication-settings";
import GeneralNotificationsCard from "./general-notifications-card.client";
import NotificationEmailsCard from "./notification-emails-card.client";
import AddEmailModal from "./add-email-modal.client";
import RemoveEmailModal from "./remove-email-modal.client";
import { CommunicationSettingsInitialData } from "../../types";

interface CommunicationSettingsClientProps {
    locale: string;
    initialData: CommunicationSettingsInitialData;
}

export default function CommunicationSettingsClient({ locale, initialData }: CommunicationSettingsClientProps) {
    const {
        t,
        saving,
        saved,
        error,
        notifyOnSuccess,
        sendLicenseKeyEmail,
        sendDigitalFileEmail,
        notifyOnSubscriptionPlanChanged,
        notifyOnSubscriptionSetToCancel,
        notifyOnSubscriptionCancelled,
        notifyOnRefundSuccessful,
        notifyOnPaymentFailed,
        notifyOnSubscriptionRenewalFailed,
        notifyOnSubscriptionTrialEnding,
        notifyOnSubscriptionPaused,
        updateNotification,
        isViewer,
        showAddModal,
        setShowAddModal,
        emailToRemove,
        setEmailToRemove,
        expandedEmailId,
        setExpandedEmailId,
        expandedCategoryKey,
        setExpandedCategoryKey,
        toast,
        setToast,
        isCustomerEmailsExpanded,
        setIsCustomerEmailsExpanded,
        updatingPrefs,
        notifEmailsQuery,
        register,
        handleSubmit,
        reset,
        errors,
        onAddEmail,
        removeMutation,
        togglePreference,
        toggleAllForEmail,
        toggleCategory,
    } = useCommunicationSettings(initialData.user);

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
                {/* Error Banner */}
                {error && (
                    <div className="p-4 border border-red-500/20 bg-red-500/5 rounded-xl flex items-center gap-3 text-red-500">
                        <ShieldAlert className="w-5 h-5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Main Settings Card */}
                <GeneralNotificationsCard
                    t={t}
                    saving={saving}
                    saved={saved}
                    notifyOnSuccess={notifyOnSuccess}
                    sendLicenseKeyEmail={sendLicenseKeyEmail}
                    sendDigitalFileEmail={sendDigitalFileEmail}
                    notifyOnSubscriptionPlanChanged={notifyOnSubscriptionPlanChanged}
                    notifyOnSubscriptionSetToCancel={notifyOnSubscriptionSetToCancel}
                    notifyOnSubscriptionCancelled={notifyOnSubscriptionCancelled}
                    notifyOnRefundSuccessful={notifyOnRefundSuccessful}
                    notifyOnPaymentFailed={notifyOnPaymentFailed}
                    notifyOnSubscriptionRenewalFailed={notifyOnSubscriptionRenewalFailed}
                    notifyOnSubscriptionTrialEnding={notifyOnSubscriptionTrialEnding}
                    notifyOnSubscriptionPaused={notifyOnSubscriptionPaused}
                    updateNotification={updateNotification}
                    isCustomerEmailsExpanded={isCustomerEmailsExpanded}
                    setIsCustomerEmailsExpanded={setIsCustomerEmailsExpanded}
                />

                {/* Your Emails Card */}
                <NotificationEmailsCard
                    t={t}
                    isViewer={isViewer}
                    notifEmailsQuery={notifEmailsQuery}
                    setEmailToRemove={setEmailToRemove}
                    expandedEmailId={expandedEmailId}
                    setExpandedEmailId={setExpandedEmailId}
                    expandedCategoryKey={expandedCategoryKey}
                    setExpandedCategoryKey={setExpandedCategoryKey}
                    updatingPrefs={updatingPrefs}
                    togglePreference={togglePreference}
                    toggleAllForEmail={toggleAllForEmail}
                    toggleCategory={toggleCategory}
                    resetForm={reset}
                    setShowAddModal={setShowAddModal}
                />
            </div>

            {/* Add Email Modal */}
            <AddEmailModal
                showAddModal={showAddModal}
                setShowAddModal={setShowAddModal}
                t={t}
                register={register}
                handleSubmit={handleSubmit}
                reset={reset}
                errors={errors}
                onAddEmail={onAddEmail}
            />

            {/* Remove Email Modal */}
            <RemoveEmailModal
                emailToRemove={emailToRemove}
                setEmailToRemove={setEmailToRemove}
                t={t}
                removeMutation={removeMutation}
            />

            {/* Toast Notification */}
            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </div>
    );
}
