export type AggregationType = 'COUNT' | 'SUM' | 'MAX' | 'LAST';

export interface FilterCondition {
  key: string;
  operator: string;
  type: 'String' | 'Number';
  value: string | number | boolean;
}

export interface FilterGroup {
  id: string;
  matchType: 'AND' | 'OR';
  conditions: FilterCondition[];
}

export interface Meter {
  id: string;
  name: string;
  description?: string;
  eventName: string;
  aggregationType: AggregationType;
  aggregationKey?: string;
  unit?: string;
  filters?: {
    matchType: 'AND' | 'OR';
    groups: FilterGroup[];
  };
  businessId: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductMeter {
  id?: string;
  productId?: string;
  meterId: string;
  pricePerUnit: number;
  freeThreshold: number;
  meter?: Meter;
}
export interface UsageEvent {
  id: string;
  customerId: string;
  value: number;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface MeterDetails extends Meter {
  usageEvents: UsageEvent[];
  _count?: {
    usageEvents: number;
  };
}

export interface MeterCustomer {
  customerId: string;
  totalUsage: number;
  lastActivity: string;
}
