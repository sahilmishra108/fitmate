"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ArrowRight, CalendarDays, Loader2, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import PlanView from "@/components/PlanView";
import { QUESTIONS } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { useLang, type Lang } from "@/lib/i18n";

interface PlanRow {
  id: number;
  name: string;
  workout_plan: unknown;
  diet_plan: unknown;
  is_active: number | boolean;
  created_at: string;
}

interface Plan {
  id: number;
  name: string;
  active: boolean;
  created: Date;
  answers: string[];
  workout: string;
  diet: string;
  tips: string;
}

// JSON columns arrive parsed from MySQL but as strings from some MySQL-compatible hosts.
const parse = (v: unknown): Record<string, unknown> => {
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return { content: v };
    }
  }
  return (v as Record<string, unknown>) ?? {};
};

const toPlan = (r: PlanRow): Plan => {
  const w = parse(r.workout_plan);
  const d = parse(r.diet_plan);
  return {
    id: r.id,
    name: r.name,
    active: Boolean(r.is_active),
    created: new Date(r.created_at),
    answers: Array.isArray(w.answers) ? (w.answers as string[]) : [],
    workout: String(w.content ?? ""),
    diet: String(d.content ?? ""),
    tips: String(d.tips ?? ""),
  };
};

const fmt = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function ProfilePage() {
  const { user } = useUser();
  const { lang, t } = useLang();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activating, setActivating] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/plans", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const rows: PlanRow[] = await res.json();
      const list = rows.map(toPlan);
      setPlans(list);
      setSelectedId((cur) => cur ?? list.find((p) => p.active)?.id ?? list[0]?.id ?? null);
      setError("");
    } catch {
      setError("load");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selected = useMemo(() => plans?.find((p) => p.id === selectedId) ?? null, [plans, selectedId]);

  const activate = async (id: number) => {
    setActivating(id);
    const res = await fetch("/api/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setPlans((ps) => ps?.map((p) => ({ ...p, active: p.id === id })) ?? null);
    setActivating(null);
  };

  return (
    <div className="bg-glow">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-2 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex items-center gap-4">
            {user?.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.imageUrl} alt="" className="size-14 rounded-full border border-border" />
            )}
            <div>
              <span className="eyebrow">{t("profile.eyebrow")}</span>
              <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                {user?.firstName ? t("profile.titleNamed", { name: user.firstName }) : t("profile.title")}
              </h1>
            </div>
          </div>
          <Button asChild className="h-11 rounded-full px-6 font-semibold">
            <Link href="/generate-program">
              <Plus /> {t("profile.new")}
            </Link>
          </Button>
        </div>

        {error && (
          <p className="mt-10 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">{t("profile.loadError")}</p>
        )}

        {!plans && !error && (
          <div className="mt-16 flex items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" /> {t("profile.loading")}
          </div>
        )}

        {plans?.length === 0 && (
          <div className="surface mt-10 flex flex-col items-center px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/12 text-primary">
              <Sparkles className="size-6" />
            </span>
            <h2 className="mt-6 text-2xl font-bold">{t("profile.emptyTitle")}</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              {t("profile.emptyBody")}
            </p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-7 font-semibold">
              <Link href="/generate-program">
                {t("profile.emptyCta")} <ArrowRight />
              </Link>
            </Button>
          </div>
        )}

        {plans && plans.length > 0 && (
          <div className="mt-10 grid gap-6 lg:grid-cols-[300px_1fr]">
            <aside className="space-y-3">
              <p className="text-sm font-semibold text-muted-foreground">
                {plans.length === 1 ? t("profile.count1") : t("profile.countN", { n: plans.length })}
              </p>
              {plans.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  aria-current={p.id === selectedId}
                  className={cn(
                    "surface block w-full p-4 text-left transition-colors hover:border-primary/40",
                    p.id === selectedId && "border-primary/60 bg-primary/5"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold leading-snug">{p.name}</p>
                    {p.active && (
                      <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                        {t("profile.active")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" /> {fmt(p.created, lang)}
                  </p>
                </button>
              ))}
            </aside>

            {selected && (
              <section className="surface p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-2xl font-bold">{selected.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{t("profile.created", { date: fmt(selected.created, lang) })}</p>
                  </div>
                  {selected.active ? (
                    <span className="h-fit rounded-full border border-primary/40 px-3 py-1 text-xs font-semibold text-primary">
                      {t("profile.yourActive")}
                    </span>
                  ) : (
                    <Button
                      variant="outline"
                      className="rounded-full border-border bg-transparent"
                      onClick={() => activate(selected.id)}
                      disabled={activating === selected.id}
                    >
                      {activating === selected.id && <Loader2 className="animate-spin" />}
                      {t("profile.makeActive")}
                    </Button>
                  )}
                </div>

                {selected.answers.length > 0 && (
                  <dl className="mt-5 flex flex-wrap gap-2">
                    {selected.answers.map((a, i) =>
                      QUESTIONS[i] ? (
                        <div key={i} className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs">
                          <dt className="inline text-muted-foreground">{QUESTIONS[i].topic[lang]}: </dt>
                          <dd className="inline">{a}</dd>
                        </div>
                      ) : null
                    )}
                  </dl>
                )}

                <div className="mt-6">
                  <PlanView key={selected.id} plan={selected} />
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
