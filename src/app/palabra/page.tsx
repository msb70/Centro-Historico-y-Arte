import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { OralCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { oralTypeLabel } from "@/lib/labels";
import type { Prisma, OralRecordType, MediaFormat } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Archivo de la Palabra",
  description:
    "Memoria oral del arte contemporáneo venezolano: entrevistas, testimonios, conversatorios y conferencias con transcripciones consultables.",
};

export default async function OralArchivePage({
  searchParams,
}: {
  searchParams: { q?: string; tipo?: string; formato?: string };
}) {
  const { q, tipo, formato } = searchParams;

  const where: Prisma.OralRecordWhereInput = { status: "PUBLICADO" };
  if (tipo && tipo in oralTypeLabel) where.type = tipo as OralRecordType;
  if (formato === "AUDIO" || formato === "VIDEO") where.format = formato as MediaFormat;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { transcript: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { participants: { some: { person: { name: { contains: q, mode: "insensitive" } } } } },
    ];
  }

  const records = await db.oralRecord.findMany({
    where,
    include: { participants: { include: { person: true } } },
    orderBy: [{ featured: "desc" }, { recordedAt: "desc" }],
    take: 40,
  });

  return (
    <div className="bg-night text-paper">
      <div className="border-b border-paper/15">
        <Container className="py-14 lg:py-20">
          <p className="label-caps mb-4 !text-paper/50">Memoria oral y documental</p>
          <h1 className="max-w-4xl font-display text-4xl font-medium tracking-tight text-paper lg:text-6xl">
            Archivo de la Palabra
          </h1>
          <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.75] text-paper/70">
            La historia del arte contemporáneo venezolano contada en primera
            persona. Cada registro está transcrito, etiquetado y conectado con
            las obras, exposiciones y personas que menciona. La búsqueda
            también lee dentro de las transcripciones.
          </p>

          <form className="mt-10 grid gap-3 md:grid-cols-[2fr_1fr_1fr_auto]" method="get">
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Buscar en títulos y transcripciones…"
              className="w-full border border-paper/25 bg-transparent px-3 py-2 text-sm text-paper placeholder:text-paper/40 focus:border-paper focus:outline-none"
              aria-label="Buscar en el archivo oral"
            />
            <select
              name="tipo"
              defaultValue={tipo ?? ""}
              className="border border-paper/25 bg-night px-3 py-2 text-sm text-paper focus:border-paper focus:outline-none"
              aria-label="Tipo de registro"
            >
              <option value="">Todos los tipos</option>
              {Object.entries(oralTypeLabel).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              name="formato"
              defaultValue={formato ?? ""}
              className="border border-paper/25 bg-night px-3 py-2 text-sm text-paper focus:border-paper focus:outline-none"
              aria-label="Formato"
            >
              <option value="">Audio y video</option>
              <option value="AUDIO">Solo audio</option>
              <option value="VIDEO">Solo video</option>
            </select>
            <button className="border border-accent bg-accent px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-deep">
              Buscar
            </button>
          </form>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8 !text-paper/50">{records.length} registros</p>
        {records.length === 0 ? (
          <div className="border border-dashed border-paper/25 px-8 py-16 text-center">
            <p className="font-display text-xl text-paper/70">Ningún registro coincide con la búsqueda</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {records.map((r) => (
              <OralCard key={r.id} record={r} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
