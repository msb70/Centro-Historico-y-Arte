import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { ArtworkCard } from "@/components/cards";
import { collectionTypeLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const collection = await db.collection.findUnique({
    where: { slug: params.slug },
    include: {
      institution: true,
      collector: true,
      artworks: {
        include: { artwork: { include: { contributors: { include: { person: true } } } } },
      },
    },
  });

  if (!collection || collection.status !== "PUBLICADO") notFound();

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-12 lg:py-16">
          <p className="label-caps">
            <Link href="/colecciones" className="hover:text-accent-deep">Colecciones</Link>
            {" / "}
            {collectionTypeLabel[collection.type]}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-6xl">
            {collection.name}
          </h1>
          {collection.focus && <p className="prosa mt-6 max-w-2xl">{collection.focus}</p>}
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            {collection.description && (
              <section>
                <h2 className="label-caps mb-4">Sobre la colección</h2>
                <div className="prosa">{collection.description}</div>
              </section>
            )}
          </div>
          <aside>
            <MetaList
              items={[
                { label: "Tipo", value: collectionTypeLabel[collection.type] },
                { label: "Institución", value: collection.institution?.name },
                {
                  label: "Coleccionista",
                  value: collection.collector ? (
                    <Link href={`/artistas/${collection.collector.slug}`} className="link-editorial">
                      {collection.collector.name}
                    </Link>
                  ) : undefined,
                },
                { label: "Obras documentadas", value: collection.artworks.length },
              ]}
            />
          </aside>
        </div>

        {collection.artworks.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras de la colección</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {collection.artworks.map((ca) => (
                <div key={ca.artworkId}>
                  <ArtworkCard artwork={ca.artwork} />
                  {ca.acquisitionYear && (
                    <p className="mt-1 font-mono text-xs text-ink-faint">Ingreso: {ca.acquisitionYear}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
