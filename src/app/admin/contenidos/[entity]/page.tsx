import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { setStatus, toggleFeatured, type AdminEntity } from "../../actions";
import { statusLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

const CONFIG: Record<string, { label: string; nameField: string }> = {
  obras: { label: "Obras", nameField: "title" },
  personas: { label: "Personas", nameField: "name" },
  exposiciones: { label: "Exposiciones", nameField: "title" },
  colecciones: { label: "Colecciones", nameField: "name" },
  publicaciones: { label: "Publicaciones", nameField: "title" },
  palabra: { label: "Archivo de la Palabra", nameField: "title" },
  educacion: { label: "Programas educativos", nameField: "title" },
  dossiers: { label: "Dossiers", nameField: "title" },
};

async function fetchRows(entity: AdminEntity, q?: string) {
  const nameField = CONFIG[entity].nameField;
  const where = q ? { [nameField]: { contains: q, mode: "insensitive" } } : {};
  const args = { where, orderBy: { updatedAt: "desc" }, take: 100 } as never;
  switch (entity) {
    case "obras": return db.artwork.findMany(args);
    case "personas": return db.person.findMany(args);
    case "exposiciones": return db.exhibition.findMany(args);
    case "colecciones": return db.collection.findMany(args);
    case "publicaciones": return db.publication.findMany(args);
    case "palabra": return db.oralRecord.findMany(args);
    case "educacion": return db.educationalProgram.findMany(args);
    case "dossiers": return db.researchDossier.findMany(args);
  }
}

export default async function AdminEntityPage({
  params,
  searchParams,
}: {
  params: { entity: string };
  searchParams: { q?: string };
}) {
  const entity = params.entity as AdminEntity;
  const config = CONFIG[entity];
  if (!config) notFound();

  const rows = (await fetchRows(entity, searchParams.q)) as unknown as {
    id: string;
    slug: string;
    status: string;
    featured: boolean;
    updatedAt: Date;
    [key: string]: unknown;
  }[];

  return (
    <Container className="py-12 lg:py-16">
      <p className="label-caps mb-2">
        <Link href="/admin" className="hover:text-accent-deep">Panel</Link> / Contenidos
      </p>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <h1 className="font-display text-4xl font-medium">{config.label}</h1>
        <div className="flex items-center gap-3">
          <form method="get" className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Buscar…"
              className="input-editorial !w-56"
            />
          </form>
          {entity === "obras" && (
            <Link href="/admin/obras/nueva" className="border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-accent-deep">
              + Nueva
            </Link>
          )}
        </div>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-ink text-left">
              <th className="label-caps py-3 pr-4 font-normal">Título</th>
              <th className="label-caps py-3 pr-4 font-normal">Estado</th>
              <th className="label-caps py-3 pr-4 font-normal">Destacado</th>
              <th className="label-caps py-3 pr-4 font-normal">Actualizado</th>
              <th className="label-caps py-3 font-normal">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const name = String(r[config.nameField] ?? "—");
              return (
                <tr key={r.id}>
                  <td className="py-3 pr-4">
                    <p className="font-display text-base font-medium">{name}</p>
                    <p className="font-mono text-xs text-ink-faint">{r.slug}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-1 font-mono text-[0.65rem] uppercase tracking-label ${
                        r.status === "PUBLICADO"
                          ? "bg-ink text-paper"
                          : r.status === "REVISION"
                          ? "bg-accent-wash text-accent-deep"
                          : "bg-paper-deep text-ink-soft"
                      }`}
                    >
                      {statusLabel[r.status]}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <form
                      action={async () => {
                        "use server";
                        await toggleFeatured(entity, r.id, !r.featured);
                      }}
                    >
                      <button
                        className={`border px-2 py-1 font-mono text-[0.65rem] uppercase tracking-label transition-colors ${
                          r.featured ? "border-accent bg-accent text-paper" : "border-line text-ink-faint hover:border-ink"
                        }`}
                        title="Alternar destacado en portada"
                      >
                        {r.featured ? "En portada" : "Destacar"}
                      </button>
                    </form>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-ink-faint">
                    {new Intl.DateTimeFormat("es-VE", { dateStyle: "medium" }).format(r.updatedAt)}
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      {r.status !== "PUBLICADO" ? (
                        <form
                          action={async () => {
                            "use server";
                            await setStatus(entity, r.id, "PUBLICADO");
                          }}
                        >
                          <button className="border border-ink px-3 py-1 text-xs font-medium hover:bg-ink hover:text-paper">
                            Publicar
                          </button>
                        </form>
                      ) : (
                        <form
                          action={async () => {
                            "use server";
                            await setStatus(entity, r.id, "BORRADOR");
                          }}
                        >
                          <button className="border border-line px-3 py-1 text-xs font-medium text-ink-soft hover:border-ink">
                            Despublicar
                          </button>
                        </form>
                      )}
                      {entity === "obras" && (
                        <Link href={`/admin/obras/${r.id}`} className="border border-line px-3 py-1 text-xs font-medium text-ink-soft hover:border-ink">
                          Editar
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
