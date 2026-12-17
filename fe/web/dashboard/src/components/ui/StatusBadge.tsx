
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Capitalize the first letter of each word, replace _ with space */
function humanizeStatus(s: string): string {
  return s
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function safeTranslate(t: any, key: string, fallback: string): string {
  try {
    const result = t(key);
    // next-intl returns the key path as a string when missing in some envs
    // Guard against raw key paths being rendered (e.g. "Licenses.status.active")
    if (
      typeof result === 'string' &&
      result !== key &&
      !result.includes('.') &&
      result.length > 0
    ) {
      return result;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export const StatusBadge = ({
  status,
  t,
  className,
  children,
}: {
  status: string;
  t: any;
  className?: string;
  children?: React.ReactNode;
}) => {
  const configs: Record<string, { color: string }> = {
    succeeded: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    active: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    delivered: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    failed: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    processing: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    cancelled: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-350 border-zinc-500/20" },
    canceled: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-350 border-zinc-500/20" },
    revoked: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-350 border-zinc-500/20" },
    disabled: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-350 border-zinc-500/20" },
    expired: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-350 border-zinc-500/20" },
    requires_customer_action: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
    pending: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
    paused: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    canceling: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    // Dispute Statuses
    dispute_opened: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
    dispute_challenged: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    dispute_won: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    dispute_lost: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    dispute_accepted: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    dispute_cancelled: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    dispute_expired: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    warning_needs_response: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
    warning_under_review: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    warning_closed: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    needs_response: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    under_review: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    won: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    lost: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    closed: { color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20" },
    refunded: { color: "bg-red-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20" },
    partially_refunded: { color: "bg-zinc-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20" },
    // Product Type
    subscription: { color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20" },
    renewal: { color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20" },
    usage_based: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    one_time: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    single: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    // Balance Event Types
    payment: { color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    refund: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
    refund_reversal: { color: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20" },
    dispute: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    dispute_deduction: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
    dispute_reversal: { color: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20" },
    dispute_fees: { color: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20" },
    tax: { color: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20" },
    tax_reversal: { color: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20" },
    payment_fees: { color: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20" },
    refund_fees: { color: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/20" },
    payout: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    withdrawal: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
    payout_fees: { color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20" },
  };

  const config = configs[status] || configs.processing;
  const normalizedStatus = status ? status.toLowerCase() : '';

  const displayText =
    children ??
    (typeof t === 'function'
      ? safeTranslate(t, `status.${normalizedStatus}`, humanizeStatus(normalizedStatus))
      : humanizeStatus(normalizedStatus));

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md text-xs border whitespace-nowrap",
        config.color,
        className
      )}
    >
      {displayText}
    </span>
  );
};
