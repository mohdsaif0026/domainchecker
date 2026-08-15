import { ArrowRight, Lightbulb, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    num: "01",
    icon: Lightbulb,
    title: "Enter your idea",
    body: "Type any brand name, keyword or idea. We normalize it instantly.",
    accent: "text-volt",
    square: "bg-volt text-ink-950",
    pin: "bg-volt",
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Generate domains",
    body: "We craft 100+ smart combinations across 17 extensions — get, try, labs, hq, studio…",
    accent: "text-acid",
    square: "bg-acid text-ink-950",
    pin: "bg-acid",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Verify availability",
    body: "Every domain is checked live against RDAP & WHOIS registry data. No guessing.",
    accent: "text-neon-purple",
    square: "bg-neon-purple text-white",
    pin: "bg-neon-purple",
  },
  {
    num: "04",
    icon: Rocket,
    title: "Pick your brand",
    body: "Score, compare and register your winner in one click.",
    accent: "text-neon-cyan",
    square: "bg-neon-cyan text-ink-950",
    pin: "bg-neon-cyan",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-ink-950 py-16 sm:py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-faint bg-[size:44px_44px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 top-10 hidden rotate-12 font-display text-outline-faint text-[8rem] leading-none select-none xl:block xl:text-[12rem]"
      >
        01
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="diagonal-stripes h-8 w-8 border-2 border-white/20"
            />
            <span
              aria-hidden
              className="font-mono text-xs tracking-mega text-white/40 uppercase"
            >
              From idea to brand
            </span>
          </div>
          <SectionHeading
            className="mt-6"
            kicker="HOW IT WORKS"
            title={
              <>
                From idea to brand
                <br />
                <span className="text-volt">in 4 steps.</span>
              </>
            }
          />
        </div>

        <div className="mt-12 grid gap-4 sm:mt-16 sm:gap-6 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className={cn(
                  "card-brutal clip-notch group relative p-5 pt-12 sm:p-6 sm:pt-14",
                  i % 2 === 1 && "md:translate-y-8",
                  i === 3 && "xl:translate-y-0"
                )}
              >
                <span
                  aria-hidden
                  className="absolute top-4 right-4 font-display text-outline-faint text-5xl leading-none select-none sm:text-6xl"
                >
                  {step.num}
                </span>

                <span
                  aria-hidden
                  className={cn(
                    "absolute top-3 left-3 h-2.5 w-2.5 rotate-45",
                    step.pin
                  )}
                />

                {i > 0 && (
                  <span
                    aria-hidden
                    className="absolute top-1/2 -left-4 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border-2 border-white/20 bg-ink-900 text-volt xl:flex"
                  >
                    <ArrowRight size={16} />
                  </span>
                )}

                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center border-2 border-ink-950 shadow-brutal-soft sm:h-12 sm:w-12",
                    step.square
                  )}
                >
                  <Icon size={20} strokeWidth={2} className="sm:h-6 sm:w-6" />
                </span>

                <h3
                  className={cn(
                    "mt-5 font-display text-lg font-bold uppercase tracking-wide sm:mt-6 sm:text-xl",
                    step.accent
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  {step.body}
                </p>

                <span
                  aria-hidden
                  className="absolute -bottom-2 -right-2 font-display text-white/15 select-none"
                >
                  +
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-16 flex flex-wrap items-center gap-4 sm:mt-20 sm:gap-6">
          <a href="#top" className="btn-brutal">
            Start searching
            <ArrowRight size={16} />
          </a>
          <Tag tone="acid" icon={<span aria-hidden>★</span>}>
            NO SIGN-UP · FREE SCAN
          </Tag>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;