"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, X, File, Loader2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FileUploaderProps {
  onUploadSuccess: (fileId: string, filename: string) => void;
  onClear: () => void;
  label?: string;
  accept?: string;
  initialFile?: { id: string, filename: string } | null;
  className?: string;
}

export function FileUploader({
  onUploadSuccess,
  onClear,
  label = "Upload File",
  accept = ".jpg,.jpeg,.png,.gif,.pdf",
  initialFile = null,
  className
}: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<{ id: string, filename: string } | null>(initialFile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with prop when it changes (e.g. when opening a different dispute)
  useEffect(() => {
    setFile(initialFile);
  }, [initialFile?.id, initialFile?.filename]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const result = await apiFetch("/transactions/disputes/upload", {
        method: "POST",
        body: formData,
      });

      setFile({ id: result.id, filename: selectedFile.name });
      onUploadSuccess(result.id, selectedFile.name);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    onClear();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={cn("space-y-2", className)}>
      <label className=" text-zinc-400 ml-0.5">{label}</label>

      <div
        onClick={() => !file && !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-lg transition-all flex flex-col items-center justify-center p-4 min-h-[100px]",
          file
            ? "border-emerald-500/20 bg-emerald-500/[0.02]"
            : "border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20 bg-white dark:bg-black",
          isUploading && "opacity-60 cursor-not-allowed"
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={accept}
          onChange={handleFileChange}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
            <span className="text-zinc-600 dark:text-zinc-300">Uploading...</span>
          </div>
        ) : file ? (
          <div className="w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 bg-emerald-500/10 rounded-lg">
                <File className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className=" text-zinc-900 dark:text-zinc-200 truncate">
                  {file.filename}
                </span>
                <span className="text-zinc-400  er">
                  ID: {file.id.slice(0, 8)}...
                </span>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-1.5 hover:bg-zinc-200 dark:hover:bg-white/10 rounded-md text-zinc-400 hover:text-red-500 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="p-2 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5 text-zinc-400" />
            </div>
            <div className="text-center">
              <span className=" text-zinc-600 dark:text-zinc-300">
                Click to upload
              </span>
              <p className="text-zinc-400 mt-0.5">
                PDF, JPG, PNG or GIF (max 5MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
