"use client";

import { Upload, CheckCircle2, Loader2, X, AlertCircle, FileText } from "lucide-react";
import { UploadedFile } from "@/hooks/use-r2-upload";

interface EvidenceUploadZoneProps {
    label?: string;
    dragLabel?: string;
    files: UploadedFile[];
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemove?: (index: number) => void;
    accept?: string;
    compact?: boolean; // inline row style for reply box
}

export function EvidenceUploadZone({
    label,
    dragLabel = "Drag & drop or click to upload",
    files,
    onFileChange,
    onRemove,
    accept = "image/*,application/pdf,video/mp4,video/webm",
    compact = false,
}: EvidenceUploadZoneProps) {
    if (compact) {
        return (
            <div className="flex flex-col sm:flex-row gap-3 items-start">
                <div className="relative flex-shrink-0 border border-dashed border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 rounded-xl px-4 py-2 text-center cursor-pointer transition-all">
                    <input
                        type="file"
                        multiple
                        accept={accept}
                        onChange={onFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
                        <Upload className="w-4 h-4 text-zinc-400" />
                        <span>{label || "Upload evidence"}</span>
                    </div>
                </div>

                {files.length > 0 && (
                    <div className="flex flex-col gap-1.5 flex-1 max-h-28 overflow-y-auto w-full">
                        {files.map((file, idx) => (
                            <FilePill key={idx} file={file} onRemove={onRemove ? () => onRemove(idx) : undefined} />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {label && (
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {label}
                </label>
            )}
            <div className="relative border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-6 text-center hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all cursor-pointer group">
                <input
                    type="file"
                    multiple
                    accept={accept}
                    onChange={onFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Upload className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-2 group-hover:text-zinc-400 dark:group-hover:text-zinc-500 transition-colors" />
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {dragLabel}
                </p>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-600 mt-0.5">
                    Images, PDF, or Video · max 10 MB each
                </p>
            </div>

            {files.length > 0 && (
                <div className="space-y-2">
                    {files.map((file, idx) => (
                        <FilePill key={idx} file={file} onRemove={onRemove ? () => onRemove(idx) : undefined} />
                    ))}
                </div>
            )}
        </div>
    );
}

interface FilePillProps {
    file: UploadedFile;
    onRemove?: () => void;
}

export function FilePill({ file, onRemove }: FilePillProps) {
    const isError = file.progress === -1;
    const isDone = file.progress === 100;
    const isLoading = !isError && !isDone;

    return (
        <div className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs gap-3 ${isError
                ? "bg-red-50/50 dark:bg-red-950/10 border-red-200/60 dark:border-red-900/30"
                : "bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200/50 dark:border-zinc-800/60"
            }`}>
            <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className={`font-medium truncate max-w-[200px] ${isError ? "text-red-600 dark:text-red-400" : "text-zinc-800 dark:text-zinc-200"}`}>
                    {file.name}
                </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <span className="text-zinc-400 font-mono text-[10px]">{file.size}</span>
                {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />}
                {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                {isError && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
                {onRemove && isDone && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="ml-0.5 p-0.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 transition text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                    >
                        <X className="w-3 h-3" />
                    </button>
                )}
            </div>
        </div>
    );
}
