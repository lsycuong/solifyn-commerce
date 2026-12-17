import { IPayment, IRefund, PaymentStatus } from "@/features/transactions/types";

export interface ISharedCustomer {
    id: string;
    email: string;
    name?: string;
    createdAt: string;
}

export interface ISharedBusiness {
    id: string;
    title: string;
    logoUrl?: string;
}

export interface ISharedMembershipProduct {
    id: string;
    title: string;
}

export interface ISharedMembership {
    id: string;
    status: string;
    payment_collection_paused?: boolean;
    cancel_at_period_end?: boolean;
    renewal_period_end?: string;
    joined_at?: string;
    created_at: string;
    product?: ISharedMembershipProduct;
    planId?: string;
    plan?: { id: string; planType?: string };
    currency?: string;
    member?: { id: string };
}

export interface ISharedMembershipsResponse {
    items: ISharedMembership[];
    total_count: number;
}

export interface ISharedPortalPayment extends IPayment {
    whopId?: string;
    id: string;
    amount?: number;
    subtotal?: number;
    paidAt?: string;
    licenseKey?: string;
    filesSnapshot?: string | any[];
    refundRequests?: any[];
    entitlementGrants?: any[];
}

export interface ISharedPortalRefund extends IRefund {
    whopId?: string;
    refund_id: string;
}

export interface ISharedPortalMeter {
    id: string;
    name: string;
    unit: string;
    aggregationType: string;
    totalUsage: number;
    costs?: any[];
}

export interface ISharedPortalData {
    customer: ISharedCustomer;
    business: ISharedBusiness | null;
    payments: ISharedPortalPayment[];
    refunds: ISharedPortalRefund[];
    memberships: ISharedMembershipsResponse;
    meters: ISharedPortalMeter[];
    businesses?: ISharedBusiness[];
}

export type SharedTabId = 'payments' | 'memberships' | 'refunds' | 'meters';
