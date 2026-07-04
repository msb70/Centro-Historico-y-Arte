import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { ArtworkForm } from "../ArtworkForm";

export const metadata = { title: "Nueva obra" };

export default function NewArtworkPage() {
  return (
    <Container className="py-12 lg:py-16">
      <p className="label-caps mb-2">
        <Link href="/admin" className="hover:text-accent-deep">Panel</Link> /{" "}
        <Link href="/admin/contenidos/obras" className="hover:text-accent-deep">Obras</Link> / Nueva
      </p>
      <h1 className="mb-10 border-b border-ink pb-6 font-display text-4xl font-medium">Registrar nueva obra</h1>
      <ArtworkForm />
    </Container>
  );
}
