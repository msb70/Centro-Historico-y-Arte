import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { CollectionCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { collectionTypeLabel } from "@/lib/labels";
import type { CollectionType } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Colecciones",
  description: "Colecciones públicas, privadas e institucionales de arte contemporáneo venezolano.",
};

export default async function CollectionsPage({ searchParams }: { searchParams: { tipo?: string } }) {
  const tipo = searchParams.tipo && searchParams.tipo in collectionTypeLabel ? (searchParams.tipo as CollectionType) : undefined;

  const collections = await db.collection.findMany({
    where: { status: "PUBLICADO", ...(tipo ? { type: tipo } : {}) },
    include: { _count: { select: { artworks: true } }, institution: true, collector: true },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHero
        label="Repositorio de colecciones"
        title="Colecciones"
        lead="Los conjuntos que preservan el arte contemporáneo venezolano: colecciones públicas, privadas, institucionales y corporativas, documentadas obra por obra."
      >
        <div className="mt-10 flex flex-wrap gap-2">
          <Link
            href="/colecciones"
            className={`border px-4 py-2 text-sm font-medium transition-colors ${!tipo ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink"}`}
          >
            Todas
          </Link>
          {Object.entries(collectionTypeLabel).map(([k, v]) => (
            <Link
              key={k}
              href={`/colecciones?tipo=${k}`}
              className={`border px-4 py-2 text-sm font-medium transition-colors ${tipo === k ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink"}`}
            >
              {v}s
            </Link>
          ))}
        </div>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8">{collections.length} colecciones</p>
        {collections.length === 0 ? (
          <EmptyState title="No hay colecciones en esta categoría" />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
