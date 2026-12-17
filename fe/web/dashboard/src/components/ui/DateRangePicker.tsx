"use client";

import { useState, useRef, useEffect } from "react";
import {
  Calendar, ChevronRight, XCircle,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onApply: (start: string, end: string) => void;
  onClear: () => void;
  t: any; // translations
  placeholder?: string;
  className?: string;
  defaultOpen?: boolean;
  inline?: boolean;
  align?: "left" | "right";
}

export function DateRangePicker({
  startDate,
  endDate,
  onApply,
  onClear,
  t,
  placeholder = t('reports.sections.dateRange') || "Select Date Range",
  className,
  defaultOpen = false,
  inline = false,
  align = "right"
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(inline || defaultOpen);
  const [currentStart, setCurrentStart] = useState(startDate);
  const [currentEnd, setCurrentEnd] = useState(endDate);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<{ y: 'bottom' | 'top'; x: 'left' | 'right' }>({
    y: 'bottom',
    x: align,
  });

  useEffect(() => {
    if (!isOpen || inline) return;

    const handlePositioning = () => {
      if (!containerRef.current || !menuRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const menuRect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let newY: 'bottom' | 'top' = 'bottom';
      let newX: 'left' | 'right' = align;

      // 1. Vertical check (if it overflows at the bottom, place it on top)
      if (containerRect.bottom + menuRect.height > viewportHeight) {
        if (containerRect.top - menuRect.height > 0) {
          newY = 'top';
        }
      }

      // 2. Horizontal check (if it overflows at the right, place it left-aligned)
      if (align === 'left') {
        if (containerRect.left + menuRect.width > viewportWidth) {
          newX = 'right';
        }
      } else {
        if (containerRect.right - menuRect.width < 0) {
          newX = 'left';
        }
      }

      // Edge case: explicitly check right boundary collision
      if (containerRect.left + menuRect.width > viewportWidth && newX === 'left') {
        newX = 'right';
      }

      setPlacement({ y: newY, x: newX });
    };

    handlePositioning();
    const frameId = requestAnimationFrame(handlePositioning);
    const timeoutId = setTimeout(handlePositioning, 50);

    window.addEventListener('resize', handlePositioning);
    window.addEventListener('scroll', handlePositioning, { capture: true, passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handlePositioning);
      window.removeEventListener('scroll', handlePositioning, { capture: true });
    };
  }, [isOpen, align, inline]);

  useEffect(() => {
    setCurrentStart(startDate);
    setCurrentEnd(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (!inline) setIsOpen(false);
      }
    };
    if (isOpen && !inline) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, inline]);

  const handleApply = () => {
    onApply(currentStart, currentEnd);
    if (!inline) setIsOpen(false);
  };

  const handleClear = () => {
    setCurrentStart("");
    setCurrentEnd("");
    onClear();
    if (!inline) setIsOpen(false);
  };

  const presets = [
    { label: t('reports.presets.last30Days'), start: (() => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().split('T')[0]; })(), end: new Date().toISOString().split('T')[0] },
    { label: t('reports.presets.monthToDate'), start: (() => { const d = new Date(); d.setDate(1); return d.toISOString().split('T')[0]; })(), end: new Date().toISOString().split('T')[0] },
    { label: t('reports.presets.thisMonth'), start: (() => { const d = new Date(); d.setDate(1); return d.toISOString().split('T')[0]; })(), end: new Date().toISOString().split('T')[0] },
    { label: t('reports.presets.lastMonth'), start: (() => { const d = new Date(); d.setMonth(d.getMonth() - 1); d.setDate(1); return d.toISOString().split('T')[0]; })(), end: (() => { const d = new Date(); d.setDate(0); return d.toISOString().split('T')[0]; })() },
    { label: t('reports.presets.yearToDate'), start: (() => { const d = new Date(); d.setMonth(0); d.setDate(1); return d.toISOString().split('T')[0]; })(), end: new Date().toISOString().split('T')[0] },
  ];

  const handleApplyPreset = (preset: any) => {
    setCurrentStart(preset.start);
    setCurrentEnd(preset.end);
    if (inline) onApply(preset.start, preset.end);
  };

  const handleDateSelect = (date: string) => {
    if (!currentStart || (currentStart && currentEnd)) {
      setCurrentStart(date);
      setCurrentEnd("");
      if (inline) onApply(date, "");
    } else {
      if (new Date(date) < new Date(currentStart)) {
        setCurrentEnd(currentStart);
        setCurrentStart(date);
        if (inline) onApply(date, currentStart);
      } else {
        setCurrentEnd(date);
        if (inline) onApply(currentStart, date);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {!inline && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-zinc-800/70 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-gray-200/70 dark:hover:bg-zinc-800 transition-all  active:scale-[0.98] whitespace-nowrap"
        >
          <Calendar className="w-4 h-4" />
          {startDate && endDate ? (
            <span>{startDate} — {endDate}</span>
          ) : (
            <span>{placeholder}</span>
          )}
          {(startDate || endDate) && (
            <div className="ml-2 p-0.5 hover:bg-zinc-200 dark:hover:bg-white/10 rounded-md" onClick={(e) => { e.stopPropagation(); handleClear(); }}>
              <XCircle className="w-3.5 h-3.5" />
            </div>
          )}
        </button>
      )}

      {inline ? (
        <div className="bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-100 dark:divide-white/5 w-full">
          <CalendarContent
            t={t}
            presets={presets}
            handleApplyPreset={handleApplyPreset}
            currentStart={currentStart}
            currentEnd={currentEnd}
            setCurrentStart={setCurrentStart}
            setCurrentEnd={setCurrentEnd}
            handleDateSelect={handleDateSelect}
            handleClear={handleClear}
            handleApply={handleApply}
            inline={true}
          />
        </div>
      ) : (
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.95, y: placement.y === 'bottom' ? 10 : -10 }}
              animate={{ opacity: 1, scale: 1, y: placement.y === 'bottom' ? 4 : -4 }}
              exit={{ opacity: 0, scale: 0.95, y: placement.y === 'bottom' ? 10 : -10 }}
              className={cn(
                "absolute z-[100] bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-100 dark:divide-white/5 min-w-[280px] w-[95vw] sm:w-[500px] md:min-w-[700px] max-w-[95vw] md:max-w-none",
                placement.y === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2',
                placement.x === 'right' ? 'right-0' : 'left-0'
              )}
            >
              <CalendarContent
                t={t}
                presets={presets}
                handleApplyPreset={handleApplyPreset}
                currentStart={currentStart}
                currentEnd={currentEnd}
                setCurrentStart={setCurrentStart}
                setCurrentEnd={setCurrentEnd}
                handleDateSelect={handleDateSelect}
                handleClear={handleClear}
                handleApply={handleApply}
                inline={false}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function CalendarContent({
  t,
  presets,
  handleApplyPreset,
  currentStart,
  currentEnd,
  setCurrentStart,
  setCurrentEnd,
  handleDateSelect,
  handleClear,
  handleApply,
  inline = false
}: any) {
  return (
    <>
      <div className="w-full md:w-52 p-6 space-y-1">
        <h4 className="px-4 pb-2   text-zinc-600 dark:text-zinc-300">{t('reports.presetsTitle') || 'Presets'}</h4>
        {presets.map((p: any, i: number) => (
          <button
            key={i}
            onClick={() => handleApplyPreset(p)}
            className="w-full text-left px-4 py-2 rounded-lg  text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-zinc-200 hover:bg-white dark:hover:bg-white/5 transition-all outline-none"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="p-6">
          <CalendarGrid
            t={t}
            selectedStart={currentStart}
            selectedEnd={currentEnd}
            onSelect={handleDateSelect}
          />

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <input
              type="date"
              value={currentStart}
              onChange={(e) => setCurrentStart(e.target.value)}
              className="p-2 bg-zinc-50 dark:bg-zinc-900 rounded-md focus:outline-none text-xs sm:text-sm w-full sm:w-auto text-center"
            />
            <span className="text-zinc-300 hidden sm:inline">—</span>
            <input
              type="date"
              value={currentEnd}
              onChange={(e) => setCurrentEnd(e.target.value)}
              className="p-2 bg-zinc-50 dark:bg-zinc-900 rounded-md focus:outline-none text-xs sm:text-sm w-full sm:w-auto text-center"
            />
          </div>
        </div>

        {!inline && (
          <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 flex gap-3 bg-zinc-50/50 dark:bg-zinc-200/[0.01]">
            <button
              onClick={handleClear}
              className="flex-1 py-1 bg-white dark:bg-zinc-200/5 border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 hover:bg-zinc-50 transition-all"
            >
              {t('reports.actions.clear') || 'Clear'}
            </button>
            <button
              onClick={handleApply}
              className="flex-[2] py-1 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-md  flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98]"
            >
              {t('reports.actions.applyRange') || 'Apply Range'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function CalendarGrid({ t, selectedStart, selectedEnd, onSelect }: { t: any, selectedStart: string, selectedEnd: string, onSelect: (date: string) => void }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const renderMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const monthName = date.toLocaleString('default', { month: 'long' });

    const dayCells = [];
    for (let i = 0; i < firstDay; i++) {
      dayCells.push(<div key={`empty-${i}`} className="w-8 h-8" />);
    }

    for (let d = 1; d <= days; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = dateStr === selectedStart || dateStr === selectedEnd;
      const isInRange = selectedStart && selectedEnd && new Date(dateStr) > new Date(selectedStart) && new Date(dateStr) < new Date(selectedEnd);

      dayCells.push(
        <button
          key={d}
          type="button"
          onClick={() => onSelect(dateStr)}
          className={cn(
            "w-8 h-8 flex items-center justify-center  rounded-lg transition-all",
            isSelected ? 'bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black ' :
              isInRange ? 'bg-black/5 dark:bg-zinc-200/10 text-black dark:text-zinc-200 rounded-none' :
                'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5 '
          )}
        >
          {d}
        </button>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center">
          <span className="  text-zinc-900 dark:text-zinc-200">{monthName} {year}</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {[
            t('reports.days.su') || 'Su',
            t('reports.days.mo') || 'Mo',
            t('reports.days.tu') || 'Tu',
            t('reports.days.we') || 'We',
            t('reports.days.th') || 'Th',
            t('reports.days.fr') || 'Fr',
            t('reports.days.sa') || 'Sa'
          ].map((day, i) => (
            <div key={`${day}-${i}`} className="w-8 h-8 flex items-center justify-center  text-zinc-600 dark:text-zinc-300">{day}</div>
          ))}
          {dayCells}
        </div>
      </div>
    );
  };

  const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);

  return (
    <div className="flex flex-col md:flex-row gap-10">
      <div className="relative">
        <button
          type="button"
          onClick={() => setCurrentDate(prevMonth)}
          className="absolute left-0 p-1 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg z-10"
        >
          <ChevronRight className="w-4 h-4 rotate-180 text-zinc-600" />
        </button>
        {renderMonth(currentDate)}
      </div>
      <div className="hidden md:block w-px h-full bg-zinc-100 dark:border-zinc-800" />
      <div className="relative">
        <button
          type="button"
          onClick={() => setCurrentDate(nextMonth)}
          className="absolute right-0 p-1 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg z-10"
        >
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </button>
        {renderMonth(nextMonth)}
      </div>
    </div>
  );
}
