import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { PublicationCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { publicationTypeLabel } from "@/lib/labels";
import type { Prisma, PublicationType } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Biblioteca",
  description: "Libros, catálogos, ensayos y publicaciones sobre arte contemporáneo venezolano.",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: { q?: string; tipo?: string };
}) {
  const { q, tipo } = searchParams;
  const where: Prisma.PublicationWhereInput = { status: "PUBLICADO" };
  if (tipo && tipo in publicationTypeLabel) where.type = tipo as PublicationType;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { abstract: { contains: q, mode: "insensitive" } },
      { contributors: { some: { person: { name: { contains: q, mode: "insensitive" } } } } },
    ];
  }

  const publications = await db.publication.findMany({
    where,
    include: { contributors: { include: { person: true } } },
    orderBy: [{ featured: "desc" }, { year: "desc" }],
    take: 60,
  });

  return (
    <>
      <PageHero
        label="Biblioteca especializada"
        title="Publicaciones y libros"
        lead="El pensamiento escrito sobre el arte contemporáneo venezolano: libros, catálogos de exposición, ensayos, artículos y publicaciones institucionales."
      >
        <form className="mt-10 grid gap-3 md:grid-cols-[2fr_1fr_auto]" method="get">
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar por título, autor…"
            className="input-editorial"
            aria-label="Buscar publicaciones"
          />
          <select name="tipo" defaultValue={tipo ?? ""} className="input-editorial" aria-label="Tipo de publicación">
            <option value="">Todos los tipos</option>
            {Object.entries(publicationTypeLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <button className="border border-ink bg-ink px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-deep hover:border-accent-deep">
            Filtrar
          </button>
        </form>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8">{publications.length} publicaciones</p>
        {publications.length === 0 ? (
          <EmptyState title="Ninguna publicación coincide con la búsqueda" />
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
            {publications.map((p) => (
              <PublicationCard key={p.id} publication={p} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
