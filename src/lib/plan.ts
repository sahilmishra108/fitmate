export const QUESTIONS = [
  {
    topic: "Goal",
    text: "What is your main fitness goal? For example: lose weight, build muscle, improve endurance or general fitness.",
    examples: ["Lose weight", "Build muscle", "Improve endurance", "General fitness"],
  },
  {
    topic: "Level",
    text: "How would you describe your current fitness level: beginner, intermediate or advanced?",
    examples: ["Beginner", "Intermediate", "Advanced"],
  },
  {
    topic: "Schedule",
    text: "How many days a week can you work out, and for roughly how long each time?",
    examples: ["3 days, 30 min", "4 days, 45 min", "5 days, 1 hour"],
  },
  {
    topic: "Location",
    text: "Will you train at a gym, at home, or outdoors?",
    examples: ["Gym", "Home", "Outdoors", "Mix of gym and home"],
  },
  {
    topic: "Equipment",
    text: "What equipment do you have? For example: dumbbells, resistance bands, a pull-up bar, or nothing.",
    examples: ["Full gym", "Dumbbells", "Resistance bands", "None"],
  },
  {
    topic: "Injuries",
    text: "Do you have any injuries or physical limitations I should plan around?",
    examples: ["None", "Lower back pain", "Bad knee", "Shoulder injury"],
  },
  {
    topic: "About you",
    text: "What are your age, gender, height and weight? Share whatever you are comfortable with.",
    examples: ["28, male, 175 cm, 72 kg", "34, female"],
  },
  {
    topic: "Diet",
    text: "Any dietary preferences or restrictions? For example vegetarian, vegan, lactose-free, or none.",
    examples: ["No restrictions", "Vegetarian", "Vegan", "Lactose-free"],
  },
] as const;

export function buildPrompt(answers: string[]) {
  const profile = QUESTIONS.map((q, i) => `- ${q.topic}: ${answers[i] || "not given"}`).join("\n");

  return `You are FitMate, an experienced personal trainer and nutrition coach. Create a personalised program for this person:

${profile}

Write it in Markdown with exactly these three top-level sections, in this order:

## Workout Plan
A one-line summary, then a section per training day ("### Day 1: Upper Body" etc.) with a table of Exercise | Sets | Reps | Rest. Include a warm-up and cool-down. Respect their days per week, equipment and injuries; give safer alternatives where an injury applies.

## Diet Plan
Daily calorie target and macro split, then example meals for Breakfast, Lunch, Dinner and Snacks that respect their dietary preferences.

## Tips
Four to six short, practical tips for progress and recovery.

Be specific and concise. Do not add any other top-level sections or a closing message.`;
}

export interface PlanSections {
  workout: string;
  diet: string;
  tips: string;
}

/** Splits the AI's Markdown into the workout, diet and tips sections. */
export function splitPlan(markdown: string): PlanSections {
  const find = (re: RegExp) => {
    const m = markdown.match(re);
    return m ? m.index! : -1;
  };
  const w = find(/^#{1,3}\s*\**\s*workout plan/im);
  const d = find(/^#{1,3}\s*\**\s*diet plan/im);
  const t = find(/^#{1,3}\s*\**\s*(additional\s+)?tips/im);

  const stripHeading = (s: string) => s.replace(/^#{1,3}[^\n]*\n/, "").trim();
  const slice = (start: number, ...ends: number[]) => {
    if (start < 0) return "";
    const end = Math.min(...ends.filter((e) => e > start), markdown.length);
    return stripHeading(markdown.slice(start, end));
  };

  const workout = slice(w, d, t) || (d < 0 && t < 0 ? markdown.trim() : "");
  return { workout, diet: slice(d, t), tips: slice(t) };
}

export function planName(goal: string) {
  const clean = goal.trim().replace(/[.!?]+$/, "");
  const title = clean ? clean[0].toUpperCase() + clean.slice(1) : "Fitness plan";
  return title.length > 60 ? `${title.slice(0, 57)}...` : title;
}
