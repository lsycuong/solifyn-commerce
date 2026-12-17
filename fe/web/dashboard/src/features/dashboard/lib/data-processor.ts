import { format, subDays, startOfDay, endOfDay, startOfWeek, startOfMonth, endOfMonth, subMonths, startOfYear, subYears, endOfYear } from "date-fns";

export function processLedgerData(ledger: any[], timeframe: string, mode: 'total' | 'net' = 'total', chartType: 'daily' | 'cumulative' = 'daily') {
  const getTimeframeRange = (id: string) => {
    const now = new Date();
    switch (id) {
      case "today": return { start: startOfDay(now), end: endOfDay(now) };
      case "yesterday": const y = subDays(now, 1); return { start: startOfDay(y), end: endOfDay(y) };
      case "thisWeek": return { start: startOfWeek(now), end: now };
      case "thisMonth": return { start: startOfMonth(now), end: now };
      case "lastMonth": const lm = subMonths(now, 1); return { start: startOfMonth(lm), end: endOfMonth(lm) };
      case "thisYear": return { start: startOfYear(now), end: now };
      case "lastYear": const ly = subYears(now, 1); return { start: startOfYear(ly), end: endOfYear(ly) };
      case "30d": return { start: subDays(now, 29), end: now };
      case "allTime": return { start: new Date(2000, 0, 1), end: now };
      default: return { start: subDays(now, 29), end: now };
    }
  };

  if (!ledger || ledger.length === 0) {
    // Generate empty labels for the timeframe so chart shows a flat $0 line
    const range = getTimeframeRange(timeframe);
    const emptyStartDate = range.start;
    const emptyEndDate = range.end;
    const dayCount = Math.max(1, Math.ceil((emptyEndDate.getTime() - emptyStartDate.getTime()) / (1000 * 60 * 60 * 24)));
    const emptyLabels: string[] = [];
    const emptyValues: number[] = [];
    for (let i = 0; i <= dayCount; i++) {
      emptyLabels.push(format(subDays(emptyEndDate, dayCount - i), 'MMM d'));
      emptyValues.push(0);
    }
    return {
      kpi: { mainRev: 0, grossPayments: 0, totalRefunds: 0, fees: 0, orderCount: 0, totalPayouts: 0 },
      line: { labels: emptyLabels, values: emptyValues },
      growth: { labels: [], values: [], subValues: [], oneTimeValues: [] },
      rawCount: 0
    };
  }



  let grossPayments = 0;
  let totalRefunds = 0;
  let totalPayouts = 0;
  let totalCredits = 0;
  let totalDebits = 0;
  let orderCount = 0;

  const dailyMap: Record<string, number> = {};
  const growthMap: Record<string, number> = {};
  const subMap: Record<string, number> = {};
  const oneTimeMap: Record<string, number> = {};

  const sorted = [...ledger].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  const range = getTimeframeRange(timeframe);
  const endDate = range.end || new Date();
  let startDate = range.start || subDays(endDate, 29);

  if (timeframe === "allTime") {
    if (sorted.length > 0) {
      startDate = startOfDay(new Date(sorted[0].created_at));
      const diffMs = endDate.getTime() - startDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      if (diffDays < 7) {
        startDate = subDays(endDate, 6);
      }
    } else {
      startDate = subDays(endDate, 29);
    }
  }

  const dayCount = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  for (let i = 0; i <= dayCount; i++) {
    dailyMap[format(subDays(endDate, i), 'yyyy-MM-dd')] = 0;
  }

  sorted.forEach((item: any) => {
    const itemCurrency = (item.currency || 'USD').toUpperCase();
    
    // Check if usd_amount is provided (already in USD subunit-cents)
    const hasUsd = item.usd_amount !== undefined && item.usd_amount !== null;
    
    // Skip legacy non-USD balance transactions if they do not have usd_amount
    // (e.g. 32 NOK + 64 USD should not display as $96 USD)
    if (itemCurrency !== 'USD' && !hasUsd) return;

    const val = hasUsd ? item.usd_amount : (item.amount || 0);
    const netVal = hasUsd ? item.usd_amount : (item.net_amount ?? item.amount ?? 0);

    const d = new Date(item.created_at);
    const dayKey = format(d, 'yyyy-MM-dd');
    const monthKey = format(d, 'yyyy-MM');

    if (d >= startDate && d <= endDate) {
      if (item.is_credit) totalCredits += Math.abs(netVal);
      else totalDebits += Math.abs(netVal);

      if (item.event_type === 'payment' || item.event_type === 'charge') {
        grossPayments += Math.abs(val);
        orderCount++;
        growthMap[monthKey] = (growthMap[monthKey] || 0) + Math.abs(val);
        if (item.billing_reason === 'subscription_create') {
          subMap[monthKey] = (subMap[monthKey] || 0) + Math.abs(val);
        } else {
          oneTimeMap[monthKey] = (oneTimeMap[monthKey] || 0) + Math.abs(val);
        }
      } else if (item.event_type === 'refund' || item.event_type === 'refund_deduction') {
        totalRefunds += Math.abs(val);
      } else if (item.event_type === 'payout' || item.event_type === 'withdrawal') {
        totalPayouts += Math.abs(val);
      }
      
      if (dailyMap[dayKey] !== undefined) {
        let delta = 0;
        if (mode === 'total') {
          if (item.event_type === 'payment' || item.event_type === 'charge') delta = Math.abs(val);
        } else {
          delta = item.is_credit ? Math.abs(netVal) : -Math.abs(netVal);
        }
        dailyMap[dayKey] += delta;
      }
    }
  });

  const lineLabels = Object.keys(dailyMap).sort();
  let lineValues = lineLabels.map(k => dailyMap[k]);
  if (chartType === 'cumulative') {
    let acc = 0;
    lineValues = lineValues.map(v => { acc += v; return acc; });
  }

  const sortedMonths = Object.keys(growthMap).sort();
  const growthLabels = sortedMonths.map(m => format(new Date(m + '-01'), 'MMM yyyy'));
  const growthValues = sortedMonths.map(m => growthMap[m]);
  const subValues = sortedMonths.map(m => subMap[m] || 0);
  const oneTimeValues = sortedMonths.map(m => oneTimeMap[m] || 0);

  const mainRev = mode === 'total' ? grossPayments : (totalCredits - totalDebits);
  const fees = Math.abs(totalCredits - grossPayments - totalRefunds);

  return {
    kpi: { mainRev, grossPayments, totalRefunds, fees, orderCount, totalPayouts },
    line: { labels: lineLabels.map(d => format(new Date(d), 'MMM d')), values: lineValues },
    growth: { labels: growthLabels, values: growthValues, subValues, oneTimeValues },
    rawCount: ledger.length
  };
}
