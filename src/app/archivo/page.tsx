import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { ArtworkCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { artworkTypeLabel } from "@/lib/labels";
import type { Prisma, ArtworkType } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Archivo digital",
  description: "Archivo curado de obras del arte contemporáneo venezolano.",
};

type SearchParams = {
  q?: string;
  tipo?: string;
  tema?: string;
  decada?: string;
  artista?: string;
};

export default async function ArchivePage({ searchParams }: { searchParams: SearchParams }) {
  const { q, tipo, tema, decada, artista } = searchParams;

  const where: Prisma.ArtworkWhereInput = { status: "PUBLICADO" };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { technique: { contains: q, mode: "insensitive" } },
      { contributors: { some: { person: { name: { contains: q, mode: "insensitive" } } } } },
    ];
  }
  if (tipo && tipo in artworkTypeLabel) where.type = tipo as ArtworkType;
  if (tema) where.themes = { some: { slug: tema } };
  if (artista) where.contributors = { some: { person: { slug: artista } } };
  if (decada) {
    const d = parseInt(decada, 10);
    if (!isNaN(d)) where.year = { gte: d, lte: d + 9 };
  }

  const [artworks, themes, decades] = await Promise.all([
    db.artwork.findMany({
      where,
      include: { contributors: { include: { person: true } } },
      orderBy: [{ featured: "desc" }, { year: "desc" }],
      take: 60,
    }),
    db.theme.findMany({ orderBy: { name: "asc" } }),
    db.artwork.findMany({
      where: { status: "PUBLICADO", year: { not: null } },
      select: { year: true },
      distinct: ["year"],
    }),
  ]);

  const decadeOptions = Array.from(
    new Set(decades.map((a) => Math.floor((a.year as number) / 10) * 10))
  ).sort((a, b) => a - b);

  return (
    <>
      <PageHero
        label="Archivo digital curado"
        title="El archivo"
        lead="Obras, documentos y registros del arte contemporáneo venezolano, organizados con criterios curatoriales y conectados entre sí."
      >
        <form className="mt-10 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]" method="get">
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar por título, artista, técnica…"
            className="input-editorial"
            aria-label="Buscar en el archivo"
          />
          <select name="tipo" defaultValue={tipo ?? ""} className="input-editorial" aria-label="Tipo de obra">
            <option value="">Todos los tipos</option>
            {Object.entries(artworkTypeLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select name="tema" defaultValue={tema ?? ""} className="input-editorial" aria-label="Tema">
            <option value="">Todos los temas</option>
            {themes.map((t) => (
              <option key={t.id} value={t.slug}>{t.name}</option>
            ))}
          </select>
          <select name="decada" defaultValue={decada ?? ""} className="input-editorial" aria-label="Década">
            <option value="">Todas las décadas</option>
            {decadeOptions.map((d) => (
              <option key={d} value={d}>{d}s</option>
            ))}
          </select>
          <button className="border border-ink bg-ink px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-deep hover:border-accent-deep">
            Filtrar
          </button>
        </form>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8">
          {artworks.length} {artworks.length === 1 ? "obra" : "obras"} en el resultado
        </p>
        {artworks.length === 0 ? (
          <EmptyState
            title="Ninguna obra coincide con la búsqueda"
            hint="Pruebe con otros términos o retire algún filtro."
          />
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
            {artworks.map((a) => (
              <ArtworkCard key={a.id} artwork={a} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
