"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/archivo", label: "Archivo" },
  { href: "/palabra", label: "La Palabra" },
  { href: "/artistas", label: "Actores" },
  { href: "/exposiciones", label: "Exposiciones" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/biblioteca", label: "Biblioteca" },
  { href: "/investigacion", label: "Investigación" },
  { href: "/educacion", label: "Educación" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto max-w-site px-5 lg:px-10">
        <div className="flex items-center justify-between py-4 lg:py-5">
          <Link href="/" className="group flex items-baseline gap-3" onClick={() => setOpen(false)}>
            <span className="font-display text-2xl font-semibold leading-none tracking-tight">
              CHAC<span className="text-accent">·</span>VZLA
            </span>
            <span className="label-caps hidden xl:inline">
              Centro de Historia y Conocimiento del Arte Contemporáneo
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <nav className="hidden items-center gap-6 lg:flex">
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[0.83rem] font-medium tracking-wide transition-colors ${
                      active ? "text-accent-deep" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/buscar"
              aria-label="Buscar"
              className="flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Link>

            <button
              className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 border border-line lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Menú"
            >
              <span className={`h-px w-4 bg-ink transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px w-4 bg-ink transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </button>
          </div>
        </div>

        {open && (
          <nav className="flex flex-col gap-1 border-t border-line py-4 lg:hidden">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-2 font-display text-xl text-ink-soft hover:text-accent-deep"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
