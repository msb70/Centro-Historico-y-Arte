import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero, SectionHeading } from "@/components/ui/Section";
import { ProgramCard } from "@/components/cards";
import { programTypeLabel } from "@/lib/labels";
import type { ProgramType } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Educación",
  description: "Programas de formación, talleres, seminarios y recursos pedagógicos a partir del archivo.",
};

export default async function EducationPage({ searchParams }: { searchParams: { tipo?: string } }) {
  const tipo = searchParams.tipo && searchParams.tipo in programTypeLabel ? (searchParams.tipo as ProgramType) : undefined;

  const programs = await db.educationalProgram.findMany({
    where: { status: "PUBLICADO", ...(tipo ? { type: tipo } : {}) },
    orderBy: [{ featured: "desc" }, { title: "asc" }],
  });

  const levels = ["INTRODUCTORIO", "INTERMEDIO", "AVANZADO"] as const;
  const levelNames = { INTRODUCTORIO: "Introductorio", INTERMEDIO: "Intermedio", AVANZADO: "Avanzado" };

  return (
    <>
      <PageHero
        label="Infraestructura educativa"
        title="Aprender con el archivo"
        lead="El archivo como recurso pedagógico vivo: talleres, seminarios, diplomados, cápsulas temáticas y recorridos de aprendizaje que activan las obras, los textos y la memoria oral."
      >
        <div className="mt-10 flex flex-wrap gap-2">
          <Link
            href="/educacion"
            className={`border px-4 py-2 text-sm font-medium transition-colors ${!tipo ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink"}`}
          >
            Todos
          </Link>
          {Object.entries(programTypeLabel).map(([k, v]) => (
            <Link
              key={k}
              href={`/educacion?tipo=${k}`}
              className={`border px-4 py-2 text-sm font-medium transition-colors ${tipo === k ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink"}`}
            >
              {v}
            </Link>
          ))}
        </div>
      </PageHero>

      <Container className="py-12 lg:py-16">
        {levels.map((level) => {
          const list = programs.filter((p) => p.level === level);
          if (list.length === 0) return null;
          return (
            <section key={level} className="mb-14">
              <SectionHeading label="Nivel" title={levelNames[level]} />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <ProgramCard key={p.id} program={p} />
                ))}
              </div>
            </section>
          );
        })}
      </Container>
    </>
  );
}
