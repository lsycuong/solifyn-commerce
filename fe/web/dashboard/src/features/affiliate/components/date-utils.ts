export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function getTimeframeRange(
  timeframe: string,
  customStart: string,
  customEnd: string,
  fallbackStart: Date,
) {
  const today = startOfDay(new Date());
  const yesterday = addDays(today, -1);

  if (timeframe === "custom" && customStart && customEnd) {
    return {
      start: startOfDay(new Date(`${customStart}T00:00:00`)),
      end: endOfDay(new Date(`${customEnd}T00:00:00`)),
    };
  }

  if (timeframe === "today") return { start: today, end: endOfDay(today) };
  if (timeframe === "yesterday") return { start: yesterday, end: endOfDay(yesterday) };
  if (timeframe === "thisWeek") return { start: addDays(today, -today.getDay()), end: endOfDay(today) };
  if (timeframe === "thisMonth") return { start: new Date(today.getFullYear(), today.getMonth(), 1), end: endOfDay(today) };
  if (timeframe === "lastMonth") {
    return {
      start: new Date(today.getFullYear(), today.getMonth() - 1, 1),
      end: new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999),
    };
  }
  if (timeframe === "thisYear") return { start: new Date(today.getFullYear(), 0, 1), end: endOfDay(today) };
  if (timeframe === "lastYear") {
    return {
      start: new Date(today.getFullYear() - 1, 0, 1),
      end: new Date(today.getFullYear() - 1, 11, 31, 23, 59, 59, 999),
    };
  }
  if (timeframe === "allTime") return { start: startOfDay(fallbackStart), end: endOfDay(today) };

  return { start: addDays(today, -29), end: endOfDay(today) };
}
