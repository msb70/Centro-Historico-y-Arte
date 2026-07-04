import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container, PageHero, SectionHeading } from "@/components/ui/Section";
import { ArtworkCard, PersonCard, ExhibitionCard, PublicationCard, OralCard } from "@/components/cards";
import { themeKindLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function ThemePage({ params }: { params: { slug: string } }) {
  const theme = await db.theme.findUnique({
    where: { slug: params.slug },
    include: {
      artworks: {
        where: { status: "PUBLICADO" },
        include: { contributors: { include: { person: true } } },
        take: 8,
      },
      persons: { where: { status: "PUBLICADO" }, take: 4 },
      exhibitions: { where: { status: "PUBLICADO" }, include: { venue: true }, take: 3 },
      publications: {
        where: { status: "PUBLICADO" },
        include: { contributors: { include: { person: true } } },
        take: 5,
      },
      oralRecords: {
        where: { status: "PUBLICADO" },
        include: { participants: { include: { person: true } } },
        take: 3,
      },
    },
  });

  if (!theme) notFound();

  return (
    <>
      <PageHero
        label={`Navegación temática · ${themeKindLabel[theme.kind]}`}
        title={theme.name}
        lead={theme.description ?? undefined}
      />
      <Container className="py-12 lg:py-16">
        {theme.artworks.length > 0 && (
          <section className="mb-16">
            <SectionHeading label="Archivo" title="Obras" />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {theme.artworks.map((a) => (
                <ArtworkCard key={a.id} artwork={a} />
              ))}
            </div>
          </section>
        )}
        {theme.persons.length > 0 && (
          <section className="mb-16">
            <SectionHeading label="Actores" title="Personas vinculadas" />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {theme.persons.map((p) => (
                <PersonCard key={p.id} person={p} />
              ))}
            </div>
          </section>
        )}
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-10">
          {theme.exhibitions.length > 0 && (
            <section>
              <SectionHeading label="Historia expositiva" title="Exposiciones" />
              <div className="grid gap-6">
                {theme.exhibitions.map((e) => (
                  <ExhibitionCard key={e.id} exhibition={e} />
                ))}
              </div>
            </section>
          )}
          {theme.oralRecords.length > 0 && (
            <section>
              <SectionHeading label="Memoria oral" title="En la Palabra" />
              <div className="grid gap-6">
                {theme.oralRecords.map((r) => (
                  <OralCard key={r.id} record={r} />
                ))}
              </div>
            </section>
          )}
        </div>
        {theme.publications.length > 0 && (
          <section className="mt-16">
            <SectionHeading label="Biblioteca" title="Lecturas" />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-5 lg:gap-8">
              {theme.publications.map((p) => (
                <PublicationCard key={p.id} publication={p} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
