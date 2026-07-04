import Link from "next/link";
import { ArtworkVisual } from "@/components/visual/ArtworkVisual";
import { PersonMark } from "@/components/visual/PersonMark";
import {
  artworkTypeLabel,
  collectionTypeLabel,
  exhibitionTypeLabel,
  oralTypeLabel,
  personRoleLabel,
  programTypeLabel,
  programLevelLabel,
  publicationTypeLabel,
} from "@/lib/labels";
import { yearRange, dateSpan, duration, excerpt, exhibitionState, lifeSpan } from "@/lib/format";

// ---------------------------------------------------------------- utilidades

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------------------------------------------------------- Obra

export function ArtworkCard({
  artwork,
}: {
  artwork: {
    slug: string;
    title: string;
    type: string;
    year?: number | null;
    yearEnd?: number | null;
    technique?: string | null;
    palette: string[];
    contributors?: { person: { name: string; slug: string } }[];
  };
}) {
  const authors = artwork.contributors?.map((c) => c.person.name).join(", ");
  return (
    <Link href={`/archivo/${artwork.slug}`} className="card-hover group block">
      <div className="overflow-hidden border border-line">
        <ArtworkVisual
          slug={artwork.slug}
          palette={artwork.palette}
          type={artwork.type}
          title={artwork.title}
          className="aspect-square w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <p className="label-caps mt-3">
        {artworkTypeLabel[artwork.type] ?? artwork.type} · {yearRange(artwork.year, artwork.yearEnd)}
      </p>
      <h3 className="mt-1 font-display text-lg font-medium leading-snug group-hover:text-accent-deep">
        {artwork.title}
      </h3>
      {authors && <p className="mt-0.5 text-sm text-ink-soft">{authors}</p>}
      {artwork.technique && <p className="mt-0.5 text-xs text-ink-faint">{artwork.technique}</p>}
    </Link>
  );
}

// ---------------------------------------------------------------- Persona

export function PersonCard({
  person,
}: {
  person: {
    slug: string;
    name: string;
    roles: string[];
    birthYear?: number | null;
    deathYear?: number | null;
    birthPlace?: string | null;
    palette?: string[];
  };
}) {
  return (
    <Link href={`/artistas/${person.slug}`} className="card-hover group block">
      <div className="overflow-hidden border border-line">
        <PersonMark
          name={person.name}
          palette={person.palette}
          className="aspect-square w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <p className="label-caps mt-3">{person.roles.map((r) => personRoleLabel[r] ?? r).join(" · ")}</p>
      <h3 className="mt-1 font-display text-lg font-medium leading-snug group-hover:text-accent-deep">
        {person.name}
      </h3>
      <p className="mt-0.5 text-xs text-ink-faint">
        {lifeSpan(person.birthYear, person.deathYear, person.birthPlace)}
      </p>
    </Link>
  );
}

// ---------------------------------------------------------------- Exposición

export function ExhibitionCard({
  exhibition,
}: {
  exhibition: {
    slug: string;
    title: string;
    subtitle?: string | null;
    type: string;
    startDate?: Date | null;
    endDate?: Date | null;
    venue?: { name: string; city?: string | null } | null;
  };
}) {
  const state = exhibitionState(exhibition.startDate, exhibition.endDate);
  const stateTone =
    state === "vigente" ? "bg-accent text-paper" : state === "futura" ? "bg-ink text-paper" : "bg-paper-deep text-ink-soft";
  return (
    <Link
      href={`/exposiciones/${exhibition.slug}`}
      className="card-hover group flex flex-col justify-between border border-line bg-paper-soft p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="label-caps">{exhibitionTypeLabel[exhibition.type] ?? exhibition.type}</p>
          <span className={`px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-label ${stateTone}`}>
            {state}
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-medium leading-tight group-hover:text-accent-deep">
          {exhibition.title}
        </h3>
        {exhibition.subtitle && <p className="mt-1 text-sm italic text-ink-soft">{exhibition.subtitle}</p>}
      </div>
      <div className="mt-8 border-t border-line pt-3">
        {exhibition.venue && (
          <p className="text-sm text-ink-soft">
            {exhibition.venue.name}
            {exhibition.venue.city ? `, ${exhibition.venue.city}` : ""}
          </p>
        )}
        <p className="mt-0.5 text-xs text-ink-faint">{dateSpan(exhibition.startDate, exhibition.endDate)}</p>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------- Colección

export function CollectionCard({
  collection,
}: {
  collection: {
    slug: string;
    name: string;
    type: string;
    focus?: string | null;
    _count?: { artworks: number };
  };
}) {
  return (
    <Link
      href={`/colecciones/${collection.slug}`}
      className="card-hover group block border border-line p-6"
    >
      <div className="flex items-center justify-between">
        <p className="label-caps">{collectionTypeLabel[collection.type] ?? collection.type}</p>
        {collection._count && (
          <p className="font-mono text-xs text-ink-faint">{collection._count.artworks} obras</p>
        )}
      </div>
      <h3 className="mt-3 font-display text-xl font-medium leading-snug group-hover:text-accent-deep">
        {collection.name}
      </h3>
      {collection.focus && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{excerpt(collection.focus, 140)}</p>}
    </Link>
  );
}

// ---------------------------------------------------------------- Publicación

export function PublicationCover({
  slug,
  title,
  palette,
  className = "",
}: {
  slug: string;
  title: string;
  palette: string[];
  className?: string;
}) {
  const h = hash(slug);
  const colors = palette.length >= 2 ? palette : ["#1A1712", "#BF4213", "#E7DFCE"];
  const bg = colors[h % colors.length];
  const band = colors[(h + 1) % colors.length];
  const fg = colors[(h + 2) % colors.length] ?? "#F5F1E8";
  return (
    <svg viewBox="0 0 300 420" className={className} role="img" aria-label={`Portada de «${title}»`} preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="420" fill={bg} />
      <rect y={300 - (h % 120)} width="300" height={40 + (h % 60)} fill={band} opacity="0.9" />
      <rect x="24" y="24" width={40 + (h % 80)} height="8" fill={fg} />
      <text x="24" y="90" fill={fg} style={{ font: "500 26px Fraunces, Georgia, serif" }}>
        {title.length > 34 ? (
          <>
            <tspan x="24" dy="0">{title.slice(0, 17).trim()}</tspan>
            <tspan x="24" dy="32">{title.slice(17, 34).trim()}</tspan>
            <tspan x="24" dy="32">{title.length > 34 ? title.slice(34, 48).trim() + "…" : ""}</tspan>
          </>
        ) : (
          <>
            <tspan x="24" dy="0">{title.slice(0, 17).trim()}</tspan>
            <tspan x="24" dy="32">{title.slice(17).trim()}</tspan>
          </>
        )}
      </text>
    </svg>
  );
}

export function PublicationCard({
  publication,
}: {
  publication: {
    slug: string;
    title: string;
    type: string;
    year?: number | null;
    publisher?: string | null;
    palette: string[];
    contributors?: { person: { name: string } }[];
  };
}) {
  const authors = publication.contributors?.map((c) => c.person.name).join(", ");
  return (
    <Link href={`/biblioteca/${publication.slug}`} className="card-hover group block">
      <div className="overflow-hidden border border-line">
        <PublicationCover
          slug={publication.slug}
          title={publication.title}
          palette={publication.palette}
          className="aspect-[5/7] w-full transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>
      <p className="label-caps mt-3">
        {publicationTypeLabel[publication.type] ?? publication.type}
        {publication.year ? ` · ${publication.year}` : ""}
      </p>
      <h3 className="mt-1 font-display text-base font-medium leading-snug group-hover:text-accent-deep">
        {publication.title}
      </h3>
      {authors && <p className="mt-0.5 text-xs text-ink-faint">{authors}</p>}
    </Link>
  );
}

// ---------------------------------------------------------------- Palabra

export function Waveform({ slug, color = "#BF4213", className = "" }: { slug: string; color?: string; className?: string }) {
  const h = hash(slug);
  const bars: JSX.Element[] = [];
  let s = h;
  for (let i = 0; i < 48; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const v = 6 + (s % 42);
    bars.push(<rect key={i} x={i * 8} y={30 - v / 2} width="4" height={v} fill={color} opacity={0.35 + (s % 60) / 100} />);
  }
  return (
    <svg viewBox="0 0 384 60" className={className} aria-hidden="true">
      {bars}
    </svg>
  );
}

export function OralCard({
  record,
}: {
  record: {
    slug: string;
    title: string;
    type: string;
    format: string;
    durationMin?: number | null;
    recordedAt?: Date | null;
    participants?: { person: { name: string }; role: string }[];
  };
}) {
  const voices = record.participants
    ?.filter((p) => p.role === "ENTREVISTADO" || p.role === "PONENTE")
    .map((p) => p.person.name)
    .join(", ");
  return (
    <Link
      href={`/palabra/${record.slug}`}
      className="card-hover group block border border-line bg-night p-6 text-paper"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="label-caps !text-paper/50">
          {oralTypeLabel[record.type] ?? record.type} · {record.format === "VIDEO" ? "Video" : "Audio"}
        </p>
        {record.durationMin && <p className="font-mono text-xs text-paper/50">{duration(record.durationMin)}</p>}
      </div>
      <h3 className="mt-3 font-display text-xl font-medium leading-snug text-paper group-hover:text-accent-wash">
        {record.title}
      </h3>
      {voices && <p className="mt-1 text-sm text-paper/70">{voices}</p>}
      <Waveform slug={record.slug} color="#E8B296" className="mt-5 w-full" />
    </Link>
  );
}

// ---------------------------------------------------------------- Dossier / Programa

export function DossierCard({
  dossier,
}: {
  dossier: { slug: string; title: string; summary?: string | null; author?: { name: string } | null };
}) {
  return (
    <Link
      href={`/investigacion/dossiers/${dossier.slug}`}
      className="card-hover group block border-l-2 border-accent bg-paper-soft p-6"
    >
      <p className="label-caps">Dossier de investigación</p>
      <h3 className="mt-2 font-display text-xl font-medium leading-snug group-hover:text-accent-deep">
        {dossier.title}
      </h3>
      {dossier.summary && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{excerpt(dossier.summary, 160)}</p>}
      {dossier.author && <p className="mt-3 text-xs text-ink-faint">Por {dossier.author.name}</p>}
    </Link>
  );
}

export function ProgramCard({
  program,
}: {
  program: {
    slug: string;
    title: string;
    type: string;
    level: string;
    audience?: string | null;
    duration?: string | null;
  };
}) {
  return (
    <Link href={`/educacion/${program.slug}`} className="card-hover group block border border-line p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="label-caps">{programTypeLabel[program.type] ?? program.type}</p>
        <span className="border border-line px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-label text-ink-faint">
          {programLevelLabel[program.level] ?? program.level}
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl font-medium leading-snug group-hover:text-accent-deep">
        {program.title}
      </h3>
      <p className="mt-2 text-xs text-ink-faint">
        {[program.audience, program.duration].filter(Boolean).join(" · ")}
      </p>
    </Link>
  );
}
