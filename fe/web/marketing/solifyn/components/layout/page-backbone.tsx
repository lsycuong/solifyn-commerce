import React from "react";

export default function PageBackbone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full min-h-screen bg-white">
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-7xl pointer-events-none z-20">
        <div className="absolute left-0 top-0 bottom-0 w-px bg-zinc-200" />
        <div className="absolute right-0 top-0 bottom-0 w-px bg-zinc-200" />
      </div>

      <main className="relative w-full">
        {children}
      </main>
    </div>
  );
}
