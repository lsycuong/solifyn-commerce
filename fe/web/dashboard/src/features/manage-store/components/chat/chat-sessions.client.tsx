"use client";

import React, { useState, useEffect, useMemo } from "react";
import { MessageSquare, Search, Clock, User as UserIcon, Pin } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChatSession } from "../../types";

interface ChatSessionsProps {
  sessions: ChatSession[];
  selectedCustomerId: string | null;
  loadingSessions: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSelectSession: (customerId: string) => void;
  activeBusinessId?: string | null;
}

export function ChatSessions({
  sessions,
  selectedCustomerId,
  loadingSessions,
  searchQuery,
  setSearchQuery,
  onSelectSession,
  activeBusinessId,
}: ChatSessionsProps) {
  const t = useTranslations("MerchantChat");
  const [pinnedCustomerIds, setPinnedCustomerIds] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("solifyn_pinned_sessions:v1");
      if (stored) setPinnedCustomerIds(JSON.parse(stored));
    }
  }, []);

  const togglePinSession = (e: React.MouseEvent, customerId: string) => {
    e.stopPropagation();
    setPinnedCustomerIds((prev) => {
      const next = prev.includes(customerId)
        ? prev.filter((id) => id !== customerId)
        : [...prev, customerId];
      localStorage.setItem("solifyn_pinned_sessions:v1", JSON.stringify(next));
      return next;
    });
  };

  const filteredSessions = sessions.filter((session) => {
    if (!session.customer) return false;
    const name = `${session.customer.firstName || ""} ${session.customer.lastName || ""}`.toLowerCase();
    const email = session.customer.email.toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  const sortedSessions = useMemo(() => {
    return [...filteredSessions].sort((a, b) => {
      const aPinned = pinnedCustomerIds.includes(a.customerId);
      const bPinned = pinnedCustomerIds.includes(b.customerId);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [filteredSessions, pinnedCustomerIds]);

  return (
    <div className={`w-full lg:w-96 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#090909]/60 backdrop-blur-md overflow-hidden ${selectedCustomerId ? "hidden lg:flex" : "flex"}`}>
      {/* Search Header & Plan Filter */}
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#070707]/30 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-800 focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* Sessions items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-zinc-50/30 dark:bg-transparent custom-scrollbar">
        {loadingSessions && sessions.length === 0 ? (
          <div className="space-y-2 p-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-900 animate-pulse border border-zinc-150/40 dark:border-zinc-800/40" />
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 flex flex-col items-center justify-center gap-2">
            <MessageSquare className="w-8 h-8 opacity-20" />
            <p className="text-xs font-semibold">{t("noSessions")}</p>
            <p className="text-[10px] text-zinc-500 max-w-[200px] mx-auto mt-0.5 leading-relaxed">{t("noSessionsDesc")}</p>
          </div>
        ) : (
          sortedSessions.map((session) => {
            const isActive = session.customerId === selectedCustomerId;
            const isUnread = session.senderType === "CUSTOMER" && !isActive;
            const cust = session.customer;
            const displayName = cust
              ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() || cust.email
              : "Customer";

            return (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.customerId)}
                className={`p-3 cursor-pointer rounded-xl border transition-all flex gap-3 select-none active:scale-[0.98] group relative ${isActive
                  ? "bg-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:text-zinc-950 border-transparent "
                  : "bg-white dark:bg-[#0c0c0c]/10 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/30"
                  }`}
              >
                {/* Customer Avatar */}
                <div className="w-10 h-10 rounded-full border border-zinc-200/50 dark:border-zinc-800 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 text-xs font-bold overflow-hidden shrink-0">
                  {cust?.avatarUrl ? (
                    <img src={cust.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-zinc-500" />
                  )}
                </div>

                {/* Meta info & last message */}
                <div className="flex-1 min-w-0 text-left flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className={`text-xs font-bold truncate ${isActive ? "text-inherit" : "text-zinc-900 dark:text-zinc-100"}`}>
                        {displayName}
                      </span>
                    </div>
                    <span className={`text-[9px] shrink-0 opacity-60 flex items-center gap-1 font-medium ${isActive ? "text-inherit" : "text-zinc-500"}`}>
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className={`text-[10px] truncate mt-1 ${isUnread ? "font-bold text-black dark:text-white" : "opacity-60"} ${isActive ? "text-inherit" : "text-zinc-600"}`}>
                    {session.content}
                  </p>
                </div>

                {/* Right actions: Pin & Unread indicator */}
                <div className="flex flex-col items-end justify-between shrink-0 select-none">
                  <button
                    type="button"
                    onClick={(e) => togglePinSession(e, session.customerId)}
                    className={`p-1 rounded-md transition-all hover:bg-zinc-200/50 dark:hover:bg-zinc-850/50 ${pinnedCustomerIds.includes(session.customerId)
                        ? "text-indigo-500 opacity-100"
                        : "text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100"
                      } ${isActive ? "text-inherit hover:bg-white/10 dark:hover:bg-black/10" : ""}`}
                    title={pinnedCustomerIds.includes(session.customerId) ? "Unpin conversation" : "Pin conversation"}
                  >
                    <Pin className={`w-3.5 h-3.5 ${pinnedCustomerIds.includes(session.customerId) ? "fill-current" : ""}`} />
                  </button>

                  {isUnread && (
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
