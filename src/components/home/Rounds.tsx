"use client";

import { ClipboardListIcon, LanguagesIcon, MicIcon } from "lucide-react";
import { useLang } from "@/lib/i18n";

const ROUNDS = [
  { icon: MicIcon, title: "rounds.1t", body: "rounds.1b" },
  { icon: ClipboardListIcon, title: "rounds.2t", body: "rounds.2b" },
  { icon: LanguagesIcon, title: "rounds.3t", body: "rounds.3b" },
] as const;

/** "How it works" told as three rounds of a fight card. */
export default function Rounds() {
  const { t } = useLang();
  return (
    <section className="container mx-auto px-4 py-20">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-volt">{t("rounds.label")}</p>
        <h2 className="mt-2 font-sport text-5xl font-bold uppercase leading-none sm:text-7xl">{t("rounds.title")}</h2>
      </div>
      <ol className="grid gap-5 md:grid-cols-3">
        {ROUNDS.map(({ icon: Icon, title, body }, i) => (
          <li
            key={title}
            className="group relative overflow-hidden border border-border bg-card/60 p-6 transition-colors hover:border-primary/60"
          >
            <span className="text-outline pointer-events-none absolute -right-2 -top-6 font-sport text-[9rem] font-bold leading-none opacity-30 transition-opacity group-hover:opacity-60">
              0{i + 1}
            </span>
            <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              {t("rounds.r")} {i + 1}
            </p>
            <div className="mt-4 grid size-12 -skew-x-6 place-items-center bg-primary/15 text-primary">
              <Icon className="size-6 skew-x-6" />
            </div>
            <h3 className="mt-5 font-sport text-3xl font-semibold uppercase leading-none">{t(title)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
