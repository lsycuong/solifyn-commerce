"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SelectOption {
  label: React.ReactNode;
  value: string;
  searchLabel?: string;
}

interface SelectProps {
  options: SelectOption[];
  value: any; // string for single, string[] for multi
  onChange: (value: any) => void;
  isMulti?: boolean;
  placeholder?: string;
  className?: string;
  prefixIcon?: React.ReactNode;
  searchable?: boolean;
  allowCreate?: boolean;
  onCreate?: (value: string) => void;
  id?: string;
  disabled?: boolean;
  dropDirection?: "up" | "down" | "auto";
  maxHeight?: number;
}

export function Select({
  options,
  value,
  onChange,
  isMulti = false,
  placeholder = "Select an option...",
  className,
  prefixIcon,
  searchable = true,
  allowCreate = false,
  onCreate,
  id,
  disabled = false,
  dropDirection = "auto",
  maxHeight = 280,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropUp, setDropUp] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = isMulti ? null : options.find((opt) => opt.value === value);

  useEffect(() => {
    if (isOpen && containerRef.current) {
      if (dropDirection === "up") {
        setDropUp(true);
      } else if (dropDirection === "down") {
        setDropUp(false);
      } else {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        if (spaceBelow < 300 && spaceAbove > spaceBelow) {
          setDropUp(true);
        } else {
          setDropUp(false);
        }
      }
    }
  }, [isOpen, dropDirection]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    if (isMulti) {
      const currentValues = Array.isArray(value) ? value : [];
      const nextValues = currentValues.includes(optionValue)
        ? currentValues.filter((v) => v !== optionValue)
        : [...currentValues, optionValue];
      onChange(nextValues);
    } else {
      onChange(optionValue);
      setIsOpen(false);
      setSearchTerm("");
    }
  };

  const filteredOptions = options.filter(opt => {
    const searchStr = opt.searchLabel || (typeof opt.label === 'string' ? opt.label : '');
    return searchStr.toLowerCase().includes(searchTerm.toLowerCase());
  });

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  const isSelected = (optValue: string) => {
    if (isMulti) {
      return Array.isArray(value) && value.includes(optValue);
    }
    return value === optValue;
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className, isOpen && "z-[999]")}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "w-full px-3 py-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg",
          " text-zinc-950 dark:text-zinc-200 outline-none transition-all flex items-center justify-between min-h-[38px]",
          "hover:border-zinc-350 dark:hover:border-zinc-700",
          isOpen && "ring-4 ring-zinc-500/10 dark:ring-zinc-50/10 border-zinc-350 dark:border-zinc-700",
          prefixIcon && "pl-11",
          disabled && "opacity-50 cursor-not-allowed bg-zinc-50/50 dark:bg-zinc-900/10 border-zinc-250 dark:border-zinc-800"
        )}
      >
        <div className="flex items-center gap-3 truncate w-full">
          {prefixIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-455">
              {prefixIcon}
            </div>
          )}
          <span className={cn(
            "block truncate w-full text-left",
            !selectedOption && (!isMulti || !Array.isArray(value) || value.length === 0) && "text-zinc-400 dark:text-zinc-500"
          )}>
            {isMulti ? (
              Array.isArray(value) && value.length > 0 ? (
                <div className="flex flex-wrap gap-1 items-center max-w-full overflow-hidden py-0.5">
                  {value.map((val) => {
                    const opt = options.find((o) => o.value === val);
                    if (!opt) return null;
                    return (
                      <span
                        key={val}
                        className="inline-flex items-center gap-1 pl-2 pr-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-300 text-xs font-medium"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(val);
                        }}
                      >
                        <span className="max-w-[150px] truncate">{opt.label}</span>
                        <X className="w-3 h-3 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors shrink-0" />
                      </span>
                    );
                  })}
                </div>
              ) : (
                placeholder
              )
            ) : selectedOption ? (
              selectedOption.label
            ) : (
              placeholder
            )}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ml-2",
            isOpen && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: dropUp ? -10 : 10, scale: 0.95 }}
            animate={{ opacity: 1, y: dropUp ? -4 : 4, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className={cn(
              "absolute z-[1000] w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-xl",
              dropUp ? "bottom-full mb-2" : "top-full mt-2"
            )}
          >
            {searchable && (
              <div className="p-1 border-b border-zinc-200 dark:border-zinc-800/50">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-zinc-950 dark:group-focus-within:text-zinc-200 transition-colors">
                    <Search className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-transparent border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 rounded-md outline-none transition-all text-xs text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="absolute inset-y-0 right-3 flex items-center text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
            <div
              style={{ maxHeight: maxHeight ? `${maxHeight}px` : undefined }}
              className="overflow-y-auto overflow-x-hidden p-1.5 custom-scrollbar group/options"
            >
              {allowCreate && searchTerm && !options.some(opt => {
                const searchStr = opt.searchLabel || (typeof opt.label === 'string' ? opt.label : '');
                return searchStr.toLowerCase() === searchTerm.toLowerCase();
              }) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onCreate) onCreate(searchTerm);
                    handleSelect(searchTerm);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-950 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all text-left mb-1 text-xs border-b border-zinc-100 dark:border-zinc-800/50"
                >
                  <div className="w-5 h-5 rounded-md bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black flex items-center justify-center shrink-0">
                    <span className="text-xs">+</span>
                  </div>
                  <span>Add new &quot;{searchTerm}&quot;</span>
                </button>
              )}
              {filteredOptions.map((option) => {
                const selected = isSelected(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 mb-0.5 rounded-lg transition-all text-left text-xs",
                      selected
                        ? "bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 font-medium"
                        : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-200"
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-200 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
              {filteredOptions.length === 0 && (
                <div className="px-4 py-8 text-zinc-450 dark:text-zinc-500 text-center italic flex flex-col items-center gap-2 text-xs">
                  <Search className="w-4 h-4 opacity-20" />
                  No results found for &quot;{searchTerm}&quot;
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
