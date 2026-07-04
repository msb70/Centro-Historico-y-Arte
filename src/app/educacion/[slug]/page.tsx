import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { ArtworkCard, OralCard, PublicationCard } from "@/components/cards";
import { programTypeLabel, programLevelLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function ProgramPage({ params }: { params: { slug: string } }) {
  const program = await db.educationalProgram.findUnique({
    where: { slug: params.slug },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          artworks: { include: { contributors: { include: { person: true } } } },
          oralRecords: { include: { participants: { include: { person: true } } } },
          publications: { include: { contributors: { include: { person: true } } } },
        },
      },
    },
  });

  if (!program || program.status !== "PUBLICADO") notFound();

  return (
    <>
      <div className="border-b border-line bg-paper-soft">
        <Container className="py-12 lg:py-16">
          <p className="label-caps">
            <Link href="/educacion" className="hover:text-accent-deep">Educación</Link>
            {" / "}
            {programTypeLabel[program.type]}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium tracking-tight lg:text-6xl">
            {program.title}
          </h1>
          {program.description && <p className="prosa mt-6 max-w-2xl">{program.description}</p>}
          <div className="mt-8 max-w-md">
            <MetaList
              items={[
                { label: "Formato", value: programTypeLabel[program.type] },
                { label: "Nivel", value: programLevelLabel[program.level] },
                { label: "Dirigido a", value: program.audience },
                { label: "Duración", value: program.duration },
                { label: "Módulos", value: program.modules.length },
              ]}
            />
          </div>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-10">Itinerario de aprendizaje</p>
        <ol className="space-y-14">
          {program.modules.map((m, i) => (
            <li key={m.id} className="grid gap-6 border-t border-ink pt-6 lg:grid-cols-[8rem_1fr]">
              <p className="font-display text-5xl font-light text-accent-deep">{String(i + 1).padStart(2, "0")}</p>
              <div>
                <h2 className="font-display text-2xl font-medium">{m.title}</h2>
                {m.description && <p className="prosa mt-3 max-w-2xl">{m.description}</p>}

                {m.artworks.length > 0 && (
                  <div className="mt-8">
                    <p className="label-caps mb-4">Obras del módulo</p>
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                      {m.artworks.map((a) => (
                        <ArtworkCard key={a.id} artwork={a} />
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-8 grid gap-8 lg:grid-cols-2">
                  {m.oralRecords.length > 0 && (
                    <div>
                      <p className="label-caps mb-4">Escuchas</p>
                      <div className="grid gap-4">
                        {m.oralRecords.map((r) => (
                          <OralCard key={r.id} record={r} />
                        ))}
                      </div>
                    </div>
                  )}
                  {m.publications.length > 0 && (
                    <div>
                      <p className="label-caps mb-4">Lecturas</p>
                      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                        {m.publications.map((p) => (
                          <PublicationCard key={p.id} publication={p} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
