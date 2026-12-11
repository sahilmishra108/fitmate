import { ZapIcon } from "lucide-react";
import Link from "next/link";

/** The Fitmate zap tile, used in the navbar, footer and coach chat. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded bg-primary/10 ${className}`}>
      <ZapIcon className="size-1/2 text-primary" />
    </span>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Fitmate home">
      <LogoMark />
      <span className="text-xl font-bold font-mono">
        fit<span className="text-primary">mate</span>.ai
      </span>
    </Link>
  );
}
