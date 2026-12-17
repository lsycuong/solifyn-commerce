import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown, Check, Database, ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { MeterDetails, UsageEvent, MeterCustomer } from "../../types/meter";
import { MeterActivityChart } from "./meter-activity-chart.client";
import { PaginatedDataTable, ColumnDef, useDataTable } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { DateRangePicker } from "@/components/ui/DateRangePicker";

const TIMEFRAMES = [
  "Today", "Yesterday", "This Week", "Last Week", "This Month", "Last Month", "This Year", "Last Year", "All Time", "Custom Range"
];

interface MeterDetailsProps {
  meter: MeterDetails;
  loading?: boolean;
  eventsTableState: ReturnType<typeof useDataTable>;
  customersTableState: ReturnType<typeof useDataTable>;
  onBack?: () => void;
}

export function MeterDetailsView({
  meter,
  loading,
  eventsTableState,
  customersTableState,
  onBack
}: MeterDetailsProps) {
  const bt = useTranslations('Dashboard');
  const mt = useTranslations('Meters');
  const tp = useTranslations('Payments');
  const [activeTab, setActiveTab] = useState('Overview');
  const [showTimeframeMenu, setShowTimeframeMenu] = useState(false);
  const timeframeRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const tfKey = meter ? `${meter.id}_timeframe` : "meter_timeframe";
  const startKey = meter ? `${meter.id}_start` : "meter_start";
  const endKey = meter ? `${meter.id}_end` : "meter_end";

  const timeframe = searchParams.get(tfKey) || "This Month";
  const customStart = searchParams.get(startKey) || "";
  const customEnd = searchParams.get(endKey) || "";

  // Pagination states
  const [eventsPageNumber, setEventsPageNumber] = useState(1);
  const [eventsPageSize, setEventsPageSize] = useState(10);
  const [customersPageNumber, setCustomersPageNumber] = useState(1);
  const [customersPageSize, setCustomersPageSize] = useState(10);

  useEffect(() => {
    setEventsPageNumber(1);
    setCustomersPageNumber(1);
  }, [meter?.id]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (timeframeRef.current && !timeframeRef.current.contains(event.target as HTMLElement)) {
        setShowTimeframeMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const buildQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null) params.delete(k);
        else params.set(k, v);
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleTimeframeChange = (tf: string) => {
    router.push(
      pathname + "?" + buildQueryString({ [tfKey]: tf, [startKey]: null, [endKey]: null }),
      { scroll: false }
    );
    setShowTimeframeMenu(false);
  };

  const getLabel = () => {
    if (timeframe === 'Custom Range' && customStart && customEnd) {
      return `${customStart} — ${customEnd}`;
    }
    return mt(`details.timeframes.${timeframe}`) || timeframe;
  };

  const customerData = useMemo(() => {
    if (!meter?.usageEvents) return [];
    const grouped = meter.usageEvents.reduce((acc: Record<string, MeterCustomer>, curr: UsageEvent) => {
      if (!acc[curr.customerId]) {
        acc[curr.customerId] = {
          customerId: curr.customerId,
          totalUsage: 0,
          lastActivity: curr.timestamp
        };
      }
      acc[curr.customerId].totalUsage += curr.value;
      if (new Date(curr.timestamp) > new Date(acc[curr.customerId].lastActivity)) {
        acc[curr.customerId].lastActivity = curr.timestamp;
      }
      return acc;
    }, {});
    return Object.values(grouped);
  }, [meter]);

  const sortedEvents = useMemo(() => {
    const events = [...(meter?.usageEvents || [])];
    if (!eventsTableState.sortConfig.key) return events;
    const direction = eventsTableState.sortConfig.direction === 'asc' ? 1 : -1;
    return events.sort((a, b) => {
      let aVal = a[eventsTableState.sortConfig.key as keyof UsageEvent];
      let bVal = b[eventsTableState.sortConfig.key as keyof UsageEvent];
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }, [meter?.usageEvents, eventsTableState.sortConfig]);

  const paginatedEvents = useMemo(() => {
    return sortedEvents.slice((eventsPageNumber - 1) * eventsPageSize, eventsPageNumber * eventsPageSize);
  }, [sortedEvents, eventsPageNumber, eventsPageSize]);

  const sortedCustomers = useMemo(() => {
    const customers = [...customerData];
    if (!customersTableState.sortConfig.key) return customers;
    const direction = customersTableState.sortConfig.direction === 'asc' ? 1 : -1;
    return customers.sort((a, b) => {
      let aVal = a[customersTableState.sortConfig.key as keyof MeterCustomer];
      let bVal = b[customersTableState.sortConfig.key as keyof MeterCustomer];
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }, [customerData, customersTableState.sortConfig]);

  const paginatedCustomers = useMemo(() => {
    return sortedCustomers.slice((customersPageNumber - 1) * customersPageSize, customersPageNumber * customersPageSize);
  }, [sortedCustomers, customersPageNumber, customersPageSize]);

  const eventColumns: ColumnDef<UsageEvent>[] = [
    {
      id: 'id',
      label: 'table.id',
      renderCell: (event) => (
        <span className=" text-zinc-600 dark:text-zinc-300">#{event.id.substring(0, 8)}</span>
      )
    },
    {
      id: 'customerId',
      label: 'table.customer',
      renderCell: (event) => (
        <span className="text-xs  text-zinc-900 dark:text-zinc-200">{event.customerId}</span>
      )
    },
    {
      id: 'value',
      label: 'table.value',
      renderCell: (event) => (
        <span className="text-xs  text-zinc-900 dark:text-zinc-200">{event.value}</span>
      )
    },
    {
      id: 'timestamp',
      label: 'table.date',
      renderCell: (event) => (
        <DetailedDate date={event.timestamp} />
      )
    }
  ];

  const customerColumns: ColumnDef<MeterCustomer>[] = [
    {
      id: 'customerId',
      label: 'table.customer',
      renderCell: (row) => (
        <span className="text-xs  text-zinc-900 dark:text-zinc-200">{row.customerId}</span>
      )
    },
    {
      id: 'lastActivity',
      label: 'table.lastActivity',
      renderCell: (row) => (
        <DetailedDate date={row.lastActivity} />
      )
    },
    {
      id: 'totalUsage',
      label: 'table.totalConsumption',
      align: 'right',
      renderCell: (row) => (
        <span className="text-xs  text-zinc-900 dark:text-zinc-200">
          {row.totalUsage} {meter?.unit}
        </span>
      )
    }
  ];

  return (
    <div className="flex-1 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden relative bg-white dark:bg-zinc-950">
      <div className="px-4 flex items-center border-b border-zinc-100 dark:border-zinc-800/50">
        {onBack && (
          <button
            onClick={onBack}
            className="p-1.5 md:hidden mr-2 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded-lg text-zinc-500 hover:text-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        {['Overview', 'Events', 'Customers'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-5  relative transition-colors ${activeTab === tab ? "text-zinc-950 dark:text-zinc-200" : "text-zinc-400 hover:text-zinc-600"
              }`}
          >
            {mt(`details.tabs.${tab}`)}
            {activeTab === tab && (
              <motion.div layoutId="tab-underline" className="absolute bottom-0 left-4 right-4 h-0.5 bg-zinc-950 dark:bg-zinc-200" />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
        {activeTab === 'Overview' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h4 className=" text-zinc-900 dark:text-zinc-200">{mt('details.activity')}</h4>
              <div className="flex items-center gap-3">
                <div className="relative" ref={timeframeRef}>
                  <button
                    onClick={() => setShowTimeframeMenu(!showTimeframeMenu)}
                    className="flex items-center gap-2 px-3 py-2 rounded-md bg-zinc-100 dark:bg-zinc-800  text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {getLabel()}
                    <ChevronDown className={`w-3 h-3 transition-transform ${showTimeframeMenu ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {showTimeframeMenu && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute p-1 right-0 mt-2 w-48 bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden"
                      >
                        <div className="max-h-64 overflow-y-auto pr-1">
                          {TIMEFRAMES.map((item) => (
                            <button
                              key={item}
                              onClick={() => handleTimeframeChange(item)}
                              className={`w-full flex rounded-md items-center justify-between px-4 py-2  transition-colors ${timeframe === item
                                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-200"
                                : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-950 dark:hover:text-zinc-200"
                                }`}
                            >
                              {mt(`details.timeframes.${item}`)}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {timeframe === "Custom Range" && (
                  <DateRangePicker
                    startDate={customStart}
                    endDate={customEnd}
                    onApply={(start, end) => {
                      router.push(
                        pathname + "?" + buildQueryString({ [tfKey]: "Custom Range", [startKey]: start, [endKey]: end }),
                        { scroll: false }
                      );
                    }}
                    onClear={() => {
                      router.push(
                        pathname + "?" + buildQueryString({ [tfKey]: "This Month", [startKey]: null, [endKey]: null }),
                        { scroll: false }
                      );
                    }}
                    t={tp}
                    align="left"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { label: mt('details.currentMonth'), value: meter?.usageEvents?.length || 0 },
                { label: mt('details.allTime'), value: meter?._count?.usageEvents || 0 }
              ].map((card, i) => (
                <div key={i} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                  <p className="text-xs  text-zinc-600 dark:text-zinc-300">{card.label}</p>
                  <h5 className="text-3xl  text-zinc-900 dark:text-zinc-200 tracking-tighter">{card.value}</h5>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h4 className=" text-zinc-900 dark:text-zinc-200">{mt('details.meterQuantities')}</h4>
              <MeterActivityChart events={meter?.usageEvents || []} />
            </div>
          </div>
        )}

        {activeTab === 'Events' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className=" text-zinc-900 dark:text-zinc-200">{mt('details.consumptionEvents')}</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 ">{mt('details.eventsRecorded', { count: meter?.usageEvents?.length || 0 })}</p>
            </div>
            <PaginatedDataTable
              data={paginatedEvents}
              columns={eventColumns}
              tableState={eventsTableState}
              loading={loading}
              emptyText={mt('details.noEvents')}
              emptyIcon={<Database className="w-6 h-6" />}
              bt={bt}
              getKey={(row) => row.id}
              pagination={{
                pageSize: eventsPageSize,
                setPageSize: (size) => { setEventsPageSize(size); setEventsPageNumber(1); },
                pageNumber: eventsPageNumber,
                setPageNumber: setEventsPageNumber,
                totalCount: sortedEvents.length
              }}
            />
          </div>
        )}

        {activeTab === 'Customers' && (
          <div className="space-y-6">
            <h4 className=" text-zinc-900 dark:text-zinc-200">{mt('details.customerBreakdown')}</h4>
            <PaginatedDataTable
              data={paginatedCustomers}
              columns={customerColumns}
              tableState={customersTableState}
              loading={loading}
              emptyText={mt('details.noCustomerActivity')}
              emptyIcon={<Database className="w-6 h-6" />}
              bt={bt}
              getKey={(row) => row.customerId}
              pagination={{
                pageSize: customersPageSize,
                setPageSize: (size) => { setCustomersPageSize(size); setCustomersPageNumber(1); },
                pageNumber: customersPageNumber,
                setPageNumber: setCustomersPageNumber,
                totalCount: sortedCustomers.length
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
