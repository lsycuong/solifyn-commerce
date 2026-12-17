import React from "react";

interface LegalProseProps {
  children: React.ReactNode;
}

export default function LegalProse({ children }: LegalProseProps) {
  return (
    <div
      className="
        text-zinc-800 
        font-normal
        [&_h1]:text-3xl 
        [&_h1]:font-medium 
        [&_h1]:text-zinc-950 
        [&_h1]:tracking-tight 
        [&_h1]:mb-6
        [&_h2]:text-xl 
        [&_h2]:font-medium 
        [&_h2]:text-zinc-950 
        [&_h2]:mt-10 
        [&_h2]:mb-4 
        [&_h2]:tracking-tight
        [&_h3]:text-base 
        [&_h3]:font-medium 
        [&_h3]:text-zinc-950 
        [&_h3]:mt-8 
        [&_h3]:mb-3
        [&_p]:text-[16px] 
        [&_p]:leading-relaxed 
        [&_p]:text-zinc-600 
        [&_p]:mb-5
        [&_ul]:list-disc 
        [&_ul]:pl-5 
        [&_ul]:mb-5 
        [&_ul]:space-y-2
        [&_ol]:list-decimal 
        [&_ol]:pl-5 
        [&_ol]:mb-5 
        [&_ol]:space-y-2
        [&_li]:text-[16px] 
        [&_li]:leading-relaxed 
        [&_li]:text-zinc-600
        [&_strong]:font-medium 
        [&_strong]:text-zinc-950
        [&_a]:text-zinc-950 
        [&_a]:underline 
        [&_a]:decoration-zinc-500 
        [&_a]:hover:decoration-zinc-950 
        [&_a]:transition-colors
        [&_hr]:border-zinc-200/60 
        [&_hr]:my-10
      "
    >
      {children}
    </div>
  );
}
