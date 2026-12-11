"use client";

import Link from "next/link";
import { ArrowRightIcon, HeartPulseIcon, ZapIcon } from "lucide-react";
import TerminalOverlay from "@/components/TerminalOverlay";
import DisciplinePicker from "@/components/home/DisciplinePicker";
import Rounds from "@/components/home/Rounds";
import SportTicker from "@/components/home/SportTicker";
import { useLang } from "@/lib/i18n";

const HomePage = () => {
  const { t } = useLang();

  const stats = [
    { v: t("hero.statQv"), l: t("hero.statQ") },
    { v: t("hero.statTv"), l: t("hero.statT") },
    { v: t("hero.statLv"), l: t("hero.statL") },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-hidden text-foreground">
      {/* HERO */}
      <section className="relative z-10 pb-16 pt-6 lg:pt-10">
        {/* diagonal speed stripes */}
        <div className="pointer-events-none absolute -right-40 top-10 h-[120%] w-[55%] -skew-x-12 bg-stripes opacity-60" />
        <div className="pointer-events-none absolute -left-24 top-1/3 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />

        <div className="container relative mx-auto px-4">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* LEFT */}
            <div className="relative space-y-7 lg:col-span-7">
              <span className="inline-flex -skew-x-12 items-center gap-2 border-l-4 border-volt bg-primary/10 px-4 py-1.5">
                <span className="inline-flex skew-x-12 items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                  <span className="size-2 animate-pulse rounded-full bg-volt" />
                  {t("hero.badge")}
                </span>
              </span>

              <h1 className="font-sport text-[3.3rem] font-bold uppercase leading-[0.85] tracking-tight sm:text-[5.5rem] lg:text-[5.25rem] xl:text-[6.5rem] 2xl:text-[8rem]">
                <span className="block text-foreground">{t("hero.a")}</span>
                <span className="text-outline block italic">{t("hero.b")}</span>
                <span className="block text-primary italic drop-shadow-[0_0_30px_rgba(24,206,242,0.35)]">
                  {t("hero.c")}
                </span>
              </h1>

              <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">{t("hero.sub")}</p>

              {/* SCOREBOARD */}
              <div className="grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
                {stats.map((s, i) => (
                  <div
                    key={s.l}
                    className="relative -skew-x-6 overflow-hidden border border-border bg-card/70 px-3 py-3 sm:px-4"
                  >
                    <div className={`absolute inset-x-0 top-0 h-1 ${i === 1 ? "bg-volt" : "bg-primary"}`} />
                    <div className="skew-x-6">
                      <div className="font-sport text-4xl font-bold leading-none text-foreground sm:text-5xl">{s.v}</div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:text-xs">
                        {s.l}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-4 pt-2 sm:flex-row">
                <Link
                  href="/generate-program"
                  className="group inline-flex -skew-x-12 items-center justify-center bg-primary px-9 py-4 text-primary-foreground shadow-[0_0_40px_-8px_rgba(24,206,242,0.7)] transition-transform hover:scale-[1.03]"
                >
                  <span className="flex skew-x-12 items-center gap-2 font-sport text-2xl font-bold uppercase tracking-wide">
                    <ZapIcon className="size-5 fill-current" />
                    {t("hero.start")}
                    <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex -skew-x-12 items-center justify-center border-2 border-border px-8 py-4 transition-colors hover:border-primary"
                >
                  <span className="skew-x-12 font-sport text-2xl font-semibold uppercase tracking-wide">
                    {t("hero.myPlans")}
                  </span>
                </Link>
              </div>
            </div>

            {/* RIGHT: the robot athlete */}
            <div className="relative lg:col-span-5">
              <div className="absolute -left-3 top-8 bottom-8 w-2 -skew-y-6 bg-volt" />
              <div className="relative mx-auto aspect-[4/5] max-w-lg">
                <div className="clip-slant relative size-full overflow-hidden border border-primary/30 bg-cyber-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/hero-ai3.png" alt={t("hero.alt")} className="size-full object-cover object-top" />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_calc(50%-1px),var(--cyber-glow-primary)_50%,transparent_calc(50%+1px),transparent_100%)] bg-[length:100%_8px] animate-scanline" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />

                  {/* heart-rate line */}
                  <svg viewBox="0 0 300 60" className="absolute inset-x-0 top-[44%] w-full opacity-80" aria-hidden="true">
                    <path
                      d="M0 30 H80 L92 30 L100 8 L110 52 L120 18 L128 30 H180 L190 30 L198 14 L206 44 L214 30 H300"
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth="2"
                      className="animate-pulse-line"
                    />
                  </svg>
                </div>

                {/* floating stat chips */}
                <div className="absolute -right-2 top-6 -skew-x-6 border border-volt/60 bg-background/85 px-3 py-2 backdrop-blur sm:-right-5">
                  <div className="flex skew-x-6 items-center gap-2">
                    <HeartPulseIcon className="size-5 animate-pulse text-volt" />
                    <div>
                      <div className="font-sport text-3xl font-bold leading-none">142</div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{t("hero.bpm")}</div>
                    </div>
                  </div>
                </div>
                <div className="absolute -left-2 top-1/3 -skew-x-6 border border-primary/50 bg-background/85 px-3 py-2 backdrop-blur sm:-left-6">
                  <div className="skew-x-6">
                    <div className="font-sport text-3xl font-bold leading-none text-primary">12/12</div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{t("hero.reps")}</div>
                  </div>
                </div>

                <TerminalOverlay />
              </div>
            </div>
          </div>
        </div>
      </section>

      <SportTicker />
      <DisciplinePicker />
      <Rounds />

      {/* FINAL CTA */}
      <section className="container mx-auto px-4 pb-24">
        <div className="relative overflow-hidden border border-primary/30 bg-gradient-to-r from-primary/20 via-card to-volt/15 px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 bg-stripes" />
          <h2 className="relative font-sport text-6xl font-bold uppercase leading-[0.85] sm:text-8xl">
            {t("final.a")} <span className="italic text-primary">{t("final.b")}</span>
          </h2>
          <p className="relative mt-4 text-lg text-muted-foreground">{t("final.sub")}</p>
          <Link
            href="/generate-program"
            className="group relative mt-8 inline-flex -skew-x-12 items-center bg-volt px-10 py-4 text-black transition-transform hover:scale-[1.03]"
          >
            <span className="flex skew-x-12 items-center gap-2 font-sport text-2xl font-bold uppercase">
              {t("hero.start")} <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
