"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { fetchMe } from "../services/settings";
import { useUser } from "@/context/UserContext";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

export interface NotificationPreference {
    id: string;
    notificationEmailId: string;
    eventKey: string;
    enabled: boolean;
}

export interface NotificationEmail {
    id: string;
    businessId: string;
    email: string;
    isActive: boolean;
    createdAt: string;
    preferences: NotificationPreference[];
}

export function useCommunicationSettings(initialUser: any) {
    const t = useTranslations('CommunicationSettings');
    const { user, refreshUser, activeBusinessId } = useUser();
    const queryClient = useQueryClient();

    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { data: queryUser } = useQuery({
        queryKey: ['me'],
        queryFn: fetchMe,
        initialData: initialUser,
        staleTime: 60_000,
    });

    const [notifyOnSuccess, setNotifyOnSuccess] = useState(queryUser?.notifyOnSuccess ?? user?.notifyOnSuccess ?? true);
    const [sendLicenseKeyEmail, setSendLicenseKeyEmail] = useState(queryUser?.sendLicenseKeyEmail ?? user?.sendLicenseKeyEmail ?? true);
    const [sendDigitalFileEmail, setSendDigitalFileEmail] = useState(queryUser?.sendDigitalFileEmail ?? user?.sendDigitalFileEmail ?? true);
    const [notifyOnSubscriptionPlanChanged, setNotifyOnSubscriptionPlanChanged] = useState(queryUser?.notifyOnSubscriptionPlanChanged ?? user?.notifyOnSubscriptionPlanChanged ?? true);
    const [notifyOnSubscriptionSetToCancel, setNotifyOnSubscriptionSetToCancel] = useState(queryUser?.notifyOnSubscriptionSetToCancel ?? user?.notifyOnSubscriptionSetToCancel ?? true);
    const [notifyOnSubscriptionCancelled, setNotifyOnSubscriptionCancelled] = useState(queryUser?.notifyOnSubscriptionCancelled ?? user?.notifyOnSubscriptionCancelled ?? true);
    const [notifyOnRefundSuccessful, setNotifyOnRefundSuccessful] = useState(queryUser?.notifyOnRefundSuccessful ?? user?.notifyOnRefundSuccessful ?? true);
    const [notifyOnPaymentFailed, setNotifyOnPaymentFailed] = useState(queryUser?.notifyOnPaymentFailed ?? user?.notifyOnPaymentFailed ?? true);
    const [notifyOnSubscriptionRenewalFailed, setNotifyOnSubscriptionRenewalFailed] = useState(queryUser?.notifyOnSubscriptionRenewalFailed ?? user?.notifyOnSubscriptionRenewalFailed ?? true);
    const [notifyOnSubscriptionTrialEnding, setNotifyOnSubscriptionTrialEnding] = useState(queryUser?.notifyOnSubscriptionTrialEnding ?? user?.notifyOnSubscriptionTrialEnding ?? true);
    const [notifyOnSubscriptionPaused, setNotifyOnSubscriptionPaused] = useState(queryUser?.notifyOnSubscriptionPaused ?? user?.notifyOnSubscriptionPaused ?? true);

    useEffect(() => {
        const u = queryUser || user;
        if (u) {
            setNotifyOnSuccess(u.notifyOnSuccess ?? true);
            setSendLicenseKeyEmail(u.sendLicenseKeyEmail ?? true);
            setSendDigitalFileEmail(u.sendDigitalFileEmail ?? true);
            setNotifyOnSubscriptionPlanChanged(u.notifyOnSubscriptionPlanChanged ?? true);
            setNotifyOnSubscriptionSetToCancel(u.notifyOnSubscriptionSetToCancel ?? true);
            setNotifyOnSubscriptionCancelled(u.notifyOnSubscriptionCancelled ?? true);
            setNotifyOnRefundSuccessful(u.notifyOnRefundSuccessful ?? true);
            setNotifyOnPaymentFailed(u.notifyOnPaymentFailed ?? true);
            setNotifyOnSubscriptionRenewalFailed(u.notifyOnSubscriptionRenewalFailed ?? true);
            setNotifyOnSubscriptionTrialEnding(u.notifyOnSubscriptionTrialEnding ?? true);
            setNotifyOnSubscriptionPaused(u.notifyOnSubscriptionPaused ?? true);
        }
    }, [queryUser, user]);

    const updateNotification = async (key: string, value: boolean) => {
        setSaving(true);
        setError(null);
        if (key === "notifyOnSuccess") setNotifyOnSuccess(value);
        if (key === "sendLicenseKeyEmail") setSendLicenseKeyEmail(value);
        if (key === "sendDigitalFileEmail") setSendDigitalFileEmail(value);
        if (key === "notifyOnSubscriptionPlanChanged") setNotifyOnSubscriptionPlanChanged(value);
        if (key === "notifyOnSubscriptionSetToCancel") setNotifyOnSubscriptionSetToCancel(value);
        if (key === "notifyOnSubscriptionCancelled") setNotifyOnSubscriptionCancelled(value);
        if (key === "notifyOnRefundSuccessful") setNotifyOnRefundSuccessful(value);
        if (key === "notifyOnPaymentFailed") setNotifyOnPaymentFailed(value);
        if (key === "notifyOnSubscriptionRenewalFailed") setNotifyOnSubscriptionRenewalFailed(value);
        if (key === "notifyOnSubscriptionTrialEnding") setNotifyOnSubscriptionTrialEnding(value);
        if (key === "notifyOnSubscriptionPaused") setNotifyOnSubscriptionPaused(value);

        try {
            await apiFetch("/user/settings", {
                method: "PATCH",
                body: JSON.stringify({ [key]: value })
            });
            await refreshUser(true);
            queryClient.invalidateQueries({ queryKey: ['me'] });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (e: any) {
            setError(e.message || t('errorUpdate'));
            if (key === "notifyOnSuccess") setNotifyOnSuccess(!value);
            if (key === "sendLicenseKeyEmail") setSendLicenseKeyEmail(!value);
            if (key === "sendDigitalFileEmail") setSendDigitalFileEmail(!value);
            if (key === "notifyOnSubscriptionPlanChanged") setNotifyOnSubscriptionPlanChanged(!value);
            if (key === "notifyOnSubscriptionSetToCancel") setNotifyOnSubscriptionSetToCancel(!value);
            if (key === "notifyOnSubscriptionCancelled") setNotifyOnSubscriptionCancelled(!value);
            if (key === "notifyOnRefundSuccessful") setNotifyOnRefundSuccessful(!value);
            if (key === "notifyOnPaymentFailed") setNotifyOnPaymentFailed(!value);
            if (key === "notifyOnSubscriptionRenewalFailed") setNotifyOnSubscriptionRenewalFailed(!value);
            if (key === "notifyOnSubscriptionTrialEnding") setNotifyOnSubscriptionTrialEnding(!value);
            if (key === "notifyOnSubscriptionPaused") setNotifyOnSubscriptionPaused(!value);
        } finally {
            setSaving(false);
        }
    };

    // Role calculations
    const teamQuery = useQuery({
        queryKey: ['team', activeBusinessId],
        queryFn: () => apiFetch(`/business/${activeBusinessId}/team`),
        enabled: !!activeBusinessId,
        staleTime: 60_000,
    });

    const teamMembers = teamQuery.data || [];
    const activeBusiness = user?.businesses?.find(b => b.id === activeBusinessId);
    const isOwner = activeBusiness?.ownerUserId === user?.id;
    const currentMember = teamMembers.find((m: any) => m.userId === user?.id);
    const currentUserRole = isOwner ? 'owner' : (currentMember?.role || 'viewer');
    const isViewer = currentUserRole === 'viewer';

    const [showAddModal, setShowAddModal] = useState(false);
    const [emailToRemove, setEmailToRemove] = useState<NotificationEmail | null>(null);
    const [expandedEmailId, setExpandedEmailId] = useState<string | null>(null);
    const [expandedCategoryKey, setExpandedCategoryKey] = useState<Record<string, string | null>>({});
    const [toast, setToast] = useState<{ isOpen: boolean; message: string; type: 'success' | 'error' }>({
        isOpen: false,
        message: '',
        type: 'success'
    });
    const [isCustomerEmailsExpanded, setIsCustomerEmailsExpanded] = useState(true);
    const [updatingPrefs, setUpdatingPrefs] = useState<Record<string, boolean>>({});

    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        setToast({ isOpen: true, message, type });
    }, []);

    const notifEmailsQuery = useQuery<NotificationEmail[]>({
        queryKey: ['notification-emails', activeBusinessId],
        queryFn: () => apiFetch(`/business/${activeBusinessId}/notification-emails`),
        enabled: !!activeBusinessId,
        staleTime: 30_000,
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
        setError: setFormError,
    } = useForm<{ email: string }>();

    const onAddEmail = async (data: { email: string }) => {
        if (!activeBusinessId) return;
        try {
            await apiFetch(`/business/${activeBusinessId}/notification-emails`, {
                method: "POST",
                body: { email: data.email },
            });
            queryClient.invalidateQueries({ queryKey: ['notification-emails', activeBusinessId] });
            reset();
            setShowAddModal(false);
            showToast(t('addSuccess'));
        } catch (e: any) {
            const msg: string = e.message || t('addError');
            if (msg.toLowerCase().includes('already')) {
                setFormError('email', { message: t('duplicateEmail') });
            } else {
                showToast(msg, 'error');
            }
        }
    };

    const removeMutation = useMutation({
        mutationFn: (emailId: string) =>
            apiFetch(`/business/${activeBusinessId}/notification-emails/${emailId}`, { method: "DELETE" }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notification-emails', activeBusinessId] });
            setEmailToRemove(null);
            showToast(t('removeSuccess'));
        },
        onError: (e: any) => {
            showToast(e.message || t('removeError'), 'error');
            setEmailToRemove(null);
        },
    });

    const togglePreference = async (emailId: string, eventKey: string, enabled: boolean) => {
        const key = `${emailId}:${eventKey}`;
        setUpdatingPrefs(prev => ({ ...prev, [key]: true }));
        try {
            await apiFetch(`/business/${activeBusinessId}/notification-emails/${emailId}`, {
                method: "PATCH",
                body: { preferences: { [eventKey]: enabled } },
            });
            queryClient.invalidateQueries({ queryKey: ['notification-emails', activeBusinessId] });
        } catch (e: any) {
            showToast(e.message || t('updateError'), 'error');
        } finally {
            setUpdatingPrefs(prev => ({ ...prev, [key]: false }));
        }
    };

    const toggleAllForEmail = async (emailId: string, enabled: boolean, allKeys: string[]) => {
        const prefsPayload: Record<string, boolean> = {};
        allKeys.forEach(k => (prefsPayload[k] = enabled));
        try {
            await apiFetch(`/business/${activeBusinessId}/notification-emails/${emailId}`, {
                method: "PATCH",
                body: { preferences: prefsPayload },
            });
            queryClient.invalidateQueries({ queryKey: ['notification-emails', activeBusinessId] });
            showToast(t('updateSuccess'));
        } catch (e: any) {
            showToast(e.message || t('updateError'), 'error');
        }
    };

    const toggleCategory = async (emailId: string, events: string[], enabled: boolean) => {
        const prefsPayload: Record<string, boolean> = {};
        events.forEach(k => (prefsPayload[k] = enabled));
        try {
            await apiFetch(`/business/${activeBusinessId}/notification-emails/${emailId}`, {
                method: "PATCH",
                body: { preferences: prefsPayload },
            });
            queryClient.invalidateQueries({ queryKey: ['notification-emails', activeBusinessId] });
        } catch (e: any) {
            showToast(e.message || t('updateError'), 'error');
        }
    };

    return {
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
    };
}
