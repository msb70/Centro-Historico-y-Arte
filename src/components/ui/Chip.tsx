import Link from "next/link";

export function Chip({
  children,
  href,
  tone = "line",
}: {
  children: React.ReactNode;
  href?: string;
  tone?: "line" | "accent" | "ink";
}) {
  const tones = {
    line: "border-line text-ink-soft hover:border-ink hover:text-ink",
    accent: "border-accent/40 bg-accent-wash text-accent-deep hover:border-accent",
    ink: "border-ink bg-ink text-paper",
  };
  const cls = `inline-flex items-center border px-2.5 py-1 text-[0.72rem] font-medium tracking-wide transition-colors ${tones[tone]}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return <span className={cls}>{children}</span>;
}

export function ChipRow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex flex-wrap gap-2 ${className}`}>{children}</div>;
}
