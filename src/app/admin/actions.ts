"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

// ------------------------------------------------------------------ sesión

export async function login(formData: FormData) {
  const password = formData.get("password");
  const next = (formData.get("next") as string) || "/admin";
  if (typeof password !== "string" || password !== process.env.ADMIN_PASSWORD) {
    redirect("/admin/login?error=1");
  }
  await createSession("ADMIN");
  redirect(next);
}

export async function logout() {
  destroySession();
  redirect("/");
}

// ------------------------------------------------- entidades administrables

export type AdminEntity =
  | "obras"
  | "personas"
  | "exposiciones"
  | "colecciones"
  | "publicaciones"
  | "palabra"
  | "educacion"
  | "dossiers";

function delegate(entity: AdminEntity) {
  switch (entity) {
    case "obras": return db.artwork;
    case "personas": return db.person;
    case "exposiciones": return db.exhibition;
    case "colecciones": return db.collection;
    case "publicaciones": return db.publication;
    case "palabra": return db.oralRecord;
    case "educacion": return db.educationalProgram;
    case "dossiers": return db.researchDossier;
  }
}

export async function setStatus(entity: AdminEntity, id: string, status: "BORRADOR" | "REVISION" | "PUBLICADO") {
  // @ts-expect-error — delegates comparten la forma update({where:{id},data})
  await delegate(entity).update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function toggleFeatured(entity: AdminEntity, id: string, featured: boolean) {
  // @ts-expect-error — delegates comparten la forma update({where:{id},data})
  await delegate(entity).update({ where: { id }, data: { featured } });
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ obras

export async function saveArtwork(formData: FormData) {
  const id = formData.get("id") as string | null;
  const num = (k: string) => {
    const v = formData.get(k);
    if (typeof v !== "string" || v.trim() === "") return null;
    const n = parseInt(v, 10);
    return isNaN(n) ? null : n;
  };
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };

  const data = {
    title: (str("title") ?? "Sin título") as string,
    subtitle: str("subtitle"),
    type: (str("type") ?? "PINTURA") as never,
    year: num("year"),
    yearEnd: num("yearEnd"),
    technique: str("technique"),
    materials: str("materials"),
    dimensions: str("dimensions"),
    support: str("support"),
    location: str("location"),
    credits: str("credits"),
    source: str("source"),
    rights: str("rights"),
    description: str("description"),
    summary: str("summary"),
    curatorialText: str("curatorialText"),
    historicalContext: str("historicalContext"),
    bibliographyNote: str("bibliographyNote"),
    status: (str("status") ?? "BORRADOR") as never,
    featured: formData.get("featured") === "on",
    palette: (str("palette") ?? "")
      .split(",")
      .map((c) => c.trim())
      .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c)),
  };

  if (id) {
    await db.artwork.update({ where: { id }, data });
  } else {
    const base = data.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60);
    const slug = `${base}-${Date.now().toString(36)}`;
    await db.artwork.create({ data: { ...data, slug } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/contenidos/obras");
}
