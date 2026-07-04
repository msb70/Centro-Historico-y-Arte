export function MetaList({
  items,
  className = "",
}: {
  items: { label: string; value?: React.ReactNode }[];
  className?: string;
}) {
  const visible = items.filter((i) => i.value);
  if (visible.length === 0) return null;
  return (
    <dl className={`divide-y divide-line border-y border-line ${className}`}>
      {visible.map((i) => (
        <div key={i.label} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5">
          <dt className="label-caps pt-0.5">{i.label}</dt>
          <dd className="text-sm leading-relaxed text-ink-soft">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="border border-dashed border-line px-8 py-16 text-center">
      <p className="font-display text-xl text-ink-soft">{title}</p>
      {hint && <p className="mt-2 text-sm text-ink-faint">{hint}</p>}
    </div>
  );
}
