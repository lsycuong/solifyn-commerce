import React from "react";
import Image from "next/image";
import CodeSnippetViewer from "./code-snippet-viewer";

interface OrbitingCirclesProps {
  className?: string;
  children?: React.ReactNode;
  reverse?: boolean;
  duration?: number;
  delay?: number;
  radius?: number;
  path?: boolean;
}

function OrbitingCircles({
  className,
  children,
  reverse,
  duration = 20,
  delay = 0,
  radius = 50,
  path = true,
}: OrbitingCirclesProps) {
  return (
    <>
      {path && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 pointer-events-none"
          style={{ width: "100%", height: "100%" }}
        >
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            fill="none"
            stroke="rgba(24, 24, 27, 0.06)"
            strokeWidth="1"
          />
        </svg>
      )}

      <div
        style={
          {
            "--duration": `${duration}s`,
            "--radius": `${radius}px`,
            "--delay": `${-delay}s`,
            animation: `orbit var(--duration) linear infinite`,
            animationDelay: `var(--delay)`,
            animationDirection: reverse ? "reverse" : "normal",
            transformOrigin: "center",
          } as React.CSSProperties
        }
        className={`absolute flex items-center justify-center z-10 ${className || ""}`}
      >
        {children}
      </div>

      <style>{`
        @keyframes orbit {
          0% {
            transform: rotate(0deg) translateY(var(--radius)) rotate(0deg);
          }
          100% {
            transform: rotate(360deg) translateY(var(--radius)) rotate(-360deg);
          }
        }
      `}</style>
    </>
  );
}

export default function DevResources() {
  const sdkLanguages = [
    { name: "TypeScript", logo: "/images/typescript-original.svg" },
    { name: "Python", logo: "/images/python-original.svg" },
    { name: "Go", logo: "/images/go-original.svg" },
    { name: "Ruby", logo: "/images/ruby-original.svg" },
    { name: "PHP", logo: "/images/php-original.svg" },
    { name: "C#", logo: "/images/csharp-original.svg" },
    { name: "Kotlin", logo: "/images/kotlin-original.svg" },
    { name: "Java", logo: "/images/java-original.svg" },
  ];

  return (
    <div className="w-full py-24 border-b border-zinc-200 relative overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header containing Developer resources & Official Multi-language SDKs side-by-side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16 items-end">
          <div className="lg:col-span-6 text-left">
            <h2 className="text-3xl sm:text-4xl text-zinc-900 leading-tight">
              Developer resources <br />
              <span className="text-zinc-400 font-normal">built for the agentic age.</span>
            </h2>
            <p className="text-zinc-600 mt-4 max-w-xl">
              Access powerful SDKs and plug-and-play frontend checkout components designed to process checkouts seamlessly across multiple languages.
            </p>
          </div>
          <div className="lg:col-span-6 text-left">
            <h3 className="text-lg text-zinc-955">Official Multi-language SDKs</h3>
            <p className="text-zinc-600 mt-2 leading-relaxed max-w-lg">
              We maintain active libraries for backend systems and React wrappers, so you can initiate checkouts and manage sessions in your preferred stack.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          {/* Left panel: Orbiting Circles for SDK languages */}
          <div className="lg:col-span-6 relative flex h-[380px] sm:h-[500px] lg:h-[600px] w-full items-center justify-center overflow-hidden">
            <div className="scale-[0.62] sm:scale-75 md:scale-90 lg:scale-100 origin-center flex items-center justify-center relative w-full h-full shrink-0">
              {/* Center Solifyn Logo */}
              <div className="w-22 h-22 bg-white rounded-full border border-zinc-200 flex items-center justify-center p-5 relative z-20">
                <img src="/logo.svg" alt="Solifyn" className="w-full h-full object-contain" />
              </div>

              {/* Inner Circle (radius 120px): Typescript, Python, Go, Ruby */}
              <OrbitingCircles radius={120} duration={25}>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[0].logo} alt={sdkLanguages[0].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={120} duration={25} delay={6}>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[1].logo} alt={sdkLanguages[1].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={120} duration={25} delay={12}>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[2].logo} alt={sdkLanguages[2].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={120} duration={25} delay={18}>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[3].logo} alt={sdkLanguages[3].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>

              {/* Outer Circle (radius 220px): PHP, C#, Kotlin, Java */}
              <OrbitingCircles radius={220} duration={35} reverse>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[4].logo} alt={sdkLanguages[4].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={220} duration={35} delay={8} reverse>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[5].logo} alt={sdkLanguages[5].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={220} duration={35} delay={16} reverse>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[6].logo} alt={sdkLanguages[6].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
              <OrbitingCircles radius={220} duration={35} delay={24} reverse>
                <div className="w-14 h-14 bg-white rounded-full border border-zinc-150 p-3 flex items-center justify-center">
                  <Image src={sdkLanguages[7].logo} alt={sdkLanguages[7].name} width={32} height={32} className="w-full h-full object-contain" />
                </div>
              </OrbitingCircles>
            </div>
          </div>

          {/* Right panel: Terminal / IDE mockup (Light Theme) */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <CodeSnippetViewer />
          </div>
        </div>
      </div>
    </div>
  );
}
