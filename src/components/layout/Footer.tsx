import Link from "next/link";

const COLS = [
  {
    title: "Archivo",
    links: [
      { href: "/archivo", label: "Obras" },
      { href: "/palabra", label: "Archivo de la Palabra" },
      { href: "/exposiciones", label: "Exposiciones" },
      { href: "/colecciones", label: "Colecciones" },
      { href: "/biblioteca", label: "Biblioteca" },
    ],
  },
  {
    title: "Conocimiento",
    links: [
      { href: "/investigacion", label: "Investigación y curaduría" },
      { href: "/investigacion/cronologia", label: "Cronología" },
      { href: "/educacion", label: "Educación" },
      { href: "/glosario", label: "Glosario" },
      { href: "/reconocimiento", label: "Reconocimiento visual" },
    ],
  },
  {
    title: "Centro",
    links: [
      { href: "/artistas", label: "Artistas y actores" },
      { href: "/buscar", label: "Buscador" },
      { href: "/admin", label: "Acceso interno" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink bg-night text-paper">
      <div className="mx-auto max-w-site px-5 py-14 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-semibold">
              CHAC<span className="text-accent">·</span>VZLA
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/60">
              Centro de Historia y Conocimiento del Arte Contemporáneo VZLA.
              Archivo vivo, centro de documentación y plataforma de pensamiento
              dedicada al arte contemporáneo venezolano.
            </p>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="label-caps mb-4 !text-paper/40">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-paper/75 transition-colors hover:text-paper">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-6">
          <p className="text-xs text-paper/40">
            © {new Date().getFullYear()} CHAC VZLA — Memoria, archivo e investigación del arte contemporáneo venezolano.
          </p>
          <p className="label-caps !text-paper/30">Caracas · Archivo abierto</p>
        </div>
      </div>
    </footer>
  );
}
