import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { ExhibitionCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { exhibitionState } from "@/lib/format";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Exposiciones",
  description: "Historia expositiva del arte contemporáneo venezolano: muestras históricas, vigentes y futuras.",
};

export default async function ExhibitionsPage({ searchParams }: { searchParams: { estado?: string } }) {
  const estado = searchParams.estado;
  const exhibitions = await db.exhibition.findMany({
    where: { status: "PUBLICADO" },
    include: { venue: true },
    orderBy: { startDate: "desc" },
    take: 60,
  });

  const filtered = estado
    ? exhibitions.filter((e) => exhibitionState(e.startDate, e.endDate) === estado)
    : exhibitions;

  const tabs = [
    { key: undefined, label: "Todas" },
    { key: "vigente", label: "Vigentes" },
    { key: "futura", label: "Próximas" },
    { key: "histórica", label: "Históricas" },
  ];

  return (
    <>
      <PageHero
        label="Historia expositiva"
        title="Exposiciones"
        lead="El registro expositivo como columna vertebral de la historia del arte: muestras individuales, colectivas, bienales y retrospectivas, con sus obras, curadores y catálogos."
      >
        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = estado === t.key || (!estado && !t.key);
            return (
              <Link
                key={t.label}
                href={t.key ? `/exposiciones?estado=${t.key}` : "/exposiciones"}
                className={`border px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8">{filtered.length} exposiciones</p>
        {filtered.length === 0 ? (
          <EmptyState title="No hay exposiciones en esta categoría" />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e) => (
              <ExhibitionCard key={e.id} exhibition={e} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
