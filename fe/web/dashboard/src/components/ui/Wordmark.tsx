import { HTMLAttributes } from "react";
import Image from "next/image";

export function Wordmark({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`} {...props}>
      {/* Custom Sleek Payment/Security Tech Logo */}
      <Image
        src="/logo-light.svg"
        alt="Solifyn Logo"
        width={32}
        height={32}
        className="object-contain block dark:hidden"
        style={{ width: "32px", height: "32px" }}
        priority
      />
      <Image
        src="/logo-dark.svg"
        alt="Solifyn Logo"
        width={32}
        height={32}
        className="object-contain hidden dark:block"
        style={{ width: "32px", height: "32px" }}
        priority
      />
      <span className="font-sans font-medium text-xl tracking-tight text-neutral-900 dark:text-neutral-50">
        Solifyn
      </span>
    </div>
  );
}
