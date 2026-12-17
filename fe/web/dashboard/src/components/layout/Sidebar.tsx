"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  Home,
  Package,
  Tag,
  ArrowLeftRight,
  CreditCard,
  ChevronLeft,
  LifeBuoy,
  Settings,
  Store,
  CodeXml,
  Handshake,
  Globe,
  Workflow,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useSidebar } from "@/context/SidebarContext";
import { NavItem } from "./Sidebar/sidebar-nav-item.client";
import { BusinessSwitcher } from "./Sidebar/business-switcher.client";
import { ModeSwitcher } from "./Sidebar/mode-switcher.client";

export interface SidebarNavItem {
  href?: string;
  label: string;
  icon?: any;
  subItems?: { label: string; href?: string }[];
}

export interface SidebarProps {
  pathname: string;
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
  onAddBusinessClick?: () => void;
  onNavigate?: (href: string) => void;
  LinkComponent?: React.ComponentType<{
    href: string;
    className?: string;
    onClick?: () => void;
    children: React.ReactNode;
  }>;
  navItems?: SidebarNavItem[];
  tNav?: (key: string) => string;
}

const defaultT = (key: string) => key;

export function Sidebar({
  pathname,
  isMobileOpen,
  setIsMobileOpen,
  onAddBusinessClick = () => { },
  LinkComponent = ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  tNav = defaultT,
}: SidebarProps) {
  const { user, isLive, activeBusinessId, toggleLiveMode, setActiveBusiness } =
    useUser();
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const [handleHover, setHandleHover] = useState(false);

  const EntitlementIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18px"
      height="18px"
      fill="currentColor"
      viewBox="0 0 256 256"
      {...props}
    >
      <path d="M220.27,158.54a8,8,0,0,0-7.7-.46,20,20,0,1,1,0-36.16A8,8,0,0,0,224,114.69V72a16,16,0,0,0-16-16H171.78a35.36,35.36,0,0,0,.22-4,36.11,36.11,0,0,0-11.36-26.24,36,36,0,0,0-60.55,23.62,36.56,36.56,0,0,0,.14,6.62H64A16,16,0,0,0,48,72v32.22a35.36,35.36,0,0,0-4-.22,36.12,36.12,0,0,0-26.24,11.36,35.7,35.7,0,0,0-9.69,27,36.08,36.08,0,0,0,33.31,33.6,35.68,35.68,0,0,0,6.62-.14V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V165.31A8,8,0,0,0,220.27,158.54ZM208,208H64V165.31a8,8,0,0,0-11.43-7.23,20,20,0,1,1,0-36.16A8,8,0,0,0,64,114.69V72h46.69a8,8,0,0,0,7.23-11.43,20,20,0,1,1,36.16,0A8,8,0,0,0,161.31,72H208v32.23a35.68,35.68,0,0,0-6.62-.14A36,36,0,0,0,204,176a35.36,35.36,0,0,0,4-.22Z" />
    </svg>
  );

  useEffect(() => {
    const menus: Record<string, boolean> = {};
    if (
      pathname.includes("/manage-store/account") ||
      pathname.includes("/manage-store/blog")
    )
      menus.store = true;
    if (pathname.includes("/products")) menus.products = true;
    if (pathname.includes("/wallet") || pathname.includes("/payouts"))
      menus.payouts = true;
    if (
      pathname.includes("/discounts") ||
      pathname.includes("/licenses") ||
      pathname.includes("/subscriptions") ||
      pathname.includes("/customers")
    )
      menus.sales = true;
    if (pathname.includes("/developer")) menus.developer = true;
    if (pathname.includes("/affiliate/")) menus.affiliate = true;
    if (pathname.includes("/support") || pathname.includes("https://docs.solifyn.com/")) menus.support = true;

    setOpenMenus((prev) => ({ ...prev, ...menus }));
  }, [pathname]);

  const toggleMenu = (key: string) => {
    setOpenMenus((prev) => {
      if (!prev[key]) return { [key]: true };
      return {};
    });
  };

  const toggleCollapse = () => {
    const nextValue = !isCollapsed;
    setIsCollapsed(nextValue);
    if (typeof window !== "undefined")
      localStorage.setItem("sidebar_collapsed", String(nextValue));
  };

  const navProps = { pathname, isCollapsed, toggleMenu, LinkComponent, onClick: () => setIsMobileOpen(false) };

  return (
    <>
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 70 : 260 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className={`fixed inset-y-0 left-0 lg:relative h-screen flex flex-col border-r border-gray-300/50 dark:border-white/[0.06] bg-white dark:bg-[var(--sidebar-bg)] z-50 lg:z-20 transition-transform duration-300 shrink-0 group/sidebar ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div
          className="absolute hidden lg:flex -right-4 top-0 bottom-0 w-6 z-50 group items-center justify-center translate-x-1.5"
          onMouseEnter={() => setHandleHover(true)}
          onMouseLeave={() => setHandleHover(false)}
          onClick={toggleCollapse}
        >
          <AnimatePresence>
            {handleHover && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="absolute left-full ml-2 px-3 py-1.5 bg-white dark:bg-[#111111] text-gray-800 dark:text-gray-200 border border-zinc-200 dark:border-zinc-800 text-[13px] rounded-lg whitespace-nowrap shadow-xl flex items-center pointer-events-none"
              >
                <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1 w-2.5 h-2.5 rotate-45 bg-white dark:bg-[#111111] border-l border-b border-zinc-200 dark:border-zinc-800" />
                {isCollapsed ? tNav("expand") : tNav("collapse")}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-center cursor-pointer transition-all duration-500">
            {handleHover ? (
              <ChevronLeft
                className={`w-5 h-5 text-gray-400 dark:text-gray-200 transition-transform duration-500 ${isCollapsed ? "rotate-180" : ""}`}
              />
            ) : (
              <div className="w-[2px] h-4 rounded-full bg-gray-400 dark:bg-gray-200/60" />
            )}
          </div>
        </div>

        <BusinessSwitcher
          user={user}
          activeBusinessId={activeBusinessId}
          setActiveBusiness={setActiveBusiness}
          onAddBusinessClick={onAddBusinessClick}
          isCollapsed={isCollapsed}
        />

        <div
          className={`flex-1 px-2 py-3 space-y-1 ${isCollapsed ? "overflow-visible" : "overflow-y-auto overflow-x-hidden"}`}
        >
          <NavItem
            href="/get-started"
            icon={Rocket}
            label={tNav("getStarted")}
            {...navProps}
          />
          <NavItem href="/" icon={Home} label={tNav("home")} {...navProps} />
          <NavItem
            href="/partner"
            icon={Handshake}
            label={tNav("partner")}
            {...navProps}
          />
          <NavItem
            href="/affiliate/marketplace"
            icon={Globe}
            label={tNav("affiliate")}
            {...navProps}
          />

          {!isCollapsed && (
            <div className="pt-6 pb-2 px-3">
              <span className="text-gray-500">{tNav("commerce")}</span>
            </div>
          )}

          <NavItem
            href="#"
            icon={Package}
            label={tNav("products")}
            hasDropdown
            dropKey="products"
            isOpen={openMenus.products}
            {...navProps}
            subItems={[
              { label: tNav("productsSub.product"), href: "/products" },
              {
                label: tNav("productsSub.collections"),
                href: "/products/collections",
              },
              { label: tNav("productsSub.meters"), href: "/products/meters" },
              { label: tNav("productsSub.addons"), href: "/products/addons" },
              {
                label: tNav("productsSub.checkout-links"),
                href: "/products/checkout-links",
              },
            ]}
          />
          <NavItem
            href="/entitlements"
            icon={EntitlementIcon}
            label={tNav("entitlements") || "Entitlements"}
            activeOn={["/entitlements"]}
            {...navProps}
          />
          <NavItem
            href="#"
            icon={Tag}
            label={tNav("sales")}
            hasDropdown
            dropKey="sales"
            isOpen={openMenus.sales}
            {...navProps}
            subItems={[
              { label: tNav("salesSub.subscriptions"), href: "/sales/subscriptions" },
              { label: tNav("salesSub.licenseKeys"), href: "/sales/licenses" },
              { label: tNav("salesSub.discounts"), href: "/sales/discounts" },
              { label: tNav("salesSub.customers"), href: "/sales/customers" },
            ]}
          />
          <NavItem
            href="#"
            icon={Store}
            label={tNav("storefront")}
            hasDropdown
            dropKey="store"
            isOpen={openMenus.store}
            {...navProps}
            subItems={[
              { label: tNav("storefrontSub.edit"), href: "/manage-store" },
              {
                label: tNav("storefrontSub.config"),
                href: "/manage-store/config",
              },
              {
                label: tNav("storefrontSub.chat"),
                href: "/manage-store/chat",
              },
            ]}
          />
          <NavItem
            href="#"
            icon={Workflow}
            label={tNav("affiliateCenter")}
            hasDropdown
            dropKey="affiliate"
            isOpen={openMenus.affiliate}
            {...navProps}
            subItems={[
              { label: tNav("affiliateSub.myPrograms"), href: "/affiliate/programs" },
              { label: tNav("affiliateSub.myEarnings"), href: "/affiliate/earnings" },
            ]}
          />

          {!isCollapsed && (
            <div className="pt-6 pb-2 px-3">
              <span className="text-gray-500">{tNav("finances")}</span>
            </div>
          )}

          <NavItem
            href="#"
            icon={ArrowLeftRight}
            label={tNav("transactions")}
            hasDropdown
            dropKey="transactions"
            isOpen={openMenus.transactions}
            {...navProps}
            subItems={[
              {
                label: tNav("transactionsSub.payments"),
                href: "/transactions/payments",
              },
              {
                label: tNav("transactionsSub.refunds"),
                href: "/transactions/refunds",
              },
              {
                label: tNav("transactionsSub.refundRequests") || "Refund Requests",
                href: "/transactions/refund-requests",
              },
              {
                label: tNav("transactionsSub.disputes"),
                href: "/transactions/disputes",
              },
            ]}
          />
          <NavItem
            href="#"
            icon={CreditCard}
            label={tNav("payouts")}
            hasDropdown
            dropKey="payouts"
            isOpen={openMenus.payouts}
            {...navProps}
            subItems={[
              { label: tNav("payoutsSub.payouts"), href: "/payouts" },
              { label: tNav("payoutsSub.balances"), href: "/payouts/balances" },
            ]}
          />
        </div>

        <div className="px-3 pt-1 border-t border-zinc-300 dark:border-white/[0.05]">
          <NavItem
            href="#"
            icon={CodeXml}
            label={tNav("developer")}
            hasDropdown
            dropKey="developer"
            isOpen={openMenus.developer}
            {...navProps}
            subItems={[
              {
                label: tNav("developerSub.apiKeys"),
                href: "/developer/api-keys",
              },
              {
                label: tNav("developerSub.webhooks"),
                href: "/developer/webhooks",
              },
            ]}
          />
          <NavItem
            href="#"
            icon={LifeBuoy}
            label={tNav("support")}
            hasDropdown
            dropKey="support"
            isOpen={openMenus.support}
            {...navProps}
            subItems={[
              { label: tNav("supportSub.documentation"), href: "https://docs.solifyn.com/", target: "_blank" },
              { label: tNav("supportSub.tickets"), href: "/support/tickets" },
            ]}
          />
          <NavItem
            href="/settings/business"
            activeOn={[
              "/settings/account",
              "/settings/recovery",
              "/settings/team",
              "/settings/communication",
            ]}
            icon={Settings}
            label={tNav("settings")}
            {...navProps}
          />
        </div>

        <ModeSwitcher
          isLive={isLive}
          onModeSwitch={(live) => {
            toggleLiveMode(live, "/get-started");
            setIsMobileOpen(false);
          }}
          isCollapsed={isCollapsed}
          tNav={tNav}
        />
      </motion.aside>
    </>
  );
}
