"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import ToggleSwitch from "../shared/toggle-switch.client";

interface GeneralNotificationsCardProps {
    t: any;
    saving: boolean;
    saved: boolean;
    notifyOnSuccess: boolean;
    sendLicenseKeyEmail: boolean;
    sendDigitalFileEmail: boolean;
    notifyOnSubscriptionPlanChanged: boolean;
    notifyOnSubscriptionSetToCancel: boolean;
    notifyOnSubscriptionCancelled: boolean;
    notifyOnRefundSuccessful: boolean;
    notifyOnPaymentFailed: boolean;
    notifyOnSubscriptionRenewalFailed: boolean;
    notifyOnSubscriptionTrialEnding: boolean;
    notifyOnSubscriptionPaused: boolean;
    updateNotification: (key: string, value: boolean) => void;
    isCustomerEmailsExpanded: boolean;
    setIsCustomerEmailsExpanded: (val: boolean) => void;
}

export default function GeneralNotificationsCard({
    t,
    saving,
    saved,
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
    isCustomerEmailsExpanded,
    setIsCustomerEmailsExpanded,
}: GeneralNotificationsCardProps) {
    return (
        <div className="border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div
                onClick={() => setIsCustomerEmailsExpanded(!isCustomerEmailsExpanded)}
                className="px-6 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between cursor-pointer hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all select-none"
            >
                <div className="flex items-center gap-3">
                    <h2 className="text-zinc-800 dark:text-zinc-200 text-sm font-semibold">
                        {t('cardTitle')}
                    </h2>
                    {saving ? (
                        <span className="text-xs text-zinc-400 animate-pulse">{t('saving')}</span>
                    ) : saved ? (
                        <span className="text-xs text-emerald-500 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> {t('saved')}
                        </span>
                    ) : null}
                </div>
                <div className="flex items-center gap-2">
                    {isCustomerEmailsExpanded ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                </div>
            </div>

            <AnimatePresence initial={false}>
                {isCustomerEmailsExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden bg-transparent"
                    >
                        <div className="divide-y divide-zinc-200 dark:divide-white/10 bg-transparent">
                            {/* Notify On Success Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('successNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('successNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-success-switch"
                                    checked={notifyOnSuccess}
                                    onChange={(val) => updateNotification("notifyOnSuccess", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Send License Key Email Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('licenseNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('licenseNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="send-license-key-email-switch"
                                    checked={sendLicenseKeyEmail}
                                    onChange={(val) => updateNotification("sendLicenseKeyEmail", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Send Digital File Email Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('fileNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('fileNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="send-digital-file-email-switch"
                                    checked={sendDigitalFileEmail}
                                    onChange={(val) => updateNotification("sendDigitalFileEmail", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Plan Changed Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('planChangedNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('planChangedNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-plan-changed-switch"
                                    checked={notifyOnSubscriptionPlanChanged}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionPlanChanged", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Set to Cancel Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('setToCancelNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('setToCancelNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-set-to-cancel-switch"
                                    checked={notifyOnSubscriptionSetToCancel}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionSetToCancel", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Cancelled Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('cancelledNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('cancelledNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-cancelled-switch"
                                    checked={notifyOnSubscriptionCancelled}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionCancelled", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Refund Successful Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('refundSuccessfulNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('refundSuccessfulNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-refund-successful-switch"
                                    checked={notifyOnRefundSuccessful}
                                    onChange={(val) => updateNotification("notifyOnRefundSuccessful", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Payment Failed Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('paymentFailedNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('paymentFailedNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-payment-failed-switch"
                                    checked={notifyOnPaymentFailed}
                                    onChange={(val) => updateNotification("notifyOnPaymentFailed", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Renewal Failed Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('renewalFailedNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('renewalFailedNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-renewal-failed-switch"
                                    checked={notifyOnSubscriptionRenewalFailed}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionRenewalFailed", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Trial Ending Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('trialEndingNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('trialEndingNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-trial-ending-switch"
                                    checked={notifyOnSubscriptionTrialEnding}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionTrialEnding", val)}
                                    disabled={saving}
                                />
                            </div>

                            {/* Subscription Paused Toggle */}
                            <div className="py-3.5 px-6 flex items-center justify-between gap-4 hover:bg-zinc-550/20 dark:hover:bg-white/[0.01] transition-all">
                                <div className="space-y-0.5 text-left">
                                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t('subscriptionPausedNotify')}</h3>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">{t('subscriptionPausedNotifyHint')}</p>
                                </div>
                                <ToggleSwitch
                                    id="notify-on-subscription-paused-switch"
                                    checked={notifyOnSubscriptionPaused}
                                    onChange={(val) => updateNotification("notifyOnSubscriptionPaused", val)}
                                    disabled={saving}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
