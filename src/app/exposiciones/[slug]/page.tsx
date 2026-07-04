import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { ArtworkCard, PublicationCard, OralCard } from "@/components/cards";
import { exhibitionTypeLabel, exhibitionRoleLabel } from "@/lib/labels";
import { dateSpan, exhibitionState } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ExhibitionPage({ params }: { params: { slug: string } }) {
  const exhibition = await db.exhibition.findUnique({
    where: { slug: params.slug },
    include: {
      venue: true,
      place: true,
      themes: true,
      participants: { include: { person: true } },
      artworks: {
        include: { artwork: { include: { contributors: { include: { person: true } } } } },
        orderBy: { order: "asc" },
      },
      publications: { include: { contributors: { include: { person: true } } } },
      oralMentions: { include: { oralRecord: { include: { participants: { include: { person: true } } } } } },
    },
  });

  if (!exhibition || exhibition.status !== "PUBLICADO") notFound();

  const curators = exhibition.participants.filter((p) => p.role === "CURADOR" || p.role === "CO_CURADOR");
  const artists = exhibition.participants.filter((p) => p.role === "ARTISTA");
  const state = exhibitionState(exhibition.startDate, exhibition.endDate);

  // Agrupar obras por sección curatorial
  const sections = new Map<string, typeof exhibition.artworks>();
  for (const ea of exhibition.artworks) {
    const key = ea.section ?? "";
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key)!.push(ea);
  }

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-12 lg:py-16">
          <p className="label-caps">
            <Link href="/exposiciones" className="hover:text-accent-deep">Exposiciones</Link>
            {" / "}
            {exhibitionTypeLabel[exhibition.type]} ·{" "}
            <span className={state === "vigente" ? "text-accent-deep" : ""}>{state}</span>
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-6xl">
            {exhibition.title}
          </h1>
          {exhibition.subtitle && (
            <p className="mt-3 font-display text-xl italic text-ink-soft">{exhibition.subtitle}</p>
          )}
          <p className="mt-5 text-lg text-ink-soft">
            {[exhibition.venue?.name, exhibition.venue?.city].filter(Boolean).join(", ")}
          </p>
          <p className="mt-1 font-mono text-sm text-ink-faint">{dateSpan(exhibition.startDate, exhibition.endDate)}</p>
          {curators.length > 0 && (
            <p className="mt-4 text-sm text-ink-soft">
              <span className="label-caps mr-2">Curaduría</span>
              {curators.map((c, i) => (
                <span key={c.personId}>
                  {i > 0 && ", "}
                  <Link href={`/artistas/${c.person.slug}`} className="link-editorial">{c.person.name}</Link>
                </span>
              ))}
            </p>
          )}
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div className="space-y-10">
            {exhibition.description && (
              <section>
                <h2 className="label-caps mb-4">Sobre la exposición</h2>
                <div className="prosa">{exhibition.description}</div>
              </section>
            )}
            {exhibition.curatorialText && (
              <section className="border-l-2 border-accent pl-6">
                <h2 className="label-caps mb-4">Texto curatorial</h2>
                <div className="prosa font-display text-[1.1rem] italic">{exhibition.curatorialText}</div>
              </section>
            )}
          </div>
          <aside>
            <MetaList
              items={[
                { label: "Tipo", value: exhibitionTypeLabel[exhibition.type] },
                { label: "Sede", value: exhibition.venue?.name },
                { label: "Ciudad", value: exhibition.venue?.city ?? exhibition.place?.city },
                { label: "Fechas", value: dateSpan(exhibition.startDate, exhibition.endDate) },
                { label: "Obras en sala", value: exhibition.artworks.length || undefined },
                {
                  label: "Artistas",
                  value:
                    artists.length > 0 ? (
                      <span>
                        {artists.map((a, i) => (
                          <span key={a.personId}>
                            {i > 0 && ", "}
                            <Link href={`/artistas/${a.person.slug}`} className="link-editorial">
                              {a.person.name}
                            </Link>
                          </span>
                        ))}
                      </span>
                    ) : undefined,
                },
              ]}
            />
            {exhibition.themes.length > 0 && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Temas</h2>
                <ChipRow>
                  {exhibition.themes.map((t) => (
                    <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
                  ))}
                </ChipRow>
              </div>
            )}
          </aside>
        </div>

        {exhibition.artworks.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Recorrido</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras en la exposición</h2>
            </div>
            {Array.from(sections.entries()).map(([section, works]) => (
              <div key={section || "general"} className="mb-12">
                {section && <h3 className="label-caps mb-5 !text-accent-deep">{section}</h3>}
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
                  {works.map((ea) => (
                    <ArtworkCard key={ea.artworkId} artwork={ea.artwork} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {exhibition.publications.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">Catálogos y publicaciones</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-5 lg:gap-8">
              {exhibition.publications.map((p) => (
                <PublicationCard key={p.id} publication={p} />
              ))}
            </div>
          </section>
        )}

        {exhibition.oralMentions.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Archivo de la Palabra</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Esta exposición, contada</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {exhibition.oralMentions.map((m) => (
                <OralCard key={m.oralRecordId} record={m.oralRecord} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
