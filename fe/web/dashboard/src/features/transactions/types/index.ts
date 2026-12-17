export type PaymentStatus = 
    | 'processing' 
    | 'succeeded' 
    | 'failed' 
    | 'requires_payment_method' 
    | 'requires_customer_action'
    | 'partially_refunded'
    | 'refunded'
    | 'disputed'
    | 'dispute_won'
    | 'dispute_lost';

export interface IPaymentCustomer {
    id: string;
    email: string;
    name?: string;
}

export interface IPayment {
    payment_id: string;
    total_amount: number;
    currency: string;
    status: PaymentStatus;
    customer?: IPaymentCustomer;
    created_at: string;
    refundable?: boolean;
    discount_code?: string;
    feesBreakdown?: any[];
    pricing_type?: string;
}

export interface IPaymentsResponse {
    items: IPayment[];
    total_count: number;
}

export interface ITransactionStats {
    volume: number;
    successRate: number;
    avgAmount: number;
    currency: string;
}

export interface IRefund {
    id: string;
    refund_id: string;
    payment_id: string;
    amount: number;
    currency: string;
    status: 'pending' | 'succeeded' | 'failed' | 'review';
    reason?: string;
    created_at: string;
}

export interface IRefundsResponse {
    items: IRefund[];
    total_count: number;
}

export interface IDispute {
    id: string;
    whopId: string;
    payment_id: string;
    amount: number;
    currency: string;
    status: 'warning_needs_response' | 'warning_under_review' | 'warning_closed' | 'needs_response' | 'under_review' | 'won' | 'lost';
    reason: string;
    evidence_due_by?: string;
    created_at: string;
}

export interface IDisputesResponse {
    items: IDispute[];
    total_count: number;
}
