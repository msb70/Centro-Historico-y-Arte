import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { eventKindLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cronología",
  description: "Línea del tiempo del arte contemporáneo venezolano.",
};

export default async function TimelinePage() {
  const events = await db.timelineEvent.findMany({
    orderBy: [{ year: "asc" }, { title: "asc" }],
    include: { person: true, exhibition: true },
  });

  const byDecade = new Map<number, typeof events>();
  for (const e of events) {
    const d = Math.floor(e.year / 10) * 10;
    if (!byDecade.has(d)) byDecade.set(d, []);
    byDecade.get(d)!.push(e);
  }

  return (
    <>
      <PageHero
        label="Investigación · Línea del tiempo"
        title="Cronología del arte contemporáneo venezolano"
        lead="Hitos, fundaciones, exposiciones y acontecimientos que estructuran la historia reciente del arte en Venezuela."
      />
      <Container className="py-12 lg:py-16">
        {Array.from(byDecade.entries()).map(([decade, list]) => (
          <section key={decade} className="mb-4 grid gap-6 border-t border-ink pt-6 lg:grid-cols-[10rem_1fr]">
            <h2 className="font-display text-5xl font-light text-accent-deep">{decade}s</h2>
            <ol className="space-y-6 pb-10">
              {list.map((e) => (
                <li key={e.id} className="grid gap-1 border-l border-line pl-6 lg:grid-cols-[6rem_1fr] lg:gap-6">
                  <p className="font-mono text-sm text-accent-deep">{e.year}</p>
                  <div>
                    <p className="label-caps mb-1">{eventKindLabel[e.kind]}</p>
                    <p className="font-display text-lg font-medium leading-snug">
                      {e.exhibition ? (
                        <Link href={`/exposiciones/${e.exhibition.slug}`} className="hover:text-accent-deep">
                          {e.title}
                        </Link>
                      ) : (
                        e.title
                      )}
                    </p>
                    {e.description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">{e.description}</p>}
                    {e.person && (
                      <Link href={`/artistas/${e.person.slug}`} className="link-editorial mt-1 inline-block text-xs">
                        {e.person.name}
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </Container>
    </>
  );
}
