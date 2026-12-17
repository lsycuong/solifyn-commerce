"use client";

import { useState, useEffect } from "react";
import { Info, ExternalLink, Check, Loader2, User, Package, Plus, X } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Tooltip } from "@/components/ui/Tooltip";
import { SideModal } from "@/components/ui/SideModal";
import { motion, AnimatePresence } from "framer-motion";

interface LicenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (data: any) => void;
    initialData?: any;
    products?: any[];
    customers?: any[];
    showProductSelect?: boolean;
    showCustomerSelect?: boolean;
    isCreating?: boolean;
    t: any; // Translation function (expects Licenses or ProductForm namespace)
    tc?: any; // Customers translation (optional)
}

export function LicenseModal({
    isOpen,
    onClose,
    onApply,
    initialData,
    products = [],
    customers = [],
    showProductSelect = false,
    showCustomerSelect = false,
    isCreating = false,
    t,
    tc
}: LicenseModalProps) {
    const [form, setForm] = useState({
        productId: "",
        customerId: "",
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        expiryValue: "",
        expiryUnit: "days",
        activationLimit: "",
        activationMessage: "",
        licenseKey: ""
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showManualCustomer, setShowManualCustomer] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setForm({
                productId: initialData?.productId || "",
                customerId: initialData?.customerId || "",
                customerName: initialData?.customerName || "",
                customerEmail: initialData?.customerEmail || "",
                customerPhone: initialData?.customerPhone || "",
                expiryValue: initialData?.expiryValue ? String(initialData.expiryValue) : "",
                expiryUnit: initialData?.expiryUnit || "days",
                activationLimit: initialData?.activationLimit ? String(initialData.activationLimit) : "",
                activationMessage: initialData?.activationMessage || "",
                licenseKey: initialData?.licenseKey || ""
            });

            if (products.length > 0 && showProductSelect && !initialData?.productId) {
                setForm(prev => ({ ...prev, productId: products[0].id }));
            }
        }
    }, [isOpen]); // Only sync when modal opens

    const generateRandomKey = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let key = "";
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 4; j++) {
                key += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            if (i < 2) key += "-";
        }
        setForm({ ...form, licenseKey: key });
        if (errors.licenseKey) setErrors({ ...errors, licenseKey: "" });
    };

    const handleApply = () => {
        const newErrors: Record<string, string> = {};
        if (showProductSelect && !form.productId) newErrors.productId = tc('errors.productRequired');
        if (showCustomerSelect) {
            if (!showManualCustomer && !form.customerId && !form.customerEmail) {
                newErrors.customer = tc('errors.customerRequired');
            }
            if (showManualCustomer) {
                if (!form.customerName) newErrors.customerName = tc('errors.nameRequired');
                if (!form.customerEmail) newErrors.customerEmail = tc('errors.emailRequired');
            }
        }

        // EntitlementsSection validation (Product Configuration Mode)
        if (!showProductSelect && !showCustomerSelect) {
            // No specific key required here as it's auto-generated
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        onApply(form);
    };

    const units = [
        { label: t('fields.days') || 'Days', value: "days" },
        { label: t('fields.months') || 'Months', value: "months" },
        { label: t('fields.years') || 'Years', value: "years" },
        { label: t('fields.hours') || 'Hours', value: "hours" },
    ];

    return (
        <SideModal
            isOpen={isOpen}
            onClose={onClose}
            title={showProductSelect ? (t('actions.generate') || t('title')) : (t('fields.licenseKeyConfig') || t('fields.licenseKey'))}
            description={showProductSelect ? (t('subtitle') || t('modal.desc')) : (t('fields.licenseKeyDesc') || t('fields.licenseKeyConfig'))}
            footer={
                <button
                    type="button"
                    onClick={handleApply}
                    disabled={isCreating}
                    className="w-full py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                    {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : ''}
                    {showProductSelect ? t('modal.submit') : (t('fields.apply') || 'Apply')}
                </button>
            }
        >
            <div className="space-y-6">
                {/* Optional Documentation Link (from EntitlementsSection) */}
                {!showProductSelect && (
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                        <span>{t('fields.licenseKeyConfig')}</span>
                        <a href="#" className="flex items-center gap-1 text-zinc-950 dark:text-zinc-200  hover:underline">
                            <ExternalLink className="w-3.5 h-3.5" />
                            {t('fields.documentation')}
                        </a>
                    </div>
                )}

                {/* Product Selection */}
                {showProductSelect && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-1.5">
                            <Package className="w-4 h-4 text-zinc-400" />
                            <label className=" text-zinc-900 dark:text-zinc-200">{t('modal.product')} <span className="text-red-500">*</span></label>
                        </div>
                        <Select
                            options={products.map(p => ({ label: p.name, value: p.id }))}
                            value={form.productId}
                            onChange={(val) => {
                                setForm({ ...form, productId: val });
                                if (errors.productId) setErrors({ ...errors, productId: "" });
                            }}
                            placeholder={tc('details.selectProduct')}
                        />
                        {errors.productId && <p className="text-xs text-red-500">{errors.productId}</p>}
                    </div>
                )}

                {/* Customer Selection */}
                {showCustomerSelect && tc && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-1.5">
                            <User className="w-4 h-4 text-zinc-400" />
                            <label className=" text-zinc-900 dark:text-zinc-200">{tc('table.customer')} <span className="text-red-500">*</span></label>
                        </div>

                        <div className="flex gap-2">
                            <div className="flex-1">
                                <Select
                                    options={[
                                        ...customers.map(c => ({
                                            label: (
                                                <div className="flex flex-col py-0.5">
                                                    <span className=" text-zinc-900 dark:text-zinc-200">{c.name || tc('details.anonymous')} ({c.email})</span>
                                                </div>
                                            ),
                                            value: c.id,
                                            searchLabel: `${c.name} ${c.email}`
                                        })),
                                        // Dynamically add the manual customer if confirmed and not in list
                                        ...(form.customerEmail && !customers.some(c => c.email === form.customerEmail) ? [{
                                            label: (
                                                <div className="flex flex-col py-0.5">
                                                    <span className=" text-zinc-900 dark:text-zinc-200">{form.customerName} ({form.customerEmail})</span>
                                                </div>
                                            ),
                                            value: form.customerEmail, // Use email as value for manual
                                            searchLabel: `${form.customerName} ${form.customerEmail}`
                                        }] : [])
                                    ]}
                                    value={form.customerId || form.customerEmail}
                                    onChange={(val) => {
                                        // Check if it's an existing customer
                                        const selected = customers.find(c => c.id === val);
                                        if (selected) {
                                            setForm({
                                                ...form,
                                                customerId: val,
                                                customerEmail: selected.email || "",
                                                customerName: selected.name || "",
                                                customerPhone: selected.phone || ""
                                            });
                                        } else if (val === form.customerEmail) {
                                            // It's the manual one already set, just keep it
                                        } else {
                                            // Handle other cases or clear
                                            setForm({ ...form, customerId: "", customerEmail: "", customerName: "", customerPhone: "" });
                                        }
                                        if (errors.customer) setErrors({ ...errors, customer: "" });
                                        setShowManualCustomer(false);
                                    }}
                                    placeholder={tc('details.selectCustomer')}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowManualCustomer(!showManualCustomer)}
                                className={`h-[42px] px-3 rounded-lg border transition-all flex items-center justify-center gap-2 ${showManualCustomer ? ' border-zinc-900 text-zinc-200 ' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-950 dark:hover:text-zinc-200'}`}
                                title={tc('details.newCustomer')}
                            >
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">{tc('details.new')}</span>
                            </button>
                        </div>
                        {errors.customer && !showManualCustomer && !form.customerEmail && <p className="text-xs text-red-500">{errors.customer}</p>}

                        <AnimatePresence>
                            {showManualCustomer && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="grid grid-cols-1 gap-4 p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 mt-2">
                                        <div className="space-y-1.5">
                                            <label className=" text-zinc-600 dark:text-zinc-300  pl-1">{tc('details.fullName')} <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder={tc('details.fullNamePlaceholder')}
                                                value={form.customerName}
                                                onChange={(e) => {
                                                    setForm({ ...form, customerName: e.target.value });
                                                    if (errors.customerName) setErrors({ ...errors, customerName: "" });
                                                }}
                                                className={`w-full px-4 py-2.5 bg-transparent border ${errors.customerName ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                                            />
                                            {errors.customerName && <p className="text-xs text-red-500">{errors.customerName}</p>}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className=" text-zinc-600 dark:text-zinc-300  pl-1">{tc('details.email')} <span className="text-red-500">*</span></label>
                                            <input
                                                type="email"
                                                placeholder={tc('details.emailPlaceholder')}
                                                name="email"
                                                value={form.customerEmail}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setForm({ ...form, customerEmail: val });
                                                    if (errors.customerEmail) setErrors({ ...errors, customerEmail: "" });
                                                }}
                                                className={`w-full px-4 py-2.5 bg-transparent border ${errors.customerEmail ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                                            />
                                            {errors.customerEmail && <p className="text-xs text-red-500">{errors.customerEmail}</p>}
                                            {form.customerEmail && customers.some(c => c.email?.toLowerCase() === form.customerEmail.toLowerCase()) && (
                                                <p className="text-emerald-600 dark:text-emerald-400  flex items-center gap-1 mt-0.5 ml-1">
                                                    <Check className="w-3 h-3" /> {tc('details.existingFound')}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className=" text-zinc-600 dark:text-zinc-300  pl-1">{tc('details.phoneOptional')}</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                placeholder={tc('details.phonePlaceholder')}
                                                value={form.customerPhone}
                                                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                                                className="w-full px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200"
                                            />
                                        </div>
                                        <div className="flex items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const email = form.customerEmail?.trim();
                                                    const name = form.customerName?.trim();

                                                    if (!name || !email) {
                                                        const newErrors = { ...errors };
                                                        if (!name) newErrors.customerName = tc('errors.nameRequired');
                                                        if (!email) newErrors.customerEmail = tc('errors.emailRequired');
                                                        setErrors(newErrors);
                                                        return;
                                                    }

                                                    // SMART LOOKUP: Check if customer already exists in the list
                                                    const existing = customers.find(c =>
                                                        c.email?.toLowerCase() === email.toLowerCase()
                                                    );

                                                    if (existing) {
                                                        // Automatically switch to the existing customer
                                                        setForm({
                                                            ...form,
                                                            customerId: existing.id,
                                                            customerEmail: existing.email,
                                                            customerName: existing.name || name,
                                                            customerPhone: existing.phone || form.customerPhone,
                                                        });
                                                    } else {
                                                        // It's a truly new customer
                                                        setForm({
                                                            ...form,
                                                            customerEmail: email,
                                                            customerName: name,
                                                            customerId: "" // Clear ID to signify new creation
                                                        });
                                                    }

                                                    setErrors({});
                                                    setShowManualCustomer(false);
                                                }}
                                                className="px-4 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black text-xs  rounded-lg hover:opacity-90 transition-all flex items-center gap-2"
                                            >
                                                {tc('details.confirmCustomer')}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowManualCustomer(false);
                                                    setForm({ ...form, customerName: "", customerEmail: "", customerPhone: "", customerId: "" });
                                                }}
                                                className="text-xs text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors underline underline-offset-4"
                                            >
                                                {tc('details.cancel')}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* License Key */}
                {(!(!showProductSelect && !showCustomerSelect)) && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className=" text-zinc-900 dark:text-zinc-200">
                                {t('fields.licenseKey') || t('table.key')}
                            </label>
                            <button
                                type="button"
                                onClick={generateRandomKey}
                                className=" text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-1 transition-colors bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded"
                            >
                                <Plus className="w-3 h-3" />
                                {t('actions.generate') || 'Generate'}
                            </button>
                        </div>
                        <input
                            type="text"
                            placeholder={t('fields.licenseKeyPlaceholder') || "Enter license key..."}
                            className={`w-full mt-3 px-4 py-2.5 bg-transparent border ${errors.licenseKey ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                            value={form.licenseKey}
                            onChange={(e) => {
                                setForm({ ...form, licenseKey: e.target.value });
                                if (errors.licenseKey) setErrors({ ...errors, licenseKey: "" });
                            }}
                        />
                        {errors.licenseKey && <p className="text-xs text-red-500">{errors.licenseKey}</p>}
                        <p className="text-xs text-zinc-600 dark:text-zinc-300">{t('fields.licenseKeyDesc')}</p>
                    </div>
                )}

                {/* Expiry Period */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5">
                        <label className=" text-zinc-900 dark:text-zinc-200">{t('fields.expiryPeriod') || t('modal.expiration')}</label>
                        <Tooltip content={t('fields.expiryPeriodTooltip') || "Set how long this license will be valid after activation."} delay={500}>
                            <Info className="w-3.5 h-3.5 text-zinc-400 cursor-help" />
                        </Tooltip>
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder={t('fields.enterNumber') || "∞"}
                            className={`flex-1 px-4 py-2.5 bg-transparent border ${errors.expiryValue ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                            value={form.expiryValue}
                            onChange={(e) => {
                                setForm({ ...form, expiryValue: e.target.value });
                                if (errors.expiryValue) setErrors({ ...errors, expiryValue: "" });
                            }}
                        />
                        <div className="w-32">
                            <Select
                                options={units}
                                value={form.expiryUnit}
                                onChange={(v) => setForm({ ...form, expiryUnit: v })}
                            />
                        </div>
                    </div>
                    {errors.expiryValue && <p className="text-xs text-red-500">{errors.expiryValue}</p>}
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div
                            onClick={() => setForm({ ...form, expiryValue: (!form.expiryValue || form.expiryValue === "0") ? "1" : "" })}
                            className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-all ${(!form.expiryValue || form.expiryValue === "0") ? "bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100" : "border-zinc-300 dark:border-zinc-700 group-hover:border-zinc-400"}`}
                        >
                            {(!form.expiryValue || form.expiryValue === "0") && <Check className="w-3 h-3 text-zinc-200 dark:text-black" />}
                        </div>
                        <span className="text-xs text-zinc-600 dark:text-zinc-300  italic">{t('fields.neverExpire') || 'Never expires'}</span>
                    </label>
                </div>

                {/* Activation Limit */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5">
                        <label className=" text-zinc-900 dark:text-zinc-200">{t('fields.activationLimit') || t('modal.downloadLimit')}</label>
                        <Tooltip content={t('fields.activationLimitTooltip') || "Limit how many times this key can be activated."} delay={500}>
                            <Info className="w-3.5 h-3.5 text-zinc-400 cursor-help" />
                        </Tooltip>
                    </div>
                    <input
                        type="number"
                        placeholder={t('fields.enterActivationLimit') || "∞"}
                        className={`w-full px-4 py-2.5 bg-transparent border ${errors.activationLimit ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                        value={form.activationLimit}
                        onChange={(e) => {
                            setForm({ ...form, activationLimit: e.target.value });
                            if (errors.activationLimit) setErrors({ ...errors, activationLimit: "" });
                        }}
                    />
                    {errors.activationLimit && <p className="text-xs text-red-500">{errors.activationLimit}</p>}
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div
                            onClick={() => setForm({ ...form, activationLimit: (!form.activationLimit || form.activationLimit === "0") ? "1" : "" })}
                            className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-all ${(!form.activationLimit || form.activationLimit === "0") ? "bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100" : "border-zinc-300 dark:border-zinc-700 group-hover:border-zinc-400"}`}
                        >
                            {(!form.activationLimit || form.activationLimit === "0") && <Check className="w-3 h-3 text-zinc-200 dark:text-black" />}
                        </div>
                        <span className="text-xs text-zinc-600 dark:text-zinc-300  italic">{t('fields.unlimited') || 'Unlimited'}</span>
                    </label>
                </div>

                {/* Activation Message */}
                <div className="space-y-3">
                    <label className=" text-zinc-900 dark:text-zinc-200">{t('fields.activationMessage')}</label>
                    <textarea
                        rows={4}
                        placeholder={t('fields.activationMessagePlaceholder') || "Message shown to customer after activation..."}
                        className={`w-full mt-3 px-4 py-3 bg-transparent border ${errors.activationMessage ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-xl outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 resize-none`}
                        value={form.activationMessage}
                        onChange={(e) => {
                            setForm({ ...form, activationMessage: e.target.value });
                            if (errors.activationMessage) setErrors({ ...errors, activationMessage: "" });
                        }}
                    />
                    {errors.activationMessage && <p className="text-xs text-red-500">{errors.activationMessage}</p>}
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {t('fields.activationMessageDesc')}
                    </p>
                </div>
            </div>
        </SideModal>
    );
}
