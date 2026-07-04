import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { ArtworkVisual } from "@/components/visual/ArtworkVisual";
import { ArtworkCard, OralCard } from "@/components/cards";
import { artworkTypeLabel, relationTypeLabel, statusLabel } from "@/lib/labels";
import { yearRange, dateSpan } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ArtworkPage({ params }: { params: { slug: string } }) {
  const artwork = await db.artwork.findUnique({
    where: { slug: params.slug },
    include: {
      contributors: { include: { person: true } },
      institution: true,
      themes: true,
      tags: true,
      media: { orderBy: { order: "asc" } },
      exhibitions: { include: { exhibition: { include: { venue: true } } } },
      collections: { include: { collection: true } },
      oralMentions: { include: { oralRecord: { include: { participants: { include: { person: true } } } } } },
      relationsFrom: { include: { to: { include: { contributors: { include: { person: true } } } } } },
      relationsTo: { include: { from: { include: { contributors: { include: { person: true } } } } } },
      dossiers: true,
    },
  });

  if (!artwork || artwork.status !== "PUBLICADO") notFound();

  const authors = artwork.contributors.filter((c) => c.role === "AUTOR" || c.role === "COAUTOR");
  const related = [
    ...artwork.relationsFrom.map((r) => ({ rel: relationTypeLabel[r.type], art: r.to })),
    ...artwork.relationsTo.map((r) => ({ rel: relationTypeLabel[r.type], art: r.from })),
  ];
  const image = artwork.media.find((m) => m.kind === "IMAGEN");

  return (
    <>
      {/* Cabecera de ficha */}
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-10 lg:py-14">
          <p className="label-caps">
            <Link href="/archivo" className="hover:text-accent-deep">Archivo</Link>
            {" / "}
            {artworkTypeLabel[artwork.type]}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-5xl">
            {artwork.title}
          </h1>
          {artwork.subtitle && <p className="mt-2 font-display text-xl italic text-ink-soft">{artwork.subtitle}</p>}
          <p className="mt-4 text-lg text-ink-soft">
            {authors.map((c, i) => (
              <span key={c.personId}>
                {i > 0 && ", "}
                <Link href={`/artistas/${c.person.slug}`} className="link-editorial">
                  {c.person.name}
                </Link>
              </span>
            ))}
            {authors.length > 0 && " · "}
            {yearRange(artwork.year, artwork.yearEnd)}
          </p>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          {/* Columna visual */}
          <div>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.caption ?? artwork.title} className="w-full border border-line" />
            ) : (
              <ArtworkVisual
                slug={artwork.slug}
                palette={artwork.palette}
                type={artwork.type}
                title={artwork.title}
                className="aspect-square w-full border border-line"
              />
            )}
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="text-xs text-ink-faint">
                {image
                  ? image.credit ?? "Registro fotográfico del archivo"
                  : "Representación visual abstracta generada a partir de la paleta cromática documentada de la obra."}
              </p>
              {artwork.palette.length > 0 && (
                <div className="flex shrink-0 gap-1" aria-label="Paleta cromática documentada">
                  {artwork.palette.map((c) => (
                    <span key={c} className="h-4 w-4 border border-line" style={{ backgroundColor: c }} title={c} />
                  ))}
                </div>
              )}
            </div>

            {artwork.description && (
              <section className="mt-10">
                <h2 className="label-caps mb-4">Descripción</h2>
                <div className="prosa">{artwork.description}</div>
              </section>
            )}
            {artwork.curatorialText && (
              <section className="mt-10 border-l-2 border-accent pl-6">
                <h2 className="label-caps mb-4">Texto curatorial</h2>
                <div className="prosa font-display text-[1.1rem] italic">{artwork.curatorialText}</div>
              </section>
            )}
            {artwork.historicalContext && (
              <section className="mt-10">
                <h2 className="label-caps mb-4">Contexto histórico</h2>
                <div className="prosa">{artwork.historicalContext}</div>
              </section>
            )}
          </div>

          {/* Columna documental */}
          <aside>
            <MetaList
              items={[
                { label: "Tipo", value: artworkTypeLabel[artwork.type] },
                { label: "Año", value: yearRange(artwork.year, artwork.yearEnd) },
                { label: "Técnica", value: artwork.technique },
                { label: "Materiales", value: artwork.materials },
                { label: "Dimensiones", value: artwork.dimensions },
                { label: "Soporte", value: artwork.support },
                { label: "Edición", value: artwork.edition },
                { label: "Ubicación", value: artwork.location },
                {
                  label: "Institución",
                  value: artwork.institution ? artwork.institution.name : undefined,
                },
                { label: "Créditos", value: artwork.credits },
                { label: "Fuente", value: artwork.source },
                { label: "Derechos", value: artwork.rights },
                { label: "Estado", value: statusLabel[artwork.status] },
              ]}
            />

            {(artwork.themes.length > 0 || artwork.tags.length > 0) && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Temas y palabras clave</h2>
                <ChipRow>
                  {artwork.themes.map((t) => (
                    <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
                  ))}
                  {artwork.tags.map((t) => (
                    <Chip key={t.id}>{t.name}</Chip>
                  ))}
                </ChipRow>
              </div>
            )}

            {artwork.exhibitions.length > 0 && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Historia expositiva</h2>
                <ul className="divide-y divide-line border-y border-line">
                  {artwork.exhibitions.map(({ exhibition, section }) => (
                    <li key={exhibition.id} className="py-3">
                      <Link href={`/exposiciones/${exhibition.slug}`} className="font-display text-base font-medium hover:text-accent-deep">
                        {exhibition.title}
                      </Link>
                      <p className="text-xs text-ink-faint">
                        {[exhibition.venue?.name, dateSpan(exhibition.startDate, exhibition.endDate), section]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {artwork.collections.length > 0 && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Presente en colecciones</h2>
                <ul className="divide-y divide-line border-y border-line">
                  {artwork.collections.map(({ collection, note }) => (
                    <li key={collection.id} className="py-3">
                      <Link href={`/colecciones/${collection.slug}`} className="font-display text-base font-medium hover:text-accent-deep">
                        {collection.name}
                      </Link>
                      {note && <p className="text-xs text-ink-faint">{note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {artwork.bibliographyNote && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Bibliografía</h2>
                <p className="text-sm leading-relaxed text-ink-soft">{artwork.bibliographyNote}</p>
              </div>
            )}

            {artwork.dossiers.length > 0 && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">En dossiers de investigación</h2>
                <ul className="space-y-2">
                  {artwork.dossiers.map((d) => (
                    <li key={d.id}>
                      <Link href={`/investigacion/dossiers/${d.slug}`} className="link-editorial text-sm">
                        {d.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {/* La obra en el archivo oral */}
        {artwork.oralMentions.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Archivo de la Palabra</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Esta obra, contada</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {artwork.oralMentions.map((m) => (
                <div key={m.oralRecordId}>
                  <OralCard record={m.oralRecord} />
                  {m.quote && (
                    <blockquote className="mt-3 border-l-2 border-accent pl-4 font-display text-sm italic text-ink-soft">
                      «{m.quote}»
                      {m.timestamp && <span className="ml-2 font-mono text-xs not-italic text-ink-faint">{m.timestamp}</span>}
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Relaciones */}
        {related.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Inteligencia relacional</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras relacionadas</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {related.map(({ rel, art }) => (
                <div key={art.id}>
                  <ArtworkCard artwork={art} />
                  <p className="label-caps mt-2 !text-accent-deep">{rel}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
