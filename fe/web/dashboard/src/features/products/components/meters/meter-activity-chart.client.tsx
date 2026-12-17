'use client';

import { useTheme } from 'next-themes';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo, useEffect, useState } from 'react';
import { UsageEvent } from '../../types/meter';

interface MeterActivityChartProps {
  events: UsageEvent[];
}

export function MeterActivityChart({ events }: MeterActivityChartProps) {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && (resolvedTheme === 'dark' || theme === 'dark');

  const colors = {
    grid: isDark ? 'rgba(255, 255, 255, 0.05)' : '#e4e4e7',
    stroke: isDark ? '#ffffff' : '#18181b',
    fill: isDark ? '#ffffff' : '#18181b',
    text: '#71717a',
    tooltipBg: isDark ? '#09090b' : '#ffffff',
    tooltipBorder: isDark ? '#27272a' : '#e4e4e7',
    tooltipText: isDark ? '#ffffff' : '#18181b'
  };

  const chartData = useMemo(() => {
    const days: Record<string, number> = {};
    const now = new Date();
    for (let i = 9; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days[dateStr] = 0;
    }

    if (events) {
      events.forEach((event) => {
        const dateStr = new Date(event.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (days[dateStr] !== undefined) {
          days[dateStr] += event.value;
        }
      });
    }

    return Object.entries(days).map(([name, total]) => ({ name, total }));
  }, [events]);

  return (
    <div className="h-[350px] w-full p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 relative bg-white dark:bg-zinc-950">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%" debounce={100}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors.fill} stopOpacity={0.05} />
                <stop offset="95%" stopColor={colors.fill} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke={colors.grid} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: colors.text, fontSize: 10, fontWeight: 500 }} dy={15} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: colors.text, fontSize: 10, fontWeight: 500 }} width={30} />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: '12px',
                color: colors.tooltipText,
                fontSize: '11px'
              }}
              cursor={{ stroke: colors.tooltipBorder, strokeWidth: 1 }}
            />
            <Area type="monotone" dataKey="total" stroke={colors.stroke} strokeWidth={2} fillOpacity={1} fill="url(#colorUsage)" />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="w-full h-full bg-transparent" />
      )}
    </div>
  );
}
