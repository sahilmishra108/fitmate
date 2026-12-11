"use client";

import { DumbbellIcon } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";

const Footer = () => {
  const { t } = useLang();
  return (
    <footer className="border-t border-border bg-background/80 backdrop-blur-sm">
      {/* Top border glow */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Logo and Copyright */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-1 bg-primary/10 rounded">
                <DumbbellIcon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-xl font-bold font-mono">
                fit<span className="text-primary">mate</span>.ai
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} fitmate.ai - {t("footer.rights")}
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-x-10 text-sm">
            <Link href="/generate-program" className="text-muted-foreground hover:text-primary transition-colors">
              {t("nav.generate")}
            </Link>
            <Link href="/profile" className="text-muted-foreground hover:text-primary transition-colors">
              {t("nav.profile")}
            </Link>
            <a
              href="https://github.com/sahilmishra108/fitmate"
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              GitHub
            </a>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 px-3 py-2 border border-border rounded-md bg-background/50">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs font-mono">{t("footer.status")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;