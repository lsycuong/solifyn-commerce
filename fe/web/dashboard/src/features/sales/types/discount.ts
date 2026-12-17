export type DiscountType = 'percentage' | 'fixed_amount';

export interface IDiscount {
    discount_id: string;
    code: string;
    name?: string;
    type: DiscountType;
    amount: number;
    times_used: number;
    usage_limit?: number;
    expires_at?: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface IDiscountsResponse {
    items: IDiscount[];
    total: number;
}
