import { DotsPattern } from "./GridPattern";
import { Link } from "@/i18n/routing";

export function AuthAlternativeBanner({
  text,
  cta,
  href,
}: {
  text: string;
  cta: string;
  href: string;
}) {
  const isExternal = href.startsWith("http");

  const content = (
    <>
      <div
        className="absolute inset-y-0 left-1/2 w-[640px] -translate-x-1/2"
        role="presentation"
      >
        <DotsPattern patternOffset={[1, 5]} className="text-neutral-200 dark:text-neutral-800/60" />
      </div>
      <div className="relative text-center text-sm text-neutral-600 dark:text-neutral-400">
        <p>{text}</p>
        <span className="block font-semibold text-neutral-800 dark:text-neutral-200">{cta}</span>
      </div>
    </>
  );

  const className = "relative block overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-4 transition-colors hover:bg-neutral-100 dark:border-white/[0.06] dark:bg-zinc-200/[0.02] dark:hover:bg-white/[0.04]";

  if (isExternal) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
