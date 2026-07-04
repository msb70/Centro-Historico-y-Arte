import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/Section";
import { MetaList } from "@/components/ui/Meta";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { Waveform, ArtworkCard, ExhibitionCard } from "@/components/cards";
import { oralTypeLabel, oralRoleLabel } from "@/lib/labels";
import { duration, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function TranscriptView({ transcript, q }: { transcript: string; q?: string }) {
  const paragraphs = transcript.split(/\n\n+/);
  return (
    <div className="space-y-5">
      {paragraphs.map((p, i) => {
        const isSpeaker = /^[A-ZÁÉÍÓÚÑ][^:]{2,60}:/.test(p);
        const [speaker, ...rest] = isSpeaker ? [p.slice(0, p.indexOf(":")), p.slice(p.indexOf(":") + 1)] : ["", p];
        const body = rest.join("");
        const highlight = (text: string) => {
          if (!q || q.length < 2) return text;
          const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
          return parts.map((part, j) =>
            part.toLowerCase() === q.toLowerCase() ? (
              <mark key={j} className="bg-accent-wash text-accent-deep">{part}</mark>
            ) : (
              part
            )
          );
        };
        return (
          <p key={i} className="text-[0.98rem] leading-[1.8] text-ink-soft">
            {speaker && <span className="label-caps mr-2 !text-accent-deep">{speaker}:</span>}
            {highlight(body.trim())}
          </p>
        );
      })}
    </div>
  );
}

export default async function OralRecordPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { buscar?: string };
}) {
  const record = await db.oralRecord.findUnique({
    where: { slug: params.slug },
    include: {
      participants: { include: { person: true } },
      themes: true,
      tags: true,
      artworkMentions: { include: { artwork: { include: { contributors: { include: { person: true } } } } } },
      exhibitionMentions: { include: { exhibition: { include: { venue: true } } } },
    },
  });

  if (!record || record.status !== "PUBLICADO") notFound();

  const q = searchParams.buscar;

  return (
    <>
      {/* Cabecera oscura tipo sala de escucha */}
      <div className="bg-night text-paper">
        <Container className="py-12 lg:py-16">
          <p className="label-caps !text-paper/50">
            <Link href="/palabra" className="hover:text-paper">Archivo de la Palabra</Link>
            {" / "}
            {oralTypeLabel[record.type]}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-3xl font-medium tracking-tight text-paper lg:text-5xl">
            {record.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-paper/70">
            {record.participants.map((p) => (
              <span key={p.personId + p.role}>
                <span className="label-caps mr-2 !text-paper/40">{oralRoleLabel[p.role]}</span>
                <Link href={`/artistas/${p.person.slug}`} className="underline decoration-paper/30 underline-offset-4 hover:text-paper">
                  {p.person.name}
                </Link>
              </span>
            ))}
          </div>

          {/* Reproductor */}
          <div className="mt-10 border border-paper/20 bg-paper/5 p-6">
            {record.mediaUrl ? (
              record.format === "VIDEO" ? (
                <video controls src={record.mediaUrl} className="w-full" preload="metadata" />
              ) : (
                <audio controls src={record.mediaUrl} className="w-full" preload="metadata" />
              )
            ) : (
              <div>
                <Waveform slug={record.slug} color="#E8B296" className="w-full" />
                <p className="mt-3 font-mono text-xs text-paper/50">
                  {record.format === "VIDEO" ? "Video" : "Audio"} · {duration(record.durationMin)} — El medio original
                  se encuentra en proceso de digitalización. La transcripción completa está disponible abajo.
                </p>
              </div>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            {record.description && (
              <section className="mb-10">
                <h2 className="label-caps mb-4">Sobre este registro</h2>
                <div className="prosa">{record.description}</div>
              </section>
            )}

            {record.transcript && (
              <section>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-t border-ink pt-4">
                  <h2 className="font-display text-2xl font-medium">Transcripción</h2>
                  <form method="get" className="flex gap-2">
                    <input
                      type="search"
                      name="buscar"
                      defaultValue={q ?? ""}
                      placeholder="Buscar dentro de la transcripción…"
                      className="input-editorial !w-64"
                      aria-label="Buscar dentro de la transcripción"
                    />
                    <button className="border border-ink px-4 py-2 text-sm font-medium hover:bg-ink hover:text-paper">
                      Buscar
                    </button>
                  </form>
                </div>
                <TranscriptView transcript={record.transcript} q={q} />
              </section>
            )}
          </div>

          <aside>
            <MetaList
              items={[
                { label: "Tipo", value: oralTypeLabel[record.type] },
                { label: "Formato", value: record.format === "VIDEO" ? "Video" : "Audio" },
                { label: "Duración", value: duration(record.durationMin) },
                { label: "Fecha", value: record.recordedAt ? formatDate(record.recordedAt) : undefined },
                { label: "Lugar", value: record.location },
              ]}
            />
            {(record.themes.length > 0 || record.tags.length > 0) && (
              <div className="mt-8">
                <h2 className="label-caps mb-3">Conceptos y temas</h2>
                <ChipRow>
                  {record.themes.map((t) => (
                    <Chip key={t.id} href={`/temas/${t.slug}`} tone="accent">{t.name}</Chip>
                  ))}
                  {record.tags.map((t) => (
                    <Chip key={t.id}>{t.name}</Chip>
                  ))}
                </ChipRow>
              </div>
            )}
          </aside>
        </div>

        {record.artworkMentions.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <p className="label-caps mb-2">Menciones</p>
              <h2 className="font-display text-3xl font-medium tracking-tight">Obras mencionadas</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {record.artworkMentions.map((m) => (
                <div key={m.artworkId}>
                  <ArtworkCard artwork={m.artwork} />
                  {m.timestamp && <p className="mt-2 font-mono text-xs text-ink-faint">Mencionada en {m.timestamp}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {record.exhibitionMentions.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 border-t border-ink pt-4">
              <h2 className="font-display text-3xl font-medium tracking-tight">Exposiciones mencionadas</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {record.exhibitionMentions.map((m) => (
                <ExhibitionCard key={m.exhibitionId} exhibition={m.exhibition} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
