import { cn } from "@/lib/utils";

interface MarqueeTrackProps {
  children: React.ReactNode;
  direction?: "left" | "right" | "up" | "down";
  speed?: number; // seconds for one full loop
  pauseOnHover?: boolean;
  className?: string;
  itemClassName?: string;
  gap?: number; // rem
}

export default function MarqueeTrack({
  children,
  direction = "left",
  speed = 30,
  pauseOnHover = true,
  className,
  itemClassName,
  gap = 2,
}: MarqueeTrackProps) {
  const isVertical = direction === "up" || direction === "down";
  const animName =
    direction === "left"
      ? "marquee-left"
      : direction === "right"
        ? "marquee-right"
        : direction === "up"
          ? "marquee-up"
          : "marquee-down";

  return (
    <div
      className={cn(
        "group overflow-hidden",
        isVertical ? "flex flex-col" : "flex flex-row",
        className
      )}
      style={{ "--marquee-gap": `${gap}rem` } as React.CSSProperties}
    >
      <div
        className={cn(
          "flex shrink-0",
          isVertical ? "flex-col" : "flex-row",
          pauseOnHover && "group-hover:[animation-play-state:paused]"
        )}
        style={{
          gap: `${gap}rem`,
          animation: `${animName} ${speed}s linear infinite`,
        }}
        aria-hidden="true"
      >
        <div
          className={cn(
            "flex shrink-0",
            isVertical ? "flex-col" : "flex-row",
            itemClassName
          )}
          style={{ gap: `${gap}rem` }}
        >
          {children}
        </div>
        <div
          className={cn(
            "flex shrink-0",
            isVertical ? "flex-col" : "flex-row",
            itemClassName
          )}
          style={{ gap: `${gap}rem` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
