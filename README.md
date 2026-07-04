# CHAC VZLA — Centro de Historia y Conocimiento del Arte Contemporáneo

Plataforma cultural: archivo digital curado, centro de investigación, archivo de la palabra, sistema de consulta pública, repositorio de colecciones/exposiciones/publicaciones e infraestructura educativa del arte contemporáneo venezolano.

## Resumen ejecutivo

- **Stack**: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Neon).
- **Estado**: primera versión funcional completa — 22 rutas públicas + panel admin, 30 tablas relacionales, datos seed reales del arte venezolano ya cargados en Neon.
- **Base de datos**: proyecto Neon `Centro de Historia y arte` (green-paper-74901667), schema aplicado y poblado.
- **Identidad visual**: sistema editorial propio (Fraunces + Inter + IBM Plex Mono, papel/tinta/vermellón). Las obras sin imagen con derechos gestionados se representan con composiciones abstractas generativas derivadas de su paleta cromática documentada.

## Correr el proyecto

```bash
cd plataforma
npm install
npm run dev        # http://localhost:3000
```

El archivo `.env` ya incluye la conexión a Neon (la base ya está migrada y poblada). Comandos útiles:

```bash
npm run build      # build de producción (typecheck aparte: npx tsc --noEmit)
npm run db:push    # aplicar cambios del schema Prisma a Neon
npm run db:seed    # re-poblar datos (borra y recarga todo)
npm run db:studio  # explorador visual de la base
```

## Acceso al panel admin

- URL: `/admin` → redirige a `/admin/login`
- Contraseña: variable `ADMIN_PASSWORD` en `.env` (MVP con credencial única; la tabla `User` ya contempla roles ADMIN/EDITOR/INVESTIGADOR para auth por usuario en fase 2).

## Mapa de módulos

| Módulo | Rutas | Qué hace |
|---|---|---|
| Home editorial | `/` | Hero institucional, friso generativo, cifras vivas, destacados por módulo |
| Archivo digital | `/archivo`, `/archivo/[slug]` | Obras con filtros (tipo, tema, década, artista, texto) y fichas ricas: metadatos, texto curatorial, historia expositiva, colecciones, menciones orales, obras relacionadas |
| Archivo de la Palabra | `/palabra`, `/palabra/[slug]` | Memoria oral: reproductor, transcripciones con búsqueda interna y resaltado, menciones etiquetadas de obras/exposiciones con timestamp |
| Actores | `/artistas`, `/artistas/[slug]` | Fichas diferenciadas por rol (artista/curador/coleccionista/investigador) con cronología personal |
| Exposiciones | `/exposiciones`, `/exposiciones/[slug]` | Históricas/vigentes/futuras, secciones curatoriales, catálogos |
| Colecciones | `/colecciones`, `/colecciones/[slug]` | Públicas/privadas/institucionales/corporativas con obra por obra |
| Biblioteca | `/biblioteca`, `/biblioteca/[slug]` | Libros, catálogos, ensayos; portadas generativas |
| Investigación | `/investigacion`, `/investigacion/cronologia`, `/investigacion/dossiers/[slug]`, `/temas/[slug]` | Dossiers, línea del tiempo por décadas, taxonomías (temas/movimientos/conceptos/generaciones) |
| Educación | `/educacion`, `/educacion/[slug]` | Programas por nivel con módulos que activan obras, escuchas y lecturas |
| Reconocimiento visual | `/reconocimiento` | MVP: extracción de paleta en el navegador + afinidad cromática contra el archivo + hipótesis (tipo, técnica, época, artistas) |
| Buscador global | `/buscar` | Búsqueda transversal (incluye interior de transcripciones), resultados agrupados |
| Glosario | `/glosario` | Términos para público no especializado |
| Admin/CMS | `/admin`, `/admin/contenidos/[entidad]`, `/admin/obras/...` | Publicar/despublicar, destacar en portada, crear/editar obras |

## Modelo de datos (Prisma · 30 tablas)

Entidades núcleo: `Person` (roles múltiples), `Artwork`, `Exhibition`, `Collection`, `Publication`, `OralRecord`, `Institution`, `Place`, `Theme`, `Tag`, `TimelineEvent`, `ResearchDossier`, `EducationalProgram`/`EducationalModule`, `MediaAsset`, `GlossaryTerm`, `User`.

Pivotes enriquecidos: `ArtworkContributor` (rol), `ExhibitionParticipant` (curador/artista/museógrafo), `ExhibitionArtwork` (sección curatorial, orden), `CollectionArtwork` (año de ingreso, nota), `OralArtworkMention` / `OralExhibitionMention` (timestamp + cita textual), `ArtworkRelation` (tipada: serie, diálogo, influencia…).

Todos los contenidos tienen `status` editorial (borrador/revisión/publicado), `featured`, `slug`, timestamps y flag `isDemo` para distinguir hechos verificables de contenido reconstruido de demostración.

## Datos seed

Basados en hechos públicos del arte venezolano: Soto, Cruz-Diez, Gego, Otero, Marisol, Apóstol, Magdalena Fernández, Téllez, Hernández-Diez, Sheroanawe Hakihiiwe, Suwon Lee; curadores (Jiménez, Pérez-Oramas, Rangel) y P. Phelps de Cisneros; instituciones reales (MBA, GAN, Museo Soto, MFAH, MoMA…). Las entrevistas del Archivo de la Palabra y algunos programas/exposiciones son **reconstrucciones de demostración** (`isDemo: true`) redactadas a partir de fuentes públicas — deben sustituirse por registros propios antes de publicar.

## Riesgos y limitaciones

- **Derechos de imagen**: no se incluyen reproducciones de obras; el sistema `MediaAsset` está listo para incorporarlas cuando existan derechos gestionados.
- **Auth MVP**: credencial única por variable de entorno; migrar a auth por usuario (tabla `User` ya preparada) antes de operar con equipo editorial.
- **Contenido demo**: las transcripciones son ilustrativas, no citas reales de las personas nombradas; revisar antes de exposición pública.
- **Búsqueda**: `contains` insensible a mayúsculas (suficiente para el volumen actual); migrar a FTS de Postgres o pgvector al crecer.
- **Media**: `mediaUrl` espera URLs externas; falta pipeline de subida (S3/UploadThing/Supabase Storage) — previsto en fase 2.

Ver `docs/ARQUITECTURA.md` para decisiones de diseño y hoja de ruta.

## Próximos pasos

1. Sustituir contenidos `isDemo` por registros y grabaciones propias.
2. Pipeline de medios (subida de imágenes/audio/video + derechos por asset).
3. Auth por usuario con roles y flujo editorial (borrador → revisión → publicado).
4. Búsqueda semántica: pgvector + embeddings (texto y visual/CLIP) sobre la arquitectura de paletas ya existente.
5. Vista de grafo de relaciones y exportación PDF de fichas/dossiers.
