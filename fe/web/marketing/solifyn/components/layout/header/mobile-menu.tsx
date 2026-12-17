"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  ChevronDown,
  Receipt,
  TrendingUp,
  RefreshCw,
  CreditCard,
  Globe,
  BarChart3,
  Zap,
  Store,
  Users,
  Tag,
  Download,
  Key,
  Package,
  BookOpen,
  Code2,
  Webhook,
  History,
  LifeBuoy,
  Info,
  Mail,
  LucideIcon
} from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  hasDropdown: boolean;
  href?: string;
}

interface MobileSubItem {
  name: string;
  desc: string;
  href: string;
  icon: LucideIcon;
}

const mobileSubItemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] as const } }
};

export default function MobileMenu() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMobileSection, setExpandedMobileSection] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => { setIsMounted(true); }, []);

  const toggleMobileSection = (id: string) => {
    setExpandedMobileSection(expandedMobileSection === id ? null : id);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const navItems: NavItem[] = [
    { id: "features", label: "Features", hasDropdown: true },
    { id: "developers", label: "Developers", hasDropdown: true },
    { id: "resources", label: "Resources", hasDropdown: true },
    { id: "pricing", label: "Pricing", hasDropdown: false, href: "/pricing" },
  ];

  const featuresBilling: MobileSubItem[] = [
    { name: 'Credit-based', desc: 'Usage metering & prepaid credits', href: '/billing/credit', icon: Receipt },
    { name: 'Usage based', desc: 'Pay-as-you-go pricing', href: '/billing/usage', icon: TrendingUp },
    { name: 'Subscriptions', desc: 'Recurring revenue plans', href: '/billing/subscriptions', icon: RefreshCw },
    { name: 'One-time payments', desc: 'Single charge payments', href: '/billing/one-time-payments', icon: CreditCard },
  ];

  const featuresPayments: MobileSubItem[] = [
    { name: 'Merchant of record', desc: 'Global tax & compliance', href: '/payments/merchant-of-record', icon: Globe },
    { name: 'Reporting & analytics', desc: 'Revenue insights & charts', href: '/payments/reporting-and-analytics', icon: BarChart3 },
    { name: 'No-code checkout', desc: 'Sell without writing code', href: '/payments/no-code-checkout', icon: Zap },
  ];

  const featuresDistribution: MobileSubItem[] = [
    { name: 'Storefront', desc: 'Your own branded store', href: '/distribution/store-front', icon: Store },
    { name: 'Affiliates', desc: 'Partner & referral programs', href: '/distribution/affiliate-program', icon: Users },
    { name: 'Discount codes', desc: 'Promo & coupon campaigns', href: '/distribution/discount-codes', icon: Tag },
    { name: 'Digital Delivery', desc: 'Instant file downloads', href: '/distribution/digital-product-delivery', icon: Download },
    { name: 'License Keys', desc: 'Software license management', href: '/distribution/license-keys', icon: Key },
    { name: 'Physical Products', desc: 'Sell & ship tangible goods', href: '/distribution/physical-products', icon: Package },
  ];

  const developerTools: MobileSubItem[] = [
    { name: 'Documentation', desc: 'Platform guides & references', href: 'https://docs.solifyn.com/', icon: BookOpen },
    { name: 'API Reference', desc: 'Full REST API endpoints', href: 'https://docs.solifyn.com/api-reference/introduction', icon: Code2 },
    { name: 'Webhooks', desc: 'Real-time event notifications', href: 'https://docs.solifyn.com/integrate/webhooks/endpoints', icon: Webhook },
    { name: 'Changelog', desc: 'Latest updates & releases', href: 'https://docs.solifyn.com/changelog/recent', icon: History },
  ];

  const resourceItems: MobileSubItem[] = [
    { name: 'Help Center', desc: 'Answers to your questions', href: 'https://docs.solifyn.com/support', icon: LifeBuoy },
    { name: 'Documentation', desc: 'Platform documentation', href: 'https://docs.solifyn.com/', icon: BookOpen },
    { name: 'About Us', desc: 'Company, values, and team', href: '/about', icon: Info },
    { name: 'Contact Support', desc: 'Get help from our team', href: '/contact', icon: Mail },
    { name: 'Changelog', desc: 'Latest product updates', href: 'https://docs.solifyn.com/changelog/recent', icon: History },
  ];

  return (
    <>
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="flex lg:hidden items-center justify-center w-8 h-8 rounded-lg text-zinc-800 hover:bg-zinc-50 transition-all cursor-pointer"
        aria-label="Toggle Menu"
      >
        {isMobileMenuOpen ? (
          <X className="w-5 h-5" strokeWidth={2} />
        ) : (
          <Menu className="w-5 h-5" strokeWidth={2} />
        )}
      </button>

      {isMounted && createPortal(
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ y: "-100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ y: "-100%", opacity: 0, transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] } }}
              className="fixed inset-x-0 bottom-0 bg-white z-[9999] flex flex-col overflow-hidden"
              style={{ top: '56px' }}
              data-lenis-prevent
            >
              <div className="h-px w-full bg-zinc-100" />
              <div className="flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
                <motion.div
                  className="px-5 pt-4 pb-50 flex flex-col"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.055, delayChildren: 0.04 } },
                  }}
                >
                  {navItems.map((item) => (
                    <motion.div
                      key={item.id}
                      variants={{
                        hidden: { opacity: 0, y: 12 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] } },
                      }}
                      className="border-b border-zinc-100"
                    >
                      {item.hasDropdown ? (
                        <div>
                          <button
                            onClick={() => toggleMobileSection(item.id)}
                            className="w-full flex items-center justify-between text-base font-medium text-zinc-900 py-3.5"
                          >
                            <span>{item.label}</span>
                            <motion.div
                              animate={{ rotate: expandedMobileSection === item.id ? 180 : 0 }}
                              transition={{ duration: 0.2, ease: "easeInOut" }}
                              className="w-4 h-4 text-zinc-400 flex items-center justify-center"
                            >
                              <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
                            </motion.div>
                          </button>

                          <AnimatePresence initial={false}>
                            {expandedMobileSection === item.id && (
                              <motion.div
                                key={`${item.id}-content`}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
                                exit={{ height: 0, opacity: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
                              >
                                <motion.div
                                  initial="hidden"
                                  animate="visible"
                                  exit="hidden"
                                  variants={{
                                    hidden: {},
                                    visible: { transition: { staggerChildren: 0.02, delayChildren: 0.01 } }
                                  }}
                                  className="pb-3 flex flex-col"
                                >
                                  {item.id === 'features' && (
                                    <div className="flex flex-col">
                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-1 pb-2">Billing</motion.span>
                                      {featuresBilling.map((sub, i) => (
                                        <motion.div key={i} variants={mobileSubItemVariants}>
                                          <Link href={sub.href} onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3.5 py-2.5 px-1 rounded-xl hover:bg-zinc-50 transition-colors group">
                                            <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-zinc-900 group-hover:border-zinc-300 transition-all shrink-0">
                                              <sub.icon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-900 transition-colors" strokeWidth={1.8} />
                                            </span>
                                            <span className="flex flex-col min-w-0">
                                              <span className="text-sm font-medium text-zinc-900 group-hover:text-black leading-tight">{sub.name}</span>
                                              <span className="text-sm text-zinc-400 leading-tight mt-0.5">{sub.desc}</span>
                                            </span>
                                          </Link>
                                        </motion.div>
                                      ))}

                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-4 pb-2">Payments</motion.span>
                                      {featuresPayments.map((sub, i) => (
                                        <motion.div key={i} variants={mobileSubItemVariants}>
                                          <Link href={sub.href} onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3.5 py-2.5 px-1 rounded-xl hover:bg-zinc-50 transition-colors group">
                                            <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-zinc-900 group-hover:border-zinc-300 transition-all shrink-0">
                                              <sub.icon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-900 transition-colors" strokeWidth={1.8} />
                                            </span>
                                            <span className="flex flex-col min-w-0">
                                              <span className="text-sm font-medium text-zinc-900 group-hover:text-black leading-tight">{sub.name}</span>
                                              <span className="text-sm text-zinc-400 leading-tight mt-0.5">{sub.desc}</span>
                                            </span>
                                          </Link>
                                        </motion.div>
                                      ))}

                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-4 pb-2">Distribution</motion.span>
                                      {featuresDistribution.map((sub, i) => (
                                        <motion.div key={i} variants={mobileSubItemVariants}>
                                          <Link href={sub.href} onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3.5 py-2.5 px-1 rounded-xl hover:bg-zinc-50 transition-colors group">
                                            <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-zinc-900 group-hover:border-zinc-300 transition-all shrink-0">
                                              <sub.icon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-900 transition-colors" strokeWidth={1.8} />
                                            </span>
                                            <span className="flex flex-col min-w-0">
                                              <span className="text-sm font-medium text-zinc-900 group-hover:text-black leading-tight">{sub.name}</span>
                                              <span className="text-sm text-zinc-400 leading-tight mt-0.5">{sub.desc}</span>
                                            </span>
                                          </Link>
                                        </motion.div>
                                      ))}
                                    </div>
                                  )}

                                  {item.id === 'developers' && (
                                    <div className="flex flex-col">
                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-1 pb-2">Developer Tools</motion.span>
                                      {developerTools.map((sub, i) => (
                                        <motion.div key={i} variants={mobileSubItemVariants}>
                                          <Link href={sub.href} onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3.5 py-2.5 px-1 rounded-xl hover:bg-zinc-50 transition-colors group">
                                            <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-zinc-900 group-hover:border-zinc-300 transition-all shrink-0">
                                              <sub.icon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-900 transition-colors" strokeWidth={1.8} />
                                            </span>
                                            <span className="flex flex-col min-w-0">
                                              <span className="text-sm font-medium text-zinc-900 group-hover:text-black leading-tight">{sub.name}</span>
                                              <span className="text-sm text-zinc-400 leading-tight mt-0.5">{sub.desc}</span>
                                            </span>
                                          </Link>
                                        </motion.div>
                                      ))}

                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-4 pb-2">SDKs</motion.span>
                                      <motion.div variants={mobileSubItemVariants} className="flex flex-wrap gap-2 px-1 pb-2">
                                        {[
                                          { name: "TypeScript", icon: "/images/typescript-original.svg", href: "https://docs.solifyn.com/integrate/sdk/typescript" },
                                          { name: "Python", icon: "/images/python-original.svg", href: "https://docs.solifyn.com/integrate/sdk/python" },
                                          { name: "Go", icon: "/images/go-original.svg", href: "https://docs.solifyn.com/integrate/sdk/go" },
                                          { name: "Ruby", icon: "/images/ruby-original.svg", href: "https://docs.solifyn.com/integrate/sdk/ruby" },
                                          { name: "PHP", icon: "/images/php-original.svg", href: "https://docs.solifyn.com/integrate/sdk/php" }
                                        ].map((sdk, i) => (
                                          <Link
                                            key={i}
                                            href={sdk.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-1.5 text-sm border border-zinc-200 bg-white pl-1.5 pr-2.5 py-1.5 rounded-lg text-zinc-700 font-medium hover:border-zinc-300 hover:text-zinc-950 transition-colors"
                                          >
                                            <span className="w-5.5 h-5.5 rounded border border-zinc-200 bg-white flex items-center justify-center shrink-0">
                                              <Image
                                                src={sdk.icon}
                                                alt={sdk.name}
                                                width={12}
                                                height={12}
                                                className="w-3 h-3 object-contain"
                                              />
                                            </span>
                                            {sdk.name}
                                          </Link>
                                        ))}
                                      </motion.div>
                                    </div>
                                  )}

                                  {item.id === 'resources' && (
                                    <div className="flex flex-col">
                                      <motion.span variants={mobileSubItemVariants} className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest px-1 pt-1 pb-2">Resources</motion.span>
                                      {resourceItems.map((sub, i) => (
                                        <motion.div key={i} variants={mobileSubItemVariants}>
                                          <Link href={sub.href} onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3.5 py-2.5 px-1 rounded-xl hover:bg-zinc-50 transition-colors group">
                                            <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-zinc-900 group-hover:border-zinc-300 transition-all shrink-0">
                                              <sub.icon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-900 transition-colors" strokeWidth={1.8} />
                                            </span>
                                            <span className="flex flex-col min-w-0">
                                              <span className="text-sm font-medium text-zinc-900 group-hover:text-black leading-tight">{sub.name}</span>
                                              <span className="text-sm text-zinc-400 leading-tight mt-0.5">{sub.desc}</span>
                                            </span>
                                          </Link>
                                        </motion.div>
                                      ))}
                                    </div>
                                  )}
                                </motion.div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <Link
                          href={item.href || '#'}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="w-full block text-base font-medium text-zinc-900 py-3.5"
                        >
                          {item.label}
                        </Link>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
