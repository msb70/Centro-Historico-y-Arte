export function yearRange(year?: number | null, yearEnd?: number | null): string {
  if (!year) return "s. f.";
  if (yearEnd && yearEnd !== year) return `${year}–${yearEnd}`;
  return String(year);
}

export function formatDate(d?: Date | null): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("es-VE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function dateSpan(start?: Date | null, end?: Date | null): string {
  if (!start) return "Fechas por confirmar";
  if (!end) return `Desde ${formatDate(start)}`;
  return `${formatDate(start)} — ${formatDate(end)}`;
}

export function lifeSpan(birth?: number | null, death?: number | null, place?: string | null): string {
  const parts: string[] = [];
  if (place) parts.push(place);
  if (birth) parts.push(death ? `${birth}–${death}` : `n. ${birth}`);
  return parts.join(", ");
}

export function duration(min?: number | null): string {
  if (!min) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export function excerpt(text?: string | null, max = 220): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).replace(/\s\S*$/, "") + "…";
}

export function exhibitionState(start?: Date | null, end?: Date | null): "vigente" | "futura" | "histórica" {
  const now = new Date();
  if (start && start > now) return "futura";
  if (end && end < now) return "histórica";
  if (start && start <= now && (!end || end >= now)) return "vigente";
  return "histórica";
}
