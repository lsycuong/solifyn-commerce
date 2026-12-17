'use client';

import { User, Briefcase, CreditCard, HelpCircle, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { getAvatarColors } from "../Sidebar/sidebar-constants";
import { HeaderUser } from "../Header";

interface UserMenuProps {
  user?: HeaderUser | null;
  tNav: (key: string) => string;
  onLogout: () => void;
  LinkComponent: any;
}

export function UserMenu({ user, tNav, onLogout, LinkComponent }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const storeName = user?.storeName || "Solifyn.";
  const avatarColors = getAvatarColors(storeName);

  return (
    <div className="relative ml-1" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 lg:w-8 lg:h-8 cursor-pointer flex items-center justify-center rounded-md transition-all overflow-hidden"
      >
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt="Store Avatar" className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full flex items-center font-medium text-sm uppercase justify-center  ${avatarColors.bg} ${avatarColors.text}`}>
            {storeName.charAt(0)}
          </div>
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#111] border border-zinc-300 dark:border-white/[0.05] rounded-[12px] overflow-hidden py-2 px-1.5"
          >
            <div className="px-3 pb-2 border-b border-zinc-300 dark:border-white/[0.05] mb-1">
              <p className="text-zinc-400 ">{tNav('account')}</p>
              <p className="text-zinc-900 dark:text-zinc-200 truncate">{user?.email || "admin@solifyn.com"}</p>
            </div>
            <LinkComponent href="/settings/account" className="w-full cursor-pointer flex items-center gap-3 px-3 py-2  text-zinc-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-white/[0.1] rounded-md transition-colors" onClick={() => setIsOpen(false)}>
              <User className="w-4 h-4 opacity-50" />{tNav('profile')}
            </LinkComponent>
            <LinkComponent href="/settings/business" className="w-full cursor-pointer flex items-center gap-3 px-3 py-2  text-zinc-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-white/[0.1] rounded-md transition-colors" onClick={() => setIsOpen(false)}>
              <Briefcase className="w-4 h-4 opacity-50" />{tNav('editBusiness')}
            </LinkComponent>
            <LinkComponent href="/settings/billing" className="w-full cursor-pointer flex items-center gap-3 px-3 py-2  text-zinc-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-white/[0.1] rounded-md transition-colors" onClick={() => setIsOpen(false)}>
              <CreditCard className="w-4 h-4 opacity-50" />{tNav('billing') || 'Billing'}
            </LinkComponent>
            <div className="h-px bg-zinc-300 dark:bg-zinc-200/[0.05] my-1" />
            <button className="w-full cursor-pointer flex items-center gap-3 px-3 py-2  text-zinc-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-white/[0.1] rounded-md transition-colors">
              <HelpCircle className="w-4 h-4 opacity-50" />{tNav('help')}
            </button>
            <div className="mt-1 pt-1 border-t border-zinc-300 dark:border-white/[0.05]">
              <button
                onClick={onLogout}
                className="w-full cursor-pointer flex items-center gap-3 px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />{tNav('logout')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
