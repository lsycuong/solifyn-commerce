import { useState, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import { Tooltip } from "./Tooltip";

interface DetailedDateProps {
    date: string | Date;
    className?: string;
    showTime?: boolean;
}

const CopyRow = ({ label, value, isMono = false }: { label: string; value: string; isMono?: boolean }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div
            onClick={handleCopy}
            className="group/row flex flex-col cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 px-2 -mx-2 py-1.5 rounded-md transition-all duration-200"
        >
            <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-zinc-600 dark:text-zinc-300">{label}:</p>
                {copied ? (
                    <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                ) : (
                    <Copy className="w-3.5 h-3.5 text-zinc-600 opacity-0 group-hover/row:opacity-100 transition-opacity shrink-0" />
                )}
            </div>
            <p className={`text-xs transition-colors mt-0.5 ${copied ? "text-emerald-400" : "text-zinc-800 dark:text-zinc-200"}`}>
                {value}
            </p>
        </div>
    );
};

const DetailedDateTooltip = ({ dateSource }: { dateSource: string | Date }) => {
    const date = new Date(dateSource);
    const tz = typeof window !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

    const localStr = date.toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });

    const utcStr =
        date.toLocaleString("en-US", {
            timeZone: "UTC",
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        }) + " UTC";

    // Relative time logic
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    let relative = "";
    if (diffInSeconds < 60) relative = `${Math.max(0, diffInSeconds)} seconds ago`;
    else if (diffInSeconds < 3600) relative = `${Math.floor(diffInSeconds / 60)} minutes ago`;
    else if (diffInSeconds < 86400) relative = `${Math.floor(diffInSeconds / 3600)} hours ago`;
    else relative = `${Math.floor(diffInSeconds / 86400)} days ago`;

    return (
        <div className="space-y-1 py-1 min-w-[220px]">
            <CopyRow label={tz} value={localStr} />
            <div className="h-px bg-black/5 dark:bg-zinc-200/5 mx-[-8px]" />
            <CopyRow label="UTC" value={utcStr} />
            <div className="h-px bg-black/5 dark:bg-zinc-200/5 mx-[-8px]" />
            <CopyRow label="Relative" value={relative} />
            <div className="h-px bg-black/5 dark:bg-zinc-200/5 mx-[-8px]" />
            <CopyRow label="Timestamp" value={date.getTime().toString()} isMono />
        </div>
    );
};

export function DetailedDate({ date, className = "", showTime = true }: DetailedDateProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const d = new Date(date);

    if (!mounted) {
        // Safe, server-side friendly rendering that matches the client on first hydration
        return (
            <div className={`flex flex-col ${className}`}>
                <span className="text-zinc-900 dark:text-zinc-200">
                    {d.getUTCFullYear()}-{String(d.getUTCMonth() + 1).padStart(2, "0")}-{String(d.getUTCDate()).padStart(2, "0")}
                </span>
                {showTime && (
                    <span className="text-zinc-900 dark:text-zinc-400">
                        {String(d.getUTCHours()).padStart(2, "0")}:{String(d.getUTCMinutes()).padStart(2, "0")} UTC
                    </span>
                )}
            </div>
        );
    }

    return (
        <Tooltip content={<DetailedDateTooltip dateSource={date} />} position="top">
            <div className={`flex flex-col cursor-help ${className}`}>
                <span className="text-zinc-900 dark:text-zinc-200" suppressHydrationWarning>
                    {d.toLocaleDateString()}
                </span>
                {showTime && (
                    <span className="text-zinc-900 dark:text-zinc-400" suppressHydrationWarning>
                        {d.toLocaleTimeString()}
                    </span>
                )}
            </div>
        </Tooltip>
    );
}
