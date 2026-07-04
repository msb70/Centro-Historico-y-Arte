"use server";

import { db } from "@/lib/db";
import { paletteDistance, describeColor } from "@/lib/palette";

export type RecognitionResult = {
  colorNames: string[];
  matches: {
    slug: string;
    title: string;
    type: string;
    year: number | null;
    palette: string[];
    authors: string;
    affinity: number; // 0-100
  }[];
  hypotheses: {
    types: string[];
    techniques: string[];
    artists: { name: string; slug: string }[];
    themes: { name: string; slug: string }[];
    decades: string[];
  };
};

export async function analyzePalette(palette: string[]): Promise<RecognitionResult> {
  const artworks = await db.artwork.findMany({
    where: { status: "PUBLICADO", palette: { isEmpty: false } },
    include: {
      contributors: { include: { person: true } },
      themes: true,
    },
  });

  const scored = artworks
    .map((a) => ({ a, d: paletteDistance(palette, a.palette) }))
    .sort((x, y) => x.d - y.d);

  const top = scored.slice(0, 6);
  const maxD = 450; // normalización empírica del espacio de color

  const matches = top.map(({ a, d }) => ({
    slug: a.slug,
    title: a.title,
    type: a.type,
    year: a.year,
    palette: a.palette,
    authors: a.contributors.map((c) => c.person.name).join(", "),
    affinity: Math.max(0, Math.round((1 - d / maxD) * 100)),
  }));

  // Hipótesis agregadas a partir de los vecinos cromáticos más próximos
  const near = top.filter((t) => t.d < maxD).map((t) => t.a);
  const count = <T,>(items: T[]) => {
    const m = new Map<T, number>();
    items.forEach((i) => m.set(i, (m.get(i) ?? 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  };

  const artistMap = new Map<string, { name: string; slug: string }>();
  near.forEach((a) =>
    a.contributors.forEach((c) => artistMap.set(c.person.slug, { name: c.person.name, slug: c.person.slug }))
  );
  const themeMap = new Map<string, { name: string; slug: string }>();
  near.forEach((a) => a.themes.forEach((t) => themeMap.set(t.slug, { name: t.name, slug: t.slug })));

  return {
    colorNames: palette.map(describeColor),
    matches,
    hypotheses: {
      types: count(near.map((a) => a.type)).slice(0, 3),
      techniques: count(near.map((a) => a.technique).filter(Boolean) as string[]).slice(0, 3),
      artists: Array.from(artistMap.values()).slice(0, 4),
      themes: Array.from(themeMap.values()).slice(0, 5),
      decades: count(
        near.map((a) => (a.year ? `${Math.floor(a.year / 10) * 10}s` : null)).filter(Boolean) as string[]
      ).slice(0, 3),
    },
  };
}
