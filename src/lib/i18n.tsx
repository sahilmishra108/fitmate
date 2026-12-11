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
  "hero.sub": "Talk to our AI assistant and get personalized diet plans and workout routines designed just for you",
  "hero.badge": "AI personal trainer · on 24/7",
  "hero.a": "Train harder.",
  "hero.b": "Recover faster.",
  "hero.c": "Get stronger.",
  "hero.statQ": "Questions",
  "hero.statQv": "8",
  "hero.statT": "To your plan",
  "hero.statTv": "60s",
  "hero.statL": "Languages",
  "hero.statLv": "EN + हिं",
  "hero.start": "Start training",
  "hero.myPlans": "My plans",
  "hero.bpm": "BPM",
  "hero.reps": "Reps",
  "ticker": "Strength|HIIT|Mobility|Endurance|Nutrition|Recovery|Core|Cardio",
  "disc.label": "Pick your sport",
  "disc.title": "Choose your discipline",
  "disc.sub": "Every program starts from a goal. Tap one to see how a typical week could look, then let Coach Titan tailor it to you.",
  "disc.week": "Sample week",
  "disc.sessions": "Sessions",
  "disc.minutes": "Per session",
  "disc.focus": "Focus",
  "disc.rest": "Rest",
  "disc.low": "Easy",
  "disc.mid": "Moderate",
  "disc.high": "Hard",
  "disc.cta": "Build my {name} plan",
  "disc.days": "Mon|Tue|Wed|Thu|Fri|Sat|Sun",
  "rounds.label": "How it works",
  "rounds.title": "Three rounds to your plan",
  "rounds.r": "Round",
  "rounds.1t": "Talk to Coach Titan",
  "rounds.1b": "Answer eight quick questions by voice, by typing, or by tapping an answer.",
  "rounds.2t": "Get your program",
  "rounds.2b": "A full weekly workout split, a diet plan with calories and macros, and recovery tips.",
  "rounds.3t": "Train in your language",
  "rounds.3b": "Read any plan in English or Hindi, save every version, and pick the one you're running.",
  "final.a": "No excuses.",
  "final.b": "Just reps.",
  "final.sub": "Your first plan is about a minute away.",
  "plan.viewIn": "View in",
  "plan.translating": "Translating your plan...",
  "plan.translateFailed": "Couldn't translate right now. Please try again.",
  "plan.translatedNote": "Translated by AI from the original plan.",
  "hero.alt": "AI Fitness Coach",

  // terminal overlay
  "term.active": "SYSTEM ACTIVE",
  "term.done": "WORKOUT ANALYSIS COMPLETE",
  "term.1": "30 min strength training (upper body)",
  "term.2": "20 min cardio (moderate intensity)",
  "term.3": "10 min flexibility (recovery)",

  // program gallery
  "gallery.title1": "AI-Generated ",
  "gallery.title2": "Programs",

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

  "hero.sub": "हमारे AI असिस्टेंट से बात करें और सिर्फ़ आपके लिए बना डाइट प्लान और वर्कआउट रूटीन पाएं",
  "hero.badge": "AI पर्सनल ट्रेनर · 24/7 चालू",
  "hero.a": "ज़ोर से ट्रेन करो।",
  "hero.b": "जल्दी रिकवर करो।",
  "hero.c": "मज़बूत बनो।",
  "hero.statQ": "सवाल",
  "hero.statQv": "8",
  "hero.statT": "में प्लान तैयार",
  "hero.statTv": "60s",
  "hero.statL": "भाषाएं",
  "hero.statLv": "EN + हिं",
  "hero.start": "ट्रेनिंग शुरू करें",
  "hero.myPlans": "मेरे प्लान",
  "hero.bpm": "BPM",
  "hero.reps": "रेप्स",
  "ticker": "स्ट्रेंथ|HIIT|मोबिलिटी|स्टैमिना|पोषण|रिकवरी|कोर|कार्डियो",
  "disc.label": "अपना खेल चुनें",
  "disc.title": "अपना ट्रेनिंग स्टाइल चुनें",
  "disc.sub": "हर प्रोग्राम एक लक्ष्य से शुरू होता है। किसी एक पर टैप करें और देखें कि एक हफ़्ता कैसा दिख सकता है, फिर कोच टाइटन उसे आपके हिसाब से बनाएगा।",
  "disc.week": "नमूना हफ़्ता",
  "disc.sessions": "सेशन",
  "disc.minutes": "हर सेशन",
  "disc.focus": "फ़ोकस",
  "disc.rest": "आराम",
  "disc.low": "हल्का",
  "disc.mid": "मध्यम",
  "disc.high": "कड़ा",
  "disc.cta": "मेरा {name} प्लान बनाएं",
  "disc.days": "सोम|मंगल|बुध|गुरु|शुक्र|शनि|रवि",
  "rounds.label": "कैसे काम करता है",
  "rounds.title": "तीन राउंड में आपका प्लान",
  "rounds.r": "राउंड",
  "rounds.1t": "कोच टाइटन से बात करें",
  "rounds.1b": "आठ छोटे सवालों के जवाब बोलकर, टाइप करके या किसी जवाब पर टैप करके दें।",
  "rounds.2t": "अपना प्रोग्राम पाएं",
  "rounds.2b": "पूरे हफ़्ते का वर्कआउट, कैलोरी और मैक्रो के साथ डाइट प्लान, और रिकवरी टिप्स।",
  "rounds.3t": "अपनी भाषा में ट्रेन करें",
  "rounds.3b": "कोई भी प्लान अंग्रेज़ी या हिंदी में पढ़ें, हर वर्ज़न सेव करें, और जो चला रहे हैं उसे चुनें।",
  "final.a": "कोई बहाना नहीं।",
  "final.b": "बस मेहनत।",
  "final.sub": "आपका पहला प्लान बस एक मिनट दूर है।",
  "plan.viewIn": "भाषा",
  "plan.translating": "आपका प्लान अनुवाद हो रहा है...",
  "plan.translateFailed": "अभी अनुवाद नहीं हो सका। कृपया फिर से कोशिश करें।",
  "plan.translatedNote": "मूल प्लान से AI द्वारा अनुवादित।",
  "hero.alt": "AI फ़िटनेस कोच",

  "term.active": "सिस्टम एक्टिव",
  "term.done": "वर्कआउट विश्लेषण पूरा",
  "term.1": "30 मिनट स्ट्रेंथ ट्रेनिंग (अपर बॉडी)",
  "term.2": "20 मिनट कार्डियो (मध्यम तीव्रता)",
  "term.3": "10 मिनट फ़्लेक्सिबिलिटी (रिकवरी)",

  "gallery.title1": "AI से बने ",
  "gallery.title2": "प्रोग्राम",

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
