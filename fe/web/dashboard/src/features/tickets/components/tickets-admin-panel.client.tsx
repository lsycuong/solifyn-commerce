"use client";

import { Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import { Ticket, TicketStatus, TicketPriority, TicketDepartment } from "../types";

interface TicketsAdminPanelProps {
  ticket: Ticket;
  onUpdateStatus: (status: TicketStatus) => void;
  onUpdateProperty: (field: 'priority' | 'department', value: any) => void;
  updatingProperties: boolean;
}

export function TicketsAdminPanel({
  ticket,
  onUpdateStatus,
  onUpdateProperty,
  updatingProperties,
}: TicketsAdminPanelProps) {
  const t = useTranslations("SupportTickets");

  return (
    <div className="px-4 py-3 border-t border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0c]/85 flex flex-wrap items-center justify-between gap-4 select-none shrink-0">
      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
        <Shield className="w-3.5 h-3.5 text-zinc-400 opacity-80" />
        {t("adminPanel")}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {/* Status Select */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">{t("changeStatus")}</span>
          <select
            value={ticket.status}
            onChange={(e) => onUpdateStatus(e.target.value as TicketStatus)}
            disabled={updatingProperties}
            className="py-1 px-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-[#111] text-xs font-semibold focus:outline-none transition-all focus:border-zinc-400 disabled:opacity-50"
          >
            <option value="PENDING">{t("statusPending")}</option>
            <option value="IN_PROGRESS">{t("statusInProgress")}</option>
            <option value="ANSWERED">{t("statusAnswered")}</option>
            <option value="CLOSED">{t("statusClosed")}</option>
          </select>
        </div>

        {/* Priority Select */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">{t("changePriority")}</span>
          <select
            value={ticket.priority}
            onChange={(e) => onUpdateProperty("priority", e.target.value as TicketPriority)}
            disabled={updatingProperties}
            className="py-1 px-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-[#111] text-xs font-semibold focus:outline-none transition-all focus:border-zinc-400 disabled:opacity-50"
          >
            <option value="LOW">{t("priorityLow")}</option>
            <option value="MEDIUM">{t("priorityMedium")}</option>
            <option value="HIGH">{t("priorityHigh")}</option>
          </select>
        </div>

        {/* Department Select */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">{t("changeDepartment")}</span>
          <select
            value={ticket.department}
            onChange={(e) => onUpdateProperty("department", e.target.value as TicketDepartment)}
            disabled={updatingProperties}
            className="py-1 px-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-[#111] text-xs font-semibold focus:outline-none transition-all focus:border-zinc-400 disabled:opacity-50"
          >
            <option value="TECHNICAL">TECHNICAL</option>
            <option value="SALES">SALES</option>
            <option value="ACCOUNTING">ACCOUNTING</option>
            <option value="CUSTOMER_SERVICE">CUSTOMER SERVICE</option>
          </select>
        </div>
      </div>
    </div>
  );
}
