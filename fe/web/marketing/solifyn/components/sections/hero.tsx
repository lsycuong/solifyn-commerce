import React, { useId } from 'react';
import { ChevronRight, FileText, ArrowUpRight } from 'lucide-react';
import { BorderBeam } from '@/components/ui/border-beam';

export interface CTAButton {
  text: string;
  href: string;
  variant: 'primary' | 'secondary';
  target?: '_blank' | '_self' | '_parent' | '_top';
}

export interface GridHeroSectionProps {
  className?: string;
  badge?: {
    text: string;
    actionText: string;
    href: string;
  };
  title?: React.ReactNode;
  description?: string;
  ctas?: CTAButton[];
}

const DEFAULT_CTAS: CTAButton[] = [
  {
    text: 'Get started now',
    href: 'https://app.solifyn.com/signin',
    variant: 'primary',
    target: '_blank',
  },
  {
    text: 'Documents',
    href: 'https://docs.solifyn.com/',
    variant: 'secondary',
    target: '_blank',
  },
];

export default function Hero({
  className = '',
  badge = {
    text: 'Introducing Partner Referrals',
    actionText: 'Read more',
    href: '/partner-program',
  },
  title = ' The Billing & Payments Platform',
  description = '  From credit-based billing and usage metering to subscriptions and global payments, everything AI and SaaS companies need to monetize, without building billing infrastructure.',
  ctas = DEFAULT_CTAS,
}: GridHeroSectionProps) {
  const gridIdLeft = useId();
  const gridIdRight = useId();
  const gridIdCenter = useId();

  return (
    <div className={`grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-b-0 ${className}`}>
      <div className="relative z-0 mx-auto max-w-grid-width border-grid-border px-4 py-20 sm:px-12">
        {/* Background Grid Lines Left & Right */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1800px] -translate-x-1/2 [mask-composite:intersect] [mask-image:linear-gradient(transparent,black)] opacity-100">
          <div className="absolute inset-x-[360px] inset-y-0">
            {/* Left Side Grid */}
            <svg
              className="pointer-events-none absolute inset-[unset] bottom-0 right-full h-[600px] w-[360px] text-grid-border/60 [mask-image:linear-gradient(90deg,transparent,black)]"
              width="100%"
              height="100%"
            >
              <defs>
                <pattern id={gridIdLeft} x={20} y={0} width={60} height={60} patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth={2} />
                </pattern>
              </defs>
              <rect fill={`url(#${gridIdLeft})`} width="100%" height="100%" />
            </svg>

            {/* Right Side Grid */}
            <svg
              className="pointer-events-none absolute inset-[unset] bottom-0 left-full h-[600px] w-[360px] text-grid-border/60 [mask-image:linear-gradient(270deg,transparent,black)]"
              width="100%"
              height="100%"
            >
              <defs>
                <pattern id={gridIdRight} x={39} y={0} width={60} height={60} patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth={2} />
                </pattern>
              </defs>
              <rect fill={`url(#${gridIdRight})`} width="100%" height="100%" />
            </svg>
          </div>
        </div>

        {/* Center Main Grid Overlay */}
        <div className="pointer-events-none absolute inset-x-px inset-y-0 overflow-hidden opacity-100 [mask-composite:intersect] [mask-image:linear-gradient(transparent,black),radial-gradient(130%_50%_at_50%_100%,transparent,black)]">
          <svg
            className="pointer-events-none absolute inset-[unset] bottom-0 left-1/2 h-[600px] w-[1080px] -translate-x-1/2 text-grid-border/60"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern id={gridIdCenter} x={-1} y={0} width={60} height={60} patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="transparent" stroke="currentColor" strokeWidth={2} />
              </pattern>
            </defs>
            <rect fill={`url(#${gridIdCenter})`} width="100%" height="100%" />
          </svg>
        </div>

        {/* Core Content Area */}
        <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-4 text-center">
          {/* Announcement Badge */}
          {badge && (
            <a
              className="group relative flex rounded-full border border-neutral-300 bg-white text-sm font-medium transition-colors duration-75 hover:bg-neutral-50 animate-slide-up-fade [--offset:10px] [animation-delay:0ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in"
              href={badge.href}
            >
              <span className="py-1.5 pl-4 text-neutral-800 sm:pr-2.5">{badge.text}</span>
              <span className="flex items-center gap-1.5 p-1.5 pl-2.5 text-neutral-505 sm:border-l sm:border-neutral-300">
                <span className="hidden sm:block">{badge.actionText}</span>
                <div className="rounded-full bg-neutral-100 p-0.5 flex items-center justify-center">
                  <ArrowUpRight className="size-2.5 transition-transform duration-100 group-hover:-translate-y-px group-hover:translate-x-px" strokeWidth={4} />
                </div>
              </span>
              <BorderBeam size={100} duration={8} borderWidth={1.2} />
            </a>
          )}

          {/* Typography */}
          <h1 className="mt-5 text-center font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15] animate-slide-up-fade [--offset:20px] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in text-pretty [animation-delay:100ms]">
            {title}
          </h1>

          <p className="mt-5 text-pretty text-base text-neutral-600 sm:text-xl animate-slide-up-fade [--offset:10px] [animation-delay:200ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in">
            {description}
          </p>
        </div>

        {/* Dynamic Call-To-Actions (CTAs) */}
        <div className="relative mx-auto mt-10 flex max-w-fit space-x-4 animate-slide-up-fade [--offset:5px] [animation-delay:300ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in">
          {ctas.map((cta, index) => {
            const isPrimary = cta.variant === 'primary';
            const className = isPrimary
              ? "items-center justify-center whitespace-nowrap rounded-lg text-[14px] font-medium transition-transform hover:ring-4 hover:ring-neutral-200 duration-200 ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group relative animate-rainbow cursor-pointer border-0 bg-[linear-gradient(#000,#000),linear-gradient(#000_50%,rgba(0,0,0,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] bg-[length:200%] text-white [background-clip:padding-box,border-box,border-box] [background-origin:border-box] [border:calc(0.08*1rem)_solid_transparent] before:absolute before:bottom-[-20%] before:left-1/2 before:z-[0] before:h-[20%] before:w-[60%] before:-translate-x-1/2 before:animate-rainbow before:bg-[linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] before:[filter:blur(calc(0.8*1rem))] dark:bg-[linear-gradient(#000,#000),linear-gradient(#000_50%,rgba(0,0,0,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] h-10 px-4 py-2 inline-flex"
              : "mx-auto max-w-fit border px-5 py-2 text-[14px] font-medium transition-all hover:ring-4 hover:ring-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed disabled:hover:ring-0 disabled:border-neutral-200 rounded-lg border-neutral-200 bg-white hover:border-neutral-400 hover:text-neutral-800 text-neutral-505 inline-flex items-center justify-center h-10";

            return (
              <a
                key={index}
                href={cta.href}
                target={cta.target}
                rel={cta.target === '_blank' ? 'noopener noreferrer' : undefined}
                className={className}
              >
                {isPrimary ? (
                  <>
                    {cta.text}
                    <ChevronRight className="ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </>
                ) : (
                  <>
                    <FileText className="mr-1.5 size-4" />
                    {cta.text}
                  </>
                )}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
