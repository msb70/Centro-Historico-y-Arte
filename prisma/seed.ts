/**
 * Seed CHAC VZLA — Arte contemporáneo venezolano.
 * Los datos biográficos e históricos se basan en hechos públicos verificables.
 * Los contenidos reconstruidos con fines de demostración (entrevistas,
 * programas educativos, algunos textos) llevan isDemo: true.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("→ Limpiando datos previos…");
  await db.$transaction([
    db.mediaAsset.deleteMany(),
    db.oralArtworkMention.deleteMany(),
    db.oralExhibitionMention.deleteMany(),
    db.oralParticipant.deleteMany(),
    db.artworkRelation.deleteMany(),
    db.exhibitionArtwork.deleteMany(),
    db.exhibitionParticipant.deleteMany(),
    db.collectionArtwork.deleteMany(),
    db.artworkContributor.deleteMany(),
    db.publicationContributor.deleteMany(),
    db.timelineEvent.deleteMany(),
    db.educationalModule.deleteMany(),
    db.educationalProgram.deleteMany(),
    db.researchDossier.deleteMany(),
    db.oralRecord.deleteMany(),
    db.publication.deleteMany(),
    db.collection.deleteMany(),
    db.exhibition.deleteMany(),
    db.artwork.deleteMany(),
    db.glossaryTerm.deleteMany(),
    db.tag.deleteMany(),
    db.theme.deleteMany(),
    db.person.deleteMany(),
    db.place.deleteMany(),
    db.institution.deleteMany(),
    db.user.deleteMany(),
  ]);

  // ------------------------------------------------------------- Temas
  console.log("→ Temas y tags…");
  const themeData = [
    { slug: "cinetismo", name: "Cinetismo", kind: "MOVIMIENTO", description: "Movimiento que hizo del ojo un órgano activo: obras que vibran, cambian y se completan con el desplazamiento del espectador. Venezuela fue uno de sus epicentros mundiales." },
    { slug: "abstraccion-geometrica", name: "Abstracción geométrica", kind: "MOVIMIENTO", description: "Lenguaje de formas puras y color estructurado que en Venezuela se volvió proyecto de país: de Los Disidentes a la síntesis de las artes en la Ciudad Universitaria." },
    { slug: "informalismo", name: "Informalismo", kind: "MOVIMIENTO", description: "Reacción matérica y gestual contra la geometría: pintura de texturas, accidentes y materia entre 1955 y 1975." },
    { slug: "arte-conceptual", name: "Arte conceptual", kind: "MOVIMIENTO", description: "Prácticas donde la idea, el proceso y el contexto priman sobre el objeto." },
    { slug: "modernidad-y-utopia", name: "Modernidad y utopía", kind: "TEMA", description: "La promesa moderna venezolana —petróleo, arquitectura, progreso— y sus ruinas, revisadas críticamente por el arte contemporáneo." },
    { slug: "cuerpo-y-politica", name: "Cuerpo y política", kind: "TEMA", description: "El cuerpo como territorio de disputa: salud mental, frontera, violencia e institución." },
    { slug: "territorio-y-paisaje", name: "Territorio y paisaje", kind: "TEMA", description: "Del paisaje heroico al territorio intervenido: ciudad, Amazonía, frontera y extractivismo." },
    { slug: "memoria-y-archivo", name: "Memoria y archivo", kind: "TEMA", description: "El archivo como material y como método: documentos, colecciones y relatos que construyen historia." },
    { slug: "arte-y-espacio-publico", name: "Arte y espacio público", kind: "TEMA", description: "Obras que viven en la calle, la autopista y la infraestructura: la integración arte-ciudad venezolana." },
    { slug: "luz-y-color", name: "Luz y color", kind: "CONCEPTO", description: "El color como acontecimiento autónomo y la luz como material de la obra." },
    { slug: "linea-y-trama", name: "Línea y trama", kind: "CONCEPTO", description: "La línea liberada del plano: redes, tramas y estructuras espaciales." },
    { slug: "diaspora", name: "Diáspora", kind: "TEMA", description: "Producción artística venezolana desde el desplazamiento y la migración." },
    { slug: "amazonia", name: "Amazonía y saberes originarios", kind: "TEMA", description: "Memoria visual y ecológica de los pueblos amazónicos en el arte contemporáneo." },
    { slug: "generacion-90", name: "Generación de los 90", kind: "GENERACION", description: "Artistas que emergieron en la Venezuela de los años noventa, entre la crisis institucional y los nuevos medios." },
  ] as const;
  const themes: Record<string, string> = {};
  await Promise.all(
    themeData.map(async (t) => {
      const created = await db.theme.create({ data: t as never });
      themes[t.slug] = created.id;
    })
  );

  const tagData = ["geometría", "color", "luz", "movimiento", "participación", "fotografía documental", "video", "ciudad", "petróleo", "frontera", "dibujo", "trama", "monumental", "vibración"];
  const tags: Record<string, string> = {};
  await Promise.all(
    tagData.map(async (name) => {
      const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
      const created = await db.tag.create({ data: { slug, name } });
      tags[name] = created.id;
    })
  );

  // ------------------------------------------------------- Instituciones
  console.log("→ Instituciones…");
  const instData = [
    { slug: "mba-caracas", name: "Museo de Bellas Artes de Caracas", type: "museo", city: "Caracas", description: "Fundado en 1917, es el museo de arte más antiguo de Venezuela. Su sede moderna fue proyectada por Carlos Raúl Villanueva." },
    { slug: "gan", name: "Galería de Arte Nacional", type: "museo", city: "Caracas", description: "Creada en 1976 para custodiar y exhibir el patrimonio artístico venezolano." },
    { slug: "maccsi", name: "Museo de Arte Contemporáneo de Caracas Armando Reverón (antiguo MACCSI)", type: "museo", city: "Caracas", description: "Fundado en 1973 por Sofía Imber, llegó a reunir la colección de arte moderno y contemporáneo más importante de América Latina." },
    { slug: "museo-soto", name: "Museo de Arte Moderno Jesús Soto", type: "museo", city: "Ciudad Bolívar", description: "Inaugurado en 1973 con proyecto de Carlos Raúl Villanueva, alberga la colección de Soto y del cinetismo internacional." },
    { slug: "museo-alejandro-otero", name: "Museo Alejandro Otero", type: "museo", city: "Caracas", description: "Centro dedicado al arte contemporáneo y al legado de Alejandro Otero, en La Rinconada." },
    { slug: "sala-mendoza", name: "Sala Mendoza", type: "sala", city: "Caracas", description: "Espacio expositivo fundado en 1956, plataforma histórica del arte emergente venezolano." },
    { slug: "fundacion-cisneros", name: "Fundación Cisneros / CPPC", type: "fundación", city: "Caracas — Nueva York", country: "Venezuela / EE. UU.", description: "Organización dedicada al estudio y difusión del arte latinoamericano, custodia de la Colección Patricia Phelps de Cisneros." },
    { slug: "mercantil", name: "Espacio Mercantil", type: "colección corporativa", city: "Caracas", description: "Programa cultural de Mercantil, custodio de una de las colecciones corporativas de arte venezolano más completas." },
    { slug: "moma", name: "Museum of Modern Art (MoMA)", type: "museo", city: "Nueva York", country: "EE. UU.", description: "Referencia internacional que ha coleccionado y exhibido extensamente el arte venezolano." },
    { slug: "mfah", name: "Museum of Fine Arts, Houston", type: "museo", city: "Houston", country: "EE. UU.", description: "Su instituto ICAA ha investigado y exhibido de forma sostenida el arte moderno venezolano." },
  ];
  const inst: Record<string, string> = {};
  await Promise.all(
    instData.map(async (i) => {
      const created = await db.institution.create({ data: i });
      inst[i.slug] = created.id;
    })
  );

  // ------------------------------------------------------------ Personas
  console.log("→ Personas…");
  const personData: {
    slug: string; name: string; sortName: string; roles: string[];
    birthYear?: number; deathYear?: number; birthPlace?: string; residence?: string;
    bio: string; statement?: string; researchLines?: string; collectionFocus?: string;
    techniques?: string[]; palette?: string[]; featured?: boolean; themeSlugs?: string[];
  }[] = [
    {
      slug: "jesus-rafael-soto", name: "Jesús Rafael Soto", sortName: "Soto, Jesús Rafael",
      roles: ["ARTISTA"], birthYear: 1923, deathYear: 2005, birthPlace: "Ciudad Bolívar",
      bio: "Figura central del cinetismo internacional. Formado en la Escuela de Artes Plásticas de Caracas, se estableció en París en 1950, donde participó en la mítica exposición «Le Mouvement» (Galerie Denise René, 1955). Su investigación sobre la vibración, la trama y la desmaterialización de la forma culminó en los Penetrables, obras que el espectador atraviesa con el cuerpo. En 1973 se inauguró en Ciudad Bolívar el museo que lleva su nombre.",
      statement: "«El arte es un conocimiento del universo; la obra no es más que la demostración de valores que existen fuera de nosotros.»",
      techniques: ["Pintura", "Relieve", "Instalación", "Integración arquitectónica"],
      palette: ["#0F1115", "#F5F1E8"], featured: true,
      themeSlugs: ["cinetismo", "abstraccion-geometrica", "luz-y-color", "arte-y-espacio-publico"],
    },
    {
      slug: "carlos-cruz-diez", name: "Carlos Cruz-Diez", sortName: "Cruz-Diez, Carlos",
      roles: ["ARTISTA"], birthYear: 1923, deathYear: 2019, birthPlace: "Caracas",
      bio: "Investigador del color como acontecimiento autónomo. Desde 1957 desarrolló las Fisicromías, Cromosaturaciones e Inducciones Cromáticas: dispositivos donde el color sucede en el tiempo y el espacio, no en la superficie. Radicado en París desde 1960, su obra pública —como la Cromointerferencia de color aditivo del aeropuerto de Maiquetía (1974)— se volvió símbolo cultural venezolano.",
      statement: "«El color no es una certeza sino una circunstancia: un acontecimiento que sucede en el tiempo.»",
      techniques: ["Fisicromía", "Cromosaturación", "Serigrafía", "Arte público"],
      palette: ["#E03A3E", "#1D9E48", "#1B4FA0", "#F2C230"], featured: true,
      themeSlugs: ["cinetismo", "luz-y-color", "arte-y-espacio-publico"],
    },
    {
      slug: "gego", name: "Gego (Gertrud Goldschmidt)", sortName: "Gego",
      roles: ["ARTISTA"], birthYear: 1912, deathYear: 1994, birthPlace: "Hamburgo, Alemania",
      residence: "Caracas (desde 1939)",
      bio: "Arquitecta e ingeniera formada en Stuttgart, emigró a Venezuela en 1939 huyendo del nazismo. Desde finales de los años cincuenta desarrolló una obra singular que liberó la línea del plano: tramas, redes y estructuras suspendidas. Su Reticulárea (1969), instalada en el Museo de Bellas Artes de Caracas, es una de las obras capitales del arte latinoamericano del siglo XX.",
      statement: "«No esculturas: dibujos sin papel.»",
      techniques: ["Escultura", "Dibujo", "Instalación", "Tejeduras"],
      palette: ["#4C463C", "#A9A192", "#1A1712"], featured: true,
      themeSlugs: ["linea-y-trama", "abstraccion-geometrica", "memoria-y-archivo"],
    },
    {
      slug: "alejandro-otero", name: "Alejandro Otero", sortName: "Otero, Alejandro",
      roles: ["ARTISTA"], birthYear: 1921, deathYear: 1990, birthPlace: "El Manteco, Bolívar",
      bio: "Pionero de la abstracción venezolana y miembro fundador del grupo Los Disidentes (París, 1950). Sus Coloritmos (1955–1960) sintetizaron ritmo, color y estructura. En su etapa monumental erigió esculturas cívicas como el Abra Solar de Plaza Venezuela (1982), integrando arte, viento y luz al paisaje urbano.",
      techniques: ["Pintura", "Escultura monumental", "Collage"],
      palette: ["#1B4FA0", "#F5F1E8", "#E03A3E", "#1A1712"], featured: false,
      themeSlugs: ["abstraccion-geometrica", "arte-y-espacio-publico", "modernidad-y-utopia"],
    },
    {
      slug: "marisol-escobar", name: "Marisol", sortName: "Escobar, Marisol",
      roles: ["ARTISTA"], birthYear: 1930, deathYear: 2016, birthPlace: "París, Francia",
      residence: "Nueva York",
      bio: "Escultora venezolana criada entre Caracas, Los Ángeles y Nueva York. Su obra —ensamblajes figurativos de madera, dibujo y objetos— fue celebrada en el circuito del pop americano, aunque siempre lo desbordó con ironía y extrañeza. Retrató el poder, la familia y la feminidad con una distancia inclasificable.",
      techniques: ["Escultura", "Ensamblaje", "Dibujo"],
      palette: ["#8A5A34", "#D9C9A5", "#1A1712"], featured: false,
      themeSlugs: ["cuerpo-y-politica", "diaspora"],
    },
    {
      slug: "alexander-apostol", name: "Alexander Apóstol", sortName: "Apóstol, Alexander",
      roles: ["ARTISTA"], birthYear: 1969, birthPlace: "Barquisimeto", residence: "Madrid",
      bio: "Fotógrafo y videoartista cuya obra examina las promesas incumplidas de la modernidad venezolana: la arquitectura moderna como escenografía del petroestado, la masculinidad, el trópico ordenado. Series como Residente Pulido (2001) — edificios modernos digitalmente cegados, sin puertas ni ventanas — son ya clásicos de la crítica a la utopía desarrollista.",
      techniques: ["Fotografía", "Video", "Instalación"],
      palette: ["#7E8B94", "#C9CDBD", "#3B4148"], featured: true,
      themeSlugs: ["modernidad-y-utopia", "generacion-90", "territorio-y-paisaje", "diaspora"],
    },
    {
      slug: "magdalena-fernandez", name: "Magdalena Fernández", sortName: "Fernández, Magdalena",
      roles: ["ARTISTA"], birthYear: 1964, birthPlace: "Caracas",
      bio: "Heredera crítica del cinetismo y la abstracción geométrica, traduce sus estructuras a medios contemporáneos: videoinstalaciones donde una retícula tiembla con cantos de aves o una trama se deshace como lluvia. Sus «pinturas móviles» ponen a dialogar la tradición constructiva latinoamericana con la naturaleza y lo precario.",
      techniques: ["Videoinstalación", "Dibujo", "Pintura móvil"],
      palette: ["#0E1B2A", "#3FA9F5", "#F5F1E8"], featured: true,
      themeSlugs: ["cinetismo", "abstraccion-geometrica", "territorio-y-paisaje"],
    },
    {
      slug: "javier-tellez", name: "Javier Téllez", sortName: "Téllez, Javier",
      roles: ["ARTISTA"], birthYear: 1969, birthPlace: "Valencia", residence: "Nueva York",
      bio: "Hijo de psiquiatras, ha construido una obra fílmica realizada en colaboración con pacientes psiquiátricos y comunidades marginadas, cuestionando la frontera entre razón y locura, documento y ficción. En One Flew Over the Void (Bala perdida) (2005) un hombre bala cruzó la frontera México–Estados Unidos como imagen política inolvidable.",
      techniques: ["Video", "Cine", "Instalación"],
      palette: ["#5A4A3A", "#C0B49E", "#8A2B1D"], featured: false,
      themeSlugs: ["cuerpo-y-politica", "generacion-90", "diaspora"],
    },
    {
      slug: "jose-antonio-hernandez-diez", name: "José Antonio Hernández-Diez", sortName: "Hernández-Diez, José Antonio",
      roles: ["ARTISTA"], birthYear: 1964, birthPlace: "Caracas", residence: "Barcelona",
      bio: "Referente del conceptualismo latinoamericano de los años noventa. Sus instalaciones y esculturas —monopatines de fritura, reliquias tecnológicas, santos populares— cruzan cultura urbana, religiosidad y consumo con un humor corrosivo.",
      techniques: ["Instalación", "Escultura", "Video"],
      palette: ["#6B6250", "#B8451A", "#1A1712"], featured: false,
      themeSlugs: ["arte-conceptual", "generacion-90", "cuerpo-y-politica"],
    },
    {
      slug: "sheroanawe-hakihiiwe", name: "Sheroanawe Hakihiiwe", sortName: "Hakihiiwe, Sheroanawe",
      roles: ["ARTISTA"], birthYear: 1971, birthPlace: "Sheroana, Alto Orinoco",
      bio: "Artista yanomami que traduce la memoria visual de su pueblo —tramas, semillas, pieles, cantos— a un lenguaje gráfico contemporáneo sobre papel artesanal. Su obra circula en bienales y colecciones internacionales como afirmación de continuidad cultural amazónica.",
      techniques: ["Dibujo", "Pintura sobre papel amate", "Serigrafía"],
      palette: ["#B8451A", "#1A1712", "#EFE3C8"], featured: true,
      themeSlugs: ["amazonia", "linea-y-trama", "territorio-y-paisaje"],
    },
    {
      slug: "suwon-lee", name: "Suwon Lee", sortName: "Lee, Suwon",
      roles: ["ARTISTA"], birthYear: 1977, birthPlace: "Caracas", residence: "Madrid",
      bio: "Fotógrafa venezolana de ascendencia coreana. Su obra medita sobre la luz, la noche y la pertenencia: paisajes crepusculares de Caracas, cielos, y la experiencia de la diáspora como condición visual.",
      techniques: ["Fotografía"],
      palette: ["#101423", "#C98C2E", "#39405E"], featured: false,
      themeSlugs: ["territorio-y-paisaje", "diaspora", "luz-y-color"],
    },
    // Curadores / investigadores
    {
      slug: "ariel-jimenez", name: "Ariel Jiménez", sortName: "Jiménez, Ariel",
      roles: ["CURADOR", "INVESTIGADOR"], birthYear: 1954, birthPlace: "Venezuela",
      bio: "Curador e historiador del arte, ha dedicado décadas al estudio de la modernidad venezolana. Fue curador jefe del Museo de Arte Contemporáneo de Caracas y de la Colección Patricia Phelps de Cisneros; autor de conversaciones fundamentales con Jesús Soto y estudios sobre Alfredo Boulton.",
      researchLines: "Modernidad venezolana; cinetismo y abstracción; historiografía del arte latinoamericano; historia de las colecciones.",
      featured: false, themeSlugs: ["memoria-y-archivo", "cinetismo", "modernidad-y-utopia"],
    },
    {
      slug: "luis-perez-oramas", name: "Luis Pérez-Oramas", sortName: "Pérez-Oramas, Luis",
      roles: ["CURADOR", "INVESTIGADOR", "CRITICO"], birthYear: 1960, birthPlace: "Caracas",
      bio: "Historiador del arte, poeta y curador. Fue curador de arte latinoamericano en el MoMA de Nueva York, donde impulsó la entrada del arte venezolano al relato moderno internacional; curador de la 30ª Bienal de São Paulo (2012). Su escritura ha pensado a Gego, Reverón y la tradición constructiva con densidad filosófica.",
      researchLines: "Gego y el dibujo expandido; retórica de las imágenes; arte latinoamericano moderno; poesía y crítica.",
      featured: true, themeSlugs: ["linea-y-trama", "memoria-y-archivo"],
    },
    {
      slug: "gabriela-rangel", name: "Gabriela Rangel", sortName: "Rangel, Gabriela",
      roles: ["CURADOR", "INVESTIGADOR"], birthPlace: "Caracas",
      bio: "Curadora y ensayista venezolana. Dirigió las artes visuales de Americas Society (Nueva York) y fue directora artística del Museo Tamayo (Ciudad de México). Ha curado proyectos sobre Marisol, Gego y las vanguardias latinoamericanas, con atención al archivo y al cine expandido.",
      researchLines: "Vanguardias latinoamericanas; archivo y exposición; cine y artes visuales; Marisol.",
      featured: false, themeSlugs: ["memoria-y-archivo", "diaspora"],
    },
    // Coleccionista
    {
      slug: "patricia-phelps-de-cisneros", name: "Patricia Phelps de Cisneros", sortName: "Phelps de Cisneros, Patricia",
      roles: ["COLECCIONISTA"], birthPlace: "Caracas",
      bio: "Coleccionista y filántropa venezolana. La Colección Patricia Phelps de Cisneros (CPPC) reunió el corpus más influyente de abstracción geométrica latinoamericana y lo proyectó globalmente mediante donaciones a museos como el MoMA, becas de investigación y publicaciones.",
      collectionFocus: "Abstracción geométrica y arte cinético latinoamericano; artistas viajeros del siglo XIX; arte contemporáneo y paisaje amazónico.",
      featured: true, themeSlugs: ["abstraccion-geometrica", "memoria-y-archivo"],
    },
  ];
  const persons: Record<string, string> = {};
  await Promise.all(
    personData.map(async (p) => {
      const { themeSlugs, ...rest } = p;
      const created = await db.person.create({
        data: {
          ...(rest as any),
          themes: themeSlugs ? { connect: themeSlugs.map((s) => ({ id: themes[s] })) } : undefined,
        },
      });
      persons[p.slug] = created.id;
    })
  );

  // ------------------------------------------------------------- Obras
  console.log("→ Obras…");
  const artworkData: {
    slug: string; title: string; subtitle?: string; type: string; year?: number; yearEnd?: number;
    technique?: string; materials?: string; dimensions?: string; support?: string; location?: string;
    description: string; curatorialText?: string; historicalContext?: string;
    credits?: string; source?: string; rights?: string; bibliographyNote?: string;
    palette: string[]; featured?: boolean; isDemo?: boolean;
    authors: string[]; themeSlugs?: string[]; tagNames?: string[]; institutionSlug?: string;
  }[] = [
    {
      slug: "penetrable-amarillo", title: "Penetrable", subtitle: "Serie de los Penetrables", type: "INSTALACION",
      year: 1971, technique: "Instalación penetrable", materials: "Tubos de PVC suspendidos, estructura metálica",
      location: "Diversas versiones en museos y espacio público",
      description: "Bosque artificial de cientos de tubos colgantes que el espectador atraviesa con el cuerpo. La obra desaparece como objeto para volverse pura experiencia: vibración, roce, desorientación luminosa.",
      curatorialText: "El Penetrable es el punto donde el cinetismo deja de ser retiniano y se vuelve corporal. Soto disuelve la distancia contemplativa: no hay afuera de la obra, solo inmersión. Es también una declaración democrática — el arte como espacio público practicable.",
      historicalContext: "Desarrollados desde finales de los años sesenta, los Penetrables condensan décadas de investigación sobre la desmaterialización. Versiones históricas se instalaron en París, Caracas y Nueva York.",
      palette: ["#F2C230", "#E8DFC8", "#8A8272"], featured: true,
      authors: ["jesus-rafael-soto"], themeSlugs: ["cinetismo", "arte-y-espacio-publico"], tagNames: ["participación", "vibración", "movimiento"],
      institutionSlug: "museo-soto",
      bibliographyNote: "Jiménez, Ariel. Conversaciones con Jesús Soto. Fundación Cisneros, 2005.",
    },
    {
      slug: "esfera-caracas", title: "Esfera Caracas", type: "ESCULTURA",
      year: 1996, technique: "Escultura cinética monumental", materials: "Varillas de aluminio pintado, estructura de acero",
      dimensions: "Ø aprox. 12 m", location: "Autopista Francisco Fajardo, Caracas",
      description: "Esfera virtual naranja suspendida sobre la autopista principal de Caracas: miles de varillas que desde el movimiento del automóvil parecen materializarse y disolverse.",
      curatorialText: "Obra pública tardía y síntesis magistral: la escultura no está en el espacio, es el espacio vibrando. Convertida en icono ciudadano, su restauración periódica es también un termómetro de la relación de Caracas con su patrimonio moderno.",
      palette: ["#D96A1B", "#B8451A", "#9AA2AD"], featured: true,
      authors: ["jesus-rafael-soto"], themeSlugs: ["cinetismo", "arte-y-espacio-publico"], tagNames: ["monumental", "ciudad", "movimiento"],
    },
    {
      slug: "fisicromia-1", title: "Fisicromía", subtitle: "Serie iniciada en 1959", type: "PINTURA",
      year: 1959, yearEnd: 2019, technique: "Fisicromía: láminas verticales sobre soporte cromado",
      materials: "Cartón, madera, láminas plásticas, pintura acrílica",
      description: "Estructura de láminas paralelas que producen colores cambiantes según el ángulo y el desplazamiento del observador: el color sucede, no está.",
      curatorialText: "La Fisicromía convierte al espectador en productor del acontecimiento cromático. Cruz-Diez desplaza el problema del color del plano pictórico al tiempo real de la percepción: una obra que literalmente no existe dos veces igual.",
      historicalContext: "Iniciada en 1959, la serie superó las mil piezas y definió el vocabulario del color-tiempo en el arte cinético internacional.",
      palette: ["#E03A3E", "#1D9E48", "#1B4FA0", "#F2C230"], featured: true,
      authors: ["carlos-cruz-diez"], themeSlugs: ["cinetismo", "luz-y-color"], tagNames: ["color", "movimiento"],
      institutionSlug: "maccsi",
    },
    {
      slug: "cromointerferencia-maiquetia", title: "Cromointerferencia de color aditivo", type: "INSTALACION",
      year: 1974, technique: "Integración arquitectónica en mosaico", materials: "Mosaico vítreo",
      location: "Aeropuerto Internacional Simón Bolívar, Maiquetía",
      description: "Piso cromático del aeropuerto de Maiquetía: franjas de color que interfieren ópticamente bajo los pasos del viajero. Para generaciones de venezolanos, la última y la primera imagen del país.",
      curatorialText: "Pensada como umbral cinético entre el territorio y el mundo, la obra devino símbolo involuntario de la diáspora: fotografiarse sobre ella al partir es hoy un rito colectivo. Pocas obras públicas latinoamericanas han absorbido tanta carga emocional.",
      palette: ["#E03A3E", "#1B4FA0", "#1D9E48", "#F5F1E8"], featured: true,
      authors: ["carlos-cruz-diez"], themeSlugs: ["arte-y-espacio-publico", "luz-y-color", "diaspora"], tagNames: ["color", "ciudad"],
    },
    {
      slug: "reticularea-1969", title: "Reticulárea", type: "INSTALACION",
      year: 1969, technique: "Instalación ambiental de tramas metálicas", materials: "Alambre de acero inoxidable, uniones articuladas",
      location: "Galería de Arte Nacional, Caracas (sala permanente histórica)",
      description: "Ambiente de redes metálicas suspendidas que envuelven al espectador en una trama continua sin jerarquías: ni escultura ni dibujo, sino estructura viva del espacio.",
      curatorialText: "Obra capital del siglo XX latinoamericano. Gego sustituye la composición por el comportamiento: la Reticulárea crece, se articula y falla como un organismo. Frente al proyecto moderno de dominar el espacio, propone habitarlo con fragilidad e inteligencia.",
      historicalContext: "Presentada en el Museo de Bellas Artes de Caracas en junio de 1969, con versiones posteriores en Nueva York y sala permanente en la GAN.",
      palette: ["#A9A192", "#4C463C", "#F5F1E8"], featured: true,
      authors: ["gego"], themeSlugs: ["linea-y-trama", "abstraccion-geometrica"], tagNames: ["trama", "dibujo"],
      institutionSlug: "gan",
      bibliographyNote: "Pérez-Oramas, Luis (ed.). Gego: Between Transparency and the Invisible. MFAH, 2005.",
    },
    {
      slug: "dibujo-sin-papel-79", title: "Dibujo sin papel 79/12", type: "ESCULTURA",
      year: 1979, technique: "Construcción mural de alambre", materials: "Alambre, metal, restos industriales",
      dimensions: "Dimensiones variables (aprox. 60 × 55 cm)",
      description: "Pequeña estructura mural que dibuja en el aire: la sombra proyectada es parte de la obra. Serie donde Gego llevó el dibujo a su condición tridimensional y precaria.",
      curatorialText: "Los Dibujos sin papel son la poética gego-iana en estado puro: línea, error, sombra y aire. Anticipan la sensibilidad contemporánea por lo débil y lo provisional.",
      palette: ["#4C463C", "#8A8272", "#EFE9DC"], featured: false,
      authors: ["gego"], themeSlugs: ["linea-y-trama"], tagNames: ["dibujo", "trama"],
      institutionSlug: "fundacion-cisneros",
    },
    {
      slug: "coloritmo-1", title: "Coloritmo 1", type: "PINTURA",
      year: 1955, technique: "Laca industrial (Duco) sobre madera", materials: "Duco sobre panel de madera",
      dimensions: "200 × 48 cm",
      description: "Panel vertical donde franjas negras ritman campos de color puro: pintura serial, industrial y musical a la vez. Inicio de la serie que definió a Otero.",
      curatorialText: "El Coloritmo es la respuesta venezolana al problema de la pintura moderna: ni cuadro ni mural, sino partitura visual. Su lógica serial dialoga con la arquitectura y anticipa la sensibilidad programada del cinetismo.",
      palette: ["#1B4FA0", "#1A1712", "#F5F1E8", "#E03A3E"], featured: false,
      authors: ["alejandro-otero"], themeSlugs: ["abstraccion-geometrica", "luz-y-color"], tagNames: ["geometría", "color"],
      institutionSlug: "mba-caracas",
    },
    {
      slug: "abra-solar", title: "Abra Solar", type: "ESCULTURA",
      year: 1982, technique: "Escultura cívica cinética", materials: "Aluminio, acero",
      dimensions: "Aprox. 50 × 30 m", location: "Plaza Venezuela, Caracas",
      description: "Velamen metálico que gira con el viento sobre Plaza Venezuela: energía solar y eólica convertidas en monumento cívico.",
      curatorialText: "Otero imaginó monumentos para una república técnica: estructuras que no conmemoran héroes sino fuerzas — viento, luz, rotación. El Abra Solar es utopía moderna en estado público.",
      palette: ["#9AA2AD", "#D8D0BE", "#1B4FA0"], featured: false,
      authors: ["alejandro-otero"], themeSlugs: ["arte-y-espacio-publico", "modernidad-y-utopia"], tagNames: ["monumental", "ciudad"],
    },
    {
      slug: "la-familia-marisol", title: "La familia", type: "ESCULTURA",
      year: 1962, technique: "Ensamblaje", materials: "Madera pintada, grafito, objetos encontrados",
      description: "Grupo familiar tallado y dibujado sobre bloques de madera: rostros repetidos, cuerpos rígidos, ternura y extrañeza pop.",
      curatorialText: "Marisol retrata la institución familiar como fachada: frontal, hierática, casi votiva. Su método —dibujo, talla, molde de su propio rostro— hace de la identidad una máscara serial.",
      palette: ["#8A5A34", "#D9C9A5", "#1A1712"], featured: false,
      authors: ["marisol-escobar"], themeSlugs: ["cuerpo-y-politica"], tagNames: ["dibujo"],
      institutionSlug: "moma", isDemo: false,
    },
    {
      slug: "residente-pulido-ranchos", title: "Residente Pulido", subtitle: "Serie fotográfica", type: "FOTOGRAFIA",
      year: 2001, technique: "Fotografía digital intervenida", materials: "Impresión cromogénica",
      dimensions: "150 × 150 cm c/u",
      description: "Edificios modernos de Caracas digitalmente sellados: sin puertas ni ventanas, convertidos en mausoleos de la utopía desarrollista. Los títulos toman nombres de cerámicas europeas de lujo.",
      curatorialText: "Apóstol clausura literalmente la modernidad: la vivienda moderna como vitrina impenetrable, promesa social vuelta ornamento. La serie es una elegía irónica al país del petróleo.",
      palette: ["#7E8B94", "#C9CDBD", "#3B4148"], featured: true,
      authors: ["alexander-apostol"], themeSlugs: ["modernidad-y-utopia", "territorio-y-paisaje", "generacion-90"], tagNames: ["fotografía documental", "ciudad"],
    },
    {
      slug: "2ipm009", title: "2iPM009", subtitle: "Pintura móvil", type: "VIDEO",
      year: 2009, technique: "Videoinstalación monocanal con sonido", materials: "Proyección HD, audio",
      description: "Una retícula blanca sobre fondo negro tiembla y se reorganiza al ritmo del canto de un pájaro venezolano: Mondrian atravesado por la selva.",
      curatorialText: "Fernández somete la herencia constructiva al acontecimiento natural: la grilla moderna respira, duda, canta. Es cinetismo después del cinetismo — sensible, ecológico, precario.",
      palette: ["#0E1B2A", "#F5F1E8", "#3FA9F5"], featured: true,
      authors: ["magdalena-fernandez"], themeSlugs: ["cinetismo", "abstraccion-geometrica", "territorio-y-paisaje"], tagNames: ["video", "movimiento"],
      institutionSlug: "mfah",
    },
    {
      slug: "one-flew-over-the-void", title: "One Flew Over the Void (Bala perdida)", type: "VIDEO",
      year: 2005, technique: "Video monocanal", materials: "Video digital, color, sonido; 11 min 30 s",
      description: "Registro del cruce de la frontera Tijuana–San Diego por el hombre bala David Smith, organizado con pacientes de un hospital psiquiátrico de Baja California.",
      curatorialText: "Téllez convierte el gesto circense en imagen geopolítica: un cuerpo disparado por encima del muro. La colaboración con los pacientes desactiva el documental compasivo y devuelve a la 'locura' su potencia crítica.",
      palette: ["#5A4A3A", "#C0B49E", "#8A2B1D"], featured: false,
      authors: ["javier-tellez"], themeSlugs: ["cuerpo-y-politica", "diaspora"], tagNames: ["video", "frontera"],
    },
    {
      slug: "sin-titulo-patineta", title: "Sin título (San Guinefort y otras devociones)", type: "INSTALACION",
      year: 1991, technique: "Instalación con objetos y video", materials: "Vitrinas, reliquias, monitores",
      description: "Reliquias apócrifas y santos populares en vitrinas de museo: la devoción como tecnología cultural. Obra clave del conceptualismo caribeño de los noventa.",
      curatorialText: "Hernández-Diez trabaja el cortocircuito entre fe, ciencia y espectáculo. Su museografía de lo sagrado-popular interroga qué merece vitrina y por qué.",
      palette: ["#6B6250", "#B8451A", "#1A1712"], featured: false, isDemo: true,
      authors: ["jose-antonio-hernandez-diez"], themeSlugs: ["arte-conceptual", "generacion-90"], tagNames: ["participación"],
    },
    {
      slug: "oni-thotho", title: "Oni thëpë thotho (Tramas del monte)", type: "DIBUJO",
      year: 2019, technique: "Acrílico sobre papel amate", materials: "Pigmento acrílico, papel artesanal",
      dimensions: "80 × 60 cm",
      description: "Secuencia de tramas y motivos del repertorio visual yanomami —pieles de serpiente, cestería, huellas— depurados hasta la abstracción.",
      curatorialText: "Hakihiiwe no 'traduce' su cultura al arte contemporáneo: demuestra que siempre fue contemporánea. Cada línea es memoria ecológica y afirmación de futuro.",
      palette: ["#B8451A", "#EFE3C8", "#1A1712"], featured: true, isDemo: true,
      authors: ["sheroanawe-hakihiiwe"], themeSlugs: ["amazonia", "linea-y-trama"], tagNames: ["dibujo", "trama"],
    },
    {
      slug: "crepusculo-caracas", title: "Crepúsculo", subtitle: "Serie Caracas nocturna", type: "FOTOGRAFIA",
      year: 2011, technique: "Fotografía de gran formato", materials: "Impresión inkjet sobre papel de algodón",
      dimensions: "110 × 165 cm",
      description: "El valle de Caracas en la hora azul: la ciudad como constelación anónima, bella y amenazante a la vez.",
      curatorialText: "Lee fotografía la distancia — entre la ciudad y quien la mira, entre pertenecer y partir. Su nocturno caraqueño es paisaje emocional de una generación.",
      palette: ["#101423", "#39405E", "#C98C2E"], featured: false, isDemo: true,
      authors: ["suwon-lee"], themeSlugs: ["territorio-y-paisaje", "diaspora", "luz-y-color"], tagNames: ["fotografía documental", "ciudad"],
    },
    {
      slug: "escritura-vibrante", title: "Escritura", type: "PINTURA",
      year: 1963, technique: "Óleo y alambre sobre madera", materials: "Madera, alambre, pintura",
      description: "Trazos de alambre suspendidos ante una trama pintada: la escritura de Soto vibra entre el gesto y la retícula.",
      palette: ["#1A1712", "#F5F1E8", "#8A8272"], featured: false,
      authors: ["jesus-rafael-soto"], themeSlugs: ["cinetismo", "linea-y-trama"], tagNames: ["vibración"],
      institutionSlug: "museo-soto",
    },
    {
      slug: "cromosaturacion", title: "Cromosaturación", type: "INSTALACION",
      year: 1965, yearEnd: 2017, technique: "Ambiente cromático transitable", materials: "Cámaras de luz fluorescente roja, verde y azul",
      description: "Tres cámaras saturadas de luz pura —roja, verde, azul— que desestabilizan la percepción: el color como experiencia física total.",
      curatorialText: "La Cromosaturación cumple el sueño radical del cinetismo: abolir el objeto. Solo queda el cuerpo del visitante bañado en color, obligado a recalibrar sus certezas perceptivas.",
      palette: ["#E03A3E", "#1D9E48", "#1B4FA0"], featured: false,
      authors: ["carlos-cruz-diez"], themeSlugs: ["luz-y-color", "cinetismo"], tagNames: ["luz", "participación"],
    },
    {
      slug: "esfera-virtual-demo", title: "Vibración en el plano", type: "GRABADO",
      year: 1968, technique: "Serigrafía", materials: "Tinta serigráfica sobre papel",
      dimensions: "70 × 70 cm",
      description: "Serigrafía de tramas superpuestas que generan moaré: edición pensada para democratizar la experiencia cinética.",
      palette: ["#1A1712", "#F5F1E8"], featured: false, isDemo: true,
      authors: ["jesus-rafael-soto"], themeSlugs: ["cinetismo"], tagNames: ["geometría", "vibración"],
      institutionSlug: "mercantil",
    },
  ];
  const artworks: Record<string, string> = {};
  await Promise.all(
    artworkData.map(async (a) => {
      const { authors, themeSlugs, tagNames, institutionSlug, ...rest } = a;
      const created = await db.artwork.create({
      data: {
        ...(rest as any),
        institutionId: institutionSlug ? inst[institutionSlug] : undefined,
        contributors: { create: authors.map((s) => ({ personId: persons[s], role: "AUTOR" })) },
        themes: themeSlugs ? { connect: themeSlugs.map((s) => ({ id: themes[s] })) } : undefined,
        tags: tagNames ? { connect: tagNames.map((n) => ({ id: tags[n] })) } : undefined,
      },
      });
      artworks[a.slug] = created.id;
    })
  );

  // Relaciones entre obras
  const rel = (from: string, to: string, type: string, note?: string) =>
    db.artworkRelation.create({ data: { fromId: artworks[from], toId: artworks[to], type: type as never, note } });
  await Promise.all([
    rel("penetrable-amarillo", "cromosaturacion", "DIALOGO", "Dos vías hacia la inmersión total: trama física y saturación lumínica."),
    rel("reticularea-1969", "dibujo-sin-papel-79", "SERIE", "La trama ambiental y su condensación mural."),
    rel("2ipm009", "coloritmo-1", "INFLUENCIA", "La retícula moderna revisitada desde el video."),
    rel("residente-pulido-ranchos", "abra-solar", "TEMA_COMPARTIDO", "Dos lecturas de la utopía moderna: celebración cívica y clausura crítica."),
    rel("escritura-vibrante", "penetrable-amarillo", "ESTUDIO_PREPARATORIO", "La vibración del plano que anticipa la inmersión."),
    rel("crepusculo-caracas", "cromointerferencia-maiquetia", "TEMA_COMPARTIDO", "Imágenes de la partida: la ciudad nocturna y el umbral del aeropuerto."),
  ]);

  // -------------------------------------------------------- Exposiciones
  console.log("→ Exposiciones…");
  const now = new Date();
  const exhibitionData: {
    slug: string; title: string; subtitle?: string; type: string; start?: string; end?: string;
    description: string; curatorialText?: string; venueSlug?: string; featured?: boolean; isDemo?: boolean;
    participants: { slug: string; role: string }[]; artworkSlugs: { slug: string; section?: string }[];
    themeSlugs?: string[];
  }[] = [
    {
      slug: "le-mouvement-1955", title: "Le Mouvement", type: "COLECTIVA",
      start: "1955-04-06", end: "1955-04-30",
      description: "Exposición fundacional del arte cinético en la Galerie Denise René de París, con Soto junto a Duchamp, Tinguely, Calder, Agam y Vasarely.",
      curatorialText: "Punto de partida oficial del cinetismo: el movimiento —real o virtual— como nuevo material del arte. Para los venezolanos de París, la confirmación de que la modernidad podía hablarse desde el Sur.",
      featured: false,
      participants: [{ slug: "jesus-rafael-soto", role: "ARTISTA" }],
      artworkSlugs: [],
      themeSlugs: ["cinetismo"],
    },
    {
      slug: "reticularea-mba-1969", title: "Gego: Reticulárea", type: "INDIVIDUAL",
      start: "1969-06-01", end: "1969-07-15",
      description: "Presentación de la Reticulárea en el Museo de Bellas Artes de Caracas: una sala envuelta en tramas metálicas que redefinió la escultura latinoamericana.",
      curatorialText: "La exposición donde el espacio venezolano se volvió obra. La crítica tardaría décadas en medir su radicalidad.",
      venueSlug: "mba-caracas", featured: true,
      participants: [{ slug: "gego", role: "ARTISTA" }],
      artworkSlugs: [{ slug: "reticularea-1969" }],
      themeSlugs: ["linea-y-trama"],
    },
    {
      slug: "invencion-concreta-2013", title: "La invención concreta", subtitle: "Colección Patricia Phelps de Cisneros", type: "COLECTIVA",
      start: "2013-01-22", end: "2013-09-16",
      description: "Gran lectura de la abstracción geométrica latinoamericana en el Museo Reina Sofía (Madrid), a partir de la CPPC: Soto, Gego, Otero, Cruz-Diez y sus pares del continente.",
      curatorialText: "Curada por Gabriel Pérez-Barreiro y Manuel Borja-Villel, consagró internacionalmente el relato constructivo latinoamericano y el papel de las colecciones privadas en su escritura.",
      featured: true,
      participants: [
        { slug: "jesus-rafael-soto", role: "ARTISTA" },
        { slug: "gego", role: "ARTISTA" },
        { slug: "alejandro-otero", role: "ARTISTA" },
        { slug: "carlos-cruz-diez", role: "ARTISTA" },
      ],
      artworkSlugs: [{ slug: "coloritmo-1", section: "Ritmo y estructura" }, { slug: "dibujo-sin-papel-79", section: "La línea liberada" }, { slug: "fisicromia-1", section: "Color en el tiempo" }],
      themeSlugs: ["abstraccion-geometrica", "memoria-y-archivo"],
    },
    {
      slug: "contesting-modernity-2018", title: "Contesting Modernity", subtitle: "Informalism in Venezuela, 1955–1975", type: "COLECTIVA",
      start: "2018-11-18", end: "2019-01-21",
      description: "Exposición del Museum of Fine Arts de Houston dedicada al informalismo venezolano: la otra cara, matérica y disidente, de la modernidad geométrica.",
      curatorialText: "Frente al relato oficial del país cinético, la muestra recuperó a los pintores de la materia y el gesto — recordatorio de que toda modernidad produce sus contracorrientes.",
      venueSlug: "mfah", featured: false,
      participants: [],
      artworkSlugs: [],
      themeSlugs: ["informalismo", "modernidad-y-utopia"],
    },
    {
      slug: "el-pais-vibrante", title: "El país vibrante", subtitle: "Cinetismo venezolano: archivo y presente", type: "COLECTIVA",
      start: "2026-03-12", end: "2026-11-30",
      description: "Lectura curatorial del cinetismo desde el presente: obras históricas de Soto, Cruz-Diez y Otero en diálogo con Magdalena Fernández y la generación digital.",
      curatorialText: "¿Qué vibra hoy del país que quiso ser moderno? La muestra propone el cinetismo no como estilo clausurado sino como pregunta abierta sobre percepción, técnica y promesa social.",
      venueSlug: "gan", featured: true, isDemo: true,
      participants: [
        { slug: "jesus-rafael-soto", role: "ARTISTA" },
        { slug: "carlos-cruz-diez", role: "ARTISTA" },
        { slug: "magdalena-fernandez", role: "ARTISTA" },
        { slug: "ariel-jimenez", role: "CURADOR" },
      ],
      artworkSlugs: [
        { slug: "penetrable-amarillo", section: "Inmersiones" },
        { slug: "cromosaturacion", section: "Inmersiones" },
        { slug: "2ipm009", section: "Herencias" },
        { slug: "escritura-vibrante", section: "Vibraciones" },
        { slug: "esfera-virtual-demo", section: "Vibraciones" },
      ],
      themeSlugs: ["cinetismo", "luz-y-color"],
    },
    {
      slug: "memorias-del-monte", title: "Memorias del monte", subtitle: "Sheroanawe Hakihiiwe y el dibujo amazónico", type: "INDIVIDUAL",
      start: "2027-02-10", end: "2027-06-20",
      description: "Primera individual del artista yanomami en la plataforma: tramas, cantos y memoria ecológica del Alto Orinoco.",
      venueSlug: "sala-mendoza", featured: true, isDemo: true,
      participants: [
        { slug: "sheroanawe-hakihiiwe", role: "ARTISTA" },
        { slug: "gabriela-rangel", role: "CURADOR" },
      ],
      artworkSlugs: [{ slug: "oni-thotho" }],
      themeSlugs: ["amazonia", "linea-y-trama"],
    },
  ];
  const exhibitions: Record<string, string> = {};
  await Promise.all(
    exhibitionData.map(async (e) => {
      const { participants, artworkSlugs, themeSlugs, venueSlug, start, end, ...rest } = e;
      const created = await db.exhibition.create({
      data: {
        ...(rest as any),
        startDate: start ? new Date(start) : undefined,
        endDate: end ? new Date(end) : undefined,
        venueId: venueSlug ? inst[venueSlug] : undefined,
        participants: { create: participants.map((p) => ({ personId: persons[p.slug], role: p.role as never })) },
        artworks: { create: artworkSlugs.map((a, i) => ({ artworkId: artworks[a.slug], section: a.section, order: i })) },
        themes: themeSlugs ? { connect: themeSlugs.map((s) => ({ id: themes[s] })) } : undefined,
      },
      });
      exhibitions[e.slug] = created.id;
    })
  );

  // --------------------------------------------------------- Colecciones
  console.log("→ Colecciones…");
  const cppc = db.collection.create({
    data: {
      slug: "cppc", name: "Colección Patricia Phelps de Cisneros", type: "PRIVADA", featured: true,
      focus: "Abstracción geométrica y cinetismo latinoamericano, con núcleos de artistas viajeros y arte contemporáneo.",
      description: "Iniciada en los años setenta, la CPPC construyó el corpus más influyente de arte constructivo latinoamericano y lo internacionalizó mediante donaciones (más de 200 obras al MoMA), publicaciones, seminarios y becas. Es caso de estudio mundial sobre cómo una colección privada puede reescribir el canon.",
      collectorId: persons["patricia-phelps-de-cisneros"],
      institutionId: inst["fundacion-cisneros"],
      artworks: {
        create: [
          { artworkId: artworks["dibujo-sin-papel-79"], acquisitionYear: 1988, note: "Núcleo Gego" },
          { artworkId: artworks["coloritmo-1"], acquisitionYear: 1979 },
          { artworkId: artworks["escritura-vibrante"], acquisitionYear: 1984 },
        ],
      },
    },
  });
  const gan = db.collection.create({
    data: {
      slug: "coleccion-gan", name: "Colección Galería de Arte Nacional", type: "PUBLICA", featured: true,
      focus: "Patrimonio artístico venezolano desde el período colonial hasta el presente.",
      description: "El acervo público más completo del arte venezolano: más de siete mil obras, entre ellas la sala permanente de la Reticulárea de Gego.",
      institutionId: inst["gan"],
      artworks: { create: [{ artworkId: artworks["reticularea-1969"], note: "Sala permanente" }, { artworkId: artworks["fisicromia-1"] }] },
    },
  });
  const mercantil = db.collection.create({
    data: {
      slug: "coleccion-mercantil", name: "Colección Mercantil", type: "CORPORATIVA", featured: false,
      focus: "Arte venezolano moderno y contemporáneo; papel y fotografía.",
      description: "Una de las colecciones corporativas más consistentes del país, con programas de exposición, publicación y conservación abiertos al público.",
      institutionId: inst["mercantil"],
      artworks: { create: [{ artworkId: artworks["esfera-virtual-demo"], acquisitionYear: 1998 }, { artworkId: artworks["crepusculo-caracas"], acquisitionYear: 2013 }] },
    },
  });
  await Promise.all([cppc, gan, mercantil]);

  // -------------------------------------------------------- Publicaciones
  console.log("→ Publicaciones…");
  const pubData: {
    slug: string; title: string; subtitle?: string; type: string; year?: number; publisher?: string; city?: string;
    isbn?: string; pages?: number; abstract?: string; palette: string[]; featured?: boolean; isDemo?: boolean;
    contributors: { slug: string; role: string }[]; themeSlugs?: string[]; exhibitionSlug?: string;
  }[] = [
    {
      slug: "conversaciones-con-soto", title: "Conversaciones con Jesús Soto", type: "LIBRO", year: 2005,
      publisher: "Fundación Cisneros", city: "Caracas / Nueva York", pages: 224,
      abstract: "Ariel Jiménez conversa con Soto a lo largo de años: infancia en Ciudad Bolívar, París, la vibración, la desmaterialización. Documento esencial de primera mano sobre el proyecto cinético.",
      palette: ["#1A1712", "#F2C230", "#F5F1E8"], featured: true,
      contributors: [{ slug: "ariel-jimenez", role: "AUTOR" }, { slug: "jesus-rafael-soto", role: "COAUTOR" }],
      themeSlugs: ["cinetismo", "memoria-y-archivo"],
    },
    {
      slug: "gego-transparencia", title: "Gego: Between Transparency and the Invisible", type: "CATALOGO", year: 2005,
      publisher: "Museum of Fine Arts, Houston", city: "Houston", pages: 240,
      abstract: "Catálogo de referencia sobre los dibujos y tramas de Gego, con ensayos de Luis Pérez-Oramas y otros: la línea como pensamiento.",
      palette: ["#A9A192", "#4C463C", "#F5F1E8"], featured: true,
      contributors: [{ slug: "luis-perez-oramas", role: "EDITOR" }],
      themeSlugs: ["linea-y-trama"],
    },
    {
      slug: "invencion-concreta-catalogo", title: "La invención concreta", subtitle: "Catálogo de exposición", type: "CATALOGO", year: 2013,
      publisher: "Museo Reina Sofía / Fundación Cisneros", city: "Madrid", pages: 320,
      abstract: "Catálogo de la exposición homónima: ensayos, cronologías y láminas del constructivismo latinoamericano en la CPPC.",
      palette: ["#1B4FA0", "#F5F1E8", "#E03A3E"], featured: false,
      contributors: [{ slug: "patricia-phelps-de-cisneros", role: "COLABORADOR" }],
      themeSlugs: ["abstraccion-geometrica", "memoria-y-archivo"],
      exhibitionSlug: "invencion-concreta-2013",
    },
    {
      slug: "cruz-diez-reflexion", title: "Reflexión sobre el color", type: "LIBRO", year: 1989,
      publisher: "Fundación Juan March / ediciones varias", city: "Caracas", pages: 180,
      abstract: "Tratado teórico de Cruz-Diez: el color como acontecimiento autónomo, sus circunstancias y sus dispositivos. Texto fundacional del pensamiento cromático latinoamericano.",
      palette: ["#E03A3E", "#1D9E48", "#1B4FA0", "#F2C230"], featured: true,
      contributors: [{ slug: "carlos-cruz-diez", role: "AUTOR" }],
      themeSlugs: ["luz-y-color"],
    },
    {
      slug: "modernidad-silenciada", title: "La modernidad silenciada", subtitle: "Ensayos sobre arquitectura, petróleo e imagen", type: "ENSAYO", year: 2015,
      publisher: "Ediciones CHAC (edición de estudio)", city: "Caracas", pages: 96,
      abstract: "Ensayo panorámico sobre la iconografía de la modernidad petrolera venezolana y su revisión crítica por la generación de los noventa: Apóstol, Téllez, Hernández-Diez.",
      palette: ["#7E8B94", "#3B4148", "#C9CDBD"], featured: false, isDemo: true,
      contributors: [{ slug: "gabriela-rangel", role: "AUTOR" }],
      themeSlugs: ["modernidad-y-utopia", "generacion-90"],
    },
    {
      slug: "el-pais-vibrante-catalogo", title: "El país vibrante", subtitle: "Catálogo de exposición", type: "CATALOGO", year: 2026,
      publisher: "CHAC VZLA / GAN", city: "Caracas", pages: 168,
      abstract: "Catálogo de la exposición homónima: ensayos sobre el cinetismo como pregunta contemporánea, fichas de obra y cronología ampliada.",
      palette: ["#D96A1B", "#1A1712", "#F5F1E8"], featured: true, isDemo: true,
      contributors: [{ slug: "ariel-jimenez", role: "EDITOR" }, { slug: "magdalena-fernandez", role: "COLABORADOR" }],
      themeSlugs: ["cinetismo"],
      exhibitionSlug: "el-pais-vibrante",
    },
    {
      slug: "marisol-catalogo-razonado", title: "Marisol: A Retrospective", type: "CATALOGO", year: 2023,
      publisher: "Buffalo AKG Art Museum", city: "Buffalo", pages: 352,
      abstract: "Catálogo de la gran retrospectiva itinerante de Marisol, que reposicionó a la escultora venezolana en el relato del pop y más allá.",
      palette: ["#8A5A34", "#D9C9A5", "#1A1712"], featured: false,
      contributors: [{ slug: "marisol-escobar", role: "COLABORADOR" }],
      themeSlugs: ["cuerpo-y-politica", "diaspora"],
    },
    {
      slug: "cuadernos-amazonia", title: "Cuadernos de la Amazonía", subtitle: "Arte, territorio y saberes originarios", type: "REVISTA", year: 2024,
      publisher: "CHAC VZLA (edición de estudio)", city: "Caracas", pages: 72,
      abstract: "Dossier monográfico sobre prácticas artísticas amazónicas contemporáneas, con un núcleo dedicado a Sheroanawe Hakihiiwe.",
      palette: ["#B8451A", "#EFE3C8", "#1A1712"], featured: false, isDemo: true,
      contributors: [{ slug: "sheroanawe-hakihiiwe", role: "COLABORADOR" }, { slug: "gabriela-rangel", role: "EDITOR" }],
      themeSlugs: ["amazonia", "territorio-y-paisaje"],
    },
  ];
  await Promise.all(
    pubData.map((p) => {
      const { contributors, themeSlugs, exhibitionSlug, ...rest } = p;
      return db.publication.create({
        data: {
          ...(rest as any),
          exhibitionId: exhibitionSlug ? exhibitions[exhibitionSlug] : undefined,
          contributors: { create: contributors.map((c) => ({ personId: persons[c.slug], role: c.role as never })) },
          themes: themeSlugs ? { connect: themeSlugs.map((s) => ({ id: themes[s] })) } : undefined,
        },
      });
    })
  );

  // -------------------------------------------------- Archivo de la Palabra
  console.log("→ Archivo de la Palabra…");
  const oralData: {
    slug: string; title: string; type: string; format: string; durationMin: number; recordedAt: string;
    location?: string; description: string; transcript: string; featured?: boolean;
    participants: { slug: string; role: string }[];
    artworkMentions?: { slug: string; timestamp?: string; quote?: string }[];
    exhibitionMentions?: { slug: string; timestamp?: string }[];
    themeSlugs?: string[]; tagNames?: string[];
  }[] = [
    {
      slug: "conversacion-magdalena-fernandez", title: "La retícula que respira: conversación con Magdalena Fernández",
      type: "ENTREVISTA", format: "VIDEO", durationMin: 62, recordedAt: "2025-11-14", location: "Caracas",
      description: "Conversación sobre la herencia cinética, las pinturas móviles y el sonido de la selva dentro de la abstracción. Registro del programa Archivo de la Palabra de CHAC VZLA. (Contenido de demostración basado en fuentes públicas.)",
      featured: true,
      transcript: `CHAC VZLA: Su obra suele describirse como una continuación del cinetismo por otros medios. ¿Se reconoce en esa lectura?

Magdalena Fernández: Me reconozco en la pregunta, más que en la etiqueta. El cinetismo venezolano nos dejó una intuición enorme: que la obra no es una cosa sino un comportamiento. Lo que yo intento es someter esa intuición a otras condiciones — al canto de un pájaro, a la lluvia, a lo precario. La retícula moderna era perfecta; la mía duda, tiembla, se equivoca.

CHAC VZLA: En 2iPM009 una trama blanca vibra con el canto de un ave. ¿Cómo llegó a ese cruce?

Magdalena Fernández: Fue casi una travesura: puse a Mondrian a escuchar la selva. Grabé el canto, analicé sus frecuencias y dejé que deformara la grilla. Descubrí que la geometría no se rompe: se vuelve viva. Ese es mi país vibrante — no el de la máquina, el del monte.

CHAC VZLA: ¿Qué relación guarda con la Reticulárea de Gego?

Magdalena Fernández: De devoción absoluta. Gego entendió antes que nadie que la línea podía ser un organismo. Cuando estuve en la sala de la GAN comprendí que no había que imitar la forma sino la actitud: trabajar con el error, con la gravedad, con lo que se cae. Mis videos son reticuláreas de luz, si se quiere.

CHAC VZLA: ¿Y el futuro del archivo cinético venezolano?

Magdalena Fernández: Necesita dejar de ser nostalgia. Que un estudiante pueda ver un Coloritmo, una Fisicromía y un video mío en la misma pantalla y entender que es una sola conversación de setenta años. Para eso sirven plataformas como esta: para que la vibración no se apague.`,
      participants: [
        { slug: "magdalena-fernandez", role: "ENTREVISTADO" },
        { slug: "ariel-jimenez", role: "ENTREVISTADOR" },
      ],
      artworkMentions: [
        { slug: "2ipm009", timestamp: "00:18:40", quote: "Puse a Mondrian a escuchar la selva." },
        { slug: "reticularea-1969", timestamp: "00:31:05", quote: "Mis videos son reticuláreas de luz, si se quiere." },
        { slug: "coloritmo-1", timestamp: "00:52:10" },
      ],
      exhibitionMentions: [{ slug: "el-pais-vibrante", timestamp: "00:55:00" }],
      themeSlugs: ["cinetismo", "linea-y-trama"], tagNames: ["video", "movimiento"],
    },
    {
      slug: "testimonio-ariel-jimenez-soto", title: "Escuchar a Soto: testimonio de Ariel Jiménez",
      type: "TESTIMONIO", format: "AUDIO", durationMin: 48, recordedAt: "2025-09-02", location: "Caracas",
      description: "El curador e historiador evoca sus años de conversación con Jesús Soto: el método, las obsesiones, la Venezuela que lo formó. (Contenido de demostración basado en fuentes públicas.)",
      featured: true,
      transcript: `Ariel Jiménez: Lo primero que hay que decir de Soto es que no hablaba de arte: hablaba del universo. Uno llegaba con preguntas de historiador — fechas, influencias, técnicas — y él respondía con física, con música barroca, con Mondrian como quien cita a un pariente.

Las conversaciones que publicamos con la Fundación Cisneros fueron años de grabadora encendida. Había en él una convicción absoluta: que la obra no representa el movimiento, lo produce. Que el espectador no mira, participa. Hoy suena obvio; en 1950 era un salto al vacío.

Recuerdo su relato del Penetrable: quería una obra sin ninguna jerarquía, donde el ojo ya no pudiera dominar nada y el cuerpo tuviera que asumir el mando. «La vibración — me decía — es el estado natural de lo real; la estabilidad es una ilusión burguesa». Se reía después, claro.

Para el archivo que ahora se construye, mi recomendación es simple: no momificar. Soto detestaba la idea del museo como mausoleo. Cada registro, cada ficha, cada transcripción debería conservar algo de esa vibración inicial. Si el archivo no tiembla un poco, no es Soto.`,
      participants: [{ slug: "ariel-jimenez", role: "PONENTE" }],
      artworkMentions: [
        { slug: "penetrable-amarillo", timestamp: "00:22:15", quote: "Quería una obra donde el cuerpo tuviera que asumir el mando." },
        { slug: "esfera-caracas", timestamp: "00:40:30" },
      ],
      themeSlugs: ["cinetismo", "memoria-y-archivo"], tagNames: ["vibración"],
    },
    {
      slug: "conversatorio-modernidad-ruinas", title: "Modernidad y sus ruinas: conversatorio con Alexander Apóstol",
      type: "CONVERSATORIO", format: "VIDEO", durationMin: 85, recordedAt: "2026-01-22", location: "Madrid / Caracas (virtual)",
      description: "Diálogo sobre fotografía, arquitectura moderna y petroestado: de Residente Pulido a los ensayos visuales recientes. (Contenido de demostración basado en fuentes públicas.)",
      featured: true,
      transcript: `Gabriela Rangel: Tu obra vuelve una y otra vez a la arquitectura moderna venezolana. ¿Qué encontraste ahí?

Alexander Apóstol: Un decorado. La modernidad venezolana fue en gran medida una escenografía financiada por el petróleo: se construyó la imagen del progreso antes que el progreso. Cuando en Residente Pulido sello digitalmente los edificios — sin puertas, sin ventanas — solo hago visible lo que ya estaba: son monumentos herméticos, promesas a las que nunca se pudo entrar.

Gabriela Rangel: Hay quien lee esas imágenes como elegía y quien las lee como denuncia.

Alexander Apóstol: Son las dos cosas. Yo crecí dentro de esa utopía; mi crítica es también un duelo. El título de la serie viene de la publicidad de cerámicas: 'residente pulido', la casa perfecta, la superficie impecable. Venezuela pulió superficies durante medio siglo.

Gabriela Rangel: ¿Cómo se relaciona esto con quienes hoy documentan la diáspora?

Alexander Apóstol: El aeropuerto de Maiquetía es el gran monumento involuntario: la gente se fotografía los pies sobre el piso de Cruz-Diez al partir. Una obra cinética convertida en frontera emocional. Ninguna instalación contemporánea ha logrado esa densidad — la historia se la dio sola.`,
      participants: [
        { slug: "alexander-apostol", role: "ENTREVISTADO" },
        { slug: "gabriela-rangel", role: "MODERADOR" },
      ],
      artworkMentions: [
        { slug: "residente-pulido-ranchos", timestamp: "00:12:20", quote: "Son monumentos herméticos, promesas a las que nunca se pudo entrar." },
        { slug: "cromointerferencia-maiquetia", timestamp: "01:02:45", quote: "Una obra cinética convertida en frontera emocional." },
      ],
      themeSlugs: ["modernidad-y-utopia", "diaspora", "generacion-90"], tagNames: ["fotografía documental", "ciudad"],
    },
    {
      slug: "visita-guiada-reticularea", title: "Visita guiada: la sala Reticulárea",
      type: "VISITA_GUIADA", format: "AUDIO", durationMin: 27, recordedAt: "2025-06-18", location: "Galería de Arte Nacional, Caracas",
      description: "Recorrido sonoro por la sala permanente de la Reticulárea: historia, conservación y claves de lectura para todo público. (Contenido de demostración.)",
      transcript: `Guía: Bienvenidos a la sala Reticulárea. Antes de entrar, una advertencia amorosa: aquí no hay un punto de vista correcto. Gego diseñó este ambiente en 1969 para que cada visitante lo recorra y lo complete.

Observen las uniones: pequeñas articulaciones de acero que permiten a la trama moverse mínimamente con el aire. No es descuido, es programa. Donde la escultura tradicional busca permanencia, Gego acepta la contingencia.

Un dato de conservación: cada nodo está inventariado; la sala se remonta siguiendo planos y fotografías históricas, pero nunca queda exactamente igual. La obra tiene, literalmente, biografía.

Al salir, piensen en esto: una mujer que huyó de Europa en 1939 construyó aquí, con alambre, la imagen más generosa de lo colectivo que tiene el arte venezolano — una red donde ningún nudo manda.`,
      participants: [{ slug: "luis-perez-oramas", role: "GUIA" }],
      artworkMentions: [{ slug: "reticularea-1969", timestamp: "00:02:10" }],
      exhibitionMentions: [{ slug: "reticularea-mba-1969" }],
      themeSlugs: ["linea-y-trama"], tagNames: ["trama"],
    },
    {
      slug: "conferencia-coleccionar-sur", title: "Coleccionar desde el Sur",
      type: "CONFERENCIA", format: "VIDEO", durationMin: 71, recordedAt: "2024-10-09", location: "Nueva York",
      description: "Conferencia sobre el papel de las colecciones privadas en la internacionalización del arte latinoamericano, con la CPPC como caso central. (Contenido de demostración basado en fuentes públicas.)",
      transcript: `Ponente: Una colección es una tesis sobre la historia. Cuando la Colección Patricia Phelps de Cisneros decidió que la abstracción geométrica latinoamericana merecía el centro del relato — y no la nota al pie folclórica — no compró obras: compró un argumento. Y lo donó, literalmente, al MoMA, para que el argumento fuera irreversible.

El caso venezolano es ejemplar y trágico a la vez. Ejemplar, porque pocas escenas produjeron una constelación así: Soto, Otero, Cruz-Diez, Gego. Trágico, porque el colapso institucional del país transfirió a manos privadas y extranjeras la responsabilidad de custodiar esa memoria.

La pregunta que dejo: ¿puede un archivo digital — público, relacional, abierto — reequilibrar esa balanza? Yo creo que sí: la soberanía cultural del siglo XXI no se juega solo en las bóvedas, se juega en los metadatos.`,
      participants: [{ slug: "gabriela-rangel", role: "PONENTE" }, { slug: "patricia-phelps-de-cisneros", role: "ENTREVISTADO" }],
      artworkMentions: [{ slug: "coloritmo-1" }, { slug: "dibujo-sin-papel-79" }],
      exhibitionMentions: [{ slug: "invencion-concreta-2013" }],
      themeSlugs: ["memoria-y-archivo", "abstraccion-geometrica"],
    },
    {
      slug: "charla-sheroanawe", title: "Dibujar la memoria del monte",
      type: "CHARLA", format: "AUDIO", durationMin: 39, recordedAt: "2026-04-03", location: "Caracas",
      description: "Sheroanawe Hakihiiwe conversa sobre papel, cantos y transmisión: cómo un motivo yanomami se vuelve dibujo contemporáneo. (Contenido de demostración basado en fuentes públicas.)",
      transcript: `Sheroanawe Hakihiiwe: Mi abuela pintaba el cuerpo con onoto y con carbón. Esos caminos que ella hacía en la piel son los que yo pongo ahora en el papel. No son decoración: cada línea tiene nombre, cada trama es una planta, una serpiente, un canto.

Empecé haciendo papel con fibras del monte, con Laura Anderson, hace muchos años. Después entendí que el papel era también un territorio: si el monte desaparece, esos dibujos van a ser lo que quede. Por eso digo que mi trabajo es memoria, no estilo.

Cuando expongo en Caracas o afuera, la gente pregunta si es arte abstracto. Yo respondo: es concreto. Más concreto que muchas cosas que llaman realistas. Es la piel de la anaconda, es la semilla, es el rastro del báquiro. Lo que pasa es que ustedes lo ven por primera vez.`,
      participants: [{ slug: "sheroanawe-hakihiiwe", role: "ENTREVISTADO" }],
      artworkMentions: [{ slug: "oni-thotho", timestamp: "00:14:50", quote: "Cada línea tiene nombre, cada trama es una planta, una serpiente, un canto." }],
      exhibitionMentions: [{ slug: "memorias-del-monte" }],
      themeSlugs: ["amazonia", "linea-y-trama"], tagNames: ["dibujo"],
    },
  ];
  const orals: Record<string, string> = {};
  await Promise.all(
    oralData.map(async (o) => {
      const { participants, artworkMentions, exhibitionMentions, themeSlugs, tagNames, recordedAt, ...rest } = o;
      const created = await db.oralRecord.create({
      data: {
        ...(rest as any),
        isDemo: true,
        recordedAt: new Date(recordedAt),
        participants: { create: participants.map((p) => ({ personId: persons[p.slug], role: p.role as never })) },
        artworkMentions: artworkMentions
          ? { create: artworkMentions.map((m) => ({ artworkId: artworks[m.slug], timestamp: m.timestamp, quote: m.quote })) }
          : undefined,
        exhibitionMentions: exhibitionMentions
          ? { create: exhibitionMentions.map((m) => ({ exhibitionId: exhibitions[m.slug], timestamp: m.timestamp })) }
          : undefined,
        themes: themeSlugs ? { connect: themeSlugs.map((s) => ({ id: themes[s] })) } : undefined,
        tags: tagNames ? { connect: tagNames.map((n) => ({ id: tags[n] })) } : undefined,
      },
      });
      orals[o.slug] = created.id;
    })
  );

  // ------------------------------------------------------------ Cronología
  console.log("→ Cronología…");
  const events: { year: number; title: string; kind: string; description?: string; personSlug?: string; exhibitionSlug?: string }[] = [
    { year: 1917, title: "Fundación del Museo de Bellas Artes de Caracas", kind: "FUNDACION", description: "Primer museo de arte del país; su sede moderna sería obra de Carlos Raúl Villanueva." },
    { year: 1948, title: "Taller Libre de Arte", kind: "ACONTECIMIENTO", description: "Espacio de experimentación que incubó a la generación abstracta caraqueña." },
    { year: 1950, title: "Los Disidentes en París", kind: "ACONTECIMIENTO", description: "Otero y sus compañeros publican el manifiesto contra el academicismo venezolano.", personSlug: "alejandro-otero" },
    { year: 1955, title: "«Le Mouvement», Galerie Denise René", kind: "EXPOSICION", description: "Nace oficialmente el cinetismo; Soto entre los fundadores.", exhibitionSlug: "le-mouvement-1955", personSlug: "jesus-rafael-soto" },
    { year: 1957, title: "Primeras Fisicromías de Cruz-Diez", kind: "OBRA", personSlug: "carlos-cruz-diez" },
    { year: 1969, title: "Reticulárea en el MBA", kind: "EXPOSICION", description: "Gego redefine la escultura como ambiente.", exhibitionSlug: "reticularea-mba-1969", personSlug: "gego" },
    { year: 1973, title: "Se inauguran el Museo Jesús Soto y el MACC", kind: "FUNDACION", description: "Ciudad Bolívar y Caracas consolidan la infraestructura museística moderna." },
    { year: 1974, title: "Cromointerferencia en Maiquetía", kind: "OBRA", description: "Cruz-Diez firma el umbral cromático del país.", personSlug: "carlos-cruz-diez" },
    { year: 1976, title: "Creación de la Galería de Arte Nacional", kind: "FUNDACION" },
    { year: 1982, title: "Abra Solar en Plaza Venezuela", kind: "OBRA", personSlug: "alejandro-otero" },
    { year: 1996, title: "Esfera Caracas sobre la autopista", kind: "OBRA", personSlug: "jesus-rafael-soto" },
    { year: 2001, title: "Residente Pulido", kind: "OBRA", description: "Apóstol clausura la utopía moderna en fotografía.", personSlug: "alexander-apostol" },
    { year: 2005, title: "Muere Jesús Soto; Téllez dispara un hombre bala sobre la frontera", kind: "ACONTECIMIENTO", description: "Fin de una era y radicalización de la siguiente.", personSlug: "javier-tellez" },
    { year: 2013, title: "«La invención concreta» en el Reina Sofía", kind: "EXPOSICION", exhibitionSlug: "invencion-concreta-2013" },
    { year: 2016, title: "Donación CPPC al MoMA", kind: "ACONTECIMIENTO", description: "Más de cien obras latinoamericanas ingresan a la colección del MoMA.", personSlug: "patricia-phelps-de-cisneros" },
    { year: 2019, title: "Muere Carlos Cruz-Diez", kind: "ACONTECIMIENTO", personSlug: "carlos-cruz-diez" },
    { year: 2022, title: "Sheroanawe Hakihiiwe en la Bienal de Venecia", kind: "ACONTECIMIENTO", description: "El dibujo amazónico venezolano en la escena global.", personSlug: "sheroanawe-hakihiiwe" },
  ];
  await Promise.all(
    events.map((e) =>
      db.timelineEvent.create({
        data: {
          year: e.year,
          title: e.title,
          kind: e.kind as never,
          description: e.description,
          personId: e.personSlug ? persons[e.personSlug] : undefined,
          exhibitionId: e.exhibitionSlug ? exhibitions[e.exhibitionSlug] : undefined,
        },
      })
    )
  );

  // -------------------------------------------------------------- Dossiers
  console.log("→ Dossiers…");
  await Promise.all([
  db.researchDossier.create({
    data: {
      slug: "cinetismo-espacio-publico", title: "El cinetismo como infraestructura: arte y espacio público en Venezuela",
      summary: "¿Qué significa que las obras más radicales de la vanguardia venezolana vivan en autopistas y aeropuertos? Este dossier estudia la integración arte-ciudad como política cultural y como destino crítico.",
      body: `El caso venezolano es único: ninguna otra escena convirtió su vanguardia abstracta en infraestructura pública con tal escala. De la Ciudad Universitaria de Villanueva al piso de Maiquetía, la abstracción se volvió experiencia cotidiana y masiva.

Este dossier reúne tres núcleos: (1) las obras públicas de Soto, Otero y Cruz-Diez y sus condiciones actuales de conservación; (2) la lectura crítica de la generación de los noventa, para quienes esa infraestructura es también ruina y símbolo; (3) la resignificación popular — el piso de Maiquetía como rito de despedida de la diáspora.

Hipótesis de trabajo: en Venezuela el cinetismo no fue estilo sino contrato social estético. Su estudio exige cruzar historia del arte, urbanismo y memoria colectiva — exactamente el tipo de cruce para el que este archivo fue diseñado.`,
      featured: true, isDemo: true,
      authorId: persons["ariel-jimenez"],
      artworks: { connect: [{ id: artworks["esfera-caracas"] }, { id: artworks["abra-solar"] }, { id: artworks["cromointerferencia-maiquetia"] }, { id: artworks["penetrable-amarillo"] }] },
      persons: { connect: [{ id: persons["jesus-rafael-soto"] }, { id: persons["carlos-cruz-diez"] }, { id: persons["alejandro-otero"] }] },
      themes: { connect: [{ id: themes["arte-y-espacio-publico"] }, { id: themes["cinetismo"] }, { id: themes["modernidad-y-utopia"] }] },
    },
  }),
  db.researchDossier.create({
    data: {
      slug: "gego-dibujo-expandido", title: "Gego y el dibujo expandido: de la Reticulárea a los Dibujos sin papel",
      summary: "Seguimiento documental de la línea gego-iana: fuentes, planos de montaje, fotografías históricas y su descendencia contemporánea.",
      body: `La obra de Gego resiste las categorías: ni escultura, ni dibujo, ni arquitectura. Este dossier organiza el corpus documental disponible — planos de montaje de la Reticulárea, registros fotográficos de 1969, correspondencia técnica — y lo cruza con las prácticas contemporáneas que la reclaman como origen.

Un capítulo especial atiende la conservación: la Reticulárea se remonta en cada instalación siguiendo protocolos que son, en sí mismos, un objeto de estudio sobre autenticidad y variabilidad en el arte contemporáneo.`,
      featured: true, isDemo: true,
      authorId: persons["luis-perez-oramas"],
      artworks: { connect: [{ id: artworks["reticularea-1969"] }, { id: artworks["dibujo-sin-papel-79"] }, { id: artworks["2ipm009"] }] },
      persons: { connect: [{ id: persons["gego"] }, { id: persons["magdalena-fernandez"] }] },
      exhibitions: { connect: [{ id: exhibitions["reticularea-mba-1969"] }] },
      themes: { connect: [{ id: themes["linea-y-trama"] }] },
    },
  }),
  db.researchDossier.create({
    data: {
      slug: "fotografia-critica-modernidad", title: "La cámara contra la utopía: fotografía venezolana y crítica de la modernidad",
      summary: "De Residente Pulido a los nocturnos de Suwon Lee: cómo la fotografía contemporánea desmontó la imagen del país moderno.",
      body: `La modernidad venezolana fue, ante todo, una producción de imágenes. Este dossier examina cómo la fotografía de las últimas tres décadas opera sobre ese archivo visual: sellando edificios (Apóstol), oscureciendo el valle (Lee), documentando rituales de partida.

Se propone una lectura comparada con el archivo oral: los testimonios de la diáspora citan una y otra vez las mismas obras públicas que la fotografía crítica interroga.`,
      featured: false, isDemo: true,
      authorId: persons["gabriela-rangel"],
      artworks: { connect: [{ id: artworks["residente-pulido-ranchos"] }, { id: artworks["crepusculo-caracas"] }, { id: artworks["cromointerferencia-maiquetia"] }] },
      persons: { connect: [{ id: persons["alexander-apostol"] }, { id: persons["suwon-lee"] }] },
      themes: { connect: [{ id: themes["modernidad-y-utopia"] }, { id: themes["diaspora"] }, { id: themes["territorio-y-paisaje"] }] },
    },
  }),
  ]);

  // ------------------------------------------------------------- Educación
  console.log("→ Educación…");
  await Promise.all([
  db.educationalProgram.create({
    data: {
      slug: "introduccion-cinetismo", title: "Ver con el cuerpo: introducción al cinetismo venezolano",
      type: "CAPSULA", level: "INTRODUCTORIO", audience: "Público general y docentes de secundaria", duration: "4 sesiones · 90 min",
      description: "Cápsula temática para descubrir el cinetismo sin tecnicismos: qué es la vibración, por qué el espectador completa la obra y dónde encontrar estas piezas en la ciudad.",
      featured: true, isDemo: true,
      modules: {
        create: [
          {
            order: 1, title: "El ojo inquieto",
            description: "Qué ve el ojo ante una trama: experimentos perceptivos simples con obras de Soto.",
            artworks: { connect: [{ id: artworks["escritura-vibrante"] }, { id: artworks["esfera-virtual-demo"] }] },
            oralRecords: { connect: [{ id: orals["testimonio-ariel-jimenez-soto"] }] },
          },
          {
            order: 2, title: "El color sucede",
            description: "Fisicromías y Cromosaturaciones: el color como evento en el tiempo.",
            artworks: { connect: [{ id: artworks["fisicromia-1"] }, { id: artworks["cromosaturacion"] }] },
          },
          {
            order: 3, title: "La ciudad cinética",
            description: "Recorrido (presencial o virtual) por las obras públicas: Esfera, Abra Solar, Maiquetía.",
            artworks: { connect: [{ id: artworks["esfera-caracas"] }, { id: artworks["abra-solar"] }, { id: artworks["cromointerferencia-maiquetia"] }] },
            oralRecords: { connect: [{ id: orals["conversatorio-modernidad-ruinas"] }] },
          },
          {
            order: 4, title: "Herencias vivas",
            description: "Del cinetismo histórico a Magdalena Fernández: la tradición como pregunta abierta.",
            artworks: { connect: [{ id: artworks["2ipm009"] }] },
            oralRecords: { connect: [{ id: orals["conversacion-magdalena-fernandez"] }] },
          },
        ],
      },
    },
  }),
  db.educationalProgram.create({
    data: {
      slug: "seminario-modernidad-utopia", title: "Seminario: Modernidad, petróleo y utopía en el arte venezolano",
      type: "SEMINARIO", level: "AVANZADO", audience: "Investigadores, curadores y estudiantes de posgrado", duration: "8 sesiones · 3 h",
      description: "Seminario de investigación sobre la construcción y crítica de la imagen moderna venezolana, del proyecto desarrollista a la diáspora.",
      featured: true, isDemo: true,
      modules: {
        create: [
          {
            order: 1, title: "El país escenográfico",
            description: "Arquitectura moderna, integración de las artes y financiamiento petrolero: bases históricas.",
            artworks: { connect: [{ id: artworks["coloritmo-1"] }, { id: artworks["abra-solar"] }] },
          },
          {
            order: 2, title: "Clausuras: la generación de los noventa",
            description: "Apóstol, Téllez, Hernández-Diez: estrategias de desmontaje.",
            artworks: { connect: [{ id: artworks["residente-pulido-ranchos"] }, { id: artworks["one-flew-over-the-void"] }, { id: artworks["sin-titulo-patineta"] }] },
            oralRecords: { connect: [{ id: orals["conversatorio-modernidad-ruinas"] }] },
          },
          {
            order: 3, title: "Archivo y diáspora",
            description: "El patrimonio en fuga: colecciones, memoria oral y soberanía cultural.",
            artworks: { connect: [{ id: artworks["cromointerferencia-maiquetia"] }, { id: artworks["crepusculo-caracas"] }] },
            oralRecords: { connect: [{ id: orals["conferencia-coleccionar-sur"] }] },
          },
        ],
      },
    },
  }),
  db.educationalProgram.create({
    data: {
      slug: "guia-docente-gego", title: "Guía docente: Gego en el aula",
      type: "GUIA_DOCENTE", level: "INTRODUCTORIO", audience: "Docentes de educación básica y media", duration: "Material autoadministrado",
      description: "Fichas descargables y actividades para trabajar línea, red y colaboración a partir de la Reticulárea: geometría, arte y valores cívicos en una sola figura.",
      featured: false, isDemo: true,
      modules: {
        create: [
          {
            order: 1, title: "Una red donde ningún nudo manda",
            description: "Actividad de tejido colectivo en el aula + lectura guiada de la sala Reticulárea.",
            artworks: { connect: [{ id: artworks["reticularea-1969"] }] },
            oralRecords: { connect: [{ id: orals["visita-guiada-reticularea"] }] },
          },
          {
            order: 2, title: "Dibujar sin papel",
            description: "Ejercicios de dibujo tridimensional con alambre dulce y sombra proyectada.",
            artworks: { connect: [{ id: artworks["dibujo-sin-papel-79"] }] },
          },
        ],
      },
    },
  }),
  db.educationalProgram.create({
    data: {
      slug: "taller-memoria-amazonica", title: "Taller: tramas de la memoria amazónica",
      type: "TALLER", level: "INTERMEDIO", audience: "Artistas, ilustradores y educadores interculturales", duration: "3 jornadas",
      description: "Taller práctico sobre patrón, memoria y territorio a partir de la obra de Sheroanawe Hakihiiwe, con fabricación de papel artesanal.",
      featured: false, isDemo: true,
      modules: {
        create: [
          {
            order: 1, title: "El motivo como memoria",
            artworks: { connect: [{ id: artworks["oni-thotho"] }] },
            oralRecords: { connect: [{ id: orals["charla-sheroanawe"] }] },
          },
        ],
      },
    },
  }),
  ]);

  // --------------------------------------------------------------- Glosario
  console.log("→ Glosario…");
  const glossary = [
    { term: "Cinetismo", definition: "Corriente artística que incorpora el movimiento —real o percibido— como material central de la obra. Venezuela fue uno de sus polos mundiales gracias a Soto, Cruz-Diez y Otero." },
    { term: "Penetrable", definition: "Tipo de instalación creada por Jesús Soto: un volumen de elementos colgantes (tubos, cuerdas) que el espectador atraviesa físicamente, disolviendo la frontera entre obra y público." },
    { term: "Fisicromía", definition: "Dispositivo inventado por Carlos Cruz-Diez: láminas paralelas que producen colores cambiantes según el ángulo de visión y el desplazamiento del observador." },
    { term: "Cromosaturación", definition: "Ambiente de Cruz-Diez compuesto por cámaras saturadas de luz de un solo color, que someten la percepción a una experiencia cromática total." },
    { term: "Reticulárea", definition: "Obra ambiental de Gego (1969): tramas de alambre articulado que envuelven al espectador. Por extensión, su método de trabajo en red." },
    { term: "Dibujo sin papel", definition: "Serie de Gego que lleva el dibujo al espacio: estructuras murales de alambre cuya sombra forma parte de la obra." },
    { term: "Coloritmo", definition: "Serie de Alejandro Otero (1955–1960): paneles verticales donde franjas y color puro crean ritmos visuales seriales." },
    { term: "Abstracción geométrica", definition: "Lenguaje artístico basado en formas geométricas y color, sin referencia figurativa. En Venezuela se asoció al proyecto modernizador de mediados del siglo XX." },
    { term: "Informalismo", definition: "Tendencia matérica y gestual que en Venezuela (1955–1975) funcionó como contracorriente crítica de la geometría dominante." },
    { term: "Arte conceptual", definition: "Prácticas donde la idea y el proceso priman sobre el objeto. En Venezuela tuvo un auge singular en la generación de los años noventa." },
    { term: "Curaduría", definition: "Práctica de investigar, seleccionar, relacionar y presentar obras y documentos para producir sentido: la escritura de exposiciones y archivos." },
    { term: "Integración de las artes", definition: "Programa moderno venezolano que incorporó obras de arte a la arquitectura y la ciudad, con la Ciudad Universitaria de Caracas como caso emblemático (Patrimonio Mundial UNESCO)." },
    { term: "Archivo oral", definition: "Conjunto de testimonios grabados —entrevistas, conferencias, visitas— tratados como fuente histórica primaria, con transcripción y catalogación." },
    { term: "Diáspora", definition: "Dispersión de una comunidad fuera de su territorio de origen. La migración venezolana reciente ha reconfigurado la producción y la memoria artística del país." },
  ];
  await Promise.all(
    glossary.map((g) => {
      const slug = g.term.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
      return db.glossaryTerm.create({ data: { slug, term: g.term, definition: g.definition } });
    })
  );

  // ------------------------------------------------------------------ User
  await db.user.create({
    data: { email: "admin@chacvzla.org", name: "Administración CHAC", role: "ADMIN" },
  });

  const counts = {
    personas: await db.person.count(),
    obras: await db.artwork.count(),
    exposiciones: await db.exhibition.count(),
    colecciones: await db.collection.count(),
    publicaciones: await db.publication.count(),
    palabra: await db.oralRecord.count(),
    temas: await db.theme.count(),
    eventos: await db.timelineEvent.count(),
    programas: await db.educationalProgram.count(),
    dossiers: await db.researchDossier.count(),
    glosario: await db.glossaryTerm.count(),
  };
  console.log("✓ Seed completo:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
