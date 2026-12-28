import Link from "next/link";
import type { ReactNode } from "react";

export function Button({
  children,
  variant = "ghost",
  className = "",
  ...props
}: {
  children: ReactNode;
  variant?: "primary" | "ghost" | "danger";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-accent text-accent-ink hover:bg-accent-strong",
    ghost: "bg-paper-raised border border-border text-ink-soft hover:text-ink",
    danger: "bg-warn-soft text-warn hover:bg-warn hover:text-paper-raised",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  variant = "ghost",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "danger";
  className?: string;
}) {
  const base =
    "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors";
  const variants = {
    primary: "bg-accent text-accent-ink hover:bg-accent-strong",
    ghost: "bg-paper-raised border border-border text-ink-soft hover:text-ink",
    danger: "bg-warn-soft text-warn hover:bg-warn hover:text-paper-raised",
  };
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-border bg-paper-raised p-4 shadow-[0_1px_2px_rgba(20,28,44,.06),0_8px_24px_rgba(20,28,44,.06)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 rounded-xl border border-border bg-paper-raised p-4 shadow-[0_1px_2px_rgba(20,28,44,.06),0_8px_24px_rgba(20,28,44,.06)]">
      <h3 className="mb-1 text-[14.5px] font-semibold">{title}</h3>
      {hint && <p className="mb-3 text-[11.5px] text-ink-faint">{hint}</p>}
      {children}
    </div>
  );
}

export function StatTile({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl border border-border bg-paper-raised p-4 shadow-[0_1px_2px_rgba(20,28,44,.06),0_8px_24px_rgba(20,28,44,.06)]">
      <div className="font-mono text-[22px] font-semibold tabular-nums">{value}</div>
      <div className="text-[11.5px] text-ink-faint">{label}</div>
    </div>
  );
}

export function AppTopbar({
  icon = "📦",
  title,
  subtitle,
  actions,
}: {
  icon?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/[.06] text-lg">{icon}</div>
        <div>
          <h1 className="text-[19px] font-semibold">{title}</h1>
          {subtitle && <p className="text-[11px] text-ink-faint">{subtitle}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border py-16 text-center text-ink-faint">
      <h3 className="mb-1.5 text-[16px] text-ink-soft">{title}</h3>
      <p className="text-[13px]">{hint}</p>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "good" | "warn" | "neutral";
}) {
  const tones = {
    good: "bg-good-soft text-good",
    warn: "bg-warn-soft text-warn",
    neutral: "bg-paper-sunken text-ink-soft",
  };
  const dots = { good: "bg-good", warn: "bg-warn", neutral: "bg-ink-faint" };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dots[tone]}`} />
      {children}
    </span>
  );
}
