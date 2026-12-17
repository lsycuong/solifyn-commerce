"use client";

import { Search, Clock, User as UserIcon, FolderOpen, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Ticket, TicketStatus, TicketPriority, TicketDepartment } from "../types";
import { Select } from "@/components/ui/Select";
import { useUser } from "@/context/UserContext";

interface TicketsListProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  onSelectTicket: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterDepartment: string;
  setFilterDepartment: (d: string) => void;
  filterPriority: string;
  setFilterPriority: (p: string) => void;
  filterStatus: string;
  setFilterStatus: (s: string) => void;
  filterPlan: string;
  setFilterPlan: (p: string) => void;
  loadingTickets: boolean;
  isAdmin: boolean;
  onCreateClick: () => void;
  activeBusinessId?: string | null;
}

const STATUS_STYLES: Record<TicketStatus, string> = {
  PENDING: "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-500",
  IN_PROGRESS: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-500",
  ANSWERED: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-500",
  CLOSED: "bg-zinc-500/10 border-zinc-500/30 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400",
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  HIGH: "bg-red-500/10 border-red-500/20 text-red-500",
  MEDIUM: "bg-amber-500/10 border-amber-500/20 text-amber-500",
  LOW: "bg-zinc-500/10 border-zinc-500/20 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400",
};

export function TicketsList({
  tickets,
  selectedTicketId,
  onSelectTicket,
  searchQuery,
  setSearchQuery,
  filterDepartment,
  setFilterDepartment,
  filterPriority,
  setFilterPriority,
  filterStatus,
  setFilterStatus,
  filterPlan,
  setFilterPlan,
  loadingTickets,
  isAdmin,
  onCreateClick,
  activeBusinessId,
}: TicketsListProps) {
  const t = useTranslations("SupportTickets");
  const { isLive } = useUser();
  const platformBizId = isLive
    ? (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_LIVE || "019ed52f-d93a-761d-b35d-db98828f89bd")
    : (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_TEST || "019e9567-1f88-70d8-a267-3de499207c48");
  const isPlatformAgent = activeBusinessId === platformBizId;
  const isAuthorizedAgent = isAdmin || isPlatformAgent;

  const getStatusBadge = (status: TicketStatus) => {
    const keys: Record<TicketStatus, string> = { PENDING: "statusPending", IN_PROGRESS: "statusInProgress", ANSWERED: "statusAnswered", CLOSED: "statusClosed" };
    return <span className={`px-2 py-0.5 border rounded-full text-[10px] font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.PENDING}`}>{t(keys[status] || "statusPending")}</span>;
  };

  const getPriorityBadge = (priority: TicketPriority) => {
    const keys: Record<TicketPriority, string> = { HIGH: "priorityHigh", MEDIUM: "priorityMedium", LOW: "priorityLow" };
    return <span className={`px-2 py-0.5 border rounded-full text-[10px] font-semibold ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM}`}>{t(keys[priority] || "priorityMedium")}</span>;
  };

  const getDepartmentLabel = (dept: TicketDepartment) => {
    const keys: Record<TicketDepartment, string> = { TECHNICAL: "deptTechnical", SALES: "deptSales", ACCOUNTING: "deptAccounting", CUSTOMER_SERVICE: "deptCustomerService" };
    return t(keys[dept] || (dept as any));
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ticket.user?.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ticket.user?.firstName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = filterDepartment === "ALL" || ticket.department === filterDepartment;
    const matchesPriority = filterPriority === "ALL" || ticket.priority === filterPriority;
    const matchesStatus = filterStatus === "ALL" || ticket.status === filterStatus;

    const creatorPlan = (ticket.user as any)?.businessPlan || "STARTER";
    const matchesPlan = filterPlan === "ALL" || creatorPlan.toUpperCase() === filterPlan.toUpperCase();

    return matchesSearch && matchesDept && matchesPriority && matchesStatus && matchesPlan;
  });

  return (
    <div className={`w-full lg:w-96 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#090909]/60 backdrop-blur-md overflow-hidden ${selectedTicketId ? 'hidden lg:flex' : 'flex'}`}>
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 space-y-3 bg-white dark:bg-[#070707]/30">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 dark:text-zinc-400" />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 transition-all"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Select
            options={[
              { label: `${t("status")}: All`, value: "ALL" },
              { label: t("statusPending"), value: "PENDING" },
              { label: t("statusInProgress"), value: "IN_PROGRESS" },
              { label: t("statusAnswered"), value: "ANSWERED" },
              { label: t("statusClosed"), value: "CLOSED" },
            ]}
            value={filterStatus}
            onChange={setFilterStatus}
            searchable={false}
            className="w-full"
          />
          <Select
            options={[
              { label: "Dept: All", value: "ALL" },
              { label: t("deptTechnical"), value: "TECHNICAL" },
              { label: t("deptSales"), value: "SALES" },
              { label: t("deptAccounting"), value: "ACCOUNTING" },
              { label: t("deptCustomerService"), value: "CUSTOMER_SERVICE" },
            ]}
            value={filterDepartment}
            onChange={setFilterDepartment}
            searchable={false}
            className="w-full"
          />
        </div>
        {isAuthorizedAgent && (
          <div className="mt-2">
            <Select
              options={[
                { label: "Plan: All", value: "ALL" },
                { label: "Starter", value: "STARTER" },
                { label: "Pro", value: "PRO" },
                { label: "Business", value: "BUSINESS" },
              ]}
              value={filterPlan}
              onChange={setFilterPlan}
              searchable={false}
              className="w-full"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar bg-zinc-50/10 dark:bg-transparent">
        {loadingTickets && tickets.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-[96px] rounded-xl bg-zinc-100 dark:bg-zinc-900 animate-pulse border border-zinc-200/50 dark:border-zinc-800" />
            ))}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 dark:text-zinc-650 flex flex-col items-center justify-center gap-3">
            <FolderOpen className="w-10 h-10 opacity-30" />
            <p className="text-xs font-semibold">{t("noTickets")}</p>
            <button
              type="button"
              onClick={onCreateClick}
              className="px-3 py-1.5 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 text-[10px] font-semibold rounded-lg hover:opacity-90 active:scale-95 transition-all  flex items-center gap-1 select-none"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("createBtn")}
            </button>
          </div>
        ) : (
          filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => onSelectTicket(ticket.id)}
              className={`p-3.5 cursor-pointer rounded-xl border transition-all flex flex-col gap-2 select-none active:scale-[0.98] ${selectedTicketId === ticket.id
                ? "bg-blue-50/45 dark:bg-blue-500/10 border-blue-500 dark:border-blue-500"
                : "bg-white dark:bg-[#0c0c0c]/30 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/30"
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">{getDepartmentLabel(ticket.department)}</span>
                <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 opacity-60" />
                  {new Date(ticket.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 line-clamp-1">{ticket.subject}</h3>
              {isAdmin && (
                <div className="text-[10px] text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 line-clamp-1 flex items-center gap-1 font-semibold bg-zinc-100 dark:bg-zinc-900/50 px-1.5 py-0.5 rounded w-max">
                  <UserIcon className="w-3 h-3 opacity-65" />
                  {ticket.user?.firstName} {ticket.user?.lastName || ticket.user?.email}
                </div>
              )}
              <div className="flex items-center justify-between mt-1 gap-2">
                {getStatusBadge(ticket.status)}
                {getPriorityBadge(ticket.priority)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
