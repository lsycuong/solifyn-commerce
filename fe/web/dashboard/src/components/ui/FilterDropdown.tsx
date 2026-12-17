import { Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ReactNode, useState, useEffect, useRef } from "react";

export interface FilterDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  label: string;
  hasActiveFilters?: boolean;
  children: ReactNode;
  width?: string;
  align?: 'left' | 'right';
  icon?: ReactNode;
}

export function FilterDropdown({
  isOpen,
  onToggle,
  onClose,
  label,
  hasActiveFilters,
  children,
  width = "w-72",
  align = 'right',
  icon
}: FilterDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<{ y: 'bottom' | 'top'; x: 'left' | 'right' }>({
    y: 'bottom',
    x: align,
  });

  useEffect(() => {
    if (!isOpen) return;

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

      // 2. Horizontal check (if it overflows at the right, place it left-aligned/right-0)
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
    // Wait for the next tick/animation frame for layout rendering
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
  }, [isOpen, align]);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-zinc-800/70 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-gray-200/70 dark:hover:bg-zinc-800 transition-all  active:scale-[0.98]"
      >
        {icon || <Filter className="w-4 h-4" />}
        {label}
        {hasActiveFilters && (
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40 pointer-events-auto" onClick={onClose} />
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: placement.y === 'bottom' ? 10 : -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: placement.y === 'bottom' ? 10 : -10, scale: 0.95 }}
              className={`absolute ${placement.x === 'right' ? 'right-0' : 'left-0'} ${placement.y === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
                } ${width} max-w-[calc(100vw-32px)] bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-xl shadow-xl z-50 p-3 space-y-4`}
            >
              {children}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FilterActionsProps {
  onClear: () => void;
  onApply: () => void;
  clearLabel: string;
  applyLabel: string;
}

export function FilterActions({ onClear, onApply, clearLabel, applyLabel }: FilterActionsProps) {
  return (
    <div className="flex gap-2 items-center">
      <button
        onClick={onClear}
        className="flex-1 py-1.5  text-zinc-600 dark:text-zinc-300 hover:text-black dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/5 rounded-md transition-all"
      >
        {clearLabel}
      </button>
      <button
        onClick={onApply}
        className="flex-1 py-1.5  bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-md hover:opacity-90 transition-all "
      >
        {applyLabel}
      </button>
    </div>
  );
}
