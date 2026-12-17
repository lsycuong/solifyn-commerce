export interface ICustomer {
    id: string;
    customer_id?: string;
    whopId?: string;
    name?: string;
    email: string;
    phone_number?: string;
    created_at: string;
    updated_at: string;
}

export interface ICustomersResponse {
    items: ICustomer[];
    total: number;
}

export interface ICustomerFilters {
    search?: string;
    tab?: 'customers' | 'memberships';
}
