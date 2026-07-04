import Link from "next/link";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-site px-5 lg:px-10 ${className}`}>{children}</div>;
}

export function SectionHeading({
  label,
  title,
  href,
  hrefLabel = "Ver todo",
  className = "",
}: {
  label?: string;
  title: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-ink pt-4 ${className}`}>
      <div>
        {label && <p className="label-caps mb-2">{label}</p>}
        <h2 className="font-display text-3xl font-medium tracking-tight lg:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="label-caps !text-accent-deep transition-colors hover:!text-accent">
          {hrefLabel} →
        </Link>
      )}
    </div>
  );
}

export function PageHero({
  label,
  title,
  lead,
  children,
}: {
  label: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line bg-paper-soft">
      <Container className="py-14 lg:py-20">
        <p className="label-caps mb-4">{label}</p>
        <h1 className="max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-6xl">{title}</h1>
        {lead && <p className="prosa mt-6 max-w-2xl">{lead}</p>}
        {children}
      </Container>
    </div>
  );
}
