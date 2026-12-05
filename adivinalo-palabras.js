/* =====================================================================
   ADIVÍNALO · palabras
   Categorías de docs/LISTAS_MIMICA.md (películas, series, canciones, refranes, oficios, animales, acciones),
   las nuevas (objetos, comida, lugares, conceptos) y «Personajes», que sale de la lista de Time's Up.
   Cada palabra lleva categoría y dificultad: facil | media | dificil.
   Los títulos de películas, series y canciones son solo el nombre (un dato), sin letras ni textos.
   ===================================================================== */

const AdivinaPalabras = {
  // Orden en que salen las categorías en pantalla
  CATS: [
    { id: "peliculas", nombre: "Películas" },
    { id: "series", nombre: "Series" },
    { id: "canciones", nombre: "Canciones" },
    { id: "refranes", nombre: "Refranes" },
    { id: "personajes", nombre: "Personajes" },
    { id: "oficios", nombre: "Oficios" },
    { id: "animales", nombre: "Animales" },
    { id: "acciones", nombre: "Acciones" },
    { id: "objetos", nombre: "Objetos" },
    { id: "comida", nombre: "Comida" },
    { id: "lugares", nombre: "Lugares" },
    { id: "conceptos", nombre: "Conceptos" }
  ],
  DIFS: ["facil", "media", "dificil"],

  DATOS: {
    peliculas: {
      facil: ["Titanic", "El Rey León", "Tiburón", "Shrek", "Frozen", "Harry Potter", "Spider-Man", "Toy Story", "Buscando a Nemo", "Superman", "Jurassic Park", "Piratas del Caribe"],
      media: ["Regreso al futuro", "Mary Poppins", "Solo en casa", "E.T.", "Cazafantasmas", "Indiana Jones", "Rocky", "Matrix", "Avatar", "El señor de los anillos", "Up", "Ocho apellidos vascos"],
      dificil: ["Lo que el viento se llevó", "El silencio de los corderos", "Torrente", "Mar adentro", "El laberinto del fauno", "Campeones", "Volver", "Psicosis", "Tiempos modernos", "Cantando bajo la lluvia", "El resplandor", "Origen"],
    },
    series: {
      facil: ["Los Simpson", "Bob Esponja", "Friends", "Peppa Pig", "Pokémon", "Juego de Tronos", "Doraemon", "Los Pitufos", "Barrio Sésamo", "Mr. Bean", "Heidi"],
      media: ["La casa de papel", "Aquí no hay quien viva", "Breaking Bad", "Stranger Things", "Médico de familia", "Verano azul", "Cuéntame cómo pasó", "El juego del calamar", "Los Serrano", "La que se avecina", "Dragon Ball"],
      dificil: ["Física o Química", "El ministerio del tiempo", "Élite", "Farmacia de guardia", "Los hombres de Paco", "Vis a vis", "The Walking Dead", "Perdidos", "Black Mirror", "Merlí", "Los Fruittis", "Fariña"],
    },
    canciones: {
      facil: ["Cumpleaños feliz", "Macarena", "La Bamba", "Despacito", "Asereje", "Bulería", "Los pajaritos", "Tengo una vaca lechera", "Me colé en una fiesta", "Waka Waka", "Feliz Navidad"],
      media: ["Bohemian Rhapsody", "Thriller", "Bailando", "Mi gran noche", "Y.M.C.A.", "Satisfaction", "Resistiré", "Gangnam Style", "Chiquilla", "La gasolina", "Paquito el chocolatero"],
      dificil: ["Hijo de la luna", "Vivir así es morir de amor", "Un rayo de sol", "Libre", "Black is black", "Sobreviviré", "Dancing Queen", "Hotel California", "Like a Prayer", "Bailar pegados", "Saturday Night"],
    },
    refranes: {
      facil: ["Más vale tarde que nunca", "A quien madruga, Dios le ayuda", "Perro ladrador, poco mordedor", "En boca cerrada no entran moscas", "No hay mal que por bien no venga", "Ojos que no ven, corazón que no siente", "Al pan, pan y al vino, vino", "Quien ríe el último ríe mejor", "Cada loco con su tema", "De tal palo, tal astilla", "Dime con quién andas y te diré quién eres"],
      media: ["Camarón que se duerme se lo lleva la corriente", "Más vale pájaro en mano que ciento volando", "No por mucho madrugar amanece más temprano", "A caballo regalado no le mires el diente", "Cría cuervos y te sacarán los ojos", "Donde fueres, haz lo que vieres", "El que la sigue la consigue", "Agua que no has de beber, déjala correr", "A falta de pan, buenas son tortas", "Ande yo caliente, ríase la gente", "Zapatero, a tus zapatos"],
      dificil: ["Cuando el río suena, agua lleva", "Del dicho al hecho hay mucho trecho", "Quien siembra vientos recoge tempestades", "A buen entendedor, pocas palabras bastan", "Más sabe el diablo por viejo que por diablo", "Las apariencias engañan", "Obras son amores, que no buenas razones", "En casa del herrero, cuchillo de palo", "Hasta el cuarenta de mayo no te quites el sayo", "Cuando las barbas de tu vecino veas pelar, pon las tuyas a remojar", "Gato escaldado del agua fría huye"],
    },
    oficios: {
      facil: ["Bombero", "Médica", "Policía", "Peluquero", "Cocinera", "Profesor", "Dentista", "Pintor", "Cartero", "Futbolista", "Camarero", "Payaso"],
      media: ["Fontanero", "Socorrista", "Astronauta", "Mago", "Fotógrafa", "Carpintero", "Piloto de avión", "Torero", "Jardinero", "Mecánica", "Árbitro", "Domador de leones"],
      dificil: ["Director de orquesta", "Cirujana", "Apicultor", "Mimo", "Controlador aéreo", "Afinador de pianos", "Malabarista", "Escultora", "Deshollinador", "Buzo", "Funambulista", "Taxidermista"],
    },
    animales: {
      facil: ["Perro", "Gato", "Gallina", "Elefante", "Mono", "Serpiente", "Conejo", "Pez", "Pájaro", "Vaca", "Caballo", "Rana"],
      media: ["Canguro", "Pingüino", "Jirafa", "Cangrejo", "Pulpo", "Mariposa", "Gorila", "Cocodrilo", "Tortuga", "Murciélago", "Foca", "Abeja"],
      dificil: ["Flamenco", "Avestruz", "Camaleón", "Pavo real", "Perezoso", "Medusa", "Erizo", "Caracol", "Escorpión", "Hipopótamo", "Ornitorrinco", "Caballito de mar"],
    },
    acciones: {
      facil: ["Nadar", "Dormir", "Cocinar", "Bailar", "Llorar", "Conducir", "Lavarse los dientes", "Comer espaguetis", "Montar en bici", "Pescar", "Saltar a la comba", "Cepillar el pelo"],
      media: ["Hacer la maleta", "Cambiar un pañal", "Planchar", "Hacer surf", "Esquiar", "Montar un mueble", "Hacerse un selfi", "Coger el metro en hora punta", "Cortar el césped", "Hinchar un globo", "Hacer la cama", "Afeitarse"],
      dificil: ["Perder las llaves", "Pisar un chicle", "Quedarse encerrado en el ascensor", "Tropezar en público", "Ir de rebajas", "Hacer la declaración de la renta", "Buscar aparcamiento", "Escaparse de un abrazo", "Pillar una ola", "Despertarse tarde un lunes", "Atrapar una mosca", "Pasar la aspiradora con el perro detrás"],
    },
    // ---- Nuevas, pensadas para dibujar y describir ----
    objetos: {
      facil: ["Paraguas", "Llave", "Silla", "Gafas", "Reloj", "Zapato", "Cama", "Bicicleta", "Teléfono", "Libro", "Vela", "Tijeras"],
      media: ["Linterna", "Tostadora", "Mochila", "Candado", "Sombrilla", "Brújula", "Enchufe", "Escalera", "Cafetera", "Espejo", "Cometa", "Maletín"],
      dificil: ["Veleta", "Reloj de arena", "Sacacorchos", "Espantapájaros", "Péndulo", "Ábaco", "Faro", "Telescopio", "Lámpara de lava", "Cinta métrica", "Metrónomo", "Abrelatas"],
    },
    comida: {
      facil: ["Pizza", "Huevo frito", "Plátano", "Helado", "Sandía", "Hamburguesa", "Zanahoria", "Queso", "Tarta", "Palomitas", "Pan", "Manzana"],
      media: ["Paella", "Tortilla de patatas", "Sushi", "Piña", "Pulpo a la gallega", "Croquetas", "Gazpacho", "Churros", "Brócoli", "Chorizo", "Bocadillo", "Perrito caliente"],
      dificil: ["Fondue", "Alcachofa", "Carbonara", "Lasaña", "Fabada", "Marmitako", "Gofre", "Granada", "Percebes", "Cuscús", "Magdalena", "Pisto"],
    },
    lugares: {
      facil: ["Playa", "Cine", "Colegio", "Hospital", "Aeropuerto", "Supermercado", "Piscina", "Estadio", "Biblioteca", "Granja", "Parque", "Estación de tren"],
      media: ["Faro", "Castillo", "Gimnasio", "Farmacia", "Zoológico", "Museo", "Gasolinera", "Parque de atracciones", "Camping", "Peluquería", "Circo", "Mercado"],
      dificil: ["Observatorio", "Lavandería", "Puerto", "Catedral", "Bodega", "Invernadero", "Pista de hielo", "Acuario", "Taller mecánico", "Planetario", "Funicular", "Cueva"],
    },
    conceptos: {
      facil: ["Amistad", "Vacaciones", "Cumpleaños", "Sueño", "Hambre", "Fiesta", "Navidad", "Lunes", "Miedo", "Risa", "Frío", "Verano"],
      media: ["Nostalgia", "Resaca", "Sobremesa", "Puntualidad", "Suerte", "Envidia", "Siesta", "Pereza", "Propina", "Atasco", "Paciencia", "Secreto"],
      dificil: ["Ironía", "Procrastinar", "Gravedad", "Democracia", "Inflación", "Tradición", "Casualidad", "Karma", "Cortesía", "Soledad", "Vergüenza ajena", "Efecto mariposa"],
    }
  },

  // Personajes: la lista de Time's Up (dificultad media). Se lee al usarla, por si data.js carga después.
  personajes() {
    const g = typeof GAMES_DATA !== "undefined" ? GAMES_DATA : (typeof window !== "undefined" ? window.GAMES_DATA : null);
    return g && g.timesup && Array.isArray(g.timesup.deck) ? g.timesup.deck : [];
  },

  // Todas las palabras de una categoría: [{ t, cat, dif }]
  lista(cat) {
    if (cat === "personajes") return this.personajes().map(t => ({ t, cat, dif: "media" }));
    const d = this.DATOS[cat];
    if (!d) return [];
    const r = [];
    this.DIFS.forEach(dif => (d[dif] || []).forEach(t => r.push({ t, cat, dif })));
    return r;
  },
  nombre(cat) { const c = this.CATS.find(x => x.id === cat); return c ? c.nombre : cat; }
};
