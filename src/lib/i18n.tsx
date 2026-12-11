"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "hi";

const en = {
  // navbar & footer
  "nav.home": "Home",
  "nav.generate": "Generate",
  "nav.profile": "Profile",
  "nav.getStarted": "Get Started",
  "nav.signIn": "Sign In",
  "nav.signUp": "Sign Up",
  "nav.switchTo": "हिंदी",
  "nav.switchShort": "हिं",
  "nav.switchLabel": "Switch to Hindi",
  "footer.rights": "All rights reserved",
  "footer.status": "SYSTEM OPERATIONAL",

  // home hero
  "hero.l1": "Transform",
  "hero.l2": "Your Body",
  "hero.l3": "With Advanced",
  "hero.l4a": "AI",
  "hero.l4b": " Technology",
  "hero.sub": "Talk to our AI assistant and get personalized diet plans and workout routines designed just for you",
  "hero.users": "ACTIVE USERS",
  "hero.generation": "GENERATION",
  "hero.personalized": "PERSONALIZED",
  "hero.cta": "Build Your Program",
  "hero.alt": "AI Fitness Coach",

  // terminal overlay
  "term.active": "SYSTEM ACTIVE",
  "term.done": "WORKOUT ANALYSIS COMPLETE",
  "term.1": "30 min strength training (upper body)",
  "term.2": "20 min cardio (moderate intensity)",
  "term.3": "10 min flexibility (recovery)",

  // program gallery
  "gallery.label": "Program Gallery",
  "gallery.featured": "Featured Plans",
  "gallery.title1": "AI-Generated ",
  "gallery.title2": "Programs",
  "gallery.sub": "Explore personalized fitness plans our AI assistant has created for other users",
  "gallery.programs": "PROGRAMS",
  "gallery.time": "CREATION TIME",
  "gallery.nutrition": "System optimized nutrition",
  "gallery.safety": "AI Safety Protocols",
  "gallery.safetySub": "Protection systems enabled",
  "gallery.like": "Build a Program Like This",
  "gallery.cta": "Generate Your Program",
  "gallery.join": "Join 500+ users with AI-customized fitness programs",
  "gallery.perWeek": "d/week",
  "gallery.years": "y",

  // plan builder
  "gen.eyebrow": "Plan builder",
  "gen.title": "Let's build your plan",
  "gen.sub": "Answer by voice or by typing. It takes about two minutes, and the plan is saved to your account.",
  "gen.answers": "Your answers",
  "gen.coach": "Coach Titan",
  "gen.coachRole": "AI fitness coach",
  "gen.status.ready": "Ready",
  "gen.status.speaking": "Speaking",
  "gen.status.listening": "Listening",
  "gen.status.thinking": "Building your plan",
  "gen.voiceOn": "Voice on",
  "gen.voiceOff": "Voice off",
  "gen.readyTitle": "Ready when you are",
  "gen.readyBody": "With voice on, I'll read each question aloud and listen for your answer. You can switch to typing at any point.",
  "gen.startVoice": "Start with voice",
  "gen.typeInstead": "Type instead",
  "gen.noVoice": "Voice answers need Chrome or Edge. In this browser you can type, and questions can still be read aloud.",
  "gen.welcome": "Hi, I'm Coach Titan. I'll ask you eight quick questions, then build your workout and diet plan.",
  "gen.allSet": "That's everything I need. Building your plan now...",
  "gen.allSetSpoken": "That's everything I need. Building your plan now.",
  "gen.readySpoken": "Your plan is ready. I've saved it to your profile.",
  "gen.writing": "Writing your plan",
  "gen.writingSub": "This usually takes 20 to 40 seconds.",
  "gen.error": "The coach couldn't write your plan just now. Please try again.",
  "gen.retry": "Try again",
  "gen.placeholder": "Type your answer",
  "gen.listeningPh": "Listening...",
  "gen.answerVoice": "Answer by voice",
  "gen.stopListening": "Stop listening",
  "gen.send": "Send",
  "gen.questionOf": "Question {n} of {total}",
  "gen.planReady": "Your plan is ready",
  "gen.saved": "Saved to your profile and set as your active plan.",
  "gen.saveFailed": "Couldn't save it to your account, but you can still read it here.",
  "gen.saving": "Saving to your account...",
  "gen.newPlan": "New plan",
  "gen.myPlans": "My plans",
  "gen.you": "You",
  "gen.tapHint": "Tap an answer or say it out loud",

  // plan view
  "plan.workout": "Workout",
  "plan.diet": "Diet",
  "plan.tips": "Tips",
  "plan.empty": "Nothing here yet.",

  // profile
  "profile.eyebrow": "My plans",
  "profile.titleNamed": "{name}'s plans",
  "profile.title": "Your plans",
  "profile.new": "New plan",
  "profile.loadError": "Couldn't load your plans. Please refresh to try again.",
  "profile.loading": "Loading your plans...",
  "profile.emptyTitle": "No plans yet",
  "profile.emptyBody": "Answer eight quick questions and Coach Titan will build your first workout and diet plan.",
  "profile.emptyCta": "Build my first plan",
  "profile.count1": "1 plan",
  "profile.countN": "{n} plans",
  "profile.active": "Active",
  "profile.created": "Created {date}",
  "profile.yourActive": "Your active plan",
  "profile.makeActive": "Make active",
} as const;

export type Key = keyof typeof en;

const hi: Record<Key, string> = {
  "nav.home": "होम",
  "nav.generate": "प्लान बनाएं",
  "nav.profile": "प्रोफ़ाइल",
  "nav.getStarted": "शुरू करें",
  "nav.signIn": "साइन इन",
  "nav.signUp": "साइन अप",
  "nav.switchTo": "English",
  "nav.switchShort": "EN",
  "nav.switchLabel": "Switch to English",
  "footer.rights": "सर्वाधिकार सुरक्षित",
  "footer.status": "सिस्टम चालू है",

  "hero.l1": "बदल डालिए",
  "hero.l2": "अपना शरीर",
  "hero.l3": "एडवांस्ड",
  "hero.l4a": "AI",
  "hero.l4b": " टेक्नोलॉजी से",
  "hero.sub": "हमारे AI असिस्टेंट से बात करें और सिर्फ़ आपके लिए बना डाइट प्लान और वर्कआउट रूटीन पाएं",
  "hero.users": "एक्टिव यूज़र",
  "hero.generation": "में तैयार",
  "hero.personalized": "पर्सनलाइज़्ड",
  "hero.cta": "अपना प्रोग्राम बनाएं",
  "hero.alt": "AI फ़िटनेस कोच",

  "term.active": "सिस्टम एक्टिव",
  "term.done": "वर्कआउट विश्लेषण पूरा",
  "term.1": "30 मिनट स्ट्रेंथ ट्रेनिंग (अपर बॉडी)",
  "term.2": "20 मिनट कार्डियो (मध्यम तीव्रता)",
  "term.3": "10 मिनट फ़्लेक्सिबिलिटी (रिकवरी)",

  "gallery.label": "प्रोग्राम गैलरी",
  "gallery.featured": "चुनिंदा प्लान",
  "gallery.title1": "AI से बने ",
  "gallery.title2": "प्रोग्राम",
  "gallery.sub": "देखिए हमारे AI असिस्टेंट ने दूसरे यूज़र्स के लिए कैसे पर्सनल फ़िटनेस प्लान बनाए हैं",
  "gallery.programs": "प्रोग्राम",
  "gallery.time": "बनने का समय",
  "gallery.nutrition": "सिस्टम से ऑप्टिमाइज़्ड पोषण",
  "gallery.safety": "AI सेफ़्टी प्रोटोकॉल",
  "gallery.safetySub": "सुरक्षा सिस्टम चालू",
  "gallery.like": "ऐसा प्रोग्राम बनाएं",
  "gallery.cta": "अपना प्रोग्राम बनाएं",
  "gallery.join": "AI से बने फ़िटनेस प्रोग्राम वाले 500+ यूज़र्स से जुड़ें",
  "gallery.perWeek": " दिन/हफ़्ता",
  "gallery.years": " वर्ष",

  "gen.eyebrow": "प्लान बिल्डर",
  "gen.title": "चलिए आपका प्लान बनाते हैं",
  "gen.sub": "बोलकर या टाइप करके जवाब दें। लगभग दो मिनट लगेंगे, और प्लान आपके अकाउंट में सेव हो जाएगा।",
  "gen.answers": "आपके जवाब",
  "gen.coach": "कोच टाइटन",
  "gen.coachRole": "AI फ़िटनेस कोच",
  "gen.status.ready": "तैयार",
  "gen.status.speaking": "बोल रहा है",
  "gen.status.listening": "सुन रहा है",
  "gen.status.thinking": "प्लान बन रहा है",
  "gen.voiceOn": "आवाज़ चालू",
  "gen.voiceOff": "आवाज़ बंद",
  "gen.readyTitle": "जब आप तैयार हों",
  "gen.readyBody": "आवाज़ चालू होने पर मैं हर सवाल बोलकर पूछूंगा और आपका जवाब सुनूंगा। आप कभी भी टाइप करना शुरू कर सकते हैं।",
  "gen.startVoice": "आवाज़ से शुरू करें",
  "gen.typeInstead": "टाइप करें",
  "gen.noVoice": "बोलकर जवाब देने के लिए Chrome या Edge चाहिए। इस ब्राउज़र में आप टाइप कर सकते हैं, और सवाल फिर भी बोलकर पढ़े जाएंगे।",
  "gen.welcome": "नमस्ते, मैं कोच टाइटन हूं। मैं आपसे आठ छोटे सवाल पूछूंगा, फिर आपका वर्कआउट और डाइट प्लान बनाऊंगा।",
  "gen.allSet": "मुझे सब जानकारी मिल गई। अब आपका प्लान बना रहा हूं...",
  "gen.allSetSpoken": "मुझे सब जानकारी मिल गई। अब आपका प्लान बना रहा हूं।",
  "gen.readySpoken": "आपका प्लान तैयार है। मैंने इसे आपकी प्रोफ़ाइल में सेव कर दिया है।",
  "gen.writing": "आपका प्लान लिखा जा रहा है",
  "gen.writingSub": "आमतौर पर 20 से 40 सेकंड लगते हैं।",
  "gen.error": "कोच अभी आपका प्लान नहीं बना पाया। कृपया दोबारा कोशिश करें।",
  "gen.retry": "दोबारा कोशिश करें",
  "gen.placeholder": "अपना जवाब लिखें",
  "gen.listeningPh": "सुन रहा हूं...",
  "gen.answerVoice": "बोलकर जवाब दें",
  "gen.stopListening": "सुनना बंद करें",
  "gen.send": "भेजें",
  "gen.questionOf": "सवाल {n} / {total}",
  "gen.planReady": "आपका प्लान तैयार है",
  "gen.saved": "आपकी प्रोफ़ाइल में सेव हो गया और एक्टिव प्लान बना दिया गया।",
  "gen.saveFailed": "अकाउंट में सेव नहीं हो पाया, पर आप इसे यहां पढ़ सकते हैं।",
  "gen.saving": "अकाउंट में सेव हो रहा है...",
  "gen.newPlan": "नया प्लान",
  "gen.myPlans": "मेरे प्लान",
  "gen.you": "आप",
  "gen.tapHint": "कोई जवाब चुनें या बोलकर बताएं",

  "plan.workout": "वर्कआउट",
  "plan.diet": "डाइट",
  "plan.tips": "टिप्स",
  "plan.empty": "अभी यहां कुछ नहीं है।",

  "profile.eyebrow": "मेरे प्लान",
  "profile.titleNamed": "{name} के प्लान",
  "profile.title": "आपके प्लान",
  "profile.new": "नया प्लान",
  "profile.loadError": "आपके प्लान लोड नहीं हो पाए। कृपया पेज रिफ़्रेश करें।",
  "profile.loading": "आपके प्लान लोड हो रहे हैं...",
  "profile.emptyTitle": "अभी कोई प्लान नहीं",
  "profile.emptyBody": "आठ छोटे सवालों के जवाब दें और कोच टाइटन आपका पहला वर्कआउट और डाइट प्लान बनाएगा।",
  "profile.emptyCta": "मेरा पहला प्लान बनाएं",
  "profile.count1": "1 प्लान",
  "profile.countN": "{n} प्लान",
  "profile.active": "एक्टिव",
  "profile.created": "{date} को बना",
  "profile.yourActive": "आपका एक्टिव प्लान",
  "profile.makeActive": "एक्टिव करें",
};

const DICTS: Record<Lang, Record<Key, string>> = { en, hi };

interface LangContext {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<LangContext | null>(null);
const STORAGE_KEY = "fitmate-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "hi" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: Key, vars?: Record<string, string | number>) => {
      let s = DICTS[lang][key] ?? en[key];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
      return s;
    },
    [lang]
  );

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}

/** Speech codes for the browser's speech synthesis and recognition. */
export const SPEECH_LANG: Record<Lang, string> = { en: "en-US", hi: "hi-IN" };
