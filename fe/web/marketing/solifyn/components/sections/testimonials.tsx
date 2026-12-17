import Image from "next/image";
import { Marquee } from "@/components/ui/marquee";

interface TestimonialItem {
  quote: string;
  name: string;
  handle: string;
  avatar: string;
}

const TestimonialCard = ({ item }: { item: TestimonialItem }) => (
  <div className="bg-white border border-zinc-200/80 p-6 rounded-2xl flex flex-col justify-between hover:shadow-[0_8px_30px_rgba(0,0,0,0.02)] transition-all duration-300 w-[290px] sm:w-[320px] md:w-[340px] relative overflow-hidden group text-left">
    <div className="absolute inset-0 pointer-events-none opacity-[0.015] bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')] bg-repeat" />

    <p className="text-zinc-650 text-sm leading-relaxed mb-6 font-normal relative z-10">
      “ {item.quote} ”
    </p>
    <div className="flex items-center gap-3 pt-4 border-t border-zinc-100 relative z-10">
      <div className="relative w-8 h-8 rounded-full overflow-hidden bg-zinc-100 shrink-0">
        <Image
          src={item.avatar}
          alt={item.name}
          fill
          sizes="32px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-medium text-zinc-800 leading-none">{item.name}</span>
        <span className="text-[10px] text-zinc-400 mt-1.5 leading-none">{item.handle}</span>
      </div>
    </div>
  </div>
);

export default function Testimonials() {
  const list: TestimonialItem[] = [
    {
      quote: "The Solifyn Payments team is very cool! Definitely a fan of their work.",
      name: "Aditya Oberai",
      handle: "@adityaoberai",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80",
    },
    {
      quote: "Looking into switching from Stripe to Solifyn Payments. Created an account and got verified in just a couple of hours. Amazing onboarding experience.",
      name: "Alexandru Tepes",
      handle: "@TepesGAlexandru",
      avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100&h=100&q=80",
    },
    {
      quote: "Integrating with @solifyn has been surprisingly enjoyable, which isn't something you usually hear about payment systems.",
      name: "Allister Smith",
      handle: "@allistercsmith",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80",
    },
    {
      quote: "Stripe is complex from a developer experience perspective. Yesterday I tried Solifyn: the experience was smooth and the documentation well-written.",
      name: "Andy Marushko",
      handle: "@marushko",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80",
    },
    {
      quote: "Solifyn is a perfect alternative of Stripe especially for solopreneurs, micro-saas, saas and folks building in public.",
      name: "Apoorv Sharma",
      handle: "@apoorvshrm",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=100&h=100&q=80",
    },
    {
      quote: "I used Solifyn Payments at resume_mate for Payments. And the simplicity and reliability they offer is out of the box. Love the product.",
      name: "Aviral",
      handle: "@_aviral07",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=100&h=100&q=80",
    },
  ];

  const firstCol = list.slice(0, 3);
  const secondCol = list.slice(3);

  return (
    <div className="w-full py-24 border-b border-zinc-200 relative overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-normal text-zinc-900 mt-4 mb-4 leading-tight">
            What industry leaders <br />
            think about Solifyn.
          </h2>
        </div>

        <div className="relative flex h-[500px] w-full flex-row items-stretch justify-center gap-6 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)] select-none">
          {/* Mobile view */}
          <div className="flex md:hidden w-full justify-center">
            <Marquee vertical className="[--duration:30s]" pauseOnHover>
              {list.map((item, idx) => (
                <TestimonialCard key={idx} item={item} />
              ))}
            </Marquee>
          </div>

          {/* Desktop/Tablet view */}
          <div className="hidden md:flex flex-row gap-6 w-full justify-center">
            <Marquee vertical className="[--duration:20s]" pauseOnHover>
              {firstCol.map((item, idx) => (
                <TestimonialCard key={idx} item={item} />
              ))}
            </Marquee>
            <Marquee vertical reverse className="[--duration:20s]" pauseOnHover>
              {secondCol.map((item, idx) => (
                <TestimonialCard key={idx} item={item} />
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </div>
  );
}
