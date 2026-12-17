'use client';

import { Plus, ChevronsUpDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { getAvatarColors } from "./sidebar-constants";

interface BusinessSwitcherProps {
  user: any;
  activeBusinessId: string | null;
  setActiveBusiness: (id: string) => void;
  onAddBusinessClick: () => void;
  isCollapsed: boolean;
}

export function BusinessSwitcher({
  user,
  activeBusinessId,
  setActiveBusiness,
  onAddBusinessClick,
  isCollapsed
}: BusinessSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [switchingToBiz, setSwitchingToBiz] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeBusiness = (user?.businesses || []).find((b: any) => b.id === activeBusinessId);
  const otherBusinesses = (user?.businesses || []).filter((b: any) => b.id !== activeBusinessId);
  const hasOtherBusinesses = otherBusinesses.length > 0;
  const activeTitle = activeBusiness?.title || user?.storeName || "Solifyn.";

  return (
    <>
      {mounted && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {switchingToBiz && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[99999] bg-white dark:bg-[#09090b] flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col items-center"
              >
                <h2 className="text-xl  text-gray-900 dark:text-zinc-200 tracking-tight mb-2">
                  Switching to {switchingToBiz}
                </h2>
                <p className="text-gray-500 dark:text-gray-400  animate-pulse">
                  Loading your business environment...
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
      <div ref={containerRef} className="h-18 flex items-center px-2 shrink-0 relative">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-3 cursor-pointer w-full px-2 py-1.5 rounded-lg transition-all hover:bg-gray-100 dark:hover:bg-white/5 ${isCollapsed ? "justify-center" : ""}`}
        >
          <div className="w-7 h-7 rounded-md overflow-hidden shrink-0 ">
            {isCollapsed && !hasOtherBusinesses ? (
              <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-900 transition-all">
                <Plus className="w-4 h-4" />
              </div>
            ) : user?.businessAvatarUrl ? (
              <img src={user.businessAvatarUrl} alt="Store Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full uppercase flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-md ${getAvatarColors(activeTitle).bg} ${getAvatarColors(activeTitle).text}`}>
                {activeTitle.charAt(0)}
              </div>
            )}
          </div>

          {!isCollapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-md font-medium text-zinc-600 dark:text-zinc-400 truncate w-full leading-tight text-left">
                  {activeTitle}
                </span>
                {hasOtherBusinesses ? (
                  <ChevronsUpDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <div className="w-8 h-7 rounded-md border border-zinc-200 dark:border-white/15 flex items-center justify-center text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200 group-hover:bg-gray-100 dark:group-hover:bg-gray-800 transition-all">
                    <Plus className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <AnimatePresence>
          {isOpen && !isCollapsed && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-15 left-2 right-2 mt-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/15 rounded-lg z-[100] overflow-hidden backdrop-blur-2xl shadow-2xl"
            >
              <div className="p-1">
                {otherBusinesses.length > 0 && (
                  <>
                    <div className="px-2 py-1  text-gray-700 dark:text-gray-300 tracking-tight">
                      My Businesses
                    </div>
                    <div className="h-[1px] bg-gray-100 dark:bg-zinc-200/5 my-1" />
                    <div className="max-h-[280px] overflow-y-auto space-y-1 custom-scrollbar">
                      {otherBusinesses.map((biz: any) => (
                        <button
                          key={biz.id}
                          onClick={() => {
                            setSwitchingToBiz(biz.title || "Business");
                            setIsOpen(false);
                            setActiveBusiness(biz.id);
                            setTimeout(() => {
                              const segments = window.location.pathname.split('/');
                              const locale = (segments[1] === 'en' || segments[1] === 'vi') ? `/${segments[1]}` : '';
                              window.location.href = `${locale}/`;
                            }, 1200);
                          }}
                          className="w-full flex items-center gap-3 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-white/5 transition-all group"
                        >
                          <div className={`w-7 h-7 rounded-md overflow-hidden shrink-0 flex items-center justify-center  text-xs transition-transform ${biz.logoUrl ? "" : `${getAvatarColors(biz.title || "").bg} ${getAvatarColors(biz.title || "").text}`}`}>
                            {biz.logoUrl ? (
                              <img src={biz.logoUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span>{biz.title?.charAt(0)}</span>
                            )}
                          </div>
                          <div className="flex flex-col items-start min-w-0 flex-1">
                            <span className=" dark:text-gray-200  truncate w-full leading-tight text-left">
                              {biz.title}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="h-[1px] bg-gray-100 dark:bg-zinc-200/5 my-1" />
                  </>
                )}

                <button
                  onClick={() => {
                    onAddBusinessClick();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-white/5 transition-all group"
                >
                  <div className="w-7 h-7 rounded-md border border-zinc-200 dark:border-white/10 flex items-center justify-center text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200 group-hover:bg-zinc-100 dark:group-hover:bg-zinc-800 transition-all">
                    <Plus className="w-4 h-4" />
                  </div>
                  <span className=" text-gray-500  dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                    Add new business
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
