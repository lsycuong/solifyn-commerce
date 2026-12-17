"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number;
}

export function Tooltip({ children, content, className = "", position = "top", delay = 0 }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const showTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
    };
  }, []);

  const updateCoords = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      switch (position) {
        case "bottom":
          setCoords({
            top: rect.bottom + scrollY + 8,
            left: rect.left + scrollX + rect.width / 2,
          });
          break;
        case "left":
          setCoords({
            top: rect.top + scrollY + rect.height / 2,
            left: rect.left + scrollX - 8,
          });
          break;
        case "right":
          setCoords({
            top: rect.top + scrollY + rect.height / 2,
            left: rect.right + scrollX + 8,
          });
          break;
        case "top":
        default:
          setCoords({
            top: rect.top + scrollY - 8,
            left: rect.left + scrollX + rect.width / 2,
          });
          break;
      }
    }
  };

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);

    showTimeoutRef.current = setTimeout(() => {
      updateCoords();
      setIsVisible(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 150);
  };

  const getTranslate = () => {
    switch (position) {
      case "bottom": return "-translate-x-1/2";
      case "left": return "-translate-x-full -translate-y-1/2";
      case "right": return "-translate-y-1/2";
      case "top":
      default: return "-translate-x-1/2 -translate-y-full";
    }
  };

  return (
    <div
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {mounted && createPortal(
        <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: position === "top" ? 5 : -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: position === "top" ? 5 : -5 }}
              transition={{ duration: 0.1, ease: "easeOut" }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              style={{
                top: coords.top,
                left: coords.left,
                position: 'absolute',
              }}
              className={`z-[9999] w-max max-w-[320px] px-3 py-2 bg-white dark:bg-black text-zinc-800 dark:text-zinc-200 rounded-lg shadow-2xl border border-zinc-200 dark:border-white/10 ${getTranslate()}`}
            >
              <div className={`absolute border-[6px] border-transparent 
                ${position === "top" ? "top-full left-1/2 -translate-x-1/2 border-t-white dark:border-t-black" : ""}
                ${position === "bottom" ? "bottom-full left-1/2 -translate-x-1/2 border-b-white dark:border-b-black" : ""}
                ${position === "left" ? "left-full top-1/2 -translate-y-1/2 border-l-white dark:border-l-black" : ""}
                ${position === "right" ? "right-full top-1/2 -translate-y-1/2 border-r-white dark:border-r-black" : ""}
              `} />
              {content}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
