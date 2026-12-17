import { CreditCard, Globe, Zap, Cpu } from "lucide-react";
import { AnimatedList } from "@/components/ui/animated-list";

// Data representing real-time billing and webhook notification logs inside the terminal
const terminalLogs = [
  {
    event: "subscription.created",
    status: "success",
    color: "text-emerald-400 bg-emerald-955/40 border-emerald-900/50",
    detail: "plan: 'pro_tier', amt: $29.00",
    time: "just now",
  },
  {
    event: "usage.metered",
    status: "success",
    color: "text-amber-400 bg-amber-955/40 border-amber-900/50",
    detail: "tokens: 148250, model: 'gpt-4o'",
    time: "2m ago",
  },
  {
    event: "customer.created",
    status: "success",
    color: "text-blue-400 bg-blue-955/40 border-blue-900/50",
    detail: "email: 'user_748b@gmail.com'",
    time: "5m ago",
  },
  {
    event: "balance.auto_topup",
    status: "success",
    color: "text-purple-400 bg-purple-955/40 border-purple-900/50",
    detail: "amount: $10.00, trigger: 'low_balance'",
    time: "10m ago",
  },
  {
    event: "payment.succeeded",
    status: "success",
    color: "text-teal-400 bg-teal-955/40 border-teal-900/50",
    detail: "id: 'ch_8b9f', amount: $89.00, brand: 'visa'",
    time: "15m ago",
  },
  {
    event: "invoice.finalized",
    status: "success",
    color: "text-cyan-400 bg-cyan-955/40 border-cyan-900/50",
    detail: "invoice: 'inv_2026_94', due: 'immediate'",
    time: "18m ago",
  },
  {
    event: "checkout.session.completed",
    status: "success",
    color: "text-pink-400 bg-pink-955/40 border-pink-900/50",
    detail: "session: 'cs_live_948a', customer: 'cus_8f29'",
    time: "22m ago",
  },
  {
    event: "credit.granted",
    status: "success",
    color: "text-indigo-400 bg-indigo-955/40 border-indigo-900/50",
    detail: "amount: $5.00, type: 'referral_bonus'",
    time: "30m ago",
  },
  {
    event: "payout.created",
    status: "success",
    color: "text-sky-400 bg-sky-955/40 border-sky-900/50",
    detail: "amount: $1450.00, bank_account: '••••6789'",
    time: "45m ago",
  },
  {
    event: "webhook.delivered",
    status: "success",
    color: "text-rose-400 bg-rose-955/40 border-rose-900/50",
    detail: "url: 'https://api.solifyn.com/v1/webhook', status: 200",
    time: "50m ago",
  },
];

const TerminalLogItem = ({ event, status, color, detail, time }: typeof terminalLogs[0]) => (
  <div className="flex flex-col border border-zinc-800 bg-zinc-900/40 p-3 rounded-xl gap-2 font-mono text-[11px] text-zinc-300">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`px-2 py-0.5 rounded-md border ${color}`}>
          {event}
        </span>
        <span className="text-zinc-600">•</span>
        <span className="text-emerald-500">{status}</span>
      </div>
      <span className="text-zinc-600">{time}</span>
    </div>
    <div className="text-zinc-400 pl-1 font-normal break-all select-all leading-tight">
      {detail}
    </div>
  </div>
);

export default function FeaturesGrid() {
  const features = [
    {
      title: "Credits, Usage & Subscriptions",
      description: "Run custom recurring plans, charge on-demand via credits, meter APIs, or process flat payments. Handle any pricing model out-of-the-box.",
      badge: "Billing Models",
      Icon: CreditCard,
    },
    {
      title: "Integrated MoR Partner Network",
      description: "Sell globally without borders. Process checkouts in 190+ countries with tax compliance and chargeback coverage managed by our partner MoR.",
      badge: "Compliance",
      Icon: Globe,
    },
    {
      title: "Faster Monetisation",
      description: "Launch your checkout in record time. Onboard, verify, and start accepting live transactions within a few clicks.",
      badge: "Velocity",
      Icon: Zap,
    },
    {
      title: "Support for AI & SaaS",
      description: "Built for credit-based top-ups, resource metering, and automatic overage charges. Fully optimized for AI usage workflows.",
      badge: "Architecture",
      Icon: Cpu,
    },
  ];

  return (
    <div className="w-full bg-gray-55 py-24 border-b border-zinc-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-16">
        {/* Header Content */}
        <div className="max-w-3xl text-left">
          <h3 className="text-3xl sm:text-4xl font-normal text-zinc-900 leading-[1.15]">
            Everything you need to <br />
            <span className="text-zinc-400 font-normal">monetise your AI product</span>
          </h3>
          <p className="text-zinc-600 leading-relaxed font-normal mt-4 max-w-2xl">
            The all-in-one engine to launch, scale, and monetise worldwide. Designed for the new generation of digital and AI products.
          </p>
        </div>

        {/* Split Layout: Interactive Dark Terminal (Left) + 2x2 Feature Matrix (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Live Dark Terminal Developer Mockup (Spans 5 Columns) */}
          <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-3 h-[390px] flex flex-col justify-between overflow-hidden relative select-none">
            {/* Terminal Window Header controls */}
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 shrink-0">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500/80" />
                <span className="w-2 h-2 rounded-full bg-yellow-500/80" />
                <span className="w-2 h-2 rounded-full bg-green-500/80" />
              </div>
              <div className="text-[12px] font-mono font-medium text-zinc-300 tracking-wide">
                Webhooks
              </div>
            </div>
            {/* Terminal Scroll Area containing AnimatedList */}
            <div className="flex-grow w-full relative overflow-hidden my-4">
              <AnimatedList delay={1500}>
                {terminalLogs.map((log, idx) => (
                  <TerminalLogItem key={idx} {...log} />
                ))}
              </AnimatedList>

            </div>
          </div>

          {/* Right Column: Clean 2x2 Feature Deck */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="p-6 bg-white border border-zinc-200 rounded-xl flex flex-col justify-between transition-all duration-300 min-h-[180px] group relative overflow-hidden"
              >
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      {feat.Icon && (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200">
                          <feat.Icon className="h-4.5 w-4.5 text-zinc-955" />
                        </div>
                      )}
                      <h4 className="text-zinc-955">
                        {feat.title}
                      </h4>
                    </div>

                    <p className="text-zinc-600/80">
                      {feat.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
