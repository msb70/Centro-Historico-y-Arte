# Arquitectura — CHAC VZLA

## Resumen ejecutivo

Monolito Next.js App Router con renderizado en servidor sobre PostgreSQL (Neon) vía Prisma. Sin capa de API separada en el MVP: las páginas son Server Components que consultan directamente la base, y las mutaciones (admin, reconocimiento visual) usan Server Actions. Esta decisión minimiza superficie de mantenimiento y deja el corte natural para exponer una API pública en fase posterior.

## Decisiones de stack

| Decisión | Justificación |
|---|---|
| Next.js 14 App Router | SSR por defecto (contenido siempre fresco tras edición en admin), rutas anidadas, Server Actions sin boilerplate de API |
| PostgreSQL en Neon | Postgres real desde el día 1 (arrays, enums, futuro pgvector), serverless con scale-to-zero, branching para staging |
| Prisma | Modelo relacional legible como documentación, migraciones, tipado end-to-end |
| Tailwind + componentes propios (sin shadcn) | La identidad editorial requerida no es la de un design system SaaS; los componentes propios (fichas, tarjetas, MetaList, PageHero) codifican el lenguaje visual institucional |
| jose (JWT en cookie httpOnly) + middleware | Auth mínima y auditable para un solo rol operativo; se sustituye por auth por usuario sin tocar las páginas |
| Sin CMS externo | El dominio (pivotes enriquecidos, taxonomías, estados editoriales) se modela mejor en Prisma que en un CMS genérico; el admin propio crece con el dominio |

## Sistema visual

- **Tipografía**: Fraunces (display serif editorial), Inter (texto/UI), IBM Plex Mono (metadatos y etiquetas en versalitas espaciadas). Jerarquía: etiquetas mono-caps → títulos display → prosa serif-neutral.
- **Color**: papel (#F5F1E8), tinta (#1A1712), vermellón (#BF4213) como único acento, y "noche" (#12100C) reservado para el Archivo de la Palabra — la sala de escucha es oscura por diseño.
- **Imagen sin derechos**: componente `ArtworkVisual` genera composiciones SVG determinísticas (hash del slug) según tipología de obra y paleta cromática documentada. No es un placeholder: es un sistema de identidad que además alimenta el módulo de reconocimiento. Cuando exista `MediaAsset` de tipo IMAGEN, la ficha lo muestra en su lugar.
- **Retículas**: grid de 12 con hairlines (bordes de 1px tinta) como lenguaje de archivo/documento; sin sombras ni radios.

## Arquitectura de información

Navegación primaria por módulo (Archivo, La Palabra, Actores, Exposiciones, Colecciones, Biblioteca, Investigación, Educación) + tres capas transversales:
1. **Taxonomías** (`Theme` con kind tema/movimiento/concepto/generación) → páginas `/temas/[slug]` que agregan todas las entidades.
2. **Relaciones tipadas** → bloques "relacionado con" en cada ficha (obras↔obras, menciones orales con timestamp y cita, historia expositiva, bibliografía).
3. **Búsqueda global** → transversal, incluye interior de transcripciones.

## Reconocimiento visual (MVP → futuro)

Hoy: extracción de paleta client-side (canvas, cuantización a cubos RGB) → Server Action compara contra las paletas documentadas del archivo (distancia perceptual ponderada) → hipótesis agregadas de los vecinos cromáticos (tipo, técnica, década, artistas, temas).

Diseñado para evolucionar sin cambios de interfaz:
1. `pgvector` en Neon + columna `embedding` en `Artwork`/`MediaAsset`.
2. Embeddings visuales (CLIP u API multimodal) generados al subir medios.
3. La misma Server Action pasa de distancia de paleta a similitud coseno; la UI de hipótesis no cambia.

## Escalabilidad prevista

- **OCR/transcripción automática**: `MediaAsset` PDF/AUDIO → cola de procesos → `transcript`/texto indexable.
- **API pública**: extraer las consultas de página a un módulo `lib/queries` y exponer REST/GraphQL de solo lectura.
- **i18n**: contenidos en español; el árbol de rutas admite `[locale]` como prefijo en fase posterior.
- **Exportación PDF**: fichas y dossiers son Server Components puros → render a PDF vía playwright/react-pdf.
- **Grafo**: las relaciones ya están tipadas en pivotes; una vista de grafo es una proyección de lectura (d3/sigma) sin cambios de modelo.
- **Modo oscuro**: tokens centralizados en Tailwind config; requiere solo variantes `dark:`.

## Estructura de carpetas

```
plataforma/
├── prisma/            # schema (30 tablas) + seed
├── docs/              # este documento
└── src/
    ├── middleware.ts  # protección /admin
    ├── app/           # rutas (públicas + admin, server-first)
    │   ├── archivo/  palabra/  artistas/  exposiciones/
    │   ├── colecciones/  biblioteca/  investigacion/  temas/
    │   ├── educacion/  glosario/  buscar/  reconocimiento/
    │   └── admin/     # login, dashboard, tablas por entidad, formularios
    ├── components/
    │   ├── layout/    # Header, Footer
    │   ├── ui/        # Section, Chip, Meta (primitivas editoriales)
    │   ├── visual/    # ArtworkVisual, PersonMark (generativos)
    │   └── cards.tsx  # tarjetas por entidad + PublicationCover + Waveform
    └── lib/           # db, auth, labels (es), format, palette
```
