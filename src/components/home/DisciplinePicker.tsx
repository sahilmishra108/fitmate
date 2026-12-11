"use client";

import { useState } from "react";
import Link from "next/link";
import { ActivityIcon, ArrowRightIcon, DumbbellIcon, FlameIcon, PersonStandingIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Lang } from "@/lib/i18n";

type T = Record<Lang, string>;
interface Day {
  s: T; // session name
  i: 0 | 1 | 2 | 3; // intensity, 0 = rest
}
interface Discipline {
  id: string;
  icon: LucideIcon;
  name: T;
  tag: T;
  minutes: string;
  focus: T;
  week: Day[];
}

const d = (en: string, hi: string): T => ({ en, hi });
const REST: Day = { s: d("Rest", "आराम"), i: 0 };

const DISCIPLINES: Discipline[] = [
  {
    id: "burn",
    icon: FlameIcon,
    name: d("Fat burn", "फ़ैट बर्न"),
    tag: d("Sweat more, keep the muscle.", "ज़्यादा पसीना, मसल बरकरार।"),
    minutes: "35-45",
    focus: d("Calorie burn", "कैलोरी बर्न"),
    week: [
      { s: d("HIIT", "HIIT"), i: 3 },
      { s: d("Full body", "फ़ुल बॉडी"), i: 2 },
      { s: d("Brisk walk", "तेज़ वॉक"), i: 1 },
      { s: d("HIIT", "HIIT"), i: 3 },
      { s: d("Full body", "फ़ुल बॉडी"), i: 2 },
      { s: d("Cycling", "साइकलिंग"), i: 1 },
      REST,
    ],
  },
  {
    id: "muscle",
    icon: DumbbellIcon,
    name: d("Muscle build", "मसल बिल्ड"),
    tag: d("Progressive overload, every week.", "हर हफ़्ते थोड़ा और वज़न।"),
    minutes: "55-70",
    focus: d("Hypertrophy", "हाइपरट्रॉफ़ी"),
    week: [
      { s: d("Push", "पुश"), i: 3 },
      { s: d("Pull", "पुल"), i: 3 },
      { s: d("Legs", "लेग्स"), i: 3 },
      REST,
      { s: d("Upper", "अपर बॉडी"), i: 2 },
      { s: d("Lower", "लोअर बॉडी"), i: 3 },
      REST,
    ],
  },
  {
    id: "endurance",
    icon: ActivityIcon,
    name: d("Endurance", "स्टैमिना"),
    tag: d("Go longer before you gas out.", "देर तक टिके रहें, जल्दी न थकें।"),
    minutes: "30-75",
    focus: d("Aerobic engine", "एरोबिक क्षमता"),
    week: [
      { s: d("Easy run", "हल्की दौड़"), i: 1 },
      { s: d("Intervals", "इंटरवल"), i: 3 },
      { s: d("Strength", "स्ट्रेंथ"), i: 2 },
      { s: d("Tempo run", "टेम्पो रन"), i: 2 },
      REST,
      { s: d("Long run", "लंबी दौड़"), i: 3 },
      { s: d("Mobility", "मोबिलिटी"), i: 1 },
    ],
  },
  {
    id: "mobility",
    icon: PersonStandingIcon,
    name: d("Mobility & yoga", "मोबिलिटी और योग"),
    tag: d("Move freely, recover better.", "खुलकर चलें, बेहतर रिकवर करें।"),
    minutes: "25-40",
    focus: d("Flexibility & core", "लचीलापन और कोर"),
    week: [
      { s: d("Yoga flow", "योग फ़्लो"), i: 1 },
      { s: d("Core", "कोर"), i: 2 },
      { s: d("Hip mobility", "हिप मोबिलिटी"), i: 1 },
      { s: d("Power yoga", "पावर योग"), i: 2 },
      REST,
      { s: d("Balance", "बैलेंस"), i: 1 },
      { s: d("Breathwork", "प्राणायाम"), i: 1 },
    ],
  },
];

const BAR = ["bg-secondary/40", "bg-primary/45", "bg-primary", "bg-volt"];

/** Interactive goal picker: shows a sample training week for each discipline. */
export default function DisciplinePicker() {
  const { lang, t } = useLang();
  const [active, setActive] = useState(DISCIPLINES[1].id);
  const disc = DISCIPLINES.find((x) => x.id === active)!;
  const days = t("disc.days").split("|");
  const sessions = disc.week.filter((x) => x.i > 0).length;

  return (
    <section className="container mx-auto px-4 pt-24">
      <div className="mb-10 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-volt">{t("disc.label")}</p>
        <h2 className="mt-2 font-sport text-5xl font-bold uppercase leading-none sm:text-7xl">{t("disc.title")}</h2>
        <p className="mt-4 text-muted-foreground">{t("disc.sub")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* tabs */}
        <div role="tablist" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {DISCIPLINES.map(({ id, icon: Icon, name, tag }) => {
            const on = id === active;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(id)}
                className={cn(
                  "group relative flex items-center gap-3 overflow-hidden border px-4 py-3 text-left transition-all",
                  on ? "border-primary bg-primary/10" : "border-border bg-card/50 hover:border-primary/50"
                )}
              >
                <span className={cn("absolute inset-y-0 left-0 w-1 transition-colors", on ? "bg-volt" : "bg-transparent")} />
                <span
                  className={cn(
                    "grid size-10 shrink-0 -skew-x-6 place-items-center transition-colors",
                    on ? "bg-primary text-primary-foreground" : "bg-secondary/30 text-primary"
                  )}
                >
                  <Icon className="size-5 skew-x-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-sport text-2xl font-semibold uppercase leading-none">{name[lang]}</span>
                  <span className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">{tag[lang]}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* week board */}
        <div role="tabpanel" className="relative overflow-hidden border border-border bg-card/60 p-5 sm:p-7">
          <div className="pointer-events-none absolute inset-0 bg-stripes opacity-50" />
          <div className="relative">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-primary">{t("disc.week")}</p>
                <h3 className="font-sport text-4xl font-bold uppercase leading-none sm:text-5xl">{disc.name[lang]}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{disc.tag[lang]}</p>
              </div>
              <dl className="flex gap-5 font-mono text-xs uppercase text-muted-foreground">
                <div>
                  <dt>{t("disc.sessions")}</dt>
                  <dd className="font-sport text-3xl font-bold leading-none text-foreground">{sessions}</dd>
                </div>
                <div>
                  <dt>{t("disc.minutes")}</dt>
                  <dd className="font-sport text-3xl font-bold leading-none text-foreground">{disc.minutes}&#8242;</dd>
                </div>
                <div>
                  <dt>{t("disc.focus")}</dt>
                  <dd className="pt-1 text-sm normal-case text-foreground">{disc.focus[lang]}</dd>
                </div>
              </dl>
            </div>

            {/* bars */}
            <div key={active} className="mt-8 grid grid-cols-7 gap-1.5 sm:gap-3">
              {disc.week.map((day, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="relative flex h-40 w-full items-end sm:h-52">
                    <div
                      className={cn("animate-bar-rise w-full -skew-x-3", BAR[day.i], day.i === 0 && "border border-dashed border-border bg-transparent")}
                      style={{ height: `${day.i === 0 ? 10 : 20 + day.i * 22}%`, animationDelay: `${i * 70}ms` }}
                    />
                  </div>
                  <p className="mt-2 font-mono text-[10px] uppercase text-muted-foreground sm:text-xs">{days[i]}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-center text-[10px] leading-tight sm:text-xs",
                      day.i === 0 ? "text-muted-foreground" : "text-foreground"
                    )}
                  >
                    {day.s[lang]}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {(["disc.low", "disc.mid", "disc.high"] as const).map((k, i) => (
                  <span key={k} className="flex items-center gap-1.5">
                    <span className={cn("size-3 -skew-x-6", BAR[i + 1])} /> {t(k)}
                  </span>
                ))}
                <span className="flex items-center gap-1.5">
                  <span className="size-3 border border-dashed border-border" /> {t("disc.rest")}
                </span>
              </div>
              <Link
                href="/generate-program"
                className="group inline-flex -skew-x-12 items-center bg-primary px-6 py-2.5 text-primary-foreground transition-transform hover:scale-[1.03]"
              >
                <span className="flex skew-x-12 items-center gap-2 font-sport text-xl font-bold uppercase">
                  {t("disc.cta", { name: disc.name[lang] })}
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
