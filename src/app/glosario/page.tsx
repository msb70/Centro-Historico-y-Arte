import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Glosario",
  description: "Glosario de términos del arte contemporáneo para público no especializado.",
};

export default async function GlossaryPage() {
  const terms = await db.glossaryTerm.findMany({ orderBy: { term: "asc" } });

  return (
    <>
      <PageHero
        label="Para todos los públicos"
        title="Glosario"
        lead="Términos y conceptos del arte contemporáneo explicados con claridad, pensados para docentes, estudiantes y público general."
      />
      <Container className="py-12 lg:py-16">
        <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {terms.map((t) => (
            <div key={t.id} className="border-t border-line pt-4">
              <dt className="font-display text-xl font-medium">{t.term}</dt>
              <dd className="prosa mt-2 !text-[0.95rem]">{t.definition}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </>
  );
}
