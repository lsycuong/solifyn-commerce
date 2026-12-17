"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "@/i18n/routing";

interface SidebarContextType {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sidebar_collapsed");
      if (saved === "true") setIsCollapsed(true);
    }
  }, []);

  const toggleMobileMenu = React.useCallback(() => setIsMobileOpen(prev => !prev), []);

  // Automatically close sidebar when navigation occurs on mobile
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const value = React.useMemo(() => ({
    isMobileOpen,
    setIsMobileOpen,
    toggleMobileMenu,
    isAddModalOpen,
    setIsAddModalOpen,
    isCollapsed,
    setIsCollapsed
  }), [isMobileOpen, isAddModalOpen, toggleMobileMenu, isCollapsed]);

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
