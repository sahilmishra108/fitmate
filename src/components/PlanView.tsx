"use client";

import { useState } from "react";
import { Apple, Dumbbell, Languages, Lightbulb, Loader2, RotateCcw } from "lucide-react";
import Markdown from "./Markdown";
import { cn } from "@/lib/utils";
import type { PlanSections } from "@/lib/plan";
import { useLang, type Lang } from "@/lib/i18n";
import { detectPlanLang, translatePlan } from "@/lib/translate";

const TABS = [
  { key: "workout", label: "plan.workout", icon: Dumbbell },
  { key: "diet", label: "plan.diet", icon: Apple },
  { key: "tips", label: "plan.tips", icon: Lightbulb },
] as const;

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिंदी" },
];

export default function PlanView({ plan }: { plan: PlanSections }) {
  const { t } = useLang();
  const tabs = TABS.filter((tab) => plan[tab.key]);
  const [active, setActive] = useState<keyof PlanSections>(tabs[0]?.key ?? "workout");

  const original = detectPlanLang(plan);
  const [view, setView] = useState<Lang>(original);
  const [translated, setTranslated] = useState<Partial<Record<Lang, PlanSections>>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = async (target: Lang) => {
    setFailed(false);
    setBusy(true);
    try {
      const result = await translatePlan(plan, target);
      setTranslated((prev) => ({ ...prev, [target]: result }));
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const choose = (target: Lang) => {
    setView(target);
    setFailed(false);
    if (target !== original && !translated[target] && !busy) load(target);
  };

  const shown = view === original ? plan : translated[view];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="inline-flex gap-1 rounded-full border border-border bg-background/60 p-1">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              role="tab"
              aria-selected={active === key}
              onClick={() => setActive(key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                active === key && "bg-primary text-primary-foreground hover:text-primary-foreground"
              )}
            >
              <Icon className="size-4" /> {t(label)}
            </button>
          ))}
        </div>

        {/* language of the plan itself, independent of the site language */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Languages className="size-3.5" /> {t("plan.viewIn")}
          </span>
          <div className="inline-flex rounded-full border border-border bg-background/60 p-1" role="group">
            {LANGS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => choose(id)}
                aria-pressed={view === id}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  view === id && "bg-volt text-black hover:text-black"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div role="tabpanel" className="mt-6">
        {shown ? (
          <>
            {view !== original && (
              <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-volt/40 bg-volt/10 px-3 py-1 text-xs text-volt">
                <Languages className="size-3.5" /> {t("plan.translatedNote")}
              </p>
            )}
            <Markdown text={shown[active] || t("plan.empty")} />
          </>
        ) : failed ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            <p>{t("plan.translateFailed")}</p>
            <button
              onClick={() => load(view)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >
              <RotateCcw className="size-3.5" /> {t("gen.retry")}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-5 text-sm">
            <Loader2 className="size-5 animate-spin text-primary" />
            {t("plan.translating")}
          </div>
        )}
      </div>
    </div>
  );
}
