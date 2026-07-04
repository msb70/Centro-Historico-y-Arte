import type { Artwork } from "@prisma/client";
import { saveArtwork } from "../actions";
import { artworkTypeLabel, statusLabel } from "@/lib/labels";

function Field({ label, children, span = false }: { label: string; children: React.ReactNode; span?: boolean }) {
  return (
    <label className={`block ${span ? "md:col-span-2" : ""}`}>
      <span className="label-caps mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

export function ArtworkForm({ artwork }: { artwork?: Artwork }) {
  return (
    <form action={saveArtwork} className="grid gap-5 md:grid-cols-2">
      {artwork && <input type="hidden" name="id" value={artwork.id} />}

      <Field label="Título" span>
        <input name="title" defaultValue={artwork?.title ?? ""} required className="input-editorial" />
      </Field>
      <Field label="Subtítulo" span>
        <input name="subtitle" defaultValue={artwork?.subtitle ?? ""} className="input-editorial" />
      </Field>
      <Field label="Tipo">
        <select name="type" defaultValue={artwork?.type ?? "PINTURA"} className="input-editorial">
          {Object.entries(artworkTypeLabel).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </Field>
      <Field label="Estado editorial">
        <select name="status" defaultValue={artwork?.status ?? "BORRADOR"} className="input-editorial">
          {Object.entries(statusLabel).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </Field>
      <Field label="Año">
        <input name="year" type="number" defaultValue={artwork?.year ?? ""} className="input-editorial" />
      </Field>
      <Field label="Año final (si es rango)">
        <input name="yearEnd" type="number" defaultValue={artwork?.yearEnd ?? ""} className="input-editorial" />
      </Field>
      <Field label="Técnica">
        <input name="technique" defaultValue={artwork?.technique ?? ""} className="input-editorial" />
      </Field>
      <Field label="Materiales">
        <input name="materials" defaultValue={artwork?.materials ?? ""} className="input-editorial" />
      </Field>
      <Field label="Dimensiones">
        <input name="dimensions" defaultValue={artwork?.dimensions ?? ""} className="input-editorial" />
      </Field>
      <Field label="Soporte">
        <input name="support" defaultValue={artwork?.support ?? ""} className="input-editorial" />
      </Field>
      <Field label="Ubicación">
        <input name="location" defaultValue={artwork?.location ?? ""} className="input-editorial" />
      </Field>
      <Field label="Paleta (hex separados por coma)">
        <input
          name="palette"
          defaultValue={artwork?.palette.join(", ") ?? ""}
          placeholder="#BF4213, #1A1712, #E7DFCE"
          className="input-editorial font-mono"
        />
      </Field>
      <Field label="Descripción" span>
        <textarea name="description" rows={4} defaultValue={artwork?.description ?? ""} className="input-editorial" />
      </Field>
      <Field label="Texto curatorial" span>
        <textarea name="curatorialText" rows={4} defaultValue={artwork?.curatorialText ?? ""} className="input-editorial" />
      </Field>
      <Field label="Contexto histórico" span>
        <textarea name="historicalContext" rows={3} defaultValue={artwork?.historicalContext ?? ""} className="input-editorial" />
      </Field>
      <Field label="Bibliografía" span>
        <textarea name="bibliographyNote" rows={2} defaultValue={artwork?.bibliographyNote ?? ""} className="input-editorial" />
      </Field>
      <Field label="Créditos">
        <input name="credits" defaultValue={artwork?.credits ?? ""} className="input-editorial" />
      </Field>
      <Field label="Fuente">
        <input name="source" defaultValue={artwork?.source ?? ""} className="input-editorial" />
      </Field>
      <Field label="Derechos / licencia">
        <input name="rights" defaultValue={artwork?.rights ?? ""} className="input-editorial" />
      </Field>
      <label className="flex items-center gap-3 pt-6">
        <input type="checkbox" name="featured" defaultChecked={artwork?.featured ?? false} className="h-4 w-4 accent-[#BF4213]" />
        <span className="text-sm font-medium">Destacar en portada</span>
      </label>

      <div className="md:col-span-2 flex gap-3 border-t border-line pt-6">
        <button className="border border-ink bg-ink px-8 py-2.5 text-sm font-medium text-paper hover:bg-accent-deep hover:border-accent-deep">
          Guardar
        </button>
      </div>
    </form>
  );
}
