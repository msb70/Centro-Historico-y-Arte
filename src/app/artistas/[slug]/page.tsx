import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { PersonMark } from "@/components/visual/PersonMark";
import { ArtworkCard, ExhibitionCard, OralCard, PublicationCard, CollectionCard } from "@/components/cards";
import { personRoleLabel, exhibitionRoleLabel, eventKindLabel } from "@/lib/labels";
import { lifeSpan } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PersonPage({ params }: { params: { slug: string } }) {
  const person = await db.person.findUnique({
    where: { slug: params.slug },
    include: {
      themes: true,
      artworks: {
        include: { artwork: { include: { contributors: { include: { person: true } } } } },
        take: 8,
      },
      exhibitions: {
        include: { exhibition: { include: { venue: true } } },
        take: 6,
      },
      publications: {
        include: { publication: { include: { contributors: { include: { person: true } } } } },
        take: 5,
      },
      oralRecords: {
        include: { oralRecord: { include: { participants: { include: { person: true } } } } },
        take: 3,
      },
      collections: { include: { _count: { select: { artworks: true } } }, take: 4 },
      timelineEvents: { orderBy: { year: "asc" } },
    },
  });

  if (!person || person.status !== "PUBLICADO") notFound();

  const isArtist = person.roles.includes("ARTISTA");
  const artworks = person.artworks
    .filter((a) => a.artwork.status === "PUBLICADO")
    .map((a) => a.artwork);
  const exhibitions = person.exhibitions.filter((e) => e.exhibition.status === "PUBLICADO");
  const orals = person.oralRecords
    .filter((o) => o.oralRecord.status === "PUBLICADO")
    .map((o) => o.oralRecord);
  const pubs = person.publications
    .filter((p) => p.publication.status === "PUBLICADO")
    .map((p) => p.publication);

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="grid gap-10 py-12 lg:grid-cols-[280px_1fr] lg:py-16">
          <PersonMark name={person.name} palette={person.palette} className="aspect-square w-full max-w-[280px] border border-line" />
          <div>
            <p className="label-caps">
              <Link href="/artistas" className="hover:text-accent-deep">Actores</Link>
              {" / "}
              {person.roles.map((r) => personRoleLabel[r]).join(" · ")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium tracking-tight lg:text-6xl">{person.name}</h1>
            <p className="mt-3 text-lg text-ink-soft">{lifeSpan(person.birthYear, person.deathYear, person.birthPlace)}</p>
            {person.residence && <p className="mt-1 text-sm text-ink-faint">Vive y trabaja en {person.residence}</p>}
            {person.techniques.length > 0 && (
              <ChipRow className="mt-5">
                {person.techniques.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </ChipRow>
            )}
            {person.themes.length > 0 && (
              <ChipRow className="mt-2">
                {person.themes.map((t) => (
                  <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
                ))}
              </ChipRow>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="space-y-10">
            {person.bio && (
              <section>
                <h2 className="label-caps mb-4">Biografía</h2>
                <div className="prosa">{person.bio}</div>
              </section>
            )}
            {person.statement && (
              <section className="border-l-2 border-accent pl-6">
                <h2 className="label-caps mb-4">Statement</h2>
                <div className="prosa font-display text-[1.1rem] italic">{person.statement}</div>
              </section>
            )}
            {person.researchLines && (
              <section>
                <h2 className="label-caps mb-4">Líneas de investigación</h2>
                <div className="prosa">{person.researchLines}</div>
              </section>
            )}
            {person.collectionFocus && (
              <section>
                <h2 className="label-caps mb-4">Enfoque de colección</h2>
                <div className="prosa">{person.collectionFocus}</div>
              </section>
            )}
          </div>

          {person.timelineEvents.length > 0 && (
            <aside>
              <h2 className="label-caps mb-4">Cronología</h2>
              <ol className="relative space-y-6 border-l border-line pl-6">
                {person.timelineEvents.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[27px] top-1.5 h-2 w-2 bg-accent" />
                    <p className="font-mono text-xs text-accent-deep">{e.year} · {eventKindLabel[e.kind]}</p>
                    <p className="mt-0.5 font-display text-base font-medium">{e.title}</p>
                    {e.description && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{e.description}</p>}
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>

        {artworks.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 flex items-end justify-between border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">{isArtist ? "Obra" : "Obras vinculadas"}</h2>
              <Link href={`/archivo?artista=${person.slug}`} className="label-caps !text-accent-deep hover:!text-accent">
                Ver en el archivo →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {artworks.map((a) => (
                <ArtworkCard key={a.id} artwork={a} />
              ))}
            </div>
          </section>
        )}

        {exhibitions.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">Exposiciones</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {exhibitions.map((e) => (
                <div key={e.exhibitionId + e.role}>
                  <ExhibitionCard exhibition={e.exhibition} />
                  <p className="label-caps mt-2">{exhibitionRoleLabel[e.role]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(orals.length > 0 || pubs.length > 0) && (
          <section className="mt-20 grid gap-14 lg:grid-cols-2 lg:gap-10">
            {orals.length > 0 && (
              <div>
                <div className="mb-8 border-t border-ink pt-4">
                  <h2 className="font-display text-2xl font-medium tracking-tight">En el Archivo de la Palabra</h2>
                </div>
                <div className="grid gap-6">
                  {orals.map((r) => (
                    <OralCard key={r.id} record={r} />
                  ))}
                </div>
              </div>
            )}
            {pubs.length > 0 && (
              <div>
                <div className="mb-8 border-t border-ink pt-4">
                  <h2 className="font-display text-2xl font-medium tracking-tight">Bibliografía y textos</h2>
                </div>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                  {pubs.map((p) => (
                    <PublicationCard key={p.id} publication={p} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {person.collections.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">Colecciones asociadas</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {person.collections.map((c) => (
                <CollectionCard key={c.id} collection={c} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
