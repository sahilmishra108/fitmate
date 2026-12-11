import type { Lang } from "./i18n";
import type { PlanSections } from "./plan";

const SECTIONS = ["workout", "diet", "tips"] as const;
const NAMES: Record<Lang, string> = { en: "English", hi: "Hindi" };

/** Guesses a plan's language from how much of its text is Devanagari. */
export function detectPlanLang(plan: PlanSections): Lang {
  const text = `${plan.workout}${plan.diet}${plan.tips}`;
  const letters = text.match(/[A-Za-zऀ-ॿ]/g)?.length ?? 0;
  const devanagari = text.match(/[ऀ-ॿ]/g)?.length ?? 0;
  return letters && devanagari / letters > 0.3 ? "hi" : "en";
}

function prompt(markdown: string, target: Lang) {
  const style =
    target === "hi"
      ? "simple, natural Hindi in Devanagari script, the way a friendly Indian gym trainer would write it. Exercise and food names may stay in English where that is how people in India usually say them (for example Bench Press, Squat, Paneer, Oats)"
      : "clear, simple English";
  return `Translate this section of a fitness plan into ${style}.

Rules:
- Keep the Markdown structure exactly: the same headings, lists, bold text, and tables with the same columns and rows.
- Keep every number, weight, set, rep, time, calorie and macro value as digits, with units like kg, g, kcal, min, sec.
- Do not add, remove or summarise anything.
- Reply with the translated Markdown only, without any introduction or code fences.

---
${markdown}`;
}

function clean(reply: string) {
  return reply.trim().replace(/^```(?:markdown|md)?\s*\n/, "").replace(/\n```\s*$/, "").trim();
}

const cacheKey = (plan: PlanSections, target: Lang) => {
  const text = plan.workout + plan.diet + plan.tips;
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return `fitmate-tr:${target}:${text.length}:${h >>> 0}`;
};

/**
 * Translates a plan section by section (in parallel, so long plans fit in each
 * reply). Results are cached in the browser so switching back is instant.
 */
export async function translatePlan(plan: PlanSections, target: Lang): Promise<PlanSections> {
  const key = cacheKey(plan, target);
  try {
    const cached = localStorage.getItem(key);
    if (cached) return JSON.parse(cached) as PlanSections;
  } catch {
    /* storage unavailable */
  }

  const parts = await Promise.all(
    SECTIONS.map(async (section) => {
      if (!plan[section].trim()) return "";
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt(plan[section], target) }], maxTokens: 8000 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.content) throw new Error(data.error || `Could not translate to ${NAMES[target]}`);
      return clean(data.content);
    })
  );

  const result: PlanSections = { workout: parts[0], diet: parts[1], tips: parts[2] };
  try {
    localStorage.setItem(key, JSON.stringify(result));
  } catch {
    /* storage full or unavailable */
  }
  return result;
}
