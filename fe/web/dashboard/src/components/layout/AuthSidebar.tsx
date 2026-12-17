import Image from "next/image";

export function AuthSidebar() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden min-[900px]:flex py-6 pr-4 pl-6">
      {/* Conic Gradient at bottom */}
      {[...Array(2)].map((_, idx) => (
        <div
          key={idx}
          className={`absolute bottom-0 left-1/2 size-[80px] -translate-x-1/2 translate-y-1/2 scale-x-[1.6] pointer-events-none ${idx === 0 ? "mix-blend-overlay" : "opacity-15 dark:opacity-5"
            }`}
        >
          {[...Array(idx === 0 ? 2 : 1)].map((_, innerIdx) => (
            <div
              key={innerIdx}
              className="absolute -inset-16 mix-blend-overlay blur-[50px] saturate-[2] bg-[conic-gradient(from_90deg,#F00_5deg,#EAB308_63deg,#5CFF80_115deg,#1E00FF_170deg,#855AFC_220deg,#3A8BFD_286deg,#F00_360deg)]"
            />
          ))}
        </div>
      ))}

      {/* Full width and full height image with 8px margin/padding around */}
      <div className="relative w-full h-full overflow-hidden rounded-xl border border-neutral-900/10 dark:border-white/10 shadow-lg">
        <Image
          src="/images/thumbnail.png"
          alt="Thumbnail Solifyn"
          fill
          sizes="(min-width: 900px) 50vw, 100vw"
          className="object-cover"
          priority
        />
      </div>
    </div>
  );
}
