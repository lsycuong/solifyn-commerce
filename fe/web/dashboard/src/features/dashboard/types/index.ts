export interface RevenueKPI {
  mainRev: number;
  totalRefunds: number;
  orderCount: number;
  totalPayouts: number;
}

export interface ChartData {
  labels: string[];
  values: number[];
  subValues?: number[];
  oneTimeValues?: number[];
}

export interface ProcessedRevenueData {
  kpi: RevenueKPI;
  line: ChartData;
  growth: ChartData;
}
