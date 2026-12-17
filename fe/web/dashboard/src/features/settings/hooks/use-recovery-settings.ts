"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useUser } from "@/context/UserContext";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

export interface TemplateData {
    id: string;
    subject: string;
    body: string;
    isActive: boolean;
    delayHours: number;
    replyTo: string | null;
    triggerType: string;
}

export function useRecoverySettings() {
    const t = useTranslations('RecoverySettings');
    const { user, activeBusinessId } = useUser();
    const queryClient = useQueryClient();

    const [toast, setToast] = useState<{ isOpen: boolean; message: string; type: 'success' | 'error' }>({
        isOpen: false,
        message: '',
        type: 'success'
    });

    const [selectedTemplate, setSelectedTemplate] = useState<TemplateData | null>(null);

    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
        PAYMENT_FAILED: true,
        CHECKOUT_INCOMPLETE: true,
        SUBSCRIPTION_ON_HOLD: true,
        SUBSCRIPTION_CANCELLED: true,
    });

    const [abandonedCartOpen, setAbandonedCartOpen] = useState(true);
    const [dunningOpen, setDunningOpen] = useState(true);

    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        setToast({ isOpen: true, message, type });
    }, []);

    // Team query for roles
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

    // Fetch recovery settings and templates
    const settingsQuery = useQuery({
        queryKey: ['recovery-settings', activeBusinessId],
        queryFn: () => apiFetch(`/business/${activeBusinessId}/recovery-settings`),
        enabled: !!activeBusinessId,
        staleTime: 30_000,
    });

    const emailsQuery = useQuery<TemplateData[]>({
        queryKey: ['recovery-emails', activeBusinessId],
        queryFn: () => apiFetch(`/business/${activeBusinessId}/recovery-emails`),
        enabled: !!activeBusinessId,
        staleTime: 30_000,
    });

    const updateSettingsMutation = useMutation({
        mutationFn: (data: { abandonedCartEnabled?: boolean; dunningEnabled?: boolean }) =>
            apiFetch(`/business/${activeBusinessId}/recovery-settings`, {
                method: "PATCH",
                body: data,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recovery-settings', activeBusinessId] });
            showToast(t('updateSuccess'), 'success');
        },
        onError: (err: any) => {
            showToast(err.message || t('updateError'), 'error');
        }
    });

    const updateTemplateMutation = useMutation({
        mutationFn: ({ emailId, data }: { emailId: string; data: { subject?: string; body?: string; isActive?: boolean; delayHours?: number; replyTo?: string | null } }) =>
            apiFetch(`/business/${activeBusinessId}/recovery-emails/${emailId}`, {
                method: "PATCH",
                body: data,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recovery-emails', activeBusinessId] });
            showToast(t('saveSuccess'), 'success');
            setSelectedTemplate(null);
        },
        onError: (err: any) => {
            showToast(err.message || t('saveError'), 'error');
        }
    });

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors }
    } = useForm<{
        subject: string;
        body: string;
        isActive: boolean;
        days: number;
        hours: number;
        replyTo: string;
    }>();

    const isActiveValue = watch('isActive');

    useEffect(() => {
        if (selectedTemplate) {
            const delayHours = selectedTemplate.delayHours || 0;
            const days = Math.floor(delayHours / 24);
            const hours = delayHours % 24;
            reset({
                subject: selectedTemplate.subject,
                body: selectedTemplate.body,
                isActive: selectedTemplate.isActive,
                days,
                hours,
                replyTo: selectedTemplate.replyTo || "",
            });
        }
    }, [selectedTemplate, reset]);

    const onSaveTemplate = (formData: {
        subject: string;
        body: string;
        isActive: boolean;
        days: number;
        hours: number;
        replyTo: string;
    }) => {
        if (!selectedTemplate) return;
        const delayHours = (Number(formData.days) * 24) + Number(formData.hours);
        updateTemplateMutation.mutate({
            emailId: selectedTemplate.id,
            data: {
                subject: formData.subject,
                body: formData.body,
                isActive: formData.isActive,
                delayHours,
                replyTo: formData.replyTo.trim() || null,
            },
        });
    };

    return {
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
    };
}
