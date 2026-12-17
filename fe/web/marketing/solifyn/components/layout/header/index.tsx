import Link from "next/link";
import Image from "next/image";
import HeaderDropdown from "./header-dropdown";
import MobileMenu from "./mobile-menu";
import {
  Receipt,
  CreditCard,
  Box,
  FileText,
  Code2,
  Webhook,
  LifeBuoy,
  Info,
  Mail,
  History
} from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 w-full bg-white/85 backdrop-blur-md border-b border-zinc-200/50 z-50">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between relative">
        {/* LOGO & BRAND */}
        <Link href="/" className="flex items-center gap-2.5 select-none shrink-0 group">
          <Image
            src="/logo.svg"
            alt="Solifyn Logo"
            width={24}
            height={24}
            priority
            className="w-6 h-6 object-contain"
          />
          <span className="text-xl  tracking-tight text-black">Solifyn</span>
        </Link>

        {/* DESKTOP DROPDOWN LOGIC (Server-rendered sub-panels passed to Client container) */}
        <HeaderDropdown
          featuresPanel={<FeaturesPanel />}
          developersPanel={<DevelopersPanel />}
          resourcesPanel={<ResourcesPanel />}
        />

        {/* ACTIONS */}
        <div className="flex items-center gap-3">
          <a
            href="https://app.solifyn.com/signin"
            className="text-[14px] text-zinc-900 px-4 py-1 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 transition-all"
          >
            Login
          </a>

          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-Panels (Server Components - zero client bundle footprint)
// ─────────────────────────────────────────────────────────────────────────────

function FeaturesPanel() {
  return (
    <div className="w-[1012px] p-6 grid grid-cols-3 gap-6 shrink-0 text-left">
      {/* Billing */}
      <div className="flex flex-col gap-1 border border-zinc-200 rounded-xl p-4">
        <div className="flex items-center gap-2 px-1 pb-2.5 border-b border-zinc-200/40 mb-2">
          <div className="w-5.5 h-5.5 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0">
            <Receipt className="w-3.5 h-3.5" strokeWidth={2.5} />
          </div>
          <span className="text-sm  text-zinc-900">Billing</span>
        </div>
        {[
          { name: "Usage based billing", href: "/billing/usage-based-billing" },
          { name: "Subscriptions", href: "/billing/subscriptions" },
          { name: "One time payments", href: "/billing/one-time-payments" }
        ].map((item, idx) => (
          <Link key={idx} href={item.href} className="group/sub flex items-center gap-2.5 text-sm text-zinc-650 hover:text-zinc-900 hover:bg-white/60 px-2.5 py-1.5 rounded-md border border-transparent hover:border-zinc-200 transition-all ">
            <span>{item.name}</span>
          </Link>
        ))}
      </div>

      {/* Payments */}
      <div className="flex flex-col gap-1 border border-zinc-200 rounded-xl p-4">
        <div className="flex items-center gap-2 px-1 pb-2.5 border-b border-zinc-200/40 mb-2">
          <div className="w-5.5 h-5.5 rounded bg-blue-600 flex items-center justify-center text-white shrink-0">
            <CreditCard className="w-3.5 h-3.5" strokeWidth={2.5} />
          </div>
          <span className="text-sm  text-zinc-900">Payments</span>
        </div>
        {[
          { name: "Merchant of record", href: "/payments/merchant-of-record" },
          { name: "Reporting and analytics", href: "/payments/reporting-and-analytics" },
          { name: "No code checkout", href: "/payments/no-code-checkout" }
        ].map((item, idx) => (
          <Link key={idx} href={item.href} className="group/sub flex items-center gap-2.5 text-sm text-zinc-650 hover:text-zinc-900 hover:bg-white/60 px-2.5 py-1.5 rounded-md border border-transparent hover:border-zinc-200 transition-all ">
            <span>{item.name}</span>
          </Link>
        ))}
      </div>

      {/* Distribution */}
      <div className="flex flex-col gap-1 border border-zinc-200 rounded-xl p-4">
        <div className="flex items-center gap-2 px-1 pb-2.5 border-b border-zinc-200/40 mb-2">
          <div className="w-5.5 h-5.5 rounded bg-pink-500 flex items-center justify-center text-white shrink-0">
            <Box className="w-3.5 h-3.5" strokeWidth={2.5} />
          </div>
          <span className="text-sm  text-zinc-900">Distribution</span>
        </div>
        {[
          { name: "Discount codes", href: "/distribution/discount-codes" },
          { name: "Multi brand support", href: "/distribution/multi-brand-setup" },
          { name: "Storefront", href: "/distribution/store-front" },
          { name: "Affiliates", href: "/distribution/affiliate-program" },
          { name: "Digital Product Delivery", href: "/distribution/digital-product-delivery" },
          { name: "License Keys", href: "/distribution/license-keys" },
          { name: "Physical Products", href: "/distribution/physical-products" }
        ].map((item, idx) => (
          <Link key={idx} href={item.href} className="group/sub flex items-center gap-2.5 text-sm text-zinc-655 hover:text-zinc-900 hover:bg-white/60 px-2.5 py-1.5 rounded-md border border-transparent hover:border-zinc-200 transition-all ">
            <span>{item.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function DevelopersPanel() {
  return (
    <div className="w-[1012px] p-6 grid grid-cols-12 gap-0 shrink-0 text-left items-start">
      <div className="col-span-9 pr-6 flex flex-col">
        <span className="text-sm text-zinc-600 text-sm mb-4 block">Use Case</span>
        <div className="grid grid-cols-3 gap-4">
          <Link href="https://docs.solifyn.com/" className="group/sol p-4 rounded-xl bg-zinc-50/40 border border-zinc-200/40 hover:bg-white/60 hover:border-zinc-200 transition-all flex flex-col justify-between min-h-[195px]">
            <div className="w-9 h-9 rounded-md bg-white border border-zinc-200/60 flex items-center justify-center text-zinc-600 group-hover/sol:text-zinc-900 group-hover/sol:border-zinc-300 transition-all ">
              <FileText className="w-4.5 h-4.5" strokeWidth={2} />
            </div>
            <div className="mt-8">
              <h4 className="text-sm  text-zinc-900 group-hover/sol:text-black transition-colors leading-snug">Docs</h4>
              <p className="text-sm text-zinc-600/80 mt-1 font-normal leading-normal">Guides, tutorials, and quickstarts to build your integration.</p>
            </div>
          </Link>

          <Link href="https://docs.solifyn.com/api-reference/introduction" className="group/sol p-4 rounded-xl bg-zinc-50/40 border border-zinc-200/40 hover:bg-white/60 hover:border-zinc-200 transition-all flex flex-col justify-between min-h-[195px]">
            <div className="w-9 h-9 rounded-md bg-white border border-zinc-200/60 flex items-center justify-center text-zinc-600 group-hover/sol:text-zinc-900 group-hover/sol:border-zinc-300 transition-all ">
              <Code2 className="w-4.5 h-4.5" strokeWidth={2} />
            </div>
            <div className="mt-8">
              <h4 className="text-sm  text-zinc-900 group-hover/sol:text-black transition-colors leading-snug">API reference</h4>
              <p className="text-sm text-zinc-600/80 mt-1 font-normal leading-normal">Explore interactive REST API endpoints and SDK definitions.</p>
            </div>
          </Link>

          <Link href="https://docs.solifyn.com/integrate/webhooks/endpoints" className="group/sol p-4 rounded-xl bg-zinc-50/40 border border-zinc-200/40 hover:bg-white/60 hover:border-zinc-200 transition-all flex flex-col justify-between min-h-[195px]">
            <div className="w-9 h-9 rounded-md bg-white border border-zinc-200/60 flex items-center justify-center text-zinc-600 group-hover/sol:text-zinc-900 group-hover/sol:border-zinc-300 transition-all ">
              <Webhook className="w-4.5 h-4.5" strokeWidth={2} />
            </div>
            <div className="mt-8">
              <h4 className="text-sm  text-zinc-900 group-hover/sol:text-black transition-colors leading-snug">Webhooks</h4>
              <p className="text-sm text-zinc-600/80 mt-1 font-normal leading-normal">Receive real-time event notifications to automate workflows.</p>
            </div>
          </Link>
        </div>
      </div>

      <div className="col-span-1 flex justify-center self-stretch">
        <div className="w-px bg-zinc-100 h-full" />
      </div>

      <div className="col-span-2 pl-4 flex flex-col">
        <span className="text-sm text-zinc-600 text-sm mb-4 block">Sdks</span>
        <div className="flex flex-col gap-3">
          {[
            { name: "Typescript", icon: "/images/typescript-original.svg", href: "https://docs.solifyn.com/integrate/sdk/typescript" },
            { name: "Python", icon: "/images/python-original.svg", href: "https://docs.solifyn.com/integrate/sdk/python" },
            { name: "Go", icon: "/images/go-original.svg", href: "https://docs.solifyn.com/integrate/sdk/go" },
            { name: "Ruby", icon: "/images/ruby-original.svg", href: "https://docs.solifyn.com/integrate/sdk/ruby" },
            { name: "PHP", icon: "/images/php-original.svg", href: "https://docs.solifyn.com/integrate/sdk/php" }
          ].map((sdk, i) => (
            <Link key={i} href={sdk.href} target="_blank" rel="noopener noreferrer" className="flex px-2.5 py-1.5 rounded-lg border border-transparent hover:border-zinc-200 items-center gap-3 group/sdk cursor-pointer">
              <div className="w-7 h-7 rounded border border-zinc-200/70 bg-white/50 flex items-center justify-center group-hover/sdk:border-zinc-300 transition-colors shrink-0">
                <Image
                  src={sdk.icon}
                  alt={sdk.name}
                  width={16}
                  height={16}
                  className="w-4 h-4 object-contain"
                />
              </div>
              <span className="text-sm text-zinc-650 group-hover/sdk:text-zinc-900 transition-colors">{sdk.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResourcesPanel() {
  return (
    <div className="w-max p-6 flex gap-0 shrink-0 text-left items-start">
      <div className="w-[380px] pr-6 flex flex-col shrink-0">
        <span className="text-sm text-zinc-600 text-sm mb-4 block">Explore</span>
        <div className="grid grid-cols-2 gap-4 flex-grow">
          <Link href="https://docs.solifyn.com/support" className="group/res p-4 rounded-xl bg-zinc-50/40 border border-zinc-200/40 hover:bg-white/60 hover:border-zinc-200 transition-all flex flex-col justify-between min-h-[160px]">
            <div className="w-9 h-9 rounded-md bg-white border border-zinc-200/60 flex items-center justify-center text-zinc-600 group-hover/res:text-zinc-900 group-hover/res:border-zinc-300 transition-all ">
              <LifeBuoy className="w-4.5 h-4.5" strokeWidth={2} />
            </div>
            <div>
              <h4 className="text-sm  text-zinc-900 group-hover/res:text-black transition-colors leading-snug">Help Center</h4>
              <p className="text-sm text-zinc-600/80 mt-1 font-normal leading-normal">Answers to your questions</p>
            </div>
          </Link>
          <Link href="https://docs.solifyn.com/" className="group/res p-4 rounded-xl bg-zinc-50/40 border border-zinc-200/40 hover:bg-white/60 hover:border-zinc-200 transition-all flex flex-col justify-between min-h-[160px]">
            <div className="w-9 h-9 rounded-md bg-white border border-zinc-200/60 flex items-center justify-center text-zinc-600 group-hover/res:text-zinc-900 group-hover/res:border-zinc-300 transition-all ">
              <FileText className="w-4.5 h-4.5" strokeWidth={2} />
            </div>
            <div>
              <h4 className="text-sm  text-zinc-900 group-hover/res:text-black transition-colors leading-snug">Docs</h4>
              <p className="text-sm text-zinc-600/80 mt-1 font-normal leading-normal">Platform documentation</p>
            </div>
          </Link>
        </div>
      </div>
      <div className="w-[40px] flex justify-center self-stretch shrink-0">
        <div className="w-px bg-zinc-100 h-full" />
      </div>
      <div className="px-2 flex flex-col shrink-0">
        <span className="text-sm text-zinc-600 text-sm mb-4 block">Company</span>
        <div className="flex flex-col gap-1 min-w-[240px]">
          {[
            {
              title: "About",
              desc: "Company, values, and team",
              href: "/about",
              icon: <Info className="w-4.5 h-4.5" strokeWidth={2} />
            },
            {
              title: "Contact",
              desc: "Reach out to support",
              href: "/contact",
              icon: <Mail className="w-4.5 h-4.5" strokeWidth={2} />
            }
          ].map((c, i) => (
            <Link
              key={i}
              href={c.href}
              className="group/item flex items-center gap-3.5 p-2 rounded-lg border border-transparent hover:border-zinc-200/80  cursor-pointer transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-md border border-zinc-200 bg-white flex items-center justify-center text-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.02)] group-hover/item:text-zinc-900 group-hover/item:border-zinc-300 transition-all shrink-0">
                {c.icon}
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-medium text-zinc-800 group-hover/item:text-zinc-900 transition-colors">
                  {c.title}
                </span>
                <span className="text-[13px] text-zinc-500 whitespace-nowrap">
                  {c.desc}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div className="pl-6 border-l border-zinc-100 flex flex-col w-[240px] shrink-0">
        <span className="text-sm text-zinc-600 text-sm mb-4 block">Updates</span>
        <div className="flex flex-col gap-1">
          {[
            {
              title: "Changelog",
              desc: "Releases and updates",
              href: "https://docs.solifyn.com/changelog/recent",
              icon: <History className="w-4.5 h-4.5" strokeWidth={2} />
            }
          ].map((u, i) => (
            <Link
              key={i}
              href={u.href}
              className="group/item flex items-center gap-3.5 p-2 rounded-lg border border-transparent hover:border-zinc-200/80 cursor-pointer transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-md border border-zinc-200 bg-white flex items-center justify-center text-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.02)] group-hover/item:text-zinc-900 group-hover/item:border-zinc-300 transition-all shrink-0">
                {u.icon}
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-medium text-zinc-800 group-hover/item:text-zinc-900 transition-colors">
                  {u.title}
                </span>
                <span className="text-[13px] text-zinc-500 whitespace-nowrap">
                  {u.desc}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
