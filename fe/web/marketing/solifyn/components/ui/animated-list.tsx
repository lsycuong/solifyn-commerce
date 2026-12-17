"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const AnimatedList = React.memo(({
  className,
  children,
  delay = 2000,
}: {
  className?: string;
  children: React.ReactNode;
  delay?: number;
}) => {
  const [index, setIndex] = useState(0);
  const childrenArray = useMemo(
    () => React.Children.toArray(children),
    [children]
  );

  useEffect(() => {
    if (childrenArray.length === 0) return;
    
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % (childrenArray.length + 1));
    }, delay);

    return () => clearInterval(interval);
  }, [childrenArray.length, delay]);

  const items = useMemo(() => {
    return childrenArray.slice(0, index).reverse();
  }, [index, childrenArray]);

  return (
    <div
      className={`flex flex-col gap-3 ${className || ""}`}
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <AnimatedListItem key={(item as React.ReactElement).key}>
            {item}
          </AnimatedListItem>
        ))}
      </AnimatePresence>
    </div>
  );
});

AnimatedList.displayName = "AnimatedList";

export function AnimatedListItem({ children }: { children: React.ReactNode }) {
  const animations = {
    initial: { scale: 0.9, opacity: 0, y: -16 },
    animate: { scale: 1, opacity: 1, y: 0 },
    exit: { scale: 0.9, opacity: 0, y: 16 },
    transition: { type: "spring", stiffness: 300, damping: 25 },
  } as const;

  return (
    <motion.div {...animations} layout className="mx-auto w-full">
      {children}
    </motion.div>
  );
}
