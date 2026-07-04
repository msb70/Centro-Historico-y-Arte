import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Container, PageHero, SectionHeading } from "@/components/ui/Section";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { DossierCard } from "@/components/cards";
import { themeKindLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Investigación y curaduría",
  description: "Herramientas intelectuales del archivo: dossiers, cronología, temas, movimientos y relaciones.",
};

export default async function ResearchPage() {
  const [dossiers, themes, recentEvents, counts] = await Promise.all([
    db.researchDossier.findMany({
      where: { status: "PUBLICADO" },
      include: { author: true },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    }),
    db.theme.findMany({ orderBy: [{ kind: "asc" }, { name: "asc" }] }),
    db.timelineEvent.findMany({ orderBy: { year: "desc" }, take: 5 }),
    Promise.all([
      db.artwork.count({ where: { status: "PUBLICADO" } }),
      db.person.count({ where: { status: "PUBLICADO" } }),
      db.oralRecord.count({ where: { status: "PUBLICADO" } }),
    ]),
  ]);

  const byKind = new Map<string, typeof themes>();
  for (const t of themes) {
    if (!byKind.has(t.kind)) byKind.set(t.kind, []);
    byKind.get(t.kind)!.push(t);
  }

  return (
    <>
      <PageHero
        label="Laboratorio curatorial"
        title="Investigación y curaduría"
        lead="El archivo como herramienta intelectual: dossiers de investigación, cronologías, navegación por temas y movimientos, y relaciones documentadas entre obras, personas y exposiciones."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/investigacion/cronologia" className="border border-ink bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-accent-deep hover:border-accent-deep">
            Cronología del arte contemporáneo VZLA
          </Link>
          <Link href="/buscar" className="border border-ink px-5 py-2.5 text-sm font-medium hover:bg-paper-deep">
            Búsqueda avanzada
          </Link>
          <Link href="/reconocimiento" className="border border-ink px-5 py-2.5 text-sm font-medium hover:bg-paper-deep">
            Reconocimiento visual
          </Link>
        </div>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <section className="mb-16">
          <SectionHeading label="Dossiers" title="Dossiers de investigación" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dossiers.map((d) => (
              <DossierCard key={d.id} dossier={d} />
            ))}
          </div>
        </section>

        <section className="mb-16">
          <SectionHeading label="Taxonomías" title="Temas, movimientos y generaciones" />
          <div className="grid gap-10 lg:grid-cols-2">
            {Array.from(byKind.entries()).map(([kind, list]) => (
              <div key={kind}>
                <h3 className="label-caps mb-4 !text-accent-deep">{themeKindLabel[kind]}s</h3>
                <ChipRow>
                  {list.map((t) => (
                    <Chip key={t.id} href={`/temas/${t.slug}`} tone={kind === "MOVIMIENTO" ? "accent" : "line"}>
                      {t.name}
                    </Chip>
                  ))}
                </ChipRow>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-10 border-t border-ink pt-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-medium">Últimos hitos registrados</h2>
            <ol className="mt-6 space-y-4 border-l border-line pl-6">
              {recentEvents.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-2 w-2 bg-accent" />
                  <p className="font-mono text-xs text-accent-deep">{e.year}</p>
                  <p className="font-display text-base font-medium">{e.title}</p>
                </li>
              ))}
            </ol>
            <Link href="/investigacion/cronologia" className="link-editorial mt-6 inline-block text-sm">
              Ver la cronología completa →
            </Link>
          </div>
          <div className="bg-paper-soft p-8">
            <h2 className="font-display text-2xl font-medium">El archivo en cifras</h2>
            <dl className="mt-6 space-y-4">
              {[
                { n: counts[0], l: "obras documentadas y publicadas" },
                { n: counts[1], l: "actores con ficha en el archivo" },
                { n: counts[2], l: "registros en el Archivo de la Palabra" },
              ].map((s) => (
                <div key={s.l} className="flex items-baseline gap-4 border-b border-line pb-3">
                  <dt className="font-display text-3xl font-medium text-accent-deep">{s.n}</dt>
                  <dd className="text-sm text-ink-soft">{s.l}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs leading-relaxed text-ink-faint">
              Arquitectura preparada para búsqueda semántica, embeddings visuales y
              vista de grafo en próximas fases.
            </p>
          </div>
        </section>
      </Container>
    </>
  );
}
