import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { ArtworkForm } from "../ArtworkForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar obra" };

export default async function EditArtworkPage({ params }: { params: { id: string } }) {
  const artwork = await db.artwork.findUnique({ where: { id: params.id } });
  if (!artwork) notFound();

  return (
    <Container className="py-12 lg:py-16">
      <p className="label-caps mb-2">
        <Link href="/admin" className="hover:text-accent-deep">Panel</Link> /{" "}
        <Link href="/admin/contenidos/obras" className="hover:text-accent-deep">Obras</Link> / Editar
      </p>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <h1 className="font-display text-4xl font-medium">{artwork.title}</h1>
        <Link href={`/archivo/${artwork.slug}`} className="label-caps !text-accent-deep hover:!text-accent">
          Ver ficha pública →
        </Link>
      </div>
      <ArtworkForm artwork={artwork} />
    </Container>
  );
}
