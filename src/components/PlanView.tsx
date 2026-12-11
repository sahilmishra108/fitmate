"use client";

import { useState } from "react";
import { Apple, Dumbbell, Lightbulb } from "lucide-react";
import Markdown from "./Markdown";
import { cn } from "@/lib/utils";
import type { PlanSections } from "@/lib/plan";
import { useLang } from "@/lib/i18n";

const TABS = [
  { key: "workout", label: "plan.workout", icon: Dumbbell },
  { key: "diet", label: "plan.diet", icon: Apple },
  { key: "tips", label: "plan.tips", icon: Lightbulb },
] as const;

export default function PlanView({ plan }: { plan: PlanSections }) {
  const { t } = useLang();
  const tabs = TABS.filter((tab) => plan[tab.key]);
  const [active, setActive] = useState<keyof PlanSections>(tabs[0]?.key ?? "workout");

  return (
    <div>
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
      <div role="tabpanel" className="mt-6">
        <Markdown text={plan[active] || t("plan.empty")} />
      </div>
    </div>
  );
}
