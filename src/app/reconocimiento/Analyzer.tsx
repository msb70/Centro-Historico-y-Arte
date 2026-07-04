"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { analyzePalette, type RecognitionResult } from "./actions";
import { ArtworkVisual } from "@/components/visual/ArtworkVisual";
import { artworkTypeLabel } from "@/lib/labels";

function extractPalette(img: HTMLImageElement, k = 4): string[] {
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  // cuantización simple a cubos de 32 niveles y conteo
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
    const bkt = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bkt.r += r; bkt.g += g; bkt.b += b; bkt.n += 1;
    buckets.set(key, bkt);
  }
  return Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .slice(0, k)
    .map((c) => {
      const hex = (v: number) => Math.round(v / c.n).toString(16).padStart(2, "0");
      return `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;
    });
}

export function Analyzer() {
  const [preview, setPreview] = useState<string | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setResult(null);
    const img = new Image();
    img.onload = () => {
      const pal = extractPalette(img);
      setPalette(pal);
      startTransition(async () => {
        setResult(await analyzePalette(pal));
      });
    };
    img.src = url;
  };

  return (
    <div>
      {/* Zona de carga */}
      <div
        className="cursor-pointer border-2 border-dashed border-line bg-paper-soft p-10 text-center transition-colors hover:border-accent"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith("image/")) onFile(f);
        }}
        role="button"
        tabIndex={0}
        aria-label="Subir imagen para análisis"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Imagen cargada para análisis" className="mx-auto max-h-80 border border-line" />
        ) : (
          <>
            <p className="font-display text-2xl text-ink-soft">Arrastre una imagen o haga clic para subirla</p>
            <p className="mt-2 text-sm text-ink-faint">
              La imagen se analiza en su navegador; solo la paleta cromática se consulta contra el archivo.
            </p>
          </>
        )}
      </div>

      {palette.length > 0 && (
        <div className="mt-8 flex items-center gap-4">
          <p className="label-caps">Colores dominantes detectados</p>
          <div className="flex gap-1">
            {palette.map((c) => (
              <span key={c} className="h-8 w-8 border border-line" style={{ backgroundColor: c }} title={c} />
            ))}
          </div>
          {result && <p className="text-sm text-ink-soft">({result.colorNames.join(", ")})</p>}
        </div>
      )}

      {pending && <p className="mt-10 font-mono text-sm text-ink-faint">Consultando el archivo…</p>}

      {result && (
        <div className="mt-12 space-y-12">
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Tipo de obra probable", v: result.hypotheses.types.map((t) => artworkTypeLabel[t] ?? t) },
              { t: "Técnicas relacionadas", v: result.hypotheses.techniques },
              { t: "Épocas afines", v: result.hypotheses.decades },
              { t: "Líneas temáticas", v: result.hypotheses.themes.map((t) => t.name) },
            ].map((h) => (
              <div key={h.t} className="border border-line p-5">
                <p className="label-caps mb-3">{h.t}</p>
                {h.v.length > 0 ? (
                  <ul className="space-y-1">
                    {h.v.map((x) => (
                      <li key={x} className="font-display text-lg font-medium leading-snug">{x}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-faint">Sin hipótesis suficientes</p>
                )}
              </div>
            ))}
          </section>

          {result.hypotheses.artists.length > 0 && (
            <section className="border-l-2 border-accent bg-paper-soft p-6">
              <p className="label-caps mb-2">Artistas del archivo con universos cromáticos afines</p>
              <p className="font-display text-xl">
                {result.hypotheses.artists.map((a, i) => (
                  <span key={a.slug}>
                    {i > 0 && " · "}
                    <Link href={`/artistas/${a.slug}`} className="hover:text-accent-deep">{a.name}</Link>
                  </span>
                ))}
              </p>
            </section>
          )}

          <section>
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Afinidad cromática</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras relacionadas en el archivo</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:gap-8">
              {result.matches.map((m) => (
                <Link key={m.slug} href={`/archivo/${m.slug}`} className="card-hover group block">
                  <div className="relative overflow-hidden border border-line">
                    <ArtworkVisual slug={m.slug} palette={m.palette} type={m.type} className="aspect-square w-full" />
                    <span className="absolute right-2 top-2 bg-ink px-2 py-1 font-mono text-xs text-paper">
                      {m.affinity}% afinidad
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-medium leading-snug group-hover:text-accent-deep">
                    {m.title}
                  </h3>
                  <p className="text-sm text-ink-soft">{m.authors}{m.year ? ` · ${m.year}` : ""}</p>
                </Link>
              ))}
            </div>
          </section>

          <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
            Nota metodológica: este MVP compara la paleta cromática de la imagen con las paletas documentadas del
            archivo. La arquitectura está preparada para incorporar embeddings visuales (CLIP u otros modelos
            multimodales) y búsqueda vectorial en pgvector, lo que sumará análisis de composición, técnica y estilo.
          </p>
        </div>
      )}
    </div>
  );
}
