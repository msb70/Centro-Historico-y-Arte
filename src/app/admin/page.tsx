import Link from "next/link";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { logout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel de administración" };

const ENTITIES = [
  { key: "obras", label: "Obras" },
  { key: "personas", label: "Personas" },
  { key: "exposiciones", label: "Exposiciones" },
  { key: "colecciones", label: "Colecciones" },
  { key: "publicaciones", label: "Publicaciones" },
  { key: "palabra", label: "Archivo de la Palabra" },
  { key: "educacion", label: "Programas educativos" },
  { key: "dossiers", label: "Dossiers" },
];

export default async function AdminPage() {
  const [obras, personas, expos, cols, pubs, orals, edu, doss, borradores] = await Promise.all([
    db.artwork.count(),
    db.person.count(),
    db.exhibition.count(),
    db.collection.count(),
    db.publication.count(),
    db.oralRecord.count(),
    db.educationalProgram.count(),
    db.researchDossier.count(),
    db.artwork.count({ where: { status: { not: "PUBLICADO" } } }),
  ]);
  const counts: Record<string, number> = {
    obras, personas, exposiciones: expos, colecciones: cols,
    publicaciones: pubs, palabra: orals, educacion: edu, dossiers: doss,
  };

  return (
    <Container className="py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <div>
          <p className="label-caps mb-2">Panel interno · CMS</p>
          <h1 className="font-display text-4xl font-medium">Administración del archivo</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/obras/nueva" className="border border-ink bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-accent-deep hover:border-accent-deep">
            + Nueva obra
          </Link>
          <form action={logout}>
            <button className="border border-line px-5 py-2.5 text-sm font-medium text-ink-soft hover:border-ink">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>

      {borradores > 0 && (
        <p className="mt-6 border border-accent/40 bg-accent-wash px-4 py-3 text-sm text-accent-deep">
          {borradores} obra{borradores === 1 ? "" : "s"} pendiente{borradores === 1 ? "" : "s"} de publicación.
        </p>
      )}

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {ENTITIES.map((e) => (
          <Link
            key={e.key}
            href={`/admin/contenidos/${e.key}`}
            className="card-hover group border border-line p-6"
          >
            <p className="font-display text-4xl font-medium text-accent-deep">{counts[e.key]}</p>
            <p className="mt-2 font-display text-lg font-medium group-hover:text-accent-deep">{e.label}</p>
            <p className="label-caps mt-1">Gestionar →</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 border border-line bg-paper-soft p-6 text-sm leading-relaxed text-ink-soft">
        <p className="label-caps mb-2">Roles</p>
        El MVP opera con credencial única de administración. La tabla <code className="font-mono text-xs">User</code>{" "}
        ya contempla roles ADMIN / EDITOR / INVESTIGADOR para la fase de autenticación por usuario.
      </div>
    </Container>
  );
}
