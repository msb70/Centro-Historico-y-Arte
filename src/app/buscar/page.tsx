import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { Chip, ChipRow } from "@/components/ui/Chip";
import {
  ArtworkCard,
  PersonCard,
  ExhibitionCard,
  CollectionCard,
  PublicationCard,
  OralCard,
  DossierCard,
} from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscador",
  description: "Búsqueda global en el archivo: obras, artistas, exposiciones, colecciones, publicaciones y memoria oral.",
};

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();

  const themes = await db.theme.findMany({ take: 12, orderBy: { name: "asc" } });

  let results: {
    artworks: any[];
    persons: any[];
    exhibitions: any[];
    collections: any[];
    publications: any[];
    orals: any[];
    dossiers: any[];
  } | null = null;

  if (q && q.length >= 2) {
    const ci = { contains: q, mode: "insensitive" as const };
    const [artworks, persons, exhibitions, collections, publications, orals, dossiers] = await Promise.all([
      db.artwork.findMany({
        where: {
          status: "PUBLICADO",
          OR: [
            { title: ci },
            { description: ci },
            { technique: ci },
            { curatorialText: ci },
            { contributors: { some: { person: { name: ci } } } },
          ],
        },
        include: { contributors: { include: { person: true } } },
        take: 8,
      }),
      db.person.findMany({
        where: { status: "PUBLICADO", OR: [{ name: ci }, { bio: ci }] },
        take: 4,
      }),
      db.exhibition.findMany({
        where: { status: "PUBLICADO", OR: [{ title: ci }, { description: ci }] },
        include: { venue: true },
        take: 3,
      }),
      db.collection.findMany({
        where: { status: "PUBLICADO", OR: [{ name: ci }, { description: ci }, { focus: ci }] },
        include: { _count: { select: { artworks: true } } },
        take: 3,
      }),
      db.publication.findMany({
        where: {
          status: "PUBLICADO",
          OR: [{ title: ci }, { abstract: ci }, { contributors: { some: { person: { name: ci } } } }],
        },
        include: { contributors: { include: { person: true } } },
        take: 5,
      }),
      db.oralRecord.findMany({
        where: {
          status: "PUBLICADO",
          OR: [{ title: ci }, { transcript: ci }, { description: ci }, { participants: { some: { person: { name: ci } } } }],
        },
        include: { participants: { include: { person: true } } },
        take: 3,
      }),
      db.researchDossier.findMany({
        where: { status: "PUBLICADO", OR: [{ title: ci }, { summary: ci }, { body: ci }] },
        include: { author: true },
        take: 3,
      }),
    ]);
    results = { artworks, persons, exhibitions, collections, publications, orals, dossiers };
  }

  const total = results
    ? Object.values(results).reduce((acc, arr) => acc + arr.length, 0)
    : 0;

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-14 lg:py-20">
          <p className="label-caps mb-4">Sistema de consulta pública</p>
          <h1 className="font-display text-4xl font-medium tracking-tight lg:text-6xl">Buscador global</h1>
          <form method="get" className="mt-10 flex max-w-3xl gap-3">
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Obras, artistas, exposiciones, transcripciones, publicaciones…"
              className="input-editorial !py-3.5 !text-base"
              aria-label="Búsqueda global"
              autoFocus
            />
            <button className="border border-ink bg-ink px-8 text-sm font-medium text-paper transition-colors hover:bg-accent-deep hover:border-accent-deep">
              Buscar
            </button>
          </form>
          <div className="mt-6">
            <p className="label-caps mb-3">Sugerencias temáticas</p>
            <ChipRow>
              {themes.map((t) => (
                <Chip key={t.id} href={`/temas/${t.slug}`}>{t.name}</Chip>
              ))}
            </ChipRow>
          </div>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        {!q && (
          <EmptyState
            title="Escriba un término para consultar el archivo"
            hint="La búsqueda lee títulos, biografías, textos curatoriales y también el interior de las transcripciones del archivo oral."
          />
        )}
        {q && total === 0 && (
          <EmptyState title={`Sin resultados para «${q}»`} hint="Pruebe con un término más corto o explore por temas." />
        )}
        {results && total > 0 && (
          <div className="space-y-16">
            <p className="label-caps">{total} resultados para «{q}»</p>

            {results.artworks.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Obras</h2>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
                  {results.artworks.map((a) => <ArtworkCard key={a.id} artwork={a} />)}
                </div>
              </section>
            )}
            {results.persons.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Personas</h2>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
                  {results.persons.map((p) => <PersonCard key={p.id} person={p} />)}
                </div>
              </section>
            )}
            {results.orals.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Archivo de la Palabra</h2>
                <div className="grid gap-6 lg:grid-cols-3">
                  {results.orals.map((r) => <OralCard key={r.id} record={r} />)}
                </div>
              </section>
            )}
            {results.exhibitions.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Exposiciones</h2>
                <div className="grid gap-6 lg:grid-cols-3">
                  {results.exhibitions.map((e) => <ExhibitionCard key={e.id} exhibition={e} />)}
                </div>
              </section>
            )}
            {results.collections.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Colecciones</h2>
                <div className="grid gap-6 lg:grid-cols-3">
                  {results.collections.map((c) => <CollectionCard key={c.id} collection={c} />)}
                </div>
              </section>
            )}
            {results.publications.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Biblioteca</h2>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-5 lg:gap-8">
                  {results.publications.map((p) => <PublicationCard key={p.id} publication={p} />)}
                </div>
              </section>
            )}
            {results.dossiers.length > 0 && (
              <section>
                <h2 className="mb-6 border-t border-ink pt-3 font-display text-2xl font-medium">Investigación</h2>
                <div className="grid gap-6 lg:grid-cols-3">
                  {results.dossiers.map((d) => <DossierCard key={d.id} dossier={d} />)}
                </div>
              </section>
            )}
          </div>
        )}
      </Container>
    </>
  );
}
