import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Container, PageHero } from "@/components/ui/Section";
import { PersonCard } from "@/components/cards";
import { EmptyState } from "@/components/ui/Meta";
import { personRoleLabel } from "@/lib/labels";
import type { Prisma, PersonRole } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artistas y actores",
  description: "Artistas, curadores, coleccionistas e investigadores del arte contemporáneo venezolano.",
};

export default async function PersonsPage({ searchParams }: { searchParams: { rol?: string; q?: string } }) {
  const rol = searchParams.rol && searchParams.rol in personRoleLabel ? (searchParams.rol as PersonRole) : undefined;
  const q = searchParams.q;

  const where: Prisma.PersonWhereInput = { status: "PUBLICADO" };
  if (rol) where.roles = { has: rol };
  if (q) where.name = { contains: q, mode: "insensitive" };

  const persons = await db.person.findMany({
    where,
    orderBy: [{ featured: "desc" }, { sortName: "asc" }],
    take: 80,
  });

  const tabs: { key?: string; label: string }[] = [
    { key: undefined, label: "Todos" },
    { key: "ARTISTA", label: "Artistas" },
    { key: "CURADOR", label: "Curadores" },
    { key: "COLECCIONISTA", label: "Coleccionistas" },
    { key: "INVESTIGADOR", label: "Investigadores" },
  ];

  return (
    <>
      <PageHero
        label="Actores del arte contemporáneo venezolano"
        title="Artistas y protagonistas"
        lead="Quienes hacen, piensan, reúnen y cuidan el arte contemporáneo de Venezuela: fichas documentadas y conectadas con obras, exposiciones, textos y memoria oral."
      >
        <div className="mt-10 flex flex-wrap items-center gap-2">
          {tabs.map((t) => {
            const active = rol === t.key || (!rol && !t.key);
            return (
              <Link
                key={t.label}
                href={t.key ? `/artistas?rol=${t.key}` : "/artistas"}
                className={`border px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
          <form method="get" className="ml-auto flex gap-2">
            {rol && <input type="hidden" name="rol" value={rol} />}
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Buscar por nombre…"
              className="input-editorial !w-56"
              aria-label="Buscar personas"
            />
          </form>
        </div>
      </PageHero>

      <Container className="py-12 lg:py-16">
        <p className="label-caps mb-8">{persons.length} registros</p>
        {persons.length === 0 ? (
          <EmptyState title="Sin resultados" hint="Pruebe con otro nombre u otro rol." />
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
            {persons.map((p) => (
              <PersonCard key={p.id} person={p} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
