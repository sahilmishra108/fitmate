"use client";

import { useEffect, useState } from "react";
import { Loader2, Mic, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";

export type CoachState = "idle" | "speaking" | "listening" | "thinking";

// Landmarks on /hero-ai3.png (621 x 867), as percentages of the image.
const EYE = { left: "34.3%", top: "23.6%" };
const MOUTH = { left: "29.6%", top: "33.9%" };
const HEADPHONE = { left: "64%", top: "24.6%" };
const CHEST = { left: "35.5%", top: "56.5%" };

const BARS = [0.55, 0.9, 0.7, 1, 0.6, 0.85, 0.5, 0.95, 0.65, 0.8, 0.45, 0.75];

/** Types `text` out one character at a time, restarting when it changes. */
function useTypewriter(text: string, speed = 28) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    setShown("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return shown;
}

/**
 * Coach Titan: the robot from the home page, animated to show what the coach
 * is doing (speaking, listening, thinking), with the current line as a caption.
 */
export default function CoachAvatar({
  state,
  line,
  compact = false,
}: {
  state: CoachState;
  line: string;
  compact?: boolean;
}) {
  const { t } = useLang();
  const typed = useTypewriter(line);
  const speaking = state === "speaking";
  const listening = state === "listening";
  const thinking = state === "thinking";

  const statusLabel = {
    idle: t("gen.status.ready"),
    speaking: t("gen.status.speaking"),
    listening: t("gen.status.listening"),
    thinking: t("gen.status.thinking"),
  }[state];

  return (
    <div className="surface overflow-hidden">
      {/* header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono">
        <div className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", listening ? "bg-green-400" : "bg-primary", state !== "idle" && "animate-pulse")} />
          <span className="text-xs text-primary uppercase tracking-wider">{t("gen.coach")}</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("gen.coachRole")}</span>
      </div>

      {/* robot */}
      <div className={cn("relative mx-auto", compact ? "w-44 sm:w-56" : "w-56 sm:w-64 lg:w-full")}>
        <div
          className={cn(
            "relative aspect-[621/867] origin-bottom",
            speaking ? "animate-coach-bob" : "animate-coach-breathe"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero-ai3.png" alt="" className="absolute inset-0 size-full object-cover select-none" draggable={false} />

          {/* eye */}
          <span
            className={cn(
              "absolute size-[5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 blur-[3px] mix-blend-screen",
              speaking ? "animate-coach-glow" : "animate-coach-blink"
            )}
            style={EYE}
          />

          {/* mouth light while speaking */}
          {speaking && (
            <span
              className="absolute h-[0.7%] w-[7%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(24,206,242,0.8)] animate-coach-talk"
              style={MOUTH}
            />
          )}

          {/* headphone ring */}
          <span
            className={cn(
              "absolute size-[17%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen",
              speaking || listening ? "animate-coach-glow" : "opacity-40",
              listening ? "bg-green-400/40 blur-md" : "bg-cyan-400/40 blur-md"
            )}
            style={HEADPHONE}
          />
          {listening &&
            [0, 0.6, 1.2].map((delay) => (
              <span
                key={delay}
                className="absolute size-[16%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-green-400/70 animate-coach-ripple"
                style={{ ...HEADPHONE, animationDelay: `${delay}s` }}
              />
            ))}

          {/* chest logo glow */}
          <span
            className={cn(
              "absolute h-[9%] w-[45%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/30 blur-xl mix-blend-screen",
              speaking ? "animate-coach-glow" : "opacity-30"
            )}
            style={CHEST}
          />

          {/* thinking: HUD ring around the head */}
          {thinking && (
            <span
              className="absolute size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-primary/60 animate-slow-spin"
              style={{ left: "40%", top: "25%" }}
            />
          )}

          {/* scan line + vignette */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_calc(50%-1px),var(--cyber-glow-primary)_50%,transparent_calc(50%+1px),transparent_100%)] bg-[length:100%_8px] animate-scanline pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />

          {/* HUD corners */}
          <div className="pointer-events-none absolute inset-3">
            <div className="absolute left-0 top-0 size-6 border-l-2 border-t-2 border-primary/50" />
            <div className="absolute right-0 top-0 size-6 border-r-2 border-t-2 border-primary/50" />
            <div className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-primary/50" />
            <div className="absolute bottom-0 right-0 size-6 border-b-2 border-r-2 border-primary/50" />
          </div>

          {/* status + voice meter */}
          <div className="absolute inset-x-0 bottom-3 flex flex-col items-center gap-2">
            <div className="flex h-8 items-end gap-[3px]" aria-hidden="true">
              {BARS.map((h, i) => (
                <span
                  key={i}
                  className={cn(
                    "w-1 rounded-full",
                    listening ? "bg-green-400" : "bg-primary",
                    speaking || listening ? "animate-sound-wave" : "opacity-40"
                  )}
                  style={{
                    height: speaking || listening ? `${h * 100}%` : "15%",
                    animationDelay: `${i * 0.09}s`,
                    animationDuration: listening ? "1.6s" : "0.8s",
                  }}
                />
              ))}
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 font-mono text-[11px] uppercase tracking-wider backdrop-blur",
                listening ? "border-green-400/60 text-green-400" : "border-primary/40 text-primary"
              )}
              role="status"
            >
              {speaking && <Volume2 className="size-3.5" />}
              {listening && <Mic className="size-3.5" />}
              {thinking && <Loader2 className="size-3.5 animate-spin" />}
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      {/* caption */}
      <div className="border-t border-border bg-background/60 px-4 py-3.5 font-mono" aria-live="polite">
        <p className="mb-1 text-[10px] uppercase tracking-wider text-primary">{t("gen.coach")} &gt;</p>
        <p className="min-h-[3.75rem] text-sm leading-relaxed text-foreground">
          {typed}
          {typed.length < line.length && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-primary animate-caret" />}
        </p>
      </div>
    </div>
  );
}
