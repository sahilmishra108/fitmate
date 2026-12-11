"use client";

import { useLang } from "@/lib/i18n";

const TerminalOverlay = () => {
  const { t } = useLang();
  return (
    <div className="absolute bottom-0 left-0 right-0 p-4">
      <div className="relative bg-cyber-terminal-bg backdrop-blur-sm border-l-4 border-volt border-y border-r border-y-border border-r-border p-3 overflow-hidden font-mono">
        {/* Status bar */}
        <div className="flex items-center justify-between mb-2 border-b border-border pb-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            <p className="text-xs text-primary">{t("term.active")}</p>
          </div>
          <p className="text-xs text-muted-foreground">ID:78412.93</p>
        </div>

        <p className="text-sm text-foreground mb-2 tracking-tight">
          <span className="text-primary">/</span> {t("term.done")}
        </p>

        <div className="space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center">
            <div className="font-sport text-lg leading-none text-primary mr-2 w-5">01</div>
            <span className="flex-1">{t("term.1")}</span><span className="h-1 w-12 bg-secondary/40"><span className="block h-full w-full bg-volt" /></span>
          </div>
          <div className="flex items-center">
            <div className="font-sport text-lg leading-none text-primary mr-2 w-5">02</div>
            <span className="flex-1">{t("term.2")}</span><span className="h-1 w-12 bg-secondary/40"><span className="block h-full w-2/3 bg-primary" /></span>
          </div>
          <div className="flex items-center">
            <div className="font-sport text-lg leading-none text-primary mr-2 w-5">03</div>
            <span className="flex-1">{t("term.3")}</span><span className="h-1 w-12 bg-secondary/40"><span className="block h-full w-1/3 bg-primary" /></span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TerminalOverlay;