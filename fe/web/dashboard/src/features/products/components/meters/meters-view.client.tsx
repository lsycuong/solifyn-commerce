'use client';

import { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Gauge, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { Meter, MeterDetails } from "../../types/meter";
import { fetchMeters, fetchMeter, deleteMeter, unarchiveMeter } from "../../services/meter.service";
import { MeterSidebar } from "./meter-sidebar.client";
import { MeterDetailsView } from "./meter-details.client";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Toast } from "@/components/ui/Toast";
import { useDataTable } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

interface MetersViewProps {
  initialMeters: Meter[];
  initialMeterDetails: MeterDetails | null;
  selectedIdFromUrl?: string;
  locale: string;
}

export function MetersView({ initialMeters, initialMeterDetails, selectedIdFromUrl, locale }: MetersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const bt = useTranslations('Dashboard');
  const mt = useTranslations('Meters');

  const [statusFilter, setStatusFilter] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");

  const selectedId = selectedIdFromUrl || initialMeters.filter(m => !m.archived)[0]?.id || initialMeters[0]?.id || null;

  const setSelectedId = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set('selectedId', id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Modal states
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
    isDestructive?: boolean;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => { },
  });

  // Toast state
  const [toast, setToast] = useState<{
    isOpen: boolean;
    message: string;
    type: "success" | "error";
  }>({
    isOpen: false,
    message: "",
    type: "success",
  });

  // Table states
  const eventsTableState = useDataTable({
    initialColumns: [{ id: 'id' }, { id: 'customerId' }, { id: 'value' }, { id: 'timestamp' }],
    initialSort: { key: 'timestamp', direction: 'desc' }
  });

  const customersTableState = useDataTable({
    initialColumns: [{ id: 'customerId' }, { id: 'lastActivity' }, { id: 'totalUsage' }],
    initialSort: { key: 'totalUsage', direction: 'desc' }
  });

  const searchParams = useSearchParams();
  const tfKey = selectedId ? `${selectedId}_timeframe` : "meter_timeframe";
  const startKey = selectedId ? `${selectedId}_start` : "meter_start";
  const endKey = selectedId ? `${selectedId}_end` : "meter_end";

  const timeframe = searchParams.get(tfKey) || "This Month";
  const customStart = searchParams.get(startKey) || "";
  const customEnd = searchParams.get(endKey) || "";

  // Helper to compute start_date and end_date based on timeframe/custom range
  const { startDateStr, endDateStr } = useMemo(() => {
    let start: Date | null = null;
    let end: Date | null = null;
    const now = new Date();

    if (timeframe === "Today") {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (timeframe === "Yesterday") {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (timeframe === "This Week") {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const tempDate = new Date(now);
      tempDate.setDate(diff);
      start = tempDate;
      start.setHours(0, 0, 0, 0);
    } else if (timeframe === "Last Week") {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1) - 7;
      const tempDate = new Date(now);
      tempDate.setDate(diff);
      start = tempDate;
      start.setHours(0, 0, 0, 0);
      end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else if (timeframe === "This Month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (timeframe === "Last Month") {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    } else if (timeframe === "This Year") {
      start = new Date(now.getFullYear(), 0, 1);
    } else if (timeframe === "Last Year") {
      start = new Date(now.getFullYear() - 1, 0, 1);
      end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
    } else if (timeframe === "Custom Range" && customStart && customEnd) {
      start = new Date(customStart);
      start.setHours(0,0,0,0);
      end = new Date(customEnd);
      end.setHours(23, 59, 59, 999);
    }

    return {
      startDateStr: start ? start.toISOString() : undefined,
      endDateStr: end ? end.toISOString() : undefined
    };
  }, [timeframe, customStart, customEnd]);

  // Data Fetching with TanStack Query
  const { data: meters = initialMeters } = useQuery({
    queryKey: ['meters'],
    queryFn: () => fetchMeters(),
    initialData: initialMeters,
    staleTime: 30000,
  });

  const { data: meterDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['meter', selectedId, startDateStr, endDateStr],
    queryFn: () => fetchMeter(selectedId!, startDateStr, endDateStr),
    enabled: !!selectedId,
    initialData: (selectedId === initialMeterDetails?.id && timeframe === "This Month" && !customStart && !customEnd) ? initialMeterDetails : undefined,
    staleTime: 30000,
  });

  const filteredMeters = useMemo(() => {
    return meters.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "active" ? !m.archived : m.archived;
      return matchesSearch && matchesStatus;
    });
  }, [meters, search, statusFilter]);

  // Auto-select first meter when switching status filters
  useEffect(() => {
    if (filteredMeters.length > 0 && (!selectedId || !filteredMeters.find(m => m.id === selectedId))) {
      setSelectedId(filteredMeters[0].id);
    }
  }, [statusFilter, filteredMeters, selectedId]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ isOpen: true, message, type });
  };

  const handleArchive = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: mt('messages.archiveTitle'),
      description: mt('messages.archiveConfirm'),
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteMeter(id);
          await queryClient.invalidateQueries({ queryKey: ['meters'] });
          router.refresh();
          showToast(mt('messages.archiveSuccess'));
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          showToast(mt('messages.archiveError'), "error");
        }
      }
    });
  };

  const handleUnarchive = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: mt('messages.unarchiveTitle'),
      description: mt('messages.unarchiveConfirm'),
      isDestructive: false,
      onConfirm: async () => {
        try {
          await unarchiveMeter(id);
          await queryClient.invalidateQueries({ queryKey: ['meters'] });
          router.refresh();
          showToast(mt('messages.unarchiveSuccess'));
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          showToast(mt('messages.unarchiveError'), "error");
        }
      }
    });
  };

  const handleCopyToLive = (meter: Meter) => {
    setConfirmModal({
      isOpen: true,
      title: mt('messages.copyToLiveTitle'),
      description: mt('messages.copyToLiveConfirm', { name: meter.name }),
      onConfirm: () => {
        showToast(mt('messages.copyToLiveSuccess'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast(mt('messages.copyToClipboard'));
  };

  const handleDuplicate = (meter: Meter) => {
    router.push(`/products/meters/create?duplicateId=${meter.id}`);
  };

  const handleBack = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete('selectedId');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const hasSelectedIdInUrl = !!selectedIdFromUrl;

  return (
    <div className="flex flex-col md:flex-row gap-6 h-auto md:h-[900px]">
      <MeterSidebar
        meters={filteredMeters}
        selectedId={selectedId}
        onSelect={setSelectedId}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onArchive={handleArchive}
        onUnarchive={handleUnarchive}
        onDuplicate={handleDuplicate}
        onCopyToLive={handleCopyToLive}
        onCopyId={copyToClipboard}
        search={search}
        onSearchChange={setSearch}
        className={hasSelectedIdInUrl ? "hidden md:flex" : "flex"}
      />

      <div className={cn("flex-1 h-[600px] md:h-full flex flex-col relative", !hasSelectedIdInUrl && "hidden md:flex")}>
        {selectedId ? (
          <MeterDetailsView
            meter={meterDetails as MeterDetails}
            loading={isLoadingDetails}
            eventsTableState={eventsTableState}
            customersTableState={customersTableState}
            onBack={handleBack}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-center border border-zinc-200 dark:border-zinc-800 rounded-xl">
            <div className="w-16 h-16 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-200 mb-4 border border-zinc-100 dark:border-zinc-800">
              <Gauge className="w-8 h-8 opacity-20" />
            </div>
            <h3 className=" text-zinc-900 dark:text-zinc-200">{mt('details.noMeterSelected')}</h3>
          </div>
        )}

        <AnimatePresence>
          {isLoadingDetails && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/50 dark:bg-[#09090b]/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl"
            >
              <Loader2 className="w-8 h-8 text-zinc-900 dark:text-zinc-200 animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        isDestructive={confirmModal.isDestructive}
      />

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}
