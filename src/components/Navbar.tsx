"use client";

import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
import { HomeIcon, LanguagesIcon, SparklesIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import Logo from "./Logo";
import { useLang } from "@/lib/i18n";

const Navbar = () => {
  const { isSignedIn } = useUser();
  const { lang, setLang, t } = useLang();

  const langButton = (
    <button
      onClick={() => setLang(lang === "en" ? "hi" : "en")}
      aria-label={t("nav.switchLabel")}
      title={t("nav.switchLabel")}
      className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1.5 text-sm sm:px-2.5 hover:border-primary/50 hover:text-primary transition-colors"
    >
      <LanguagesIcon size={16} />
      <span className="hidden sm:inline">{t("nav.switchTo")}</span>
      <span className="sm:hidden">{t("nav.switchShort")}</span>
    </button>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-md border-b border-border py-3">
      <div className="container mx-auto flex items-center justify-between px-4">
        <Logo />

        <nav className="flex items-center gap-2 sm:gap-5">
          {langButton}
          {isSignedIn ? (
            <>
              <Link href="/" className="flex items-center gap-1.5 text-sm hover:text-primary transition-colors">
                <HomeIcon size={16} />
                <span className="hidden sm:inline">{t("nav.home")}</span>
              </Link>

              <Link
                href="/generate-program"
                className="flex items-center gap-1.5 text-sm hover:text-primary transition-colors"
              >
                <SparklesIcon size={16} />
                <span className="hidden sm:inline">{t("nav.generate")}</span>
              </Link>

              <Link href="/profile" className="flex items-center gap-1.5 text-sm hover:text-primary transition-colors">
                <UserIcon size={16} />
                <span className="hidden sm:inline">{t("nav.profile")}</span>
              </Link>
              <Button
                asChild
                variant="outline"
                className="ml-2 hidden md:inline-flex border-primary/50 text-primary hover:text-white hover:bg-primary/10"
              >
                <Link href="/generate-program">{t("nav.getStarted")}</Link>
              </Button>
              <UserButton />
            </>
          ) : (
            <>
              <SignInButton>
                <Button
                  variant={"outline"}
                  className="h-8 px-3 sm:h-9 sm:px-4 border-primary/50 text-primary hover:text-white hover:bg-primary/10"
                >
                  {t("nav.signIn")}
                </Button>
              </SignInButton>

              <SignUpButton>
                <Button className="hidden sm:inline-flex h-8 px-3 sm:h-9 sm:px-4 bg-primary text-primary-foreground hover:bg-primary/90">{t("nav.signUp")}</Button>
              </SignUpButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
export default Navbar;
