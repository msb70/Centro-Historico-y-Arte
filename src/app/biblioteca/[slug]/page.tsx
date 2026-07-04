import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { PublicationCover } from "@/components/cards";
import { publicationTypeLabel } from "@/lib/labels";
import { dateSpan } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PublicationPage({ params }: { params: { slug: string } }) {
  const publication = await db.publication.findUnique({
    where: { slug: params.slug },
    include: {
      contributors: { include: { person: true } },
      exhibition: { include: { venue: true } },
      themes: true,
      media: true,
    },
  });

  if (!publication || publication.status !== "PUBLICADO") notFound();

  const roleGroups = new Map<string, { name: string; slug: string }[]>();
  for (const c of publication.contributors) {
    const label =
      c.role === "AUTOR" || c.role === "COAUTOR" ? "Autoría" : c.role === "EDITOR" ? "Edición" : "Colaboración";
    if (!roleGroups.has(label)) roleGroups.set(label, []);
    roleGroups.get(label)!.push(c.person);
  }

  const pdf = publication.media.find((m) => m.kind === "PDF");

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="grid gap-10 py-12 lg:grid-cols-[260px_1fr] lg:py-16">
          <PublicationCover
            slug={publication.slug}
            title={publication.title}
            palette={publication.palette}
            className="aspect-[5/7] w-full max-w-[260px] border border-line"
          />
          <div>
            <p className="label-caps">
              <Link href="/biblioteca" className="hover:text-accent-deep">Biblioteca</Link>
              {" / "}
              {publicationTypeLabel[publication.type]}
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-3xl font-medium tracking-tight lg:text-5xl">
              {publication.title}
            </h1>
            {publication.subtitle && (
              <p className="mt-2 font-display text-xl italic text-ink-soft">{publication.subtitle}</p>
            )}
            {Array.from(roleGroups.entries()).map(([label, persons]) => (
              <p key={label} className="mt-4 text-sm text-ink-soft">
                <span className="label-caps mr-2">{label}</span>
                {persons.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 && ", "}
                    <Link href={`/artistas/${p.slug}`} className="link-editorial">{p.name}</Link>
                  </span>
                ))}
              </p>
            ))}
            {pdf && (
              <a
                href={pdf.url}
                className="mt-8 inline-flex items-center gap-2 border border-ink bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-accent-deep hover:border-accent-deep"
              >
                Consultar PDF ↧
              </a>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            {publication.abstract && (
              <section>
                <h2 className="label-caps mb-4">Resumen</h2>
                <div className="prosa">{publication.abstract}</div>
              </section>
            )}
            {publication.exhibition && (
              <section className="mt-10 border border-line bg-paper-soft p-6">
                <p className="label-caps mb-2">Catálogo de la exposición</p>
                <Link
                  href={`/exposiciones/${publication.exhibition.slug}`}
                  className="font-display text-xl font-medium hover:text-accent-deep"
                >
                  {publication.exhibition.title}
                </Link>
                <p className="mt-1 text-sm text-ink-faint">
                  {[publication.exhibition.venue?.name, dateSpan(publication.exhibition.startDate, publication.exhibition.endDate)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </section>
            )}
          </div>
          <aside>
            <MetaList
              items={[
                { label: "Tipo", value: publicationTypeLabel[publication.type] },
                { label: "Año", value: publication.year },
                { label: "Editorial", value: publication.publisher },
                { label: "Ciudad", value: publication.city },
                { label: "ISBN", value: publication.isbn },
                { label: "Páginas", value: publication.pages },
                { label: "Idioma", value: publication.language === "es" ? "Español" : publication.language },
              ]}
            />
            {publication.themes.length > 0 && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Temas</h2>
                <ChipRow>
                  {publication.themes.map((t) => (
                    <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
                  ))}
                </ChipRow>
              </div>
            )}
          </aside>
        </div>
      </Container>
    </>
  );
}
