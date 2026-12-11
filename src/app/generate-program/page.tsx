"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Keyboard,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/Logo";
import PlanView from "@/components/PlanView";
import { cn } from "@/lib/utils";
import { QUESTIONS, buildPrompt, planName, splitPlan, type PlanSections } from "@/lib/plan";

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

const WELCOME = "Hi, I'm FitMate. I'll ask you eight quick questions, then build your workout and diet plan.";

export default function GenerateProgramPage() {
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
  const [error, setError] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const answersRef = useRef<string[]>([]);
  const voiceRef = useRef(true);
  const submitRef = useRef<(text: string) => void>(() => {});

  const step = answers.length;

  // ---- speech -------------------------------------------------------------
  const listen = useCallback(() => {
    if (!voiceRef.current || !recognitionRef.current) {
      inputRef.current?.focus();
      return;
    }
    try {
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
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const r = new SR();
      r.continuous = false;
      r.interimResults = false;
      r.lang = "en-US";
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
    setError("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: buildPrompt(all) }] }),
      });
      const data = await res.json();
      if (!res.ok || !data.content) throw new Error(data.error || "No plan returned");

      const sections = splitPlan(data.content);
      setPlan(sections);
      setPhase("done");
      speak("Your plan is ready. I've saved it to My plans.");

      const save = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: planName(all[0]),
          workoutPlan: { content: sections.workout, answers: all },
          dietPlan: { content: sections.diet, tips: sections.tips },
        }),
      });
      setSaved(save.ok ? "yes" : "failed");
    } catch (e) {
      console.error(e);
      setError("The coach couldn't write your plan just now. Please try again.");
      setPhase("error");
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
      setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: next.text }]);
      speak(next.text, listen);
    } else {
      setMessages((m) => [
        ...m,
        { role: "user", content: text },
        { role: "assistant", content: "That's everything I need. Building your plan now..." },
      ]);
      speak("That's everything I need. Building your plan now.");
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
    setMessages([
      { role: "assistant", content: WELCOME },
      { role: "assistant", content: QUESTIONS[0].text },
    ]);
    speak(`${WELCOME} ${QUESTIONS[0].text}`, listen);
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

  // ---- UI -----------------------------------------------------------------
  return (
    <div className="bg-glow">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-2 sm:px-6">
        <div className="max-w-2xl">
          <span className="eyebrow">Plan builder</span>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">Let&apos;s build your plan</h1>
          <p className="mt-3 text-muted-foreground">
            Answer by voice or by typing. It takes about two minutes, and the plan is saved to your account.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* PROGRESS */}
          <aside className="surface h-fit p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Your answers</p>
              <p className="text-xs text-muted-foreground">
                {Math.min(step, QUESTIONS.length)}/{QUESTIONS.length}
              </p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${(Math.min(step, QUESTIONS.length) / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <ol className="mt-5 space-y-3">
              {QUESTIONS.map((q, i) => {
                const done = i < step;
                const current = i === step && phase === "asking";
                return (
                  <li key={q.topic} className="flex gap-3">
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                        done && "border-primary bg-primary text-primary-foreground",
                        current && "border-primary text-primary",
                        !done && !current && "border-border text-muted-foreground"
                      )}
                    >
                      {done ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className={cn("text-sm", current ? "font-semibold text-foreground" : "text-muted-foreground")}>
                        {q.topic}
                      </p>
                      {done && <p className="truncate text-xs text-foreground/80">{answers[i]}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>

          {/* CONVERSATION / RESULT */}
          <section className="surface flex h-[640px] flex-col overflow-hidden lg:h-[700px]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <div className="flex items-center gap-2.5">
                <LogoMark className="size-7" />
                <div>
                  <p className="text-sm font-semibold">FitMate coach</p>
                  <p className="text-xs text-muted-foreground">
                    {listening ? "Listening..." : speaking ? "Speaking..." : phase === "generating" ? "Writing your plan..." : "Online"}
                  </p>
                </div>
              </div>
              {phase !== "intro" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleVoice}
                  className="rounded-full text-muted-foreground"
                  aria-pressed={voiceOn}
                >
                  {voiceOn ? <Volume2 /> : <VolumeX />}
                  {voiceOn ? "Voice on" : "Voice off"}
                </Button>
              )}
            </div>

            {phase === "intro" ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className="relative">
                  <span className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />
                  <span className="relative grid size-20 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Mic className="size-8" />
                  </span>
                </div>
                <h2 className="mt-8 text-2xl font-bold">Ready when you are</h2>
                <p className="mt-2 max-w-md text-muted-foreground">
                  With voice on, I&apos;ll read each question aloud and listen for your answer. You can switch to
                  typing at any point.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="h-12 rounded-full px-7 font-semibold" onClick={() => start(true)}>
                    <Mic /> Start with voice
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-full border-border bg-transparent px-7"
                    onClick={() => start(false)}
                  >
                    <Keyboard /> Type instead
                  </Button>
                </div>
                {!canListen && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Voice answers need Chrome or Edge. In this browser you can type, and questions can still be read aloud.
                  </p>
                )}
              </div>
            ) : phase === "done" && plan ? (
              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Your plan is ready</p>
                    <h2 className="mt-1 text-2xl font-bold">{planName(answers[0] ?? "")}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {saved === "yes"
                        ? "Saved to My plans and set as your active plan."
                        : saved === "failed"
                          ? "Couldn't save it to your account, but you can still read it here."
                          : "Saving to your account..."}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-full border-border bg-transparent" onClick={() => start(voiceOn)}>
                      <RotateCcw /> New plan
                    </Button>
                    <Button asChild className="rounded-full font-semibold">
                      <Link href="/profile">
                        My plans <ArrowRight />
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
                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
                  {messages.map((m, i) => (
                    <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          m.role === "user"
                            ? "rounded-br-md bg-primary text-primary-foreground"
                            : "rounded-bl-md bg-secondary text-secondary-foreground"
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
                        <p className="font-medium">Writing your plan</p>
                        <p className="text-xs text-muted-foreground">This usually takes 20 to 40 seconds.</p>
                      </div>
                    </div>
                  )}

                  {phase === "error" && (
                    <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                      <p>{error}</p>
                      <Button size="sm" className="mt-3 rounded-full" onClick={() => generate(answersRef.current)}>
                        <RotateCcw /> Try again
                      </Button>
                    </div>
                  )}
                </div>

                {phase === "asking" && (
                  <div className="border-t border-border bg-background/40 p-4">
                    <div className="mb-3 flex flex-wrap gap-2">
                      {QUESTIONS[step]?.examples.map((ex) => (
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
                            listening && "border-primary bg-primary/15 text-primary"
                          )}
                          aria-label={listening ? "Stop listening" : "Answer by voice"}
                        >
                          {listening ? <Square className="size-4" /> : <Mic />}
                        </Button>
                      )}
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={listening ? "Listening..." : "Type your answer"}
                        disabled={listening}
                        aria-label="Your answer"
                        className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background/70 px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/60"
                      />
                      <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" disabled={!input.trim()} aria-label="Send">
                        <Send />
                      </Button>
                    </form>
                    <p className="mt-2 text-center text-xs text-muted-foreground">
                      Question {step + 1} of {QUESTIONS.length}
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
