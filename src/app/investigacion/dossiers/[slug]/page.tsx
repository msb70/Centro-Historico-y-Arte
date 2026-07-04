import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { ArtworkCard, PersonCard, ExhibitionCard } from "@/components/cards";

export const dynamic = "force-dynamic";

export default async function DossierPage({ params }: { params: { slug: string } }) {
  const dossier = await db.researchDossier.findUnique({
    where: { slug: params.slug },
    include: {
      author: true,
      themes: true,
      artworks: {
        where: { status: "PUBLICADO" },
        include: { contributors: { include: { person: true } } },
      },
      persons: { where: { status: "PUBLICADO" } },
      exhibitions: { where: { status: "PUBLICADO" }, include: { venue: true } },
    },
  });

  if (!dossier || dossier.status !== "PUBLICADO") notFound();

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-12 lg:py-16">
          <p className="label-caps">
            <Link href="/investigacion" className="hover:text-accent-deep">Investigación</Link>
            {" / "}Dossier
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-6xl">
            {dossier.title}
          </h1>
          {dossier.author && (
            <p className="mt-4 text-sm text-ink-soft">
              <span className="label-caps mr-2">Investigación</span>
              <Link href={`/artistas/${dossier.author.slug}`} className="link-editorial">{dossier.author.name}</Link>
            </p>
          )}
          {dossier.themes.length > 0 && (
            <ChipRow className="mt-5">
              {dossier.themes.map((t) => (
                <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
              ))}
            </ChipRow>
          )}
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="mx-auto max-w-3xl">
          {dossier.summary && (
            <p className="prosa border-l-2 border-accent pl-6 font-display !text-[1.2rem] italic">{dossier.summary}</p>
          )}
          {dossier.body && (
            <div className="prosa mt-10 whitespace-pre-line">{dossier.body}</div>
          )}
        </div>

        {dossier.artworks.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Corpus del dossier</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras estudiadas</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {dossier.artworks.map((a) => (
                <ArtworkCard key={a.id} artwork={a} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-10">
          {dossier.persons.length > 0 && (
            <section>
              <div className="mb-8 border-t border-ink pt-4">
                <h2 className="font-display text-2xl font-medium tracking-tight">Actores estudiados</h2>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {dossier.persons.map((p) => (
                  <PersonCard key={p.id} person={p} />
                ))}
              </div>
            </section>
          )}
          {dossier.exhibitions.length > 0 && (
            <section>
              <div className="mb-8 border-t border-ink pt-4">
                <h2 className="font-display text-2xl font-medium tracking-tight">Exposiciones de referencia</h2>
              </div>
              <div className="grid gap-6">
                {dossier.exhibitions.map((e) => (
                  <ExhibitionCard key={e.id} exhibition={e} />
                ))}
              </div>
            </section>
          )}
        </div>
      </Container>
    </>
  );
}
