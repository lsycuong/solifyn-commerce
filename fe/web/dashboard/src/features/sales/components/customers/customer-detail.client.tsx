"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useQuery } from "@tanstack/react-query";
import {
    Mail, Phone, CreditCard,
    User, Package
} from "lucide-react";
import { useTranslations, useFormatter } from "next-intl";
import { BackButton } from "@/components/ui/BackButton";
import { CopyButton } from "@/components/ui/CopyButton";
import { motion, AnimatePresence } from "framer-motion";
import CustomerMemberships from "@/features/sales/components/customers/customer-memberships.client";
import CustomerPayments from "@/features/sales/components/customers/customer-payments.client";
import CustomerRefunds from "@/features/sales/components/customers/customer-refunds.client";
import { PortalInviteModal } from "@/features/sales/components/customers/portal-invite-modal.client";
import { SalesService } from "../../services/sales.service";
import { ICustomer } from "../../types/customer";

interface CustomerDetailClientProps {
    customerId: string;
    initialData: ICustomer;
}

export function CustomerDetailClient({ customerId, initialData }: CustomerDetailClientProps) {
    const t = useTranslations('Customers');
    const format = useFormatter();
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);

    const initialTab = (searchParams.get('tab') as 'info' | 'memberships') || 'info';
    const [activeTab, setActiveTab] = useState<'info' | 'memberships'>(initialTab);

    const { data: customer, isLoading } = useQuery({
        queryKey: ['sales', 'customers', customerId],
        queryFn: () => SalesService.getCustomerDetails(customerId),
        initialData,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    const handleTabChange = (tab: 'info' | 'memberships') => {
        setActiveTab(tab);
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', tab);
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const generatePortalLink = () => {
        setIsPortalModalOpen(true);
    };

    if (isLoading && !customer) {
        return (
            <div className="space-y-10 pb-20 pt-4 animate-pulse">
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="flex items-start gap-6">
                            <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-200/5 shrink-0" />
                            <div className="space-y-3">
                                <div className="h-7 w-48 bg-zinc-100 dark:bg-zinc-200/5 rounded-md" />
                                <div className="space-y-2">
                                    <div className="h-4 w-64 bg-zinc-100 dark:bg-zinc-200/5 rounded-md" />
                                    <div className="h-4 w-40 bg-zinc-100 dark:bg-zinc-200/5 rounded-md" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
                <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-200/5 flex items-center justify-center text-zinc-400">
                    <User className="w-8 h-8" />
                </div>
                <h2 className="text-lg  text-zinc-900 dark:text-zinc-200">{t('details.notFound')}</h2>
                <button onClick={() => router.push('/sales/customers')} className="text-zinc-600 dark:text-zinc-300 hover:text-black hover:underline">{t('details.returnToList')}</button>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-20 pt-4 ">
            {/* Header Frame */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 ">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="flex items-start gap-6">
                        <BackButton
                            fallbackUrl="/sales/customers"
                            className="w-10 h-10 rounded-lg bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all transform active:scale-95 mt-1 shrink-0"
                        />
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-xl text-zinc-950 dark:text-zinc-200 tracking-tighter ">
                                    {customer.name || t('details.anonymous')}
                                </h1>
                            </div>
                            <div className="flex flex-col items-start gap-1 text-zinc-600 dark:text-zinc-300">
                                <div className="flex items-center gap-1.5 ">
                                    <Mail className="w-4 h-4  text-zinc-600 dark:text-zinc-300" />
                                    <span className="">{customer.email}</span>
                                </div>
                                <div className="flex items-center gap-1.5 ">
                                    <Phone className="w-4 h-4  text-zinc-600 dark:text-zinc-300" />
                                    <span className="">{customer.phone_number || "---"}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 mt-3">
                                    <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 px-3 py-1 rounded-md">
                                        <span className="text-zinc-600 dark:text-zinc-200">ID: {customer.id}</span>
                                        <CopyButton value={customer.id} className="!opacity-100" />
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 px-3 py-1 rounded-md">
                                        <span className="text-zinc-600 dark:text-zinc-200">
                                            {t('details.joinedOn', { date: format.dateTime(new Date(customer.created_at), { month: 'long', year: 'numeric' }) })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={generatePortalLink}
                        className="mb-1 flex items-center gap-2 px-2.5 py-1.5 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-md  hover:opacity-90 active:scale-[0.98] transition-all shadow-lg"
                    >
                        {t('details.shareInvite')}
                    </button>
                </div>
            </div>

            {/* Content Tabs */}
            <div className="flex items-center gap-8 border-b border-zinc-200 dark:border-zinc-800 ">
                {[
                    { id: 'info', label: t('details.transactionHistory'), icon: CreditCard },
                    { id: 'memberships', label: t('membership.title'), icon: Package },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id as any)}
                        className={`pb-4 px-2  flex items-center gap-2.5 transition-all relative ${activeTab === tab.id
                            ? "text-zinc-950 dark:text-zinc-200"
                            : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                            }`}
                    >
                        <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "opacity-100" : "opacity-50"}`} />
                        {tab.label}
                        {activeTab === tab.id && (
                            <motion.div layoutId="activeTab" className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-zinc-950 dark:bg-zinc-200 rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* Tab View */}
            <div className="min-h-[400px]">
                <AnimatePresence mode="wait">
                    {activeTab === 'info' && (
                        <motion.div
                            key="info"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-10"
                        >
                            <CustomerPayments customerId={customerId} />
                            <CustomerRefunds customerId={customerId} />
                        </motion.div>
                    )}

                    {activeTab === 'memberships' && (
                        <motion.div
                            key="memberships"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                        >
                            <CustomerMemberships customerId={customerId} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <PortalInviteModal
                isOpen={isPortalModalOpen}
                onClose={() => setIsPortalModalOpen(false)}
                customerId={customerId}
                customerName={customer?.name || t('details.anonymous')}
                t={t}
            />
        </div>
    );
}
