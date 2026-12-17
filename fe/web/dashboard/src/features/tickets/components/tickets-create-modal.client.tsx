"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FolderOpen, X, Paperclip, RefreshCw, FileText, ImageIcon, VideoIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { TicketUserType, TicketDepartment, TicketPriority } from "../types";
import { Select } from "@/components/ui/Select";

const RichTextEditor = dynamic(() => import("@/components/ui/RichTextEditor"), {
  ssr: false,
  loading: () => <div className="h-40 border border-zinc-200 dark:border-zinc-800 rounded-lg animate-pulse bg-zinc-50 dark:bg-zinc-900/[0.05]" />
});

interface TicketsCreateModalProps {
  onClose: () => void;
  onSubmit: (data: {
    subject: string;
    content: string;
    userType: TicketUserType;
    department: TicketDepartment;
    priority: TicketPriority;
    attachments: { fileName: string; fileUrl: string; fileSize: number; mimeType?: string }[];
  }) => void;
  submitting: boolean;
  uploadFileToServer: (file: File) => Promise<{ fileName: string; fileUrl: string; fileSize: number; mimeType?: string } | null>;
}

export function TicketsCreateModal({
  onClose,
  onSubmit,
  submitting,
  uploadFileToServer,
}: TicketsCreateModalProps) {
  const t = useTranslations("SupportTickets");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Form states
  const [subject, setSubject] = useState("");
  const [userType, setUserType] = useState<TicketUserType>("MERCHANT");
  const [department, setDepartment] = useState<TicketDepartment>("TECHNICAL");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<{ fileName: string; fileUrl: string; fileSize: number; mimeType?: string }[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const resolved: any[] = [];
    for (let i = 0; i < files.length; i++) {
      const result = await uploadFileToServer(files[i]);
      if (result) resolved.push(result);
    }
    setAttachments((prev) => [...prev, ...resolved]);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getFileIcon = (mime?: string) => {
    if (!mime) return <FileText className="w-3.5 h-3.5 text-zinc-400" />;
    if (mime.startsWith("image/")) return <ImageIcon className="w-3.5 h-3.5 text-emerald-450" />;
    if (mime.startsWith("video/")) return <VideoIcon className="w-3.5 h-3.5 text-blue-450" />;
    return <FileText className="w-3.5 h-3.5 text-zinc-400" />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ subject, content, userType, department, priority, attachments });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#090909] border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden scale-100 transition-all duration-300">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-zinc-500" />
            {t("newTicket")}
          </h2>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-650 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-400">{t("subject")} <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              placeholder={t("subjectPlaceholder")}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-[#121212]/50 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 select-none">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-400">{t("userType")} <span className="text-red-500">*</span></label>
              <Select
                options={[
                  { label: t("merchant"), value: "MERCHANT" },
                  { label: t("developer"), value: "DEVELOPER" },
                  { label: t("customer"), value: "CUSTOMER" },
                ]}
                value={userType}
                onChange={(val: any) => setUserType(val)}
                searchable={false}
                placeholder={t("userTypePlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-400">{t("department")} <span className="text-red-500">*</span></label>
              <Select
                options={[
                  { label: t("deptTechnical"), value: "TECHNICAL" },
                  { label: t("deptSales"), value: "SALES" },
                  { label: t("deptAccounting"), value: "ACCOUNTING" },
                  { label: t("deptCustomerService"), value: "CUSTOMER_SERVICE" },
                ]}
                value={department}
                onChange={(val: any) => setDepartment(val)}
                searchable={false}
                placeholder={t("departmentPlaceholder")}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-400">{t("content")} <span className="text-red-500">*</span></label>
            <RichTextEditor content={content} onChange={setContent} placeholder={t("contentPlaceholder")} />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-400">{t("attachFiles")}</label>
            <div className="flex items-center gap-3 select-none">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || submitting}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#111] hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-800 dark:text-zinc-300 text-xs rounded-lg transition-all font-semibold active:scale-95 disabled:opacity-50"
              >
                {isUploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Paperclip className="w-3.5 h-3.5" />}
                {t("attachFiles")}
              </button>
              <span className="text-[10px] text-zinc-400">{t("fileSpecs")}</span>
            </div>

            {attachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 select-none">
                {attachments.map((att, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-xs">
                    <div className="flex items-center gap-2 overflow-hidden pr-2">
                      {att.mimeType?.startsWith("image/") ? (
                        <img src={att.fileUrl} alt={att.fileName} className="w-6 h-6 object-cover rounded" />
                      ) : (
                        getFileIcon(att.mimeType)
                      )}
                      <span className="truncate font-medium text-zinc-800 dark:text-zinc-400">{att.fileName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                      className="p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0c0c0c]/80 flex items-center justify-end gap-3 shrink-0">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-white dark:bg-[#111] hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-lg transition-colors">Cancel</button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || isUploading || !subject.trim() || !content.trim() || content === "<p></p>"}
            className="flex items-center gap-2 px-5 py-2.5 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg hover:opacity-90 font-semibold text-xs transition-all active:scale-95 shadow disabled:opacity-40"
          >
            {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5 rotate-45" />}
            {t("submitBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}
