import Link from "next/link";
import Image from "next/image";
import SuperchargeSection from "../sections/supercharge-section";

export default function Footer() {
  const sections = [
    {
      title: "Payments & Billing",
      links: [
        { label: "Merchant of Record", href: "/payments/merchant-of-record" },
        { label: "Subscriptions", href: "/billing/subscriptions" },
        { label: "Usage-Based Billing", href: "/billing/usage-based-billing" },
        { label: "No Code Checkout", href: "/payments/no-code-checkout" },
        { label: "Reporting & Analytics", href: "/payments/reporting-and-analytics" },
      ],
    },
    {
      title: "Distribution",
      links: [
        { label: "Storefront", href: "/distribution/store-front" },
        { label: "Physical Products", href: "/distribution/physical-products" },
        { label: "Digital Product Delivery", href: "/distribution/digital-product-delivery" },
        { label: "Discount Codes", href: "/distribution/discount-codes" },
        { label: "Multi Brand Support", href: "/distribution/multi-brand-setup" },
        { label: "Affiliate Program", href: "/distribution/affiliate-program" },
        { label: "License Keys", href: "/distribution/license-keys" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Pricing", href: "/pricing" },
        { label: "Become a Partner", href: "/partner-program" },
        { label: "Why do I have a charge?", href: "/support/why-has-solifyn-payments-charged-me" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Documentation", href: "https://docs.solifyn.com" },
      ],
    },
  ];

  return (
    <>
      <SuperchargeSection />
      <footer className="max-w-7xl mx-auto bg-white border-t border-zinc-200/60 relative">
        <div className="max-w-[1440px] mx-auto px-8 py-20">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-10">
            <div className="col-span-2 md:col-span-3 flex flex-col justify-between min-h-[180px]">
              <div>
                <Link href="/" className="flex items-center gap-3 select-none text-black">
                  <Image
                    src="/logo.svg"
                    alt="Solifyn Logo"
                    width={26}
                    height={26}
                    className="w-7 h-7 object-contain"
                  />
                  <span className="text-2xl font-medium">Solifyn</span>
                </Link>
              </div>

              <div className="flex items-center gap-4 mt-6 text-zinc-800">
                <a href="https://x.com/solifyn" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 transition-colors">
                  <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a href="https://github.com/solifyn" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 transition-colors">
                  <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                  </svg>
                </a>
                {/* <a href="https://linkedin.com/company/solifyn" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 transition-colors">
                  <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
                <a href="https://youtube.com/c/solifyn" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 transition-colors">
                  <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.107C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.388.511a3.002 3.002 0 0 0-2.11 2.107C0 8.053 0 12 0 12s0 3.947.502 5.837a3.003 3.003 0 0 0 2.11 2.107c1.883.511 9.388.511 9.388.511s7.505 0 9.388-.511a3.002 3.002 0 0 0 2.11-2.107c.502-1.89.502-5.837.502-5.837s0-3.947-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a> */}
              </div>
            </div>

            <div className="col-span-2 md:col-span-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-10">
              {sections.map((sec, idx) => (
                <div key={idx} className="flex flex-col">
                  <span className="text-zinc-900 mb-5">
                    {sec.title}
                  </span>
                  <div className="flex flex-col gap-3.5">
                    {sec.links.map((link, linkIdx) => (
                      <Link
                        key={linkIdx}
                        href={link.href}
                        className="text-[15px] text-zinc-500 hover:text-black transition-colors leading-normal"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full h-px bg-zinc-200/60 my-14" />

          <div className="flex flex-wrap gap-x-6 gap-y-4 mb-10">
            {[
              { label: "Terms & Conditions", href: "/terms-of-service" },
              { label: "Privacy Policy", href: "/privacy-policy" },
              { label: "Buyer Terms", href: "/buyer-terms" },
              { label: "Seller Terms", href: "/seller-terms" },
              { label: "Earnings Terms", href: "/earnings-terms" },
              { label: "Developer Terms", href: "/developer-terms" },
            ].map((policy, idx) => (
              <Link
                key={idx}
                href={policy.href}
                className="text-sm text-zinc-500 hover:text-zinc-950 transition-colors font-normal"
              >
                {policy.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-2.5 text-sm text-zinc-700 ">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>All systems are operational</span>
            </div>

            <span className="text-sm text-zinc-400 font-normal">
              © {new Date().getFullYear()} Solifyn
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
