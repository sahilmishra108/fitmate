"use client";

import { useLang } from "@/lib/i18n";

const TerminalOverlay = () => {
  const { t } = useLang();
  return (
    <div className="absolute bottom-0 left-0 right-0 p-4">
      <div className="relative bg-cyber-terminal-bg backdrop-blur-sm border border-border rounded-lg p-3 overflow-hidden font-mono">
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
            <div className="text-primary mr-2">01</div>
            <span>{t("term.1")}</span>
          </div>
          <div className="flex items-center">
            <div className="text-primary mr-2">02</div>
            <span>{t("term.2")}</span>
          </div>
          <div className="flex items-center">
            <div className="text-primary mr-2">03</div>
            <span>{t("term.3")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TerminalOverlay;