"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Keyboard, Loader2, Mic, RotateCcw, Send, Square, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoachAvatar, { type CoachState } from "@/components/CoachAvatar";
import PlanView from "@/components/PlanView";
import { cn } from "@/lib/utils";
import { QUESTIONS, buildPrompt, planName, splitPlan, type PlanSections } from "@/lib/plan";
import { SPEECH_LANG, useLang, type Lang } from "@/lib/i18n";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webkitSpeechRecognition: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpeechRecognition: any;
  }
}

type Phase = "intro" | "asking" | "generating" | "done" | "error";
interface Message {
  role: "user" | "assistant";
  content: string;
}

/** Picks a system voice for the language, preferring deeper "coach" voices. */
function pickVoice(lang: Lang) {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const prefix = lang === "hi" ? "hi" : "en";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  return (
    matching.find((v) => /male|madhur|hemant|david|guy|ravi|prabhat|daniel/i.test(v.name) && !/female/i.test(v.name)) ??
    matching[0]
  );
}

export default function GenerateProgramPage() {
  const { lang, t } = useLang();
  const [phase, setPhase] = useState<Phase>("intro");
  const [messages, setMessages] = useState<Message[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [voiceOn, setVoiceOn] = useState(true);
  const [canListen, setCanListen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [plan, setPlan] = useState<PlanSections | null>(null);
  const [saved, setSaved] = useState<"no" | "yes" | "failed">("no");

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const answersRef = useRef<string[]>([]);
  const voiceRef = useRef(true);
  const langRef = useRef<Lang>(lang);
  const submitRef = useRef<(text: string) => void>(() => {});
  langRef.current = lang;

  const step = answers.length;

  // ---- speech -------------------------------------------------------------
  const listen = useCallback(() => {
    if (!voiceRef.current || !recognitionRef.current) {
      inputRef.current?.focus();
      return;
    }
    try {
      recognitionRef.current.lang = SPEECH_LANG[langRef.current];
      recognitionRef.current.start();
      setListening(true);
    } catch {
      /* already listening */
    }
  }, []);

  const speak = useCallback((text: string, then?: () => void) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    if (!voiceRef.current || !synth) {
      then?.();
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[langRef.current];
    const voice = pickVoice(langRef.current);
    if (voice) u.voice = voice;
    u.pitch = 0.85;
    u.rate = langRef.current === "hi" ? 0.95 : 1;
    u.onend = () => {
      setSpeaking(false);
      then?.();
    };
    u.onerror = () => {
      setSpeaking(false);
      then?.();
    };
    setSpeaking(true);
    synth.speak(u);
  }, []);

  const stopVoice = () => {
    window.speechSynthesis?.cancel();
    recognitionRef.current?.stop();
    setSpeaking(false);
    setListening(false);
  };

  useEffect(() => {
    window.speechSynthesis?.getVoices(); // starts loading the voice list
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const r = new SR();
      r.continuous = false;
      r.interimResults = false;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onresult = (e: any) => submitRef.current(e.results[0][0].transcript);
      r.onerror = () => setListening(false);
      r.onend = () => setListening(false);
      recognitionRef.current = r;
      setCanListen(true);
    }
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.abort?.();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, phase]);

  // ---- flow ---------------------------------------------------------------
  const generate = async (all: string[]) => {
    setPhase("generating");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: buildPrompt(all, langRef.current) }] }),
      });
      const data = await res.json();
      if (!res.ok || !data.content) throw new Error(data.error || "No plan returned");

      const sections = splitPlan(data.content);
      setPlan(sections);
      setPhase("done");
      speak(t("gen.readySpoken"));

      const save = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: planName(all[0]),
          workoutPlan: { content: sections.workout, answers: all, lang: langRef.current },
          dietPlan: { content: sections.diet, tips: sections.tips },
        }),
      });
      setSaved(save.ok ? "yes" : "failed");
    } catch (e) {
      console.error(e);
      setPhase("error");
      speak(t("gen.error"));
    }
  };

  const submit = (raw: string) => {
    const text = raw.trim();
    if (!text || phase !== "asking") return;
    const all = [...answersRef.current, text];
    answersRef.current = all;
    setAnswers(all);
    setInput("");

    const next = QUESTIONS[all.length];
    if (next) {
      const q = next.text[langRef.current];
      setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: q }]);
      speak(q, listen);
    } else {
      setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: t("gen.allSet") }]);
      speak(t("gen.allSetSpoken"));
      generate(all);
    }
  };
  submitRef.current = submit;

  const start = (withVoice: boolean) => {
    voiceRef.current = withVoice;
    setVoiceOn(withVoice);
    answersRef.current = [];
    setAnswers([]);
    setPlan(null);
    setSaved("no");
    setPhase("asking");
    const first = QUESTIONS[0].text[langRef.current];
    setMessages([
      { role: "assistant", content: t("gen.welcome") },
      { role: "assistant", content: first },
    ]);
    speak(`${t("gen.welcome")} ${first}`, listen);
    if (!withVoice) setTimeout(() => inputRef.current?.focus(), 50);
  };

  const toggleVoice = () => {
    const on = !voiceOn;
    voiceRef.current = on;
    setVoiceOn(on);
    if (!on) stopVoice();
  };

  const micClick = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    voiceRef.current = true;
    setVoiceOn(true);
    listen();
  };

  // ---- what the coach shows ------------------------------------------------
  const coachState: CoachState = speaking
    ? "speaking"
    : listening
      ? "listening"
      : phase === "generating"
        ? "thinking"
        : "idle";

  const lastCoachLine = [...messages].reverse().find((m) => m.role === "assistant")?.content;
  const coachLine =
    phase === "intro"
      ? t("gen.welcome")
      : phase === "done"
        ? t("gen.readySpoken")
        : phase === "error"
          ? t("gen.error")
          : lastCoachLine ?? "";

  // ---- UI -----------------------------------------------------------------
  return (
    <div className="bg-glow">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-2 sm:px-6">
        <div className="max-w-2xl">
          <span className="eyebrow">{t("gen.eyebrow")}</span>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">{t("gen.title")}</h1>
          <p className="mt-3 text-muted-foreground">{t("gen.sub")}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* COACH */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <CoachAvatar state={coachState} line={coachLine} compact={phase === "done"} />
          </aside>

          {/* CONVERSATION / RESULT */}
          <section className="surface flex h-[640px] flex-col overflow-hidden lg:h-[720px]">
            {/* progress */}
            <div className="border-b border-border px-5 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{t("gen.answers")}</p>
                <div className="flex items-center gap-3">
                  <p className="font-mono text-xs text-muted-foreground">
                    {Math.min(step, QUESTIONS.length)}/{QUESTIONS.length}
                  </p>
                  {phase !== "intro" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toggleVoice}
                      className="h-7 rounded-full text-muted-foreground"
                      aria-pressed={voiceOn}
                    >
                      {voiceOn ? <Volume2 /> : <VolumeX />}
                      {voiceOn ? t("gen.voiceOn") : t("gen.voiceOff")}
                    </Button>
                  )}
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-8 gap-1.5" aria-hidden="true">
                {QUESTIONS.map((q, i) => (
                  <div key={i} title={q.topic[lang]}>
                    <div
                      className={cn(
                        "h-1.5 rounded-full transition-colors duration-500",
                        i < step ? "bg-primary" : i === step && phase === "asking" ? "bg-primary/40 animate-pulse" : "bg-secondary/40"
                      )}
                    />
                    <p
                      className={cn(
                        "mt-1 hidden truncate text-[10px] sm:block",
                        i < step ? "text-foreground/80" : i === step && phase === "asking" ? "text-primary" : "text-muted-foreground/60"
                      )}
                    >
                      {q.topic[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {phase === "intro" ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className="relative">
                  <span className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />
                  <span className="relative grid size-20 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Mic className="size-8" />
                  </span>
                </div>
                <h2 className="mt-8 text-2xl font-bold">{t("gen.readyTitle")}</h2>
                <p className="mt-2 max-w-md text-muted-foreground">{t("gen.readyBody")}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="h-12 rounded-full px-7 font-semibold" onClick={() => start(true)}>
                    <Mic /> {t("gen.startVoice")}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-full border-border bg-transparent px-7"
                    onClick={() => start(false)}
                  >
                    <Keyboard /> {t("gen.typeInstead")}
                  </Button>
                </div>
                {!canListen && <p className="mt-4 max-w-md text-xs text-muted-foreground">{t("gen.noVoice")}</p>}
              </div>
            ) : phase === "done" && plan ? (
              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">{t("gen.planReady")}</p>
                    <h2 className="mt-1 text-2xl font-bold">{planName(answers[0] ?? "")}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {saved === "yes" ? t("gen.saved") : saved === "failed" ? t("gen.saveFailed") : t("gen.saving")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-full border-border bg-transparent" onClick={() => start(voiceOn)}>
                      <RotateCcw /> {t("gen.newPlan")}
                    </Button>
                    <Button asChild className="rounded-full font-semibold">
                      <Link href="/profile">
                        {t("gen.myPlans")} <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
                <div className="mt-6">
                  <PlanView plan={plan} />
                </div>
              </div>
            ) : (
              <>
                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
                  {messages.map((m, i) => (
                    <div key={i} className={cn("flex items-end gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
                      {m.role === "assistant" && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src="/hero-ai3.png"
                          alt=""
                          className="size-8 shrink-0 rounded-full border border-primary/40 object-cover object-[30%_18%]"
                        />
                      )}
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          m.role === "user"
                            ? "rounded-br-md bg-primary text-primary-foreground"
                            : "rounded-bl-md border border-border bg-secondary/25 text-foreground"
                        )}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}

                  {phase === "generating" && (
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-4 text-sm">
                      <Loader2 className="size-5 animate-spin text-primary" />
                      <div>
                        <p className="font-medium">{t("gen.writing")}</p>
                        <p className="text-xs text-muted-foreground">{t("gen.writingSub")}</p>
                      </div>
                    </div>
                  )}

                  {phase === "error" && (
                    <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                      <p>{t("gen.error")}</p>
                      <Button size="sm" className="mt-3 rounded-full" onClick={() => generate(answersRef.current)}>
                        <RotateCcw /> {t("gen.retry")}
                      </Button>
                    </div>
                  )}
                </div>

                {phase === "asking" && (
                  <div className="border-t border-border bg-background/40 p-4">
                    <p className="mb-2 text-xs text-muted-foreground">{t("gen.tapHint")}</p>
                    <div className="mb-3 flex flex-wrap gap-2">
                      {QUESTIONS[step]?.examples[lang].map((ex) => (
                        <button
                          key={ex}
                          onClick={() => submit(ex)}
                          className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        submit(input);
                      }}
                    >
                      {canListen && (
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          onClick={micClick}
                          className={cn(
                            "size-11 shrink-0 rounded-full border-border bg-transparent",
                            listening && "border-green-400 bg-green-400/15 text-green-400"
                          )}
                          aria-label={listening ? t("gen.stopListening") : t("gen.answerVoice")}
                        >
                          {listening ? <Square className="size-4" /> : <Mic />}
                        </Button>
                      )}
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={listening ? t("gen.listeningPh") : t("gen.placeholder")}
                        disabled={listening}
                        aria-label={t("gen.placeholder")}
                        className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background/70 px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/60"
                      />
                      <Button
                        type="submit"
                        size="icon"
                        className="size-11 shrink-0 rounded-full"
                        disabled={!input.trim()}
                        aria-label={t("gen.send")}
                      >
                        <Send />
                      </Button>
                    </form>
                    <p className="mt-2 text-center font-mono text-xs text-muted-foreground">
                      {t("gen.questionOf", { n: step + 1, total: QUESTIONS.length })}
                    </p>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
