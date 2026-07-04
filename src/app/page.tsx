import Link from "next/link";
import { db } from "@/lib/db";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Chip, ChipRow } from "@/components/ui/Chip";
import {
  ArtworkCard,
  PersonCard,
  ExhibitionCard,
  CollectionCard,
  PublicationCard,
  OralCard,
  DossierCard,
  ProgramCard,
} from "@/components/cards";
import { ArtworkVisual } from "@/components/visual/ArtworkVisual";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    artworkCount,
    artistCount,
    oralCount,
    exhibitionCount,
    featuredArtworks,
    featuredPersons,
    featuredExhibitions,
    featuredCollections,
    featuredPublications,
    featuredOral,
    featuredDossiers,
    featuredPrograms,
    themes,
    friezeworks,
  ] = await Promise.all([
    db.artwork.count({ where: { status: "PUBLICADO" } }),
    db.person.count({ where: { roles: { has: "ARTISTA" }, status: "PUBLICADO" } }),
    db.oralRecord.count({ where: { status: "PUBLICADO" } }),
    db.exhibition.count({ where: { status: "PUBLICADO" } }),
    db.artwork.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { contributors: { include: { person: true } } },
      take: 4,
    }),
    db.person.findMany({ where: { featured: true, status: "PUBLICADO" }, take: 4 }),
    db.exhibition.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { venue: true },
      orderBy: { startDate: "desc" },
      take: 3,
    }),
    db.collection.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { _count: { select: { artworks: true } } },
      take: 2,
    }),
    db.publication.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { contributors: { include: { person: true } } },
      take: 5,
    }),
    db.oralRecord.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { participants: { include: { person: true } } },
      take: 3,
    }),
    db.researchDossier.findMany({
      where: { status: "PUBLICADO", featured: true },
      include: { author: true },
      take: 2,
    }),
    db.educationalProgram.findMany({ where: { status: "PUBLICADO", featured: true }, take: 3 }),
    db.theme.findMany({ take: 14, orderBy: { name: "asc" } }),
    db.artwork.findMany({ where: { status: "PUBLICADO" }, take: 12, orderBy: { year: "asc" } }),
  ]);

  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="border-b border-ink">
        <Container className="py-16 lg:py-24">
          <p className="label-caps mb-6">Archivo · Investigación · Curaduría · Memoria oral · Educación</p>
          <h1 className="max-w-5xl font-display text-[2.6rem] font-medium leading-[1.05] tracking-tight lg:text-[4.6rem]">
            Centro de Historia y Conocimiento del Arte Contemporáneo{" "}
            <span className="text-accent">VZLA</span>
          </h1>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <p className="prosa max-w-xl !text-[1.15rem]">
              Un archivo vivo dedicado a preservar, relacionar y activar el
              conocimiento sobre el arte contemporáneo venezolano: obras,
              artistas, exposiciones, colecciones, publicaciones y la memoria
              hablada de quienes lo han hecho posible.
            </p>
            <div className="flex flex-col items-start gap-3">
              <Link
                href="/archivo"
                className="group inline-flex items-center gap-3 border border-ink bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-deep hover:border-accent-deep"
              >
                Explorar el archivo <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/palabra"
                className="group inline-flex items-center gap-3 border border-ink px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-paper-deep"
              >
                Archivo de la Palabra <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </Container>

        {/* Friso generativo */}
        <div className="grid grid-cols-6 border-t border-ink lg:grid-cols-12" aria-hidden="true">
          {friezeworks.map((a) => (
            <Link key={a.id} href={`/archivo/${a.slug}`} className="group relative block">
              <ArtworkVisual
                slug={a.slug}
                palette={a.palette}
                type={a.type}
                className="aspect-square w-full transition-opacity group-hover:opacity-80"
              />
            </Link>
          ))}
        </div>

        {/* Banda de cifras */}
        <div className="border-t border-ink bg-night text-paper">
          <Container className="grid grid-cols-2 divide-x divide-paper/15 lg:grid-cols-4">
            {[
              { n: artworkCount, l: "Obras documentadas" },
              { n: artistCount, l: "Artistas" },
              { n: oralCount, l: "Voces del archivo oral" },
              { n: exhibitionCount, l: "Exposiciones registradas" },
            ].map((s) => (
              <div key={s.l} className="px-6 py-7 first:pl-0">
                <p className="font-display text-4xl font-medium text-paper">{s.n}</p>
                <p className="label-caps mt-1 !text-paper/50">{s.l}</p>
              </div>
            ))}
          </Container>
        </div>
      </section>

      {/* ------------------------------------------------------- Obras */}
      <section className="py-16 lg:py-20">
        <Container>
          <SectionHeading label="Archivo digital curado" title="Obras destacadas" href="/archivo" />
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
            {featuredArtworks.map((a) => (
              <ArtworkCard key={a.id} artwork={a} />
            ))}
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- Palabra */}
      <section className="border-y border-ink bg-night py-16 text-paper lg:py-20">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-paper/30 pt-4">
            <div>
              <p className="label-caps mb-2 !text-paper/50">Memoria oral y documental</p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-paper lg:text-4xl">
                Archivo de la Palabra
              </h2>
            </div>
            <Link href="/palabra" className="label-caps !text-accent-wash hover:!text-paper">
              Escuchar el archivo →
            </Link>
          </div>
          <p className="mb-10 max-w-2xl text-[1.02rem] leading-[1.75] text-paper/70">
            Entrevistas, testimonios y conversaciones con artistas, curadores y
            coleccionistas: la historia del arte contada por sus protagonistas,
            transcrita, etiquetada y conectada con las obras.
          </p>
          <div className="grid gap-6 lg:grid-cols-3">
            {featuredOral.map((r) => (
              <OralCard key={r.id} record={r} />
            ))}
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- Artistas */}
      <section className="py-16 lg:py-20">
        <Container>
          <SectionHeading label="Actores" title="Artistas y protagonistas" href="/artistas" />
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
            {featuredPersons.map((p) => (
              <PersonCard key={p.id} person={p} />
            ))}
          </div>
        </Container>
      </section>

      {/* --------------------------------------- Exposiciones + Colecciones */}
      <section className="pb-16 lg:pb-20">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
            <div>
              <SectionHeading label="Historia expositiva" title="Exposiciones" href="/exposiciones" />
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {featuredExhibitions.map((e) => (
                  <ExhibitionCard key={e.id} exhibition={e} />
                ))}
              </div>
            </div>
            <div>
              <SectionHeading label="Repositorio" title="Colecciones" href="/colecciones" />
              <div className="grid gap-6">
                {featuredCollections.map((c) => (
                  <CollectionCard key={c.id} collection={c} />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- Temas */}
      <section className="border-y border-line bg-paper-soft py-16 lg:py-20">
        <Container>
          <SectionHeading label="Navegación temática" title="Explorar por temas y movimientos" href="/investigacion" hrefLabel="Ir a investigación" />
          <ChipRow>
            {themes.map((t) => (
              <Chip key={t.id} href={`/temas/${t.slug}`} tone={t.kind === "MOVIMIENTO" ? "accent" : "line"}>
                {t.name}
              </Chip>
            ))}
          </ChipRow>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {featuredDossiers.map((d) => (
              <DossierCard key={d.id} dossier={d} />
            ))}
          </div>
        </Container>
      </section>

      {/* --------------------------------------- Biblioteca + Educación */}
      <section className="py-16 lg:py-20">
        <Container>
          <SectionHeading label="Biblioteca" title="Publicaciones y libros" href="/biblioteca" />
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
            {featuredPublications.map((p) => (
              <PublicationCard key={p.id} publication={p} />
            ))}
          </div>

          <div className="mt-20">
            <SectionHeading label="Infraestructura educativa" title="Aprender con el archivo" href="/educacion" />
            <div className="grid gap-6 lg:grid-cols-3">
              {featuredPrograms.map((p) => (
                <ProgramCard key={p.id} program={p} />
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- Cierre */}
      <section className="border-t border-ink">
        <Container className="grid gap-10 py-16 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight lg:text-5xl">
              Un archivo que se piensa a sí mismo.
            </h2>
          </div>
          <div className="space-y-6">
            <p className="prosa">
              CHAC VZLA no es solo un repositorio: es una herramienta de
              investigación. Compare obras, recorra cronologías, siga las
              conexiones entre artistas, exposiciones y textos, o suba una
              imagen para encontrar relaciones visuales dentro del archivo.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/reconocimiento" className="border border-ink px-5 py-2.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper">
                Reconocimiento visual
              </Link>
              <Link href="/investigacion/cronologia" className="border border-ink px-5 py-2.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper">
                Cronología
              </Link>
              <Link href="/glosario" className="border border-ink px-5 py-2.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper">
                Glosario
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
