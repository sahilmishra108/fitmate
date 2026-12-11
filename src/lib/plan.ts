import type { Lang } from "./i18n";

interface Question {
  topic: Record<Lang, string>;
  text: Record<Lang, string>;
  examples: Record<Lang, string[]>;
}

export const QUESTIONS: Question[] = [
  {
    topic: { en: "Goal", hi: "लक्ष्य" },
    text: {
      en: "What is your main fitness goal? For example: lose weight, build muscle, improve endurance or general fitness.",
      hi: "आपका मुख्य फ़िटनेस लक्ष्य क्या है? जैसे: वज़न घटाना, मसल बनाना, स्टैमिना बढ़ाना या सामान्य फ़िटनेस।",
    },
    examples: {
      en: ["Lose weight", "Build muscle", "Improve endurance", "General fitness"],
      hi: ["वज़न घटाना", "मसल बनाना", "स्टैमिना बढ़ाना", "सामान्य फ़िटनेस"],
    },
  },
  {
    topic: { en: "Level", hi: "लेवल" },
    text: {
      en: "How would you describe your current fitness level: beginner, intermediate or advanced?",
      hi: "आपका अभी का फ़िटनेस लेवल क्या है: शुरुआती, इंटरमीडिएट या एडवांस्ड?",
    },
    examples: { en: ["Beginner", "Intermediate", "Advanced"], hi: ["शुरुआती", "इंटरमीडिएट", "एडवांस्ड"] },
  },
  {
    topic: { en: "Schedule", hi: "समय" },
    text: {
      en: "How many days a week can you work out, and for roughly how long each time?",
      hi: "आप हफ़्ते में कितने दिन वर्कआउट कर सकते हैं, और हर बार लगभग कितनी देर?",
    },
    examples: {
      en: ["3 days, 30 min", "4 days, 45 min", "5 days, 1 hour"],
      hi: ["3 दिन, 30 मिनट", "4 दिन, 45 मिनट", "5 दिन, 1 घंटा"],
    },
  },
  {
    topic: { en: "Location", hi: "जगह" },
    text: {
      en: "Will you train at a gym, at home, or outdoors?",
      hi: "आप कहां ट्रेनिंग करेंगे: जिम में, घर पर, या बाहर?",
    },
    examples: {
      en: ["Gym", "Home", "Outdoors", "Mix of gym and home"],
      hi: ["जिम", "घर", "बाहर", "जिम और घर दोनों"],
    },
  },
  {
    topic: { en: "Equipment", hi: "उपकरण" },
    text: {
      en: "What equipment do you have? For example: dumbbells, resistance bands, a pull-up bar, or nothing.",
      hi: "आपके पास कौन से उपकरण हैं? जैसे: डंबल, रेज़िस्टेंस बैंड, पुल-अप बार, या कुछ नहीं।",
    },
    examples: {
      en: ["Full gym", "Dumbbells", "Resistance bands", "None"],
      hi: ["पूरा जिम", "डंबल", "रेज़िस्टेंस बैंड", "कुछ नहीं"],
    },
  },
  {
    topic: { en: "Injuries", hi: "चोट" },
    text: {
      en: "Do you have any injuries or physical limitations I should plan around?",
      hi: "क्या आपको कोई चोट या शारीरिक दिक्कत है जिसका मुझे ध्यान रखना चाहिए?",
    },
    examples: {
      en: ["None", "Lower back pain", "Bad knee", "Shoulder injury"],
      hi: ["कोई नहीं", "कमर दर्द", "घुटने में दिक्कत", "कंधे की चोट"],
    },
  },
  {
    topic: { en: "About you", hi: "आपके बारे में" },
    text: {
      en: "What are your age, gender, height and weight? Share whatever you are comfortable with.",
      hi: "आपकी उम्र, जेंडर, लंबाई और वज़न क्या है? जितना बताना ठीक लगे, उतना बताएं।",
    },
    examples: {
      en: ["28, male, 175 cm, 72 kg", "34, female"],
      hi: ["28, पुरुष, 175 सेमी, 72 किलो", "34, महिला"],
    },
  },
  {
    topic: { en: "Diet", hi: "खान-पान" },
    text: {
      en: "Any dietary preferences or restrictions? For example vegetarian, vegan, lactose-free, or none.",
      hi: "खाने में कोई पसंद या परहेज़? जैसे शाकाहारी, वीगन, लैक्टोज़-फ़्री, या कुछ नहीं।",
    },
    examples: {
      en: ["No restrictions", "Vegetarian", "Vegan", "Lactose-free"],
      hi: ["कोई परहेज़ नहीं", "शाकाहारी", "वीगन", "लैक्टोज़-फ़्री"],
    },
  },
];

export function buildPrompt(answers: string[], lang: Lang = "en") {
  const profile = QUESTIONS.map((q, i) => `- ${q.topic.en}: ${answers[i] || "not given"}`).join("\n");
  const language =
    lang === "hi"
      ? `

Write the whole plan in simple, natural Hindi (Devanagari script). Exercise and food names may stay in English where that is how people in India usually say them. Keep the three "##" section headings exactly as written above, in English.`
      : "";

  return `You are FitMate, an experienced personal trainer and nutrition coach. Create a personalised program for this person (their answers may be in English or Hindi):

${profile}

Write it in Markdown with exactly these three top-level sections, in this order:

## Workout Plan
A one-line summary, then a section per training day ("### Day 1: Upper Body" etc.) with a table of Exercise | Sets | Reps | Rest. Include a warm-up and cool-down. Respect their days per week, equipment and injuries; give safer alternatives where an injury applies.

## Diet Plan
Daily calorie target and macro split, then example meals for Breakfast, Lunch, Dinner and Snacks that respect their dietary preferences.

## Tips
Four to six short, practical tips for progress and recovery.

Be specific and concise. Do not add any other top-level sections or a closing message.${language}`;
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
