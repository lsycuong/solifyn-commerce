import { ICustomer } from "./customer";

export interface ILicenseProduct {
    id: string;
    whopId?: string;
    name: string;
    pricingType?: string;
    imageUrl?: string;
}

export type LicenseStatus = 'ACTIVE' | 'SOLD' | 'REVOKED';

export interface ILicense {
    id: string;
    key: string;
    productId: string;
    product?: ILicenseProduct;
    customerId?: string;
    customer?: ICustomer;
    status: LicenseStatus;
    createdAt: string;
    updatedAt: string;
    expiresAt?: string;
    expiryHours?: number;
    activationLimit?: number;
    activationMessage?: string;
}

export interface ILicenseFilters {
    search?: string;
    status?: string | 'all';
    startDate?: string;
    endDate?: string;
}
