"use client";

import { ZapIcon } from "lucide-react";
import { useLang } from "@/lib/i18n";

/** A slanted band of training words scrolling sideways, like a stadium ticker. */
export default function SportTicker() {
  const { t } = useLang();
  const words = t("ticker").split("|");
  const row = [...words, ...words];

  return (
    <div className="relative z-10 -my-2 -rotate-2 border-y-2 border-volt bg-primary py-3 text-primary-foreground" aria-hidden="true">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span className="px-6 font-sport text-3xl font-bold uppercase italic tracking-wide sm:text-4xl">{w}</span>
                <ZapIcon className="size-5 fill-current" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
