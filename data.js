// Base de datos de contenidos en español para los 6 juegos
window.GAMES_DATA = {
  // 1. EL ESPÍA (SPYFALL)
  spyfall: {
    locations: [
      {
        name: "Avión Comercial",
        emoji: "✈️",
        roles: ["Piloto", "Azafata / Auxiliar", "Pasajero nervioso", "Policía encubierto", "Bebé llorón", "Mecánico de a bordo"]
      },
      {
        name: "Hospital / Urgencias",
        emoji: "🏥",
        roles: ["Cirujano jefe", "Enfermero de guardia", "Paciente hipocondríaco", "Visitante despistado", "Celador con prisa", "Estudiante de medicina"]
      },
      {
        name: "Restaurante de Lujo",
        emoji: "🍷",
        roles: ["Chef con estrella Michelin", "Camarero esnob", "Crítico gastronómico", "Comensal rico", "Fregaplatos estresado", "Sommelier"]
      },
      {
        name: "Submarino Militar",
        emoji: "🌊",
        roles: ["Capitán", "Operador de sonar", "Cocinero mareado", "Técnico de torpedos", "Oficial de comunicaciones", "Marinero novato"]
      },
      {
        name: "Casino de Las Vegas",
        emoji: "🎰",
        roles: ["Crupier de póker", "Jugador empedernido", "Jefe de seguridad", "Barman elegante", "Contador de cartas", "Millonario borracho"]
      },
      {
        name: "Estación Espacial",
        emoji: "🚀",
        roles: ["Comandante de misión", "Científico botánico", "Ingeniero de oxígeno", "Turista espacial multimillonario", "Médico de vuelo", "Piloto de cápsula"]
      },
      {
        name: "Barco Pirata",
        emoji: "🏴‍☠️",
        roles: ["Capitán con loro", "Grumete limpiacubiertas", "Vigía en el mástil", "Cocinero tuerto", "Prisionero en la bodega", "Timonel con parche"]
      },
      {
        name: "Hotel Resort / Spa",
        emoji: "💆",
        roles: ["Masajista relajante", "Recepcionista sonriente", "Huésped quemado por el sol", "Socorrista de piscina", "Monitor de yoga", "Animador de hotel"]
      },
      {
        name: "Supermercado en Hora Punta",
        emoji: "🛒",
        roles: ["Cajera rápida", "Cliente buscando ofertas", "Reponedor con transpaleta", "Seguridad sospechando de todos", "Ladrón de jamón", "Niño perdido"]
      },
      {
        name: "Banco en pleno Atraco",
        emoji: "💰",
        roles: ["Atracador nervioso", "Director del banco", "Cliente cuerpo a tierra", "Cajero con el botón de alarma", "Guardia desarmado", "Negociador al teléfono"]
      },
      {
        name: "Colegio / Instituto",
        emoji: "🏫",
        roles: ["Profesor de matemáticas quemado", "Alumno repetidor", "Director estricto", "Conserje con llaves", "Madre quejándose en secretaría", "El empollón de primera fila"]
      },
      {
        name: "Circo Ambulante",
        emoji: "🎪",
        roles: ["Payaso triste", "Domador de leones", "Trapecista intrépido", "Mago tramposo", "Vendedor de palomitas", "Lanzafuegos"]
      },
      {
        name: "Discoteca / Festival",
        emoji: "🪩",
        roles: ["DJ crecido", "Portero con cara de pocos amigos", "Chica en la cola del baño", "Camarera rápida", "El amigo que ha perdido a todos", "Relaciones públicas pesado"]
      },
      {
        name: "Gimnasio de Barrio",
        emoji: "🏋️",
        roles: ["Culturista mirándose al espejo", "Monitor de crossfit que no para de gritar", "Novato que no sabe usar las máquinas", "Chica con leggings de postureo", "Señor descansando 10 min en una máquina", "Recepcionista fit"]
      },
      {
        name: "Comisaría de Policía",
        emoji: "🚓",
        roles: ["Inspector veterano", "Detenido con esposas", "Abogado caro", "Policía novato haciendo informes", "Testigo confuso", "Cocinero del calabozo"]
      },
      {
        name: "Boda Romántica",
        emoji: "💍",
        roles: ["Novio histérico", "Novia perfeccionista", "Padrino borracho dando un discurso", "Fotógrafo estresado", "Invitado que nadie conoce", "Cura o maestro de ceremonias"]
      },
      {
        name: "Cine / Sala de Estreno",
        emoji: "🍿",
        roles: ["Proyeccionista", "Espectador comiendo palomitas ruidosas", "El que mira el móvil con brillo máximo", "Acomodador con linterna", "Crítico aburrido", "Pareja dándose el lote al fondo"]
      },
      {
        name: "Cementerio de Noche",
        emoji: "🪦",
        roles: ["Enterrador solitario", "Jóvenes haciendo güija", "Vigilante con linterna parpadeante", "Gato negro", "Ladrón de tumbas", "Visitante misterioso con gabardina"]
      },
      {
        name: "Parque de Atracciones",
        emoji: "🎢",
        roles: ["Operador de la montaña rusa", "Niño mareado a punto de vomitar", "Mascota disfrazada sudando", "Adolescente intentando colarse", "Padre cargando todas las mochilas", "Vendedor de algodón de azúcar"]
      },
      {
        name: "Museo de Arte Moderno",
        emoji: "🎨",
        roles: ["Guía experto", "Turista sacando fotos con flash", "Guardia de sala diciendo 'no toque'", "Artista vanguardista incomprendido", "Crítico fingiendo que entiende un cuadro blanco", "Limpiador que casi tira una escultura"]
      },
      {
        name: "Aeropuerto / Control de seguridad",
        emoji: "🛂",
        roles: ["Guardia de seguridad", "Viajero con prisa", "Perro detector", "Empleado de facturación", "Turista que pita en el arco", "Piloto de paso", "Limpiador de la terminal"]
      },
      {
        name: "Tren nocturno",
        emoji: "🚆",
        roles: ["Revisor", "Pasajero que ronca", "Camarero del vagón restaurante", "Mochilero", "Pareja de luna de miel", "Maquinista", "Señora con termo de café"]
      },
      {
        name: "Crucero por el Mediterráneo",
        emoji: "🛳️",
        roles: ["Capitán", "Animador de la piscina", "Jubilado con pulsera todo incluido", "Cocinero del bufé", "Mareado en cubierta", "Fotógrafo del barco", "Socorrista"]
      },
      {
        name: "Camping de verano",
        emoji: "🏕️",
        roles: ["Dueño del camping", "Familia con caravana", "Monitor de actividades", "Adolescente aburrido", "Vecino de tienda que ronca", "Socorrista de la piscina", "Repartidor de hielo"]
      },
      {
        name: "Estación de esquí",
        emoji: "⛷️",
        roles: ["Monitor de esquí", "Principiante en la cuña", "Operario del telesilla", "Snowboarder chulito", "Médico de pistas", "Camarero del refugio", "Turista que solo va al après-ski"]
      },
      {
        name: "Playa abarrotada en agosto",
        emoji: "🏖️",
        roles: ["Socorrista", "Vendedor de mojitos", "Abuela con sombrilla", "Niño haciendo castillos", "Turista quemado", "Jugador de palas", "Masajista ambulante"]
      },
      {
        name: "Mercado de abastos",
        emoji: "🥬",
        roles: ["Pescadera", "Carnicero", "Clienta que pide la vez", "Frutero que regala perejil", "Turista haciendo fotos", "Repartidor", "Inspector de sanidad"]
      },
      {
        name: "Peluquería de barrio",
        emoji: "💇",
        roles: ["Peluquera", "Cliente con fotos de Pinterest", "Señora en el secador", "Aprendiz", "Barbero", "Niño que no se está quieto", "Repartidor de revistas"]
      },
      {
        name: "Estadio de fútbol en derbi",
        emoji: "🏟️",
        roles: ["Árbitro", "Delantero estrella", "Ultra con bombo", "Vendedor de pipas", "Periodista deportivo", "Entrenador", "Aficionado del equipo rival"]
      },
      {
        name: "Plató de televisión",
        emoji: "🎬",
        roles: ["Presentadora", "Concursante nervioso", "Regidor", "Maquilladora", "Público que aplaude", "Cámara", "Invitado famoso"]
      },
      {
        name: "Granja",
        emoji: "🐄",
        roles: ["Granjero", "Veterinaria", "Niño de excursión escolar", "Ordeñador", "Turista rural", "Perro pastor", "Tractorista"]
      },
      {
        name: "Zoo",
        emoji: "🦁",
        roles: ["Cuidador de leones", "Veterinario", "Niño con globo", "Vendedor de helados", "Guía", "Fotógrafa de naturaleza", "Mono que se ha escapado"]
      },
      {
        name: "Biblioteca en época de exámenes",
        emoji: "📚",
        roles: ["Bibliotecaria", "Estudiante de Medicina sin dormir", "Opositor", "Jubilado leyendo el periódico", "Grupo que no para de hablar", "Conserje", "Niño buscando cómics"]
      },
      {
        name: "Gasolinera de carretera",
        emoji: "⛽",
        roles: ["Cajero de noche", "Camionero", "Familia de viaje", "Motorista", "Mecánico", "Autoestopista", "Policía de tráfico"]
      },
      {
        name: "Taller mecánico",
        emoji: "🔧",
        roles: ["Mecánico jefe", "Aprendiz", "Cliente que no entiende nada", "Pintor de chapa", "Vendedor de recambios", "Grúa", "Recepcionista"]
      },
      {
        name: "Iglesia en una comunión",
        emoji: "⛪",
        roles: ["Cura", "Niña de comunión", "Abuelo emocionado", "Fotógrafo", "Monaguillo", "Primo que llega tarde", "Catequista"]
      },
      {
        name: "Selva amazónica",
        emoji: "🌴",
        roles: ["Guía local", "Bióloga", "Turista con repelente", "Fotógrafo de National Geographic", "Explorador perdido", "Piloto de la avioneta", "Chamán"]
      },
      {
        name: "Base en la Antártida",
        emoji: "🧊",
        roles: ["Científico del clima", "Cocinero de la base", "Piloto de helicóptero", "Médico", "Fotógrafa", "Mecánico", "Pingüino curioso"]
      },
      {
        name: "Concierto de rock",
        emoji: "🎸",
        roles: ["Cantante", "Batería", "Técnico de sonido", "Fan en primera fila", "Segurata", "Vendedor de camisetas", "Mánager"]
      },
      {
        name: "Escape room",
        emoji: "🔐",
        roles: ["Game master", "Jugador que lo sabe todo", "Jugador que no encuentra nada", "Actor disfrazado", "Recepcionista", "Grupo de despedida", "Técnico de cámaras"]
      },
      {
        name: "Oficina un lunes",
        emoji: "💼",
        roles: ["Jefe", "Becario", "Informático", "Compañera de Recursos Humanos", "Comercial", "Limpiadora", "El que calienta tupper en el micro"]
      },
      {
        name: "Fiestas del pueblo / Verbena",
        emoji: "🎉",
        roles: ["Cantante de la orquesta", "Alcalde", "Señora que baila con todos", "Feriante de los coches de choque", "Chaval con petardos", "Camarero de la barra", "Peña con camisetas iguales"]
      },
      {
        name: "Ferry a las islas",
        emoji: "⛴️",
        roles: ["Capitán", "Marinero", "Pasajero mareado", "Camionero con su tráiler", "Turista con bici", "Camarera del bar", "Familia con perro"]
      },
      {
        name: "Museo de cera",
        emoji: "🗿",
        roles: ["Escultor", "Guía", "Turista que se hace fotos", "Vigilante de noche", "Famoso visitando su figura", "Niño asustado", "Restauradora"]
      }
    ]
  },

  // 2. EL IMPOSTOR (UNDERCOVER)
  undercover: {
    pairs: [
      { civ: "Playa", und: "Piscina" },
      { civ: "Pizza", und: "Hamburguesa" },
      { civ: "Café", und: "Té" },
      { civ: "Cerveza", und: "Vino" },
      { civ: "Perro", und: "Gato" },
      { civ: "Avión", und: "Helicóptero" },
      { civ: "Cine", und: "Teatro" },
      { civ: "Fútbol", und: "Baloncesto" },
      { civ: "Hospital", und: "Farmacia" },
      { civ: "Boda", und: "Funeral" },
      { civ: "Hotel", und: "Camping" },
      { civ: "Chocolate", und: "Vainilla" },
      { civ: "Gafas de sol", und: "Sombrero" },
      { civ: "Bicicleta", und: "Patinete" },
      { civ: "Tarta", und: "Galleta" },
      { civ: "León", und: "Tigre" },
      { civ: "Madrid", und: "Barcelona" },
      { civ: "WhatsApp", und: "Instagram" },
      { civ: "Netflix", und: "YouTube" },
      { civ: "Tiburón", und: "Delfín" },
      { civ: "Guitarra", und: "Violín" },
      { civ: "Tren", und: "Autobús" },
      { civ: "Invierno", und: "Otoño" },
      { civ: "Manzana", und: "Pera" },
      { civ: "Montaña", und: "Colina" },
      { civ: "Castillo", und: "Palacio" },
      { civ: "Barba", und: "Bigote" },
      { civ: "Gimnasio", und: "Parque" },
      { civ: "Smartphone", und: "Tablet" },
      { civ: "Zapatillas", und: "Botas" },
      { civ: "Dentista", und: "Médico" },
      { civ: "Cerveza con limón", und: "Tinto de verano" },
      { civ: "Tortilla con cebolla", und: "Tortilla sin cebolla" },
      { civ: "Lentejas", und: "Garbanzos" },
      { civ: "Dormir", und: "Echarse la siesta" },
      { civ: "Ascensor", und: "Escaleras" },
      { civ: "Croqueta", und: "Empanadilla" },
      { civ: "Paella", und: "Arroz negro" },
      { civ: "Gazpacho", und: "Salmorejo" },
      { civ: "Churros", und: "Porras" },
      { civ: "Patatas bravas", und: "Patatas alioli" },
      { civ: "Jamón", und: "Chorizo" },
      { civ: "Queso", und: "Mantequilla" },
      { civ: "Leche", und: "Yogur" },
      { civ: "Sushi", und: "Ceviche" },
      { civ: "Kebab", und: "Burrito" },
      { civ: "Pan", und: "Tostada" },
      { civ: "Helado", und: "Granizado" },
      { civ: "Mojito", und: "Caipiriña" },
      { civ: "Gin tonic", und: "Cubata" },
      { civ: "Champán", und: "Cava" },
      { civ: "Zumo de naranja", und: "Limonada" },
      { civ: "Lunes", und: "Domingo" },
      { civ: "Navidad", und: "Nochevieja" },
      { civ: "Cumpleaños", und: "Aniversario" },
      { civ: "Verano", und: "Primavera" },
      { civ: "Sol", und: "Luna" },
      { civ: "Lluvia", und: "Nieve" },
      { civ: "Río", und: "Lago" },
      { civ: "Isla", und: "Península" },
      { civ: "Bosque", und: "Selva" },
      { civ: "Desierto", und: "Playa" },
      { civ: "Volcán", und: "Géiser" },
      { civ: "Cueva", und: "Túnel" },
      { civ: "Coche", und: "Moto" },
      { civ: "Barco", und: "Submarino" },
      { civ: "Taxi", und: "Uber" },
      { civ: "Metro", und: "Tranvía" },
      { civ: "Maleta", und: "Mochila" },
      { civ: "Pasaporte", und: "DNI" },
      { civ: "Mapa", und: "GPS" },
      { civ: "Hostal", und: "Albergue" },
      { civ: "Profesor", und: "Entrenador" },
      { civ: "Policía", und: "Bombero" },
      { civ: "Cocinero", und: "Camarero" },
      { civ: "Médico", und: "Enfermero" },
      { civ: "Pirata", und: "Vikingo" },
      { civ: "Bruja", und: "Hada" },
      { civ: "Vampiro", und: "Zombi" },
      { civ: "Robot", und: "Extraterrestre" },
      { civ: "Rey", und: "Presidente" },
      { civ: "Princesa", und: "Reina" },
      { civ: "Payaso", und: "Mago" },
      { civ: "Ninja", und: "Samurái" },
      { civ: "Piano", und: "Teclado" },
      { civ: "Batería", und: "Tambor" },
      { civ: "Rap", und: "Reguetón" },
      { civ: "Karaoke", und: "Concierto" },
      { civ: "Tenis", und: "Pádel" },
      { civ: "Golf", und: "Minigolf" },
      { civ: "Esquí", und: "Snowboard" },
      { civ: "Surf", und: "Paddle surf" },
      { civ: "Ajedrez", und: "Damas" },
      { civ: "Parchís", und: "Oca" },
      { civ: "Puzle", und: "Sudoku" },
      { civ: "Cartas", und: "Dados" },
      { civ: "Almohada", und: "Cojín" },
      { civ: "Sofá", und: "Sillón" },
      { civ: "Ducha", und: "Bañera" },
      { civ: "Nevera", und: "Congelador" },
      { civ: "Cepillo de dientes", und: "Hilo dental" },
      { civ: "Champú", und: "Gel" },
      { civ: "Paraguas", und: "Chubasquero" },
      { civ: "Bufanda", und: "Corbata" },
      { civ: "Instagram", und: "TikTok" },
      { civ: "Correo", und: "Carta" },
      { civ: "Llamada", und: "Audio de WhatsApp" },
      { civ: "Selfie", und: "Foto de grupo" },
      { civ: "Abuelo", und: "Padre" },
      { civ: "Primo", und: "Hermano" },
      { civ: "Novio", und: "Mejor amigo" },
      { civ: "Vecino", und: "Compañero de piso" },
      { civ: "Ratón", und: "Hámster" },
      { civ: "Caballo", und: "Burro" },
      { civ: "Águila", und: "Halcón" },
      { civ: "Abeja", und: "Avispa" },
      { civ: "Pulpo", und: "Calamar" },
      { civ: "Rana", und: "Sapo" },
      { civ: "Cocodrilo", und: "Lagarto" },
      { civ: "Mariposa", und: "Polilla" }
    ]
  },

  // 3. WAVELENGTH (LONGITUD DE ONDA)
  wavelength: {
    spectra: [
      { left: "Comida basura", right: "Alta cocina" },
      { left: "Héroe admirable", right: "Villano despreciable" },
      { left: "Inútil en apocalipsis", right: "Imprescindible en apocalipsis" },
      { left: "Fácil de aprender", right: "Casi imposible de dominar" },
      { left: "Placer culpable", right: "Orgullo público" },
      { left: "Trabajo aburrido", right: "Trabajo soñado" },
      { left: "Monstruo aterrador", right: "Mascota adorable" },
      { left: "Muy sobrevalorado", right: "Muy infravalorado" },
      { left: "Huele genial", right: "Huele a rayos" },
      { left: "Pésimo plan de domingo", right: "El mejor plan de domingo" },
      { left: "Parece barato pero es caro", right: "Parece caro pero es barato" },
      { left: "Tradicional / Boomer", right: "Moderno / Generación Z" },
      { left: "Buena excusa", right: "Pésima excusa" },
      { left: "Día perfecto", right: "Día de pesadilla" },
      { left: "Divertido si tienes 10 años", right: "Divertido si tienes 40 años" },
      { left: "Te hace parecer inteligente", right: "Te hace parecer tonto" },
      { left: "Cosa que harías gratis", right: "No lo harías ni por 1 millón €" },
      { left: "Supervivencia imposible", right: "Fácil de sobrevivir" },
      { left: "Música de ascensor", right: "Temazo de fiesta" },
      { left: "Lugar de ensueño", right: "Lugar para no volver jamás" },
      { left: "Gente que da confianza", right: "Gente sospechosa al 100%" },
      { left: "Película para llorar", right: "Película para reírse a carcajadas" },
      { left: "Regalo cutre", right: "Regalo espectacular" },
      { left: "Superpoder inútil", right: "Superpoder definitivo" },
      { left: "Frío", right: "Caliente" },
      { left: "Comida de diario", right: "Comida de domingo" },
      { left: "Mal regalo de cumpleaños", right: "Regalo perfecto" },
      { left: "Peor invento", right: "Mejor invento" },
      { left: "Aburrido de ver", right: "Imposible dejar de ver" },
      { left: "Para un niño", right: "Para un abuelo" },
      { left: "Suena feo", right: "Suena bonito" },
      { left: "Poco romántico", right: "Muy romántico" },
      { left: "Cosa de pueblo", right: "Cosa de ciudad" },
      { left: "Peligroso", right: "Inofensivo" },
      { left: "Silencioso", right: "Ruidoso" },
      { left: "Saludable", right: "Insano" },
      { left: "Fácil de dibujar", right: "Imposible de dibujar" },
      { left: "Barato", right: "Carísimo" },
      { left: "Moda pasajera", right: "Clásico eterno" },
      { left: "Mal nombre para un perro", right: "Buen nombre para un perro" },
      { left: "Lo harías en una primera cita", right: "Jamás en una primera cita" },
      { left: "Mejor en invierno", right: "Mejor en verano" },
      { left: "Normal", right: "Rarísimo" },
      { left: "Pequeño", right: "Enorme" },
      { left: "Se puede hacer borracho", right: "Hace falta estar sobrio" },
      { left: "Para la maleta de mano", right: "Para facturar" },
      { left: "Plan de viernes", right: "Plan de lunes" },
      { left: "Lo arreglas tú", right: "Llamas a un profesional" },
      { left: "Huele a casa", right: "Huele a hospital" },
      { left: "Mal sitio para una siesta", right: "Sitio perfecto para una siesta" },
      { left: "Sonido relajante", right: "Sonido insoportable" },
      { left: "Habilidad inútil", right: "Habilidad útil" },
      { left: "Mascota fácil", right: "Mascota difícil" },
      { left: "Comida para compartir", right: "Comida que no compartes" },
      { left: "Pasado de moda", right: "A la última" },
      { left: "Se ve en el desayuno", right: "Se ve en la cena" },
      { left: "Mala idea a las 3 de la mañana", right: "Buena idea a las 3 de la mañana" },
      { left: "Asusta", right: "Tranquiliza" },
      { left: "Cosa de ricos", right: "Cosa de todo el mundo" },
      { left: "Deporte fácil", right: "Deporte durísimo" },
      { left: "Lo perdonas", right: "No lo perdonas" },
      { left: "Mal souvenir", right: "Buen souvenir" },
      { left: "Canción para dormir", right: "Canción para bailar" },
      { left: "Ciencia", right: "Magia" },
      { left: "Mal sitio para vivir", right: "Sitio ideal para vivir" },
      { left: "Famoso que cae mal", right: "Famoso que cae bien" },
      { left: "Feo", right: "Precioso" },
      { left: "Lo comerías crudo", right: "Solo cocinado" },
      { left: "Recuerdo de la infancia", right: "Cosa de adultos" },
      { left: "Seco", right: "Mojado" },
      { left: "Mejor solo", right: "Mejor en grupo" },
      { left: "Rápido", right: "Lento" },
      { left: "Mal tema de conversación", right: "Buen tema de conversación" },
      { left: "Personaje de película malo", right: "Personaje de película bueno" },
      { left: "Mal invento para un viaje", right: "Imprescindible para un viaje" },
      { left: "Fácil de mentir sobre ello", right: "Imposible de mentir sobre ello" },
      { left: "Blando", right: "Duro" },
      { left: "Pertenece al pasado", right: "Pertenece al futuro" },
      { left: "Pierde con los años", right: "Mejora con los años" },
      { left: "Mala cena para una cita", right: "Cena perfecta para una cita" }
    ]
  },

  // 4. TIME'S UP! / MONIKERS
  timesup: {
    deck: [
      "Lionel Messi", "Cristiano Ronaldo", "Rosalía", "Shakira", "Rafa Nadal",
      "Fernando Alonso", "Harry Potter", "Darth Vader", "Spider-Man", "Barbie",
      "Bob Esponja", "Marilyn Monroe", "Albert Einstein", "Leonardo da Vinci", "Batman",
      "El Joker", "Mario Bros", "Pikachu", "Mickey Mouse", "Sherlock Holmes",
      "Kandinsky", "Beyoncé", "Michael Jackson", "Freddie Mercury", "Elvis Presley",
      "Bad Bunny", "Taylor Swift", "Quentin Tarantino", "Leonardo DiCaprio", "Brad Pitt",
      "Will Smith", "Penélope Cruz", "Antonio Banderas", "Ibai Llanos", "AuronPlay",
      "Homero Simpson", "Shrek", "Yoda", "Goku", "Gandalf",
      "El Rubius", "Cleopatra", "Napoleón", "Julio César", "Don Quijote",
      "Frankenstein", "Drácula", "Robin Hood", "Tarzán", "James Bond",
      "Pinocho", "Caperucita Roja", "El Grinch", "Terminator", "Indiana Jones",
      "Jack Sparrow", "Forrest Gump", "Mister Bean", "La Gioconda (Mona Lisa)", "Pavarotti",
      "Paella", "Sangría", "Siesta española", "Papel higiénico", "Mando a distancia",
      "Gafas de sol", "Monopatín", "Lavadora centrifugando", "Rumba / Aspiradora", "Paraguas roto por el viento",
      "Café ardiendo", "Palomitas de maíz", "Selfie con palo", "Maleta con ruedas rotas", "Bikini",
      "Bolsa de la compra", "Alarma de las 7:00", "Resaca de domingo", "Pisar una pieza de Lego", "Atasco en la M-30",
      "Lluvia con granizo", "Mosquito zumbando en la oreja", "Quedarse sin batería al 1%", "Wifi que no conecta", "Lola Flores",
      "Raphael", "Julio Iglesias", "Alejandro Sanz", "Pau Gasol", "Carolina Marín",
      "Alexia Putellas", "Iker Casillas", "Andrés Iniesta", "Pep Guardiola", "Carlos Alcaraz",
      "Marc Márquez", "Pedro Almodóvar", "Salvador Dalí", "Pablo Picasso", "Frida Kahlo",
      "Vincent van Gogh", "Miguel de Cervantes", "Federico García Lorca", "Isabel la Católica", "Cristóbal Colón",
      "Hernán Cortés", "El Cid", "Mozart", "Beethoven", "William Shakespeare",
      "Charles Darwin", "Isaac Newton", "Marie Curie", "Stephen Hawking", "Nikola Tesla",
      "Steve Jobs", "Bill Gates", "Elon Musk", "Mark Zuckerberg", "Barack Obama",
      "Donald Trump", "La reina Isabel II", "Lady Di", "Gandhi", "Martin Luther King",
      "Nelson Mandela", "Charles Chaplin", "Audrey Hepburn", "Madonna", "Lady Gaga",
      "Ed Sheeran", "Adele", "Rihanna", "Dua Lipa", "Karol G",
      "Aitana", "David Bisbal", "Pablo Motos", "Belén Esteban", "Chiquito de la Calzada",
      "Paquita Salas", "Mafalda", "Mortadelo", "Astérix", "Tintín",
      "Los Pitufos", "Heidi", "Doraemon", "Naruto", "Ash Ketchum",
      "Sonic", "Lara Croft", "Kratos", "Elsa de Frozen", "Simba",
      "Nemo", "Buzz Lightyear", "Woody", "Wall-E", "Minions",
      "Gru", "Hulk", "Iron Man", "Thor", "Wonder Woman",
      "Superman", "Catwoman", "Deadpool", "Wolverine", "Gollum",
      "Frodo", "Hermione Granger", "Voldemort", "Dumbledore", "Chewbacca",
      "R2-D2", "Luke Skywalker", "Rocky Balboa", "Rambo", "E.T.",
      "King Kong", "Godzilla", "Mary Poppins", "Willy Wonka", "Peter Pan",
      "Capitán Garfio", "Cenicienta", "Blancanieves", "La Bella y la Bestia", "Aladdín",
      "Mulan", "Moana", "Papá Noel", "Los Reyes Magos", "El Ratoncito Pérez",
      "Cupido", "Zeus", "Hércules", "Medusa", "Tutankamón",
      "Juana de Arco", "Mowgli", "Pippi Calzaslargas", "Bart Simpson", "Peter Griffin",
      "Walter White", "El Profesor de La casa de papel", "Tokio", "Eleven de Stranger Things", "Daenerys Targaryen",
      "Jon Snow", "Wednesday Addams", "Sheldon Cooper", "Mr. Potato", "La Pantera Rosa",
      "Popeye", "Torre Eiffel", "Estatua de la Libertad", "Sagrada Familia", "La Alhambra",
      "Machu Picchu", "Gran Muralla China", "Pirámides de Egipto", "Coliseo romano", "Torre de Pisa",
      "Big Ben", "Las Vegas", "Venecia", "Tortilla de patatas", "Cocido madrileño",
      "Pulpo a la gallega", "Calçots", "Pincho de tortilla", "Bocadillo de calamares", "Fabada",
      "Turrón", "Roscón de Reyes", "Uvas de Nochevieja", "San Fermín", "La Tomatina",
      "Las Fallas", "Feria de Abril", "Semana Santa", "Carnaval de Cádiz", "Lotería de Navidad",
      "El Gordo", "Operación Triunfo", "Eurovisión", "Pasapalabra", "Gran Hermano",
      "Tinder", "Bizum", "Zoom", "Emoji de la caca", "Meme",
      "Influencer", "Podcast", "Tamagotchi", "Cubo de Rubik", "Yoyó",
      "Peonza", "Tazos", "Game Boy", "Nokia 3310", "Cinta de casete",
      "Disco de vinilo", "Fax", "Walkman", "Videoclub", "Montaña rusa",
      "Noria", "Tobogán acuático", "Cama elástica", "Castillo hinchable", "Hacer la croqueta",
      "Bailar la Macarena", "Hacer la ola", "Chocar los cinco", "Abrazo de oso", "Perder el avión",
      "Overbooking", "Maleta perdida", "Jet lag", "Pasar el control de seguridad", "Darse un chapuzón",
      "Tomar el sol", "Quemarse en la playa", "Chancletas con calcetines", "Toalla en la hamaca"
    ]
  },

  // 5. JUST ONE (SOLO UNO)
  justone: {
    words: [
      "VOLCÁN", "PIRÁMIDE", "CHOCOLATE", "GUITARRA", "SUBMARINO", "ASTRONAUTA", "DINOSAURIO", "CASTILLO",
      "TORNADO", "FANTASMA", "UNICORNIO", "DIAMANTE", "LABERINTO", "VIKINGO", "PARACAÍDAS", "TELESCOPIO",
      "ARCOÍRIS", "CAMALEÓN", "CACTUS", "COLISEO", "MOMIA", "ESFINGE", "SAFARI", "METEORITO",
      "PIRATA", "GLACIAR", "CASINO", "AMBULANCIA", "ACORDEÓN", "BRÚJULA", "CARNAVAL", "DELFÍN",
      "ESPEJO", "FÓSIL", "HURACÁN", "IMÁN", "JIRAFA", "KÁRATE", "LINTERNA", "MÁSCARA",
      "NÁUFRAGO", "PINGÜINO", "RADAR", "SIRENA", "TERMÓMETRO", "VENTILADOR", "YOGUR", "ZEPELÍN",
      "MICRÓFONO", "CIRCO", "ROBOT", "PLAYA", "MONTAÑA", "BICICLETA", "AVIÓN", "TREN",
      "MALETA", "PASAPORTE", "HOTEL", "PISCINA", "TOALLA", "SOMBRILLA", "CANGREJO", "MEDUSA",
      "BALLENA", "TIBURÓN", "PULPO", "ISLA", "FARO", "BARCO", "ANCLA", "TESORO",
      "MAPA", "SELVA", "LEÓN", "ELEFANTE", "CEBRA", "CANGURO", "KOALA", "PANDA",
      "BÚHO", "LOBO", "ZORRO", "ARDILLA", "MURCIÉLAGO", "ARAÑA", "SERPIENTE", "COCODRILO",
      "TORTUGA", "CABALLO", "VACA", "GALLINA", "OVEJA", "CERDO", "CONEJO", "RATÓN",
      "GATO", "PERRO", "PAELLA", "TORTILLA", "CHURROS", "PIZZA", "HAMBURGUESA", "SUSHI",
      "PALOMITAS", "HELADO", "TARTA", "PAN", "QUESO", "JAMÓN", "HUEVO", "MANZANA",
      "PLÁTANO", "SANDÍA", "FRESA", "LIMÓN", "PIÑA", "CAFÉ", "VINO", "CERVEZA",
      "AGUA", "LECHE", "REY", "REINA", "PRINCESA", "DRAGÓN", "BRUJA", "MAGO",
      "HADA", "GIGANTE", "ENANO", "VAMPIRO", "ZOMBI", "ALIENÍGENA", "NAVE ESPACIAL", "COHETE",
      "LUNA", "SOL", "ESTRELLA", "PLANETA", "NUBE", "LLUVIA", "NIEVE", "RAYO",
      "VIENTO", "TERREMOTO", "HOSPITAL", "MÉDICO", "BOMBERO", "POLICÍA", "PROFESOR", "COCINERO",
      "PAYASO", "PINTOR", "FUTBOLISTA", "CANTANTE", "PIANO", "TAMBOR", "TROMPETA", "VIOLÍN",
      "BAILE", "FIESTA", "BODA", "CUMPLEAÑOS", "NAVIDAD", "REGALO", "GLOBO", "VELA",
      "FUEGO", "HIELO", "RELOJ", "LLAVE", "PUERTA", "VENTANA", "ESCALERA", "CAMA",
      "ALMOHADA", "SOFÁ", "TELEVISIÓN", "MÓVIL", "ORDENADOR", "CÁMARA", "LIBRO", "PERIÓDICO",
      "CARTA", "LÁPIZ", "TIJERAS", "PARAGUAS", "GAFAS", "SOMBRERO", "ZAPATO", "CORONA",
      "ANILLO", "ESPADA", "ESCUDO", "CASTAÑA", "OTOÑO", "PRIMAVERA", "VERANO", "INVIERNO",
      "JARDÍN", "FLOR", "ÁRBOL", "BOSQUE", "RÍO"
    ]
  },

  // 6. QUIÉN ES MÁS PROBABLE QUE...
  mostlikely: [
    { text: "¿Quién es más probable que pierda el DNI o las llaves durante este viaje?", cat: "viaje" },
    { text: "¿Quién es más probable que sobreviva menos de 24 horas en un apocalipsis zombi?", cat: "divertido" },
    { text: "¿Quién es más probable que acabe siendo millonario por pura chiripa o suerte?", cat: "amigos" },
    { text: "¿Quién es más probable que se una a una secta rara sin darse cuenta?", cat: "divertido" },
    { text: "¿Quién es más probable que se gaste todo el dinero del mes en tonterías de Amazon?", cat: "amigos" },
    { text: "¿Quién es más probable que se quede dormido en el transporte y se pase de parada?", cat: "viaje" },
    { text: "¿Quién es más probable que llore viendo una película de dibujos animados?", cat: "amigos" },
    { text: "¿Quién es más probable que empiece a ligar con alguien solo para que le pague una copa?", cat: "fiesta" },
    { text: "¿Quién es más probable que se tropiece solo y finja que estaba corriendo?", cat: "divertido" },
    { text: "¿Quién es más probable que acabe arrestado por una tontería surrealista?", cat: "fiesta" },
    { text: "¿Quién es más probable que sea el primero en decir 'vámonos ya a dormir' en una fiesta?", cat: "fiesta" },
    { text: "¿Quién es más probable que monte un drama descomunal por una picadura de mosquito?", cat: "viaje" },
    { text: "¿Quién es más probable que tenga una cita desastrosa y tenga que inventar una fuga épica?", cat: "amigos" },
    { text: "¿Quién es más probable que se coma la comida de otro de la nevera y se haga el loco?", cat: "amigos" },
    { text: "¿Quién es más probable que se meta en una conversación ajena como si le fuera la vida en ello?", cat: "divertido" },
    { text: "¿Quién es más probable que publique una foto comprometedora en redes sin querer?", cat: "fiesta" },
    { text: "¿Quién es más probable que se pierda yendo al baño de un restaurante?", cat: "divertido" },
    { text: "¿Quién es más probable que gane un concurso de talentos absurdos?", cat: "amigos" },
    { text: "¿Quién es más probable que monte una empresa loca y acabe funcionando?", cat: "amigos" },
    { text: "¿Quién es más probable que sea pillado cotilleando el perfil de un ex a las 3 de la mañana?", cat: "fiesta" },
    { text: "¿Quién es más probable que no sepa cocinar nada más allá de pasta con tomate?", cat: "amigos" },
    { text: "¿Quién es más probable que acabe hablando en otro idioma inventado después de dos copas?", cat: "fiesta" },
    { text: "¿Quién es más probable que compre recuerdos inútiles en cada tienda de souvenirs?", cat: "viaje" },
    { text: "¿Quién es más probable que se asuste con su propia sombra en un pasillo oscuro?", cat: "divertido" },
    { text: "¿Quién es más probable que termine siendo el que cuida a todos al final de la noche?", cat: "fiesta" },
    { text: "¿Quién es más probable que llegue al aeropuerto con el tiempo justo y corriendo?", cat: "viaje" },
    { text: "¿Quién es más probable que facture una maleta de 23 kilos para un fin de semana?", cat: "viaje" },
    { text: "¿Quién es más probable que se olvide el cargador del móvil en el hotel?", cat: "viaje" },
    { text: "¿Quién es más probable que haga 500 fotos de la misma puesta de sol?", cat: "viaje" },
    { text: "¿Quién es más probable que pida en el restaurante lo único que no lleva nada típico?", cat: "viaje" },
    { text: "¿Quién es más probable que se ponga a hablar con cualquier desconocido en el avión?", cat: "viaje" },
    { text: "¿Quién es más probable que duerma todo el vuelo con la boca abierta?", cat: "viaje" },
    { text: "¿Quién es más probable que se queme el primer día de playa?", cat: "viaje" },
    { text: "¿Quién es más probable que planifique el viaje en una hoja de cálculo con colores?", cat: "viaje" },
    { text: "¿Quién es más probable que se pierda aun teniendo el GPS en la mano?", cat: "viaje" },
    { text: "¿Quién es más probable que intente regatear hasta en una tienda con precios fijos?", cat: "viaje" },
    { text: "¿Quién es más probable que pruebe la comida más rara de la carta?", cat: "viaje" },
    { text: "¿Quién es más probable que se traiga arena de la playa en la maleta sin querer?", cat: "viaje" },
    { text: "¿Quién es más probable que acabe con un tatuaje de recuerdo del viaje?", cat: "viaje" },
    { text: "¿Quién es más probable que proponga madrugar para ver el amanecer y luego no se levante?", cat: "viaje" },
    { text: "¿Quién es más probable que se compre un sombrero que jamás volverá a usar?", cat: "viaje" },
    { text: "¿Quién es más probable que lleve un neceser más grande que la maleta de otro?", cat: "viaje" },
    { text: "¿Quién es más probable que se haga amigo del camarero del hotel?", cat: "viaje" },
    { text: "¿Quién es más probable que pierda el pasaporte justo antes de embarcar?", cat: "viaje" },
    { text: "¿Quién es más probable que convierta cualquier excursión en una caminata de 20 kilómetros?", cat: "viaje" },
    { text: "¿Quién es más probable que se apunte a todas las actividades del hotel?", cat: "viaje" },
    { text: "¿Quién es más probable que mande audios de 5 minutos contando el viaje a su familia?", cat: "viaje" },
    { text: "¿Quién es más probable que se quede dormido en la playa y despierte con marcas raras?", cat: "viaje" },
    { text: "¿Quién es más probable que se equivoque de puerta de embarque?", cat: "viaje" },
    { text: "¿Quién es más probable que se olvide algo importante en cada sitio que visitamos?", cat: "viaje" },
    { text: "¿Quién es más probable que aprenda cuatro palabras del idioma local y las use sin parar?", cat: "viaje" },
    { text: "¿Quién es más probable que acabe pagando de más en un taxi?", cat: "viaje" },
    { text: "¿Quién es más probable que se ponga enfermo justo el día de la excursión buena?", cat: "viaje" },
    { text: "¿Quién es más probable que vuelva del viaje con más maletas de las que llevó?", cat: "viaje" },
    { text: "¿Quién es más probable que intente meter comida del bufé en el bolso?", cat: "viaje" },
    { text: "¿Quién es más probable que acabe guiando a un grupo de turistas que no conoce?", cat: "viaje" },
    { text: "¿Quién es más probable que insista en ir al restaurante que vio en TikTok aunque haya una hora de cola?", cat: "viaje" },
    { text: "¿Quién es más probable que se duche más de tres veces al día en verano?", cat: "viaje" },
    { text: "¿Quién es más probable que se quede sin dinero el tercer día?", cat: "viaje" },
    { text: "¿Quién es más probable que hable con su planta como si fuera una persona?", cat: "divertido" },
    { text: "¿Quién es más probable que se ría en el peor momento posible?", cat: "divertido" },
    { text: "¿Quién es más probable que cante en la ducha a pleno pulmón?", cat: "divertido" },
    { text: "¿Quién es más probable que tenga una conversación entera con un perro?", cat: "divertido" },
    { text: "¿Quién es más probable que invente una palabra y la acabe usando todo el grupo?", cat: "divertido" },
    { text: "¿Quién es más probable que salude a alguien que en realidad saludaba a otra persona?", cat: "divertido" },
    { text: "¿Quién es más probable que se caiga de la silla de la risa?", cat: "divertido" },
    { text: "¿Quién es más probable que envíe un mensaje a la persona equivocada?", cat: "divertido" },
    { text: "¿Quién es más probable que se ponga la camiseta del revés y no se dé cuenta en todo el día?", cat: "divertido" },
    { text: "¿Quién es más probable que intente un truco de magia que sale fatal?", cat: "divertido" },
    { text: "¿Quién es más probable que se haga pasar por guía turístico sin saber nada?", cat: "divertido" },
    { text: "¿Quién es más probable que imite a todos los del grupo sin piedad?", cat: "divertido" },
    { text: "¿Quién es más probable que estornude justo en el silencio de un museo?", cat: "divertido" },
    { text: "¿Quién es más probable que se quede atrapado en una puerta giratoria?", cat: "divertido" },
    { text: "¿Quién es más probable que baile solo en el supermercado?", cat: "divertido" },
    { text: "¿Quién es más probable que tenga un álbum entero de memes en el móvil?", cat: "divertido" },
    { text: "¿Quién es más probable que le ponga nombre a su coche?", cat: "divertido" },
    { text: "¿Quién es más probable que se asuste en una película de risa?", cat: "divertido" },
    { text: "¿Quién es más probable que confunda la sal con el azúcar?", cat: "divertido" },
    { text: "¿Quién es más probable que pierda las gafas que lleva puestas?", cat: "divertido" },
    { text: "¿Quién es más probable que se líe a hablar con el asistente del móvil?", cat: "divertido" },
    { text: "¿Quién es más probable que intente abrir una puerta en la que pone empujar?", cat: "divertido" },
    { text: "¿Quién es más probable que llore de risa contando su propio chiste?", cat: "divertido" },
    { text: "¿Quién es más probable que se disfrace sin motivo un martes cualquiera?", cat: "divertido" },
    { text: "¿Quién es más probable que sobreviva en un reality de supervivencia?", cat: "divertido" },
    { text: "¿Quién es más probable que gane a todos en un concurso de comer?", cat: "divertido" },
    { text: "¿Quién es más probable que acabe saliendo de fondo en las noticias?", cat: "divertido" },
    { text: "¿Quién es más probable que pida perdón a un mueble después de chocar con él?", cat: "divertido" },
    { text: "¿Quién es más probable que hable dormido y cuente secretos?", cat: "divertido" },
    { text: "¿Quién es más probable que tenga un plan para un ataque alienígena?", cat: "divertido" },
    { text: "¿Quién es más probable que se haga viral sin querer?", cat: "divertido" },
    { text: "¿Quién es más probable que se acuerde del cumpleaños de todos sin mirar el móvil?", cat: "amigos" },
    { text: "¿Quién es más probable que llegue tarde incluso a su propia fiesta?", cat: "amigos" },
    { text: "¿Quién es más probable que deje los mensajes en leído durante días?", cat: "amigos" },
    { text: "¿Quién es más probable que organice la próxima quedada?", cat: "amigos" },
    { text: "¿Quién es más probable que se haga cargo de la cuenta y luego se le olvide cobrar?", cat: "amigos" },
    { text: "¿Quién es más probable que dé los mejores consejos de amor sin aplicárselos?", cat: "amigos" },
    { text: "¿Quién es más probable que cuente el mismo chiste por décima vez?", cat: "amigos" },
    { text: "¿Quién es más probable que tenga más plantas que amigos?", cat: "amigos" },
    { text: "¿Quién es más probable que sea el primero en casarse?", cat: "amigos" },
    { text: "¿Quién es más probable que acabe viviendo en otro país?", cat: "amigos" },
    { text: "¿Quién es más probable que adopte cinco gatos?", cat: "amigos" },
    { text: "¿Quién es más probable que escriba un libro sobre su vida?", cat: "amigos" },
    { text: "¿Quién es más probable que aparezca en un programa de la tele?", cat: "amigos" },
    { text: "¿Quién es más probable que monte una pelea en un juego de mesa?", cat: "amigos" },
    { text: "¿Quién es más probable que haga trampas al Monopoly?", cat: "amigos" },
    { text: "¿Quién es más probable que cambie de corte de pelo cada mes?", cat: "amigos" },
    { text: "¿Quién es más probable que se apunte al gimnasio en enero y deje de ir en febrero?", cat: "amigos" },
    { text: "¿Quién es más probable que guarde un secreto hasta la tumba?", cat: "amigos" },
    { text: "¿Quién es más probable que se entere de todos los cotilleos antes que nadie?", cat: "amigos" },
    { text: "¿Quién es más probable que siga hablando con su ex?", cat: "amigos" },
    { text: "¿Quién es más probable que se cambie de trabajo para hacer algo totalmente distinto?", cat: "amigos" },
    { text: "¿Quién es más probable que tenga la casa más ordenada del grupo?", cat: "amigos" },
    { text: "¿Quién es más probable que olvide devolver lo que le prestan?", cat: "amigos" },
    { text: "¿Quién es más probable que se emocione más en las bodas?", cat: "amigos" },
    { text: "¿Quién es más probable que llame en vez de mandar un mensaje?", cat: "amigos" },
    { text: "¿Quién es más probable que se apunte a cualquier plan aunque sea a las 7 de la mañana?", cat: "amigos" },
    { text: "¿Quién es más probable que tenga un hobby carísimo?", cat: "amigos" },
    { text: "¿Quién es más probable que sea famoso dentro de diez años?", cat: "amigos" },
    { text: "¿Quién es más probable que se convierta en el padre o madre más estricto?", cat: "amigos" },
    { text: "¿Quién es más probable que acabe siendo jefe de todos los demás?", cat: "amigos" },
    { text: "¿Quién es más probable que haga la mejor tortilla de patatas?", cat: "amigos" },
    { text: "¿Quién es más probable que pida la última ronda cuando ya están cerrando?", cat: "fiesta" },
    { text: "¿Quién es más probable que acabe pinchando música sin que nadie se lo pida?", cat: "fiesta" },
    { text: "¿Quién es más probable que se haga amigo íntimo de un desconocido en el baño?", cat: "fiesta" },
    { text: "¿Quién es más probable que pierda el móvil en la discoteca?", cat: "fiesta" },
    { text: "¿Quién es más probable que baile encima de una mesa?", cat: "fiesta" },
    { text: "¿Quién es más probable que llame a su ex a las 4 de la mañana?", cat: "fiesta" },
    { text: "¿Quién es más probable que pida una canción al DJ cinco veces?", cat: "fiesta" },
    { text: "¿Quién es más probable que se quede dormido en la fiesta antes de medianoche?", cat: "fiesta" },
    { text: "¿Quién es más probable que acabe la noche comiendo un kebab?", cat: "fiesta" },
    { text: "¿Quién es más probable que invente una coreografía para el grupo?", cat: "fiesta" },
    { text: "¿Quién es más probable que se ponga a cantar en el karaoke sin saberse la letra?", cat: "fiesta" },
    { text: "¿Quién es más probable que se escape sin despedirse de nadie?", cat: "fiesta" },
    { text: "¿Quién es más probable que convenza a todos para ir a otro bar?", cat: "fiesta" },
    { text: "¿Quién es más probable que brinde con un discurso emotivo y larguísimo?", cat: "fiesta" },
    { text: "¿Quién es más probable que se pase toda la fiesta en la cocina?", cat: "fiesta" },
    { text: "¿Quién es más probable que acabe con la ropa de otra persona?", cat: "fiesta" },
    { text: "¿Quién es más probable que despierte sin recordar cómo llegó a casa?", cat: "fiesta" },
    { text: "¿Quién es más probable que se lleve un objeto random de la fiesta como trofeo?", cat: "fiesta" },
    { text: "¿Quién es más probable que proponga un juego de beber?", cat: "fiesta" },
    { text: "¿Quién es más probable que sea el último en irse?", cat: "fiesta" },
    { text: "¿Quién es más probable que acabe haciendo de taxista para todos?", cat: "fiesta" },
    { text: "¿Quién es más probable que se apunte a cualquier concurso del bar?", cat: "fiesta" },
    { text: "¿Quién es más probable que termine la noche en otra ciudad?", cat: "fiesta" },
    { text: "¿Quién es más probable que acabe consolando a gente que no conoce?", cat: "fiesta" },
    { text: "¿Quién es más probable que haga una videollamada a alguien a las 5 de la mañana?", cat: "fiesta" },
    { text: "¿Quién es más probable que salga en las fotos de todo el mundo?", cat: "fiesta" },
    { text: "¿Quién es más probable que invente una historia increíble sobre la noche anterior?", cat: "fiesta" },
    { text: "¿Quién es más probable que pierda los zapatos?", cat: "fiesta" },
    { text: "¿Quién es más probable que baile hasta con el segurata?", cat: "fiesta" },
    { text: "¿Quién es más probable que diga 'la última y nos vamos' y no se vaya?", cat: "fiesta" }
  ],

  // 7. SMART 10 (JUEGO DE LAS 10 TAPAS)
  smart10: {
    cards: [
      // --- PREGUNTAS ABIERTAS (DECIR EN VOZ ALTA Y COMPROBAR) ---
      {
        question: "¿Quién es el artista o banda principal de cada canción?",
        category: "Música",
        type: "open",
        instruction: "Di en voz alta el autor y levanta la tapa para comprobar.",
        options: [
          { label: "Thriller", answer: "Michael Jackson", detail: "Lanzada en 1982 en el álbum más vendido de la historia" },
          { label: "Smells Like Teen Spirit", answer: "Nirvana", detail: "Himno grunge de Kurt Cobain (1991)" },
          { label: "Despacito", answer: "Luis Fonsi (con Daddy Yankee)", detail: "Éxito mundial latino de 2017" },
          { label: "Rolling in the Deep", answer: "Adele", detail: "Tema principal de su aclamado álbum 21 (2010)" },
          { label: "Hotel California", answer: "Eagles", detail: "Grabada en 1976 con su famoso solo de guitarra" },
          { label: "Shape of You", answer: "Ed Sheeran", detail: "Uno de los temas más reproducidos de Spotify (2017)" },
          { label: "Wonderwall", answer: "Oasis", detail: "Compuesta por Noel Gallagher en 1995" },
          { label: "Stayin' Alive", answer: "Bee Gees", detail: "Banda sonora de Fiebre del Sábado Noche (1977)" },
          { label: "Lose Yourself", answer: "Eminem", detail: "Primer tema de hip-hop en ganar el Oscar a Mejor Canción (2002)" },
          { label: "Blinding Lights", answer: "The Weeknd", detail: "Hit internacional de synth-pop de 2019" }
        ]
      },
      {
        question: "¿Cuántos Mundiales de fútbol masculinos ha ganado cada país?",
        category: "Deportes",
        type: "open",
        instruction: "Di el número de mundiales en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Brasil", answer: "5 Mundiales", detail: "1958, 1962, 1970, 1994 y 2002 (pentacampeón)" },
          { label: "Alemania", answer: "4 Mundiales", detail: "1954, 1974, 1990 y 2014" },
          { label: "Italia", answer: "4 Mundiales", detail: "1934, 1938, 1982 y 2006" },
          { label: "Argentina", answer: "3 Mundiales", detail: "1978, 1986 y 2022 (con Leo Messi)" },
          { label: "Francia", answer: "2 Mundiales", detail: "1998 (como anfitrión) y 2018 en Rusia" },
          { label: "Uruguay", answer: "2 Mundiales", detail: "1930 (primer mundial) y 1950 (Maracanazo)" },
          { label: "España", answer: "1 Mundial", detail: "Sudáfrica 2010 con el gol de Andrés Iniesta" },
          { label: "Inglaterra", answer: "1 Mundial", detail: "1966 como país anfitrión" },
          { label: "Países Bajos (Holanda)", answer: "0 Mundiales", detail: "Ha jugado 3 finales (1974, 1978, 2010) y perdió las 3" },
          { label: "Portugal", answer: "0 Mundiales", detail: "Su mejor posición histórica fue 3º en 1966 con Eusébio" }
        ]
      },
      {
        question: "¿En qué país del mundo se encuentra cada monumento o maravilla?",
        category: "Geografía & Historia",
        type: "open",
        instruction: "Di el país en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Taj Mahal", answer: "India", detail: "En la ciudad de Agra, mausoleo de mármol blanco" },
          { label: "Machu Picchu", answer: "Perú", detail: "Antiguo poblado andino inca en la cordillera" },
          { label: "Petra", answer: "Jordania", detail: "Famosa ciudad excavada en roca arenisca rosa" },
          { label: "La Alhambra", answer: "España", detail: "En Granada, joya de la arquitectura andalusí" },
          { label: "Coliseo", answer: "Italia", detail: "Anfiteatro romano en el corazón de Roma" },
          { label: "Chichén Itzá", answer: "México", detail: "Importante vestigio de la civilización maya en Yucatán" },
          { label: "Cristo Redentor", answer: "Brasil", detail: "Estatua Art Déco en la cima del Corcovado (Río de Janeiro)" },
          { label: "Angkor Wat", answer: "Camboya", detail: "El complejo religioso más grande del planeta" },
          { label: "Acrópolis", answer: "Grecia", detail: "En Atenas, con el Partenón en la cima" },
          { label: "Gran Pirámide de Guiza", answer: "Egipto", detail: "La única de las 7 Maravillas del Mundo Antiguo aún en pie" }
        ]
      },
      {
        question: "¿En qué parte o zona del cuerpo humano se encuentra cada órgano?",
        category: "Anatomía",
        type: "open",
        instruction: "Di la parte o cavidad en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Bazo", answer: "Abdomen (lado superior izquierdo)", detail: "Bajo las costillas izquierdas, junto al estómago" },
          { label: "Hígado", answer: "Abdomen (lado superior derecho)", detail: "Debajo del diafragma, el órgano sólido más grande" },
          { label: "Tiroides", answer: "Cuello", detail: "Glándula en forma de mariposa delante de la tráquea" },
          { label: "Vejiga", answer: "Pelvis / Zona pélvica", detail: "Órgano hueco que almacena la orina" },
          { label: "Páncreas", answer: "Abdomen (detrás del estómago)", detail: "Produce insulina y enzimas digestivas" },
          { label: "Cerebelo", answer: "Cabeza (parte posterior inferior)", detail: "Bajo los hemisferios cerebrales, coordina el movimiento" },
          { label: "Vesícula biliar", answer: "Abdomen (bajo el hígado)", detail: "Almacena la bilis producida por el hígado" },
          { label: "Hipófisis (Pituitaria)", answer: "Cabeza (base del cerebro)", detail: "En la 'silla turca', regula las hormonas del cuerpo" },
          { label: "Tímpano", answer: "Oído (entre oído externo y medio)", detail: "Membrana delgada que vibra con las ondas sonoras" },
          { label: "Fémur", answer: "Pierna / Muslo", detail: "El hueso más largo y fuerte del esqueleto humano" }
        ]
      },
      {
        question: "¿En qué año se estrenó cada una de estas películas?",
        category: "Cine",
        type: "open",
        instruction: "Di el año exacto en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Titanic", answer: "1997", detail: "Dirigida por James Cameron, éxito descomunal" },
          { label: "Jurassic Park", answer: "1993", detail: "Revolución de efectos especiales de Steven Spielberg" },
          { label: "Avatar", answer: "2009", detail: "Pionera en proyección 3D y película más taquillera" },
          { label: "Star Wars: Una nueva esperanza", answer: "1977", detail: "La película original de George Lucas" },
          { label: "Matrix", answer: "1999", detail: "Marcó un antes y un después en ciencia ficción al final de los 90" },
          { label: "Pulp Fiction", answer: "1994", detail: "Palma de Oro en Cannes para Quentin Tarantino" },
          { label: "El Señor de los Anillos: La Comunidad", answer: "2001", detail: "Primera entrega de la trilogía de Peter Jackson" },
          { label: "Gladiator", answer: "2000", detail: "Russell Crowe como Máximo Décimo Meridio" },
          { label: "Origen (Inception)", answer: "2010", detail: "Christopher Nolan y la peonza en el sueño" },
          { label: "El Rey León (animación original)", answer: "1994", detail: "Clásico de la época dorada de Disney" }
        ]
      },
      {
        question: "¿Cuál es la capital oficial de este país?",
        category: "Geografía",
        type: "open",
        instruction: "Di la capital en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Australia", answer: "Canberra", detail: "Elegida como compromiso entre Sídney y Melbourne" },
          { label: "Canadá", answer: "Ottawa", detail: "Situada en Ontario (no es Toronto ni Montreal)" },
          { label: "Brasil", answer: "Brasilia", detail: "Ciudad planificada inaugurada en 1960 (no es Río)" },
          { label: "Suiza", answer: "Berna", detail: "Sede de las autoridades federales (no es Zúrich ni Ginebra)" },
          { label: "Turquía", answer: "Ankara", detail: "Capital desde 1923 con Atatürk (no es Estambul)" },
          { label: "Marruecos", answer: "Rabat", detail: "Capital administrativa y política (no es Casablanca)" },
          { label: "Egipto", answer: "El Cairo", detail: "La mayor metrópoli del mundo árabe" },
          { label: "Japón", answer: "Tokio", detail: "Sede del emperador y del gobierno de Japón" },
          { label: "Sudáfrica (administrativa)", answer: "Pretoria", detail: "Sede del poder ejecutivo del país" },
          { label: "Argentina", answer: "Buenos Aires", detail: "Ciudad Autónoma de Buenos Aires" }
        ]
      },

      // --- PREGUNTAS TIPO ELECCIÓN (VERDADERO / FALSO O SÍ / NO) ---
      {
        question: "¿Es un desierto del mundo?",
        category: "Geografía",
        yesText: "SÍ es desierto",
        noText: "NO es desierto",
        options: [
          { label: "Sahara", correct: true, detail: "En el norte de África (el más cálido del mundo)" },
          { label: "Gobi", correct: true, detail: "Entre Mongolia y China" },
          { label: "Amazonas", correct: false, detail: "Es la mayor selva tropical y río del mundo" },
          { label: "Atacama", correct: true, detail: "En Chile, el más árido del planeta" },
          { label: "Kalahari", correct: true, detail: "En el sur de África" },
          { label: "Siberia", correct: false, detail: "Es una vasta región geográfica de taiga y tundra" },
          { label: "Mojave", correct: true, detail: "En California / Nevada (EEUU)" },
          { label: "Danubio", correct: false, detail: "Es un importante río europeo" },
          { label: "Namib", correct: true, detail: "En Namibia, costa suroeste de África" },
          { label: "Patagonia", correct: true, detail: "El desierto patagónico en Argentina" }
        ]
      },
      {
        question: "¿Películas que ganaron el Oscar a Mejor Película?",
        category: "Cine",
        yesText: "SÍ ganó el Oscar",
        noText: "NO ganó el Oscar",
        options: [
          { label: "Titanic", correct: true, detail: "Ganó en 1998 (11 premios Oscar)" },
          { label: "Pulp Fiction", correct: false, detail: "Ganó Forrest Gump ese año (1994)" },
          { label: "Gladiator", correct: true, detail: "Ganó en 2001" },
          { label: "El Caballero Oscuro", correct: false, detail: "Ni siquiera estuvo nominada a Mejor Película" },
          { label: "Parásitos", correct: true, detail: "Ganó en 2020 (primera de habla no inglesa)" },
          { label: "El Señor de los Anillos: El Retorno del Rey", correct: true, detail: "Ganó en 2004 con récord de 11 Oscars" },
          { label: "Cadena Perpetua", correct: false, detail: "Perdió contra Forrest Gump en 1994" },
          { label: "Oppenheimer", correct: true, detail: "Ganó en la edición de 2024" },
          { label: "Avatar", correct: false, detail: "Perdió contra 'The Hurt Locker' en 2010" },
          { label: "Green Book", correct: true, detail: "Ganó en 2019" }
        ]
      },
      {
        question: "¿Países con costa en el Mar Mediterráneo?",
        category: "Geografía",
        yesText: "SÍ tiene costa",
        noText: "NO tiene costa",
        options: [
          { label: "Grecia", correct: true, detail: "Miles de kilómetros e islas en el Mediterráneo" },
          { label: "Portugal", correct: false, detail: "Solo tiene costa en el Océano Atlántico" },
          { label: "Egipto", correct: true, detail: "Costa norte mediterránea (Alejandría)" },
          { label: "Mónaco", correct: true, detail: "Principado bañado por el mar de Liguria / Mediterráneo" },
          { label: "Suiza", correct: false, detail: "País interior sin salida al mar" },
          { label: "Croacia", correct: true, detail: "Bañado por el mar Adriático (submar del Mediterráneo)" },
          { label: "Bulgaria", correct: false, detail: "Tiene costa en el Mar Negro, no en el Mediterráneo" },
          { label: "Túnez", correct: true, detail: "Costa norteafricana mediterránea" },
          { label: "Marruecos", correct: true, detail: "Costa atlántica y también mediterránea al norte" },
          { label: "Jordania", correct: false, detail: "Solo tiene salida al Mar Rojo (Golfo de Áqaba)" }
        ]
      },
      {
        question: "¿Canciones interpretadas por Queen?",
        category: "Música",
        yesText: "SÍ es de Queen",
        noText: "NO es de Queen",
        options: [
          { label: "Bohemian Rhapsody", correct: true, detail: "Su tema más legendario de 1975" },
          { label: "Don't Stop Me Now", correct: true, detail: "Lanzada en 1978 en el disco Jazz" },
          { label: "Sweet Child O' Mine", correct: false, detail: "Es de Guns N' Roses (1987)" },
          { label: "Another One Bites the Dust", correct: true, detail: "Compuesta por John Deacon" },
          { label: "We Will Rock You", correct: true, detail: "Himno de estadios de Brian May" },
          { label: "Stairway to Heaven", correct: false, detail: "Es de Led Zeppelin" },
          { label: "Under Pressure", correct: true, detail: "Junto con David Bowie" },
          { label: "I Want to Break Free", correct: true, detail: "Famoso videoclip con Fred Mercury aspirando" },
          { label: "Heroes", correct: false, detail: "Es una canción de David Bowie en solitario" },
          { label: "Radio Ga Ga", correct: true, detail: "Himno de 1984 que inspiró el nombre de Lady Gaga" }
        ]
      },
      {
        question: "¿Son animales mamíferos?",
        category: "Ciencia y Naturaleza",
        yesText: "SÍ es mamífero",
        noText: "NO es mamífero",
        options: [
          { label: "Delfín", correct: true, detail: "Mamífero cetáceo que respira con pulmones" },
          { label: "Tiburón", correct: false, detail: "Es un pez cartilaginoso" },
          { label: "Murciélago", correct: true, detail: "El único mamífero capaz de vuelo propulsado" },
          { label: "Pingüino", correct: false, detail: "Es un ave no voladora" },
          { label: "Ornitorrinco", correct: true, detail: "Mamífero monotrema que pone huevos y amamanta" },
          { label: "Ballena azul", correct: true, detail: "El mamífero y animal más grande del planeta" },
          { label: "Cocodrilo", correct: false, detail: "Es un reptil" },
          { label: "Foca", correct: true, detail: "Mamífero pinnípedo semiacuático" },
          { label: "Avestruz", correct: false, detail: "Es un ave" },
          { label: "Koala", correct: true, detail: "Mamífero marsupial de Australia" }
        ]
      },
      {
        question: "¿Países con más de 100 millones de habitantes?",
        category: "Población Mundial",
        yesText: "SÍ tiene +100M",
        noText: "NO tiene +100M",
        options: [
          { label: "India", correct: true, detail: "~1.430 millones (el más poblado del mundo)" },
          { label: "Alemania", correct: false, detail: "Tiene unos 84 millones de habitantes" },
          { label: "Indonesia", correct: true, detail: "~275 millones (4º más poblado)" },
          { label: "Japón", correct: true, detail: "~124 millones de habitantes" },
          { label: "España", correct: false, detail: "Tiene unos 48 millones de habitantes" },
          { label: "Brasil", correct: true, detail: "~215 millones de habitantes" },
          { label: "México", correct: true, detail: "~128 millones de habitantes" },
          { label: "Francia", correct: false, detail: "Tiene unos 68 millones de habitantes" },
          { label: "Nigeria", correct: true, detail: "~220 millones de habitantes" },
          { label: "Argentina", correct: false, detail: "Tiene unos 46 millones de habitantes" }
        ]
      },
      {
        question: "¿Verdadero o Falso sobre el Espacio?",
        category: "Astronomía",
        yesText: "VERDADERO",
        noText: "FALSO",
        options: [
          { label: "El Sol es una estrella", correct: true, detail: "Una estrella enana amarilla de tipo espectral G2V" },
          { label: "La Luna tiene atmósfera respirable", correct: false, detail: "No tiene atmósfera significativa (casi vacío)" },
          { label: "Venus es más caliente que Mercurio", correct: true, detail: "Por su brutal efecto invernadero de CO2 (465 °C)" },
          { label: "Júpiter es un planeta rocoso", correct: false, detail: "Es un gigante gaseoso compuesto de hidrógeno y helio" },
          { label: "Hay agua congelada en Marte", correct: true, detail: "En los casquetes polares y bajo la superficie" },
          { label: "La luz tarda 8 minutos en llegar del Sol a la Tierra", correct: true, detail: "Aproximadamente 8 minutos y 20 segundos" },
          { label: "Plutón sigue siendo clasificado como planeta principal", correct: false, detail: "Reclasificado a planeta enano en 2006" },
          { label: "Un año en Venus dura menos que un día en Venus", correct: true, detail: "Gira sobre su eje más lento de lo que orbita al Sol" },
          { label: "En el espacio no se propaga el sonido", correct: true, detail: "Al no haber medio material, las ondas sonoras no viajan" },
          { label: "La Estrella Polar es la más brillante del cielo nocturno", correct: false, detail: "Sirio es con mucha diferencia la más brillante" }
        ]
      },
      {
        question: "¿Capitales oficiales de países de Europa?",
        category: "Geografía",
        yesText: "SÍ es capital",
        noText: "NO es capital",
        options: [
          { label: "Viena (Austria)", correct: true, detail: "Capital de Austria" },
          { label: "Ginebra (Suiza)", correct: false, detail: "La capital de Suiza es Berna" },
          { label: "Varsovia (Polonia)", correct: true, detail: "Capital de Polonia" },
          { label: "Zagreb (Croacia)", correct: true, detail: "Capital de Croacia" },
          { label: "Sídney (Australia)", correct: false, detail: "Ni es europea ni es capital (es Canberra)" },
          { label: "Milán (Italia)", correct: false, detail: "La capital de Italia es Roma" },
          { label: "Liubliana (Eslovenia)", correct: true, detail: "Capital de Eslovenia" },
          { label: "Helsinki (Finlandia)", correct: true, detail: "Capital de Finlandia" },
          { label: "Barcelona (España)", correct: false, detail: "La capital de España es Madrid" },
          { label: "Dublín (Irlanda)", correct: true, detail: "Capital de la República de Irlanda" }
        ]
      },
      {
        question: "¿Superhéroes pertenecientes a MARVEL (no a DC Comics)?",
        category: "Cómics y Pop",
        yesText: "SÍ es Marvel",
        noText: "NO es Marvel",
        options: [
          { label: "Spider-Man", correct: true, detail: "Creado por Stan Lee y Steve Ditko (Marvel)" },
          { label: "Batman", correct: false, detail: "Es uno de los estandartes de DC Comics" },
          { label: "Iron Man", correct: true, detail: "Fundador de Los Vengadores (Marvel)" },
          { label: "Superman", correct: false, detail: "El gran héroe de DC Comics" },
          { label: "Thor", correct: true, detail: "Dios del trueno nórdico adaptado por Marvel" },
          { label: "Flash", correct: false, detail: "Pertenece a la Liga de la Justicia (DC)" },
          { label: "Hulk", correct: true, detail: "Bruce Banner es de Marvel Comics" },
          { label: "Wonder Woman", correct: false, detail: "Princesa amazona de DC Comics" },
          { label: "Wolverine (Lobezno)", correct: true, detail: "Miembro icónico de los X-Men (Marvel)" },
          { label: "Aquaman", correct: false, detail: "Rey de Atlantis en DC Comics" }
        ]
      },
      {
        question: "¿Países que han ganado el Mundial de Fútbol masculino?",
        category: "Deportes",
        yesText: "SÍ ganó Mundial",
        noText: "NO ganó Mundial",
        options: [
          { label: "Brasil", correct: true, detail: "5 títulos mundiales (el más laureado)" },
          { label: "Países Bajos (Holanda)", correct: false, detail: "Ha perdido 3 finales (1974, 1978, 2010)" },
          { label: "Alemania", correct: true, detail: "4 títulos mundiales" },
          { label: "Argentina", correct: true, detail: "3 títulos (1978, 1986, 2022)" },
          { label: "Portugal", correct: false, detail: "Nunca ha jugado una final del Mundial" },
          { label: "Uruguay", correct: true, detail: "2 títulos (1930 y 1950 en el Maracanazo)" },
          { label: "Inglaterra", correct: true, detail: "1 título en su propio país (1966)" },
          { label: "Bélgica", correct: false, detail: "Su mejor resultado es 3º en 2018" },
          { label: "España", correct: true, detail: "1 título en Sudáfrica 2010 con gol de Iniesta" },
          { label: "México", correct: false, detail: "Nunca ha pasado de cuartos de final" }
        ]
      },
      {
        question: "¿Películas dirigidas por Christopher Nolan?",
        category: "Cine",
        yesText: "SÍ es de Nolan",
        noText: "NO es de Nolan",
        options: [
          { label: "Origen (Inception)", correct: true, detail: "Escrita y dirigida por Nolan en 2010" },
          { label: "Shutter Island", correct: false, detail: "Fue dirigida por Martin Scorsese" },
          { label: "Interstellar", correct: true, detail: "Obra maestra de ciencia ficción de 2014" },
          { label: "Memento", correct: true, detail: "La película que lo lanzó al estrellato (2000)" },
          { label: "El club de la lucha", correct: false, detail: "Fue dirigida por David Fincher" },
          { label: "Dunkerque", correct: true, detail: "Bélica sobre la evacuación aliada en 1940" },
          { label: "Matrix", correct: false, detail: "Dirigida por las hermanas Wachowski" },
          { label: "Oppenheimer", correct: true, detail: "Le valió el Oscar a Mejor Director en 2024" },
          { label: "Tenet", correct: true, detail: "Acción y reversión temporal de 2020" },
          { label: "Avatar", correct: false, detail: "Dirigida por James Cameron" }
        ]
      },
      {
        question: "¿Verdadero o Falso sobre el Cuerpo Humano?",
        category: "Biología",
        yesText: "VERDADERO",
        noText: "FALSO",
        options: [
          { label: "El fémur es el hueso más largo del cuerpo", correct: true, detail: "Situado en el muslo, soporta gran peso" },
          { label: "La lengua tiene zonas específicas para cada sabor", correct: false, detail: "Es un mito: todas las papilas detectan todos los sabores" },
          { label: "El hígado puede regenerarse", correct: true, detail: "Es el único órgano interno capaz de regenerar tejido" },
          { label: "Los glóbulos rojos no tienen núcleo", correct: true, detail: "En humanos pierden el núcleo al madurar" },
          { label: "Tenemos 5 sentidos únicamente", correct: false, detail: "Tenemos muchos más (propiocepción, equilibrio, termocepción...)" },
          { label: "El corazón de un adulto late unas 100.000 veces al día", correct: true, detail: "Entre 60 y 100 pulsaciones por minuto = ~100.000 al día" },
          { label: "Las uñas siguen creciendo después de morir", correct: false, detail: "Mito: la piel se deshidrata y encoge, haciéndolas parecer más largas" },
          { label: "La piel es el órgano más grande del cuerpo", correct: true, detail: "Pesa alrededor de 4 kg y cubre casi 2 m²" },
          { label: "El cerebro duele cuando tenemos migraña", correct: false, detail: "El tejido cerebral no tiene receptores de dolor (nociceptores)" },
          { label: "El esmalte dental es la sustancia más dura del cuerpo", correct: true, detail: "Más duro que los huesos debido a su alta concentración mineral" }
        ]
      },
      {
        question: "¿Qué actor o actriz interpretó a este mítico personaje?",
        category: "Cine y Series",
        type: "open",
        instruction: "Di el nombre del actor/actriz en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Harry Potter", answer: "Daniel Radcliffe", detail: "Protagonizó las 8 entregas cinematográficas" },
          { label: "Iron Man (Tony Stark)", answer: "Robert Downey Jr.", detail: "Pilar del Universo Cinematográfico de Marvel desde 2008" },
          { label: "Jack Sparrow", answer: "Johnny Depp", detail: "Inolvidable pirata de Piratas del Caribe" },
          { label: "Wolverine (Lobezno)", answer: "Hugh Jackman", detail: "Interpretó al mutante durante más de 20 años" },
          { label: "Hermione Granger", answer: "Emma Watson", detail: "Brillante maga en la saga Harry Potter" },
          { label: "Forrest Gump", answer: "Tom Hanks", detail: "Le valió su segundo premio Oscar consecutivo en 1994" },
          { label: "Neo (Matrix)", answer: "Keanu Reeves", detail: "El Elegido en la saga de ciencia ficción" },
          { label: "Barbie (película 2023)", answer: "Margot Robbie", detail: "Protagonista y productora del taquillazo de Greta Gerwig" },
          { label: "Oppenheimer", answer: "Cillian Murphy", detail: "Ganador del Oscar a Mejor Actor en 2024" },
          { label: "Joker (película 2019)", answer: "Joaquin Phoenix", detail: "Premio Oscar a Mejor Actor por Arthur Fleck" }
        ]
      },
      {
        question: "¿A qué saga o videojuego legendario pertenece cada personaje?",
        category: "Videojuegos",
        type: "open",
        instruction: "Di el videojuego o saga en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Link", answer: "The Legend of Zelda", detail: "El héroe del tiempo de Nintendo (no se llama Zelda)" },
          { label: "Kratos", answer: "God of War", detail: "El fantasma de Esparta y dios de la guerra de PlayStation" },
          { label: "Jefe Maestro (Master Chief)", answer: "Halo", detail: "Spartan-117, soldado insignia de Xbox" },
          { label: "Geralt de Rivia", answer: "The Witcher", detail: "El brujo cazador de monstruos de CD Projekt Red" },
          { label: "Pikachu", answer: "Pokémon", detail: "El ratón eléctrico número 25 de la Pokédex" },
          { label: "Arthur Morgan", answer: "Red Dead Redemption 2", detail: "Bandido de la banda de Van der Linde de Rockstar Games" },
          { label: "Steve", answer: "Minecraft", detail: "El personaje avatar clásico del juego de bloques" },
          { label: "Lara Croft", answer: "Tomb Raider", detail: "Arqueóloga aventurera de armas tomar" },
          { label: "Ezio Auditore", answer: "Assassin's Creed", detail: "Maestro asesino renacentista de Florencia" },
          { label: "Gordon Freeman", answer: "Half-Life", detail: "Físico teórico con palanca de Valve" }
        ]
      },
      {
        question: "¿De qué país es tradicional u originario este plato gastronómico?",
        category: "Gastronomía",
        type: "open",
        instruction: "Di el país en voz alta y levanta la tapa para comprobar.",
        options: [
          { label: "Sushi", answer: "Japón", detail: "Arroz avinagrado combinado con pescado crudo y nori" },
          { label: "Tacos", answer: "México", detail: "Tortilla de maíz o trigo rellena, plato insignia mexicano" },
          { label: "Ceviche", answer: "Perú", detail: "Pescado marinado en cítricos, patrimonio cultural inmaterial" },
          { label: "Pad Thai", answer: "Tailandia", detail: "Fideos de arroz salteados con huevo, tofu y cacahuetes" },
          { label: "Feijoada", answer: "Brasil", detail: "Guiso de frijoles negros y carne de cerdo" },
          { label: "Moussaka", answer: "Grecia", detail: "Pastel horneado de berenjenas, carne picada y bechamel" },
          { label: "Poutine", answer: "Canadá", detail: "Patatas fritas con queso en grano y salsa de carne (gravy)" },
          { label: "Goulash", answer: "Hungría", detail: "Guiso tradicional especiado con abundante pimentón" },
          { label: "Hummus", answer: "Líbano / Oriente Medio", detail: "Crema de garbanzos cocidos con tahini, limón y aceite" },
          { label: "Fish and Chips", answer: "Reino Unido", detail: "Pescado frito con rebozado crujiente y patatas fritas" }
        ]
      },
      {
        question: "¿Canciones de reggaeton / pop urbano de Bad Bunny?",
        category: "Música Urbana",
        yesText: "SÍ es de Bad Bunny",
        noText: "NO es de Bad Bunny",
        options: [
          { label: "Tití Me Preguntó", correct: true, detail: "Temazo de Un Verano Sin Ti (2022)" },
          { label: "Dákiti", correct: true, detail: "Junto con Jhay Cortez, número 1 mundial" },
          { label: "Gasolina", correct: false, detail: "Es el clásico de 2004 de Daddy Yankee" },
          { label: "Me Porto Bonito", correct: true, detail: "Con Chencho Corleone" },
          { label: "Pepas", correct: false, detail: "Es un hit de Farruko (2021)" },
          { label: "Safaera", correct: true, detail: "Épico mix de reggaeton de YHLQMDLG" },
          { label: "Hawái", correct: false, detail: "Es una canción de Maluma" },
          { label: "Ojitos Lindos", correct: true, detail: "Colaboración con Bomba Estéreo" },
          { label: "Provenza", correct: false, detail: "Es un gran éxito de Karol G" },
          { label: "Moscow Mule", correct: true, detail: "Apertura de Un Verano Sin Ti" }
        ]
      }
    ,
      {
        "category": "Gastronomía Mundial",
        "type": "open",
        "question": "¿En qué país del mundo se originó o inventó cada comida o bebida?",
        "instruction": "💡 Di el país de origen en voz alta y levanta la tapa para verificar.",
        "options": [
          {
            "label": "Croissant",
            "answer": "Austria",
            "detail": "Inventado en Viena (Kipferl) antes de popularizarse en Francia"
          },
          {
            "label": "Pizza Margherita",
            "answer": "Italia",
            "detail": "Creada en Nápoles en homenaje a la reina Margarita"
          },
          {
            "label": "Sushi",
            "answer": "Japón / China",
            "detail": "Técnica original del sudeste asiático y perfeccionada en Japón"
          },
          {
            "label": "Mojito",
            "answer": "Cuba",
            "detail": "Nacido en las tabernas de La Habana"
          },
          {
            "label": "Guacamole",
            "answer": "México",
            "detail": "Creado originariamente por la civilización azteca"
          },
          {
            "label": "Tiramisú",
            "answer": "Italia",
            "detail": "Postre típico de la región del Véneto (Treviso)"
          },
          {
            "label": "Cerveza",
            "answer": "Mesopotamia / Oriente Medio",
            "detail": "Primeros registros en la antigua Sumeria (actual Irak)"
          },
          {
            "label": "Hamburguesa moderna",
            "answer": "Alemania / EE.UU.",
            "detail": "De Hamburgo llevada a ferias de EE.UU."
          },
          {
            "label": "Paella",
            "answer": "España",
            "detail": "Originaria de la Albufera de Valencia"
          },
          {
            "label": "Tacos al pastor",
            "answer": "México",
            "detail": "Fusión de inmigrantes libaneses con sazón mexicana"
          }
        ]
      },
      {
        "category": "Cine & Hollywood",
        "type": "open",
        "question": "¿Qué actor o actriz interpretó a cada uno de estos míticos personajes?",
        "instruction": "💡 Di el actor o actriz en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "James Bond (Casino Royale, 2006)",
            "answer": "Daniel Craig",
            "detail": "Su debut como 007"
          },
          {
            "label": "Iron Man (Tony Stark)",
            "answer": "Robert Downey Jr.",
            "detail": "Inició el Universo Cinematográfico de Marvel en 2008"
          },
          {
            "label": "Hermione Granger (Harry Potter)",
            "answer": "Emma Watson",
            "detail": "La interpretó durante las 8 películas"
          },
          {
            "label": "Capitán Jack Sparrow",
            "answer": "Johnny Depp",
            "detail": "Piratas del Caribe"
          },
          {
            "label": "Vito Corleone (El Padrino I)",
            "answer": "Marlon Brando",
            "detail": "Ganó el Óscar a mejor actor"
          },
          {
            "label": "Neo (Matrix)",
            "answer": "Keanu Reeves",
            "detail": "Elegido para salvar a la humanidad en 1999"
          },
          {
            "label": "Joker (El Caballero Oscuro, 2008)",
            "answer": "Heath Ledger",
            "detail": "Óscar póstumo a mejor actor de reparto"
          },
          {
            "label": "Forrest Gump",
            "answer": "Tom Hanks",
            "detail": "Ganó el Óscar a mejor actor en 1994"
          },
          {
            "label": "Barbie (2023)",
            "answer": "Margot Robbie",
            "detail": "Dirigida por Greta Gerwig"
          },
          {
            "label": "Katniss Everdeen (Los Juegos del Hambre)",
            "answer": "Jennifer Lawrence",
            "detail": "La chica en llamas de Panem"
          }
        ]
      },
      {
        "category": "Ciencia & Biología",
        "type": "boolean",
        "question": "¿Cuáles de estos animales son biológicamente MAMÍFEROS?",
        "yesText": "SÍ ES MAMÍFERO",
        "noText": "NO ES MAMÍFERO",
        "options": [
          {
            "label": "Delfín",
            "correct": true,
            "detail": "Mamífero marino cetáceo, respira por pulmones"
          },
          {
            "label": "Murciélago",
            "correct": true,
            "detail": "El único mamífero capaz de vuelo activo"
          },
          {
            "label": "Ornitorrinco",
            "correct": true,
            "detail": "Monotrema: mamífero que pone huevos pero amamanta"
          },
          {
            "label": "Tiburón blanco",
            "correct": false,
            "detail": "Es un pez cartilaginoso (elasmobranquio)"
          },
          {
            "label": "Pingüino",
            "correct": false,
            "detail": "Es un ave no voladora adaptada al buceo"
          },
          {
            "label": "Ballena azul",
            "correct": true,
            "detail": "El mamífero y animal más grande del planeta"
          },
          {
            "label": "Cocodrilo del Nilo",
            "correct": false,
            "detail": "Es un reptil de sangre fría"
          },
          {
            "label": "Canguro",
            "correct": true,
            "detail": "Mamífero marsupial de Australia"
          },
          {
            "label": "Avestruz",
            "correct": false,
            "detail": "Es un ave corredora"
          },
          {
            "label": "Foca común",
            "correct": true,
            "detail": "Mamífero pinnípedo carnívoro"
          }
        ]
      },
      {
        "category": "Música & Hits",
        "type": "open",
        "question": "¿A qué década pertenece el lanzamiento de cada canción o disco?",
        "instruction": "💡 Di la década en voz alta (ej: años 70, 80, 90...) y desvela la tapa.",
        "options": [
          {
            "label": "Bohemian Rhapsody (Queen)",
            "answer": "Años 70 (1975)",
            "detail": "Del álbum A Night at the Opera"
          },
          {
            "label": "Smells Like Teen Spirit (Nirvana)",
            "answer": "Años 90 (1991)",
            "detail": "Del álbum Nevermind"
          },
          {
            "label": "Billie Jean (Michael Jackson)",
            "answer": "Años 80 (1982)",
            "detail": "Del mítico álbum Thriller"
          },
          {
            "label": "Despacito (Luis Fonsi ft. Daddy Yankee)",
            "answer": "Años 2010 (2017)",
            "detail": "Hit global histórico de streaming"
          },
          {
            "label": "Wonderwall (Oasis)",
            "answer": "Años 90 (1995)",
            "detail": "Del álbum (What's the Story) Morning Glory?"
          },
          {
            "label": "Hotel California (Eagles)",
            "answer": "Años 70 (1976)",
            "detail": "Lanzada a finales de 1976"
          },
          {
            "label": "Like a Prayer (Madonna)",
            "answer": "Años 80 (1989)",
            "detail": "Icono del pop de finales de los 80"
          },
          {
            "label": "Rolling in the Deep (Adele)",
            "answer": "Años 2010 (2010)",
            "detail": "Del galardonado disco 21"
          },
          {
            "label": "Hey Jude (The Beatles)",
            "answer": "Años 60 (1968)",
            "detail": "Compuesta por Paul McCartney"
          },
          {
            "label": "Gasolina (Daddy Yankee)",
            "answer": "Años 2000 (2004)",
            "detail": "Catapultó el reggaetón mundialmente"
          }
        ]
      },
      {
        "category": "Geografía Mundial",
        "type": "boolean",
        "question": "¿Cuáles de estos países tienen salida directa al MAR o al OCÉANO?",
        "yesText": "TIENE MAR",
        "noText": "NO TIENE MAR (Interior)",
        "options": [
          {
            "label": "Bolivia",
            "correct": false,
            "detail": "País sin litoral desde la Guerra del Pacífico"
          },
          {
            "label": "Suiza",
            "correct": false,
            "detail": "País interior rodeado de montañas en Europa"
          },
          {
            "label": "Paraguay",
            "correct": false,
            "detail": "País interior en el corazón de Sudamérica"
          },
          {
            "label": "Portugal",
            "correct": true,
            "detail": "Amplia costa sobre el océano Atlántico"
          },
          {
            "label": "Mongolia",
            "correct": false,
            "detail": "Segundo país interior más grande del mundo"
          },
          {
            "label": "Austria",
            "correct": false,
            "detail": "País sin salida al mar en Centroeuropa"
          },
          {
            "label": "Noruega",
            "correct": true,
            "detail": "Famoso por sus fiordos y miles de km de costa"
          },
          {
            "label": "Chad",
            "correct": false,
            "detail": "País interior en África central"
          },
          {
            "label": "Croacia",
            "correct": true,
            "detail": "Extensa costa en el mar Adriático"
          },
          {
            "label": "Nepal",
            "correct": false,
            "detail": "Enclavado en la cordillera del Himalaya"
          }
        ]
      },
      {
        "category": "Deportes & Historia",
        "type": "open",
        "question": "¿En qué ciudad se celebraron estos Juegos Olímpicos de Verano?",
        "instruction": "💡 Di la ciudad sede en voz alta y destapa.",
        "options": [
          {
            "label": "Juegos Olímpicos de 1992",
            "answer": "Barcelona",
            "detail": "Históricos JJ.OO. en España"
          },
          {
            "label": "Juegos Olímpicos de 2000",
            "answer": "Sídney",
            "detail": "Los juegos del milenio en Australia"
          },
          {
            "label": "Juegos Olímpicos de 2008",
            "answer": "Pekín (Beijing)",
            "detail": "China, con el Nido de Pájaro"
          },
          {
            "label": "Juegos Olímpicos de 2012",
            "answer": "Londres",
            "detail": "Tercera vez que Londres acogió los JJ.OO."
          },
          {
            "label": "Juegos Olímpicos de 2016",
            "answer": "Río de Janeiro",
            "detail": "Primeros juegos en Sudamérica"
          },
          {
            "label": "Juegos Olímpicos de 2020 (celebrados en 2021)",
            "answer": "Tokio",
            "detail": "Aplazados un año por pandemia"
          },
          {
            "label": "Juegos Olímpicos de 2024",
            "answer": "París",
            "detail": "Ceremonia en el río Sena"
          },
          {
            "label": "Juegos Olímpicos de 1984",
            "answer": "Los Ángeles",
            "detail": "Estados Unidos"
          },
          {
            "label": "Juegos Olímpicos de 1996",
            "answer": "Atlanta",
            "detail": "Centenario de los Juegos modernos"
          },
          {
            "label": "Juegos Olímpicos de 1972",
            "answer": "Múnich",
            "detail": "Alemania"
          }
        ]
      },
      {
        "category": "Química & Ciencia",
        "type": "open",
        "question": "¿Qué elemento químico corresponde a cada símbolo de la tabla periódica?",
        "instruction": "💡 Nombra el elemento químico en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "Au",
            "answer": "Oro",
            "detail": "Del latín aurum (brillante)"
          },
          {
            "label": "Fe",
            "answer": "Hierro",
            "detail": "Del latín ferrum"
          },
          {
            "label": "Ag",
            "answer": "Plata",
            "detail": "Del latín argentum"
          },
          {
            "label": "Cu",
            "answer": "Cobre",
            "detail": "Del latín cuprum"
          },
          {
            "label": "Na",
            "answer": "Sodio",
            "detail": "Del latín natrium"
          },
          {
            "label": "He",
            "answer": "Helio",
            "detail": "Gas noble muy ligero"
          },
          {
            "label": "K",
            "answer": "Potasio",
            "detail": "Del neolatín kalium"
          },
          {
            "label": "Pb",
            "answer": "Plomo",
            "detail": "Del latín plumbum"
          },
          {
            "label": "Hg",
            "answer": "Mercurio",
            "detail": "Del latín hydrargyrum (plata líquida)"
          },
          {
            "label": "Sn",
            "answer": "Estaño",
            "detail": "Del latín stannum"
          }
        ]
      },
      {
        "category": "Cine & Premios",
        "type": "boolean",
        "question": "¿Cuáles de estas películas ganaron el Óscar a la MEJOR PELÍCULA?",
        "yesText": "GANÓ MEJOR PELÍCULA",
        "noText": "NO LO GANÓ",
        "options": [
          {
            "label": "Titanic (1997)",
            "correct": true,
            "detail": "Ganó 11 estatuillas incluyendo Mejor Película"
          },
          {
            "label": "Pulp Fiction (1994)",
            "correct": false,
            "detail": "Perdió contra Forrest Gump (solo ganó Guion)"
          },
          {
            "label": "El Padrino (1972)",
            "correct": true,
            "detail": "Ganó Mejor Película de 1972"
          },
          {
            "label": "Avatar (2009)",
            "correct": false,
            "detail": "Perdió frente a The Hurt Locker (En tierra hostil)"
          },
          {
            "label": "Gladiator (2000)",
            "correct": true,
            "detail": "Ganó Mejor Película y Mejor Actor para Russell Crowe"
          },
          {
            "label": "Salvar al soldado Ryan (1998)",
            "correct": false,
            "detail": "Perdió sorpresivamente ante Shakespeare in Love"
          },
          {
            "label": "Oppenheimer (2023)",
            "correct": true,
            "detail": "Arrasó con 7 premios incluyendo Mejor Película"
          },
          {
            "label": "Parasite (2019)",
            "correct": true,
            "detail": "Primera película de habla no inglesa en ganar el premio principal"
          },
          {
            "label": "El Retorno del Rey (2003)",
            "correct": true,
            "detail": "Ganó los 11 premios a los que estaba nominada"
          },
          {
            "label": "La La Land (2016)",
            "correct": false,
            "detail": "Tras el famoso error del sobre, la ganadora fue Moonlight"
          }
        ]
      },
      {
        "category": "Arte Clásico",
        "type": "open",
        "question": "¿Quién pintó o esculpió cada una de estas obras maestras universales?",
        "instruction": "💡 Di el pintor o escultor en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "La Gioconda (Mona Lisa)",
            "answer": "Leonardo da Vinci",
            "detail": "En el Museo del Louvre de París"
          },
          {
            "label": "Guernica",
            "answer": "Pablo Picasso",
            "detail": "Retrata el bombardeo de la villa vasca en 1937"
          },
          {
            "label": "La noche estrellada",
            "answer": "Vincent van Gogh",
            "detail": "Pintada en el sanatorio de Saint-Rémy en 1889"
          },
          {
            "label": "El David (escultura)",
            "answer": "Miguel Ángel (Michelangelo)",
            "detail": "En la Galería de la Academia de Florencia"
          },
          {
            "label": "El Grito",
            "answer": "Edvard Munch",
            "detail": "Obra cumbre del expresionismo noruego"
          },
          {
            "label": "Las Meninas",
            "answer": "Diego Velázquez",
            "detail": "En el Museo del Prado de Madrid"
          },
          {
            "label": "La persistencia de la memoria (relojes blandos)",
            "answer": "Salvador Dalí",
            "detail": "Surrealismo de 1931"
          },
          {
            "label": "La creación de Adán (Capilla Sixtina)",
            "answer": "Miguel Ángel",
            "detail": "Fresco en el techo del Vaticano"
          },
          {
            "label": "El nacimiento de Venus",
            "answer": "Sandro Botticelli",
            "detail": "En la Galería Uffizi de Florencia"
          },
          {
            "label": "Los girasoles",
            "answer": "Vincent van Gogh",
            "detail": "Serie de cuadros pintados en Arlés"
          }
        ]
      },
      {
        "category": "Cuerpo Humano",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre el CUERPO HUMANO son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO (Mito)",
        "options": [
          {
            "label": "El fémur es el hueso más largo y fuerte del cuerpo",
            "correct": true,
            "detail": "Soporta hasta 30 veces el peso de un adulto"
          },
          {
            "label": "Tenemos 206 huesos en la edad adulta",
            "correct": true,
            "detail": "Al nacer tenemos ~270 y varios se fusionan"
          },
          {
            "label": "El corazón late unas 100.000 veces al día",
            "correct": true,
            "detail": "Aproximadamente 35 millones de latidos al año"
          },
          {
            "label": "La piel es el órgano más pesado del cuerpo",
            "correct": true,
            "detail": "Supone alrededor del 16% del peso corporal"
          },
          {
            "label": "El hígado humano puede regenerarse por completo",
            "correct": true,
            "detail": "Incluso si se extirpa hasta el 70% de su masa"
          },
          {
            "label": "Los dientes se consideran formalmente huesos",
            "correct": false,
            "detail": "Están hechos de esmalte y dentina, no de tejido óseo"
          },
          {
            "label": "El pelo y las uñas siguen creciendo tras la muerte",
            "correct": false,
            "detail": "Es un mito óptico por deshidratación y retracción de la piel"
          },
          {
            "label": "Solo usamos el 10% de nuestro cerebro",
            "correct": false,
            "detail": "Mito desacreditado; usamos prácticamente el 100%"
          },
          {
            "label": "El ojo humano tiene un punto ciego donde no capta luz",
            "correct": true,
            "detail": "Donde el nervio óptico se conecta a la retina"
          },
          {
            "label": "La lengua es el músculo más fuerte del cuerpo en fuerza bruta",
            "correct": false,
            "detail": "El masetero (mandíbula) ejerce mucha más fuerza"
          }
        ]
      },
      {
        "category": "Historia Universal",
        "type": "open",
        "question": "¿En qué año exacto ocurrió cada uno de estos acontecimientos clave?",
        "instruction": "💡 Di el año exacto en voz alta y comprueba tu memoria.",
        "options": [
          {
            "label": "Caída del Muro de Berlín",
            "answer": "1989",
            "detail": "El 9 de noviembre de 1989"
          },
          {
            "label": "Llegada del hombre a la Luna (Apolo 11)",
            "answer": "1969",
            "detail": "El 20 de julio de 1969"
          },
          {
            "label": "Hundimiento del Titanic",
            "answer": "1912",
            "detail": "La noche del 14 al 15 de abril de 1912"
          },
          {
            "label": "Inicio de la Segunda Guerra Mundial",
            "answer": "1939",
            "detail": "Invasión alemana de Polonia el 1 de septiembre"
          },
          {
            "label": "Descubrimiento de América por Cristóbal Colón",
            "answer": "1492",
            "detail": "El 12 de octubre de 1492"
          },
          {
            "label": "Revolución Francesa (Toma de la Bastilla)",
            "answer": "1789",
            "detail": "El 14 de julio de 1789"
          },
          {
            "label": "Atentados del 11 de Septiembre (Torres Gemelas)",
            "answer": "2001",
            "detail": "En Nueva York y Washington D.C."
          },
          {
            "label": "Fin de la Primera Guerra Mundial (Armisticio)",
            "answer": "1918",
            "detail": "El 11 de noviembre a las 11:00 am"
          },
          {
            "label": "Aprobación de la actual Constitución Española",
            "answer": "1978",
            "detail": "Ratificada en referéndum el 6 de diciembre"
          },
          {
            "label": "Disolución formal de la Unión Soviética (URSS)",
            "answer": "1991",
            "detail": "En diciembre de 1991"
          }
        ]
      },
      {
        "category": "Inventos del Siglo XX",
        "type": "boolean",
        "question": "¿Cuáles de estos inventos se crearon o inventaron en el SIGLO XX (1901-2000)?",
        "yesText": "SIGLO XX",
        "noText": "OTRO SIGLO (Anterior o posterior)",
        "options": [
          {
            "label": "La Penicilina (antibióticos)",
            "correct": true,
            "detail": "Descubierta por Alexander Fleming en 1928"
          },
          {
            "label": "El Teléfono convencional de voz",
            "correct": false,
            "detail": "Patentado por Alexander Graham Bell en 1876 (Siglo XIX)"
          },
          {
            "label": "El Bolígrafo de bola (Birome)",
            "correct": true,
            "detail": "Inventado por László Bíró en 1938"
          },
          {
            "label": "El Horno Microondas",
            "correct": true,
            "detail": "Descubierto accidentalmente por Percy Spencer en 1945"
          },
          {
            "label": "La Bombilla incandescente comercial",
            "correct": false,
            "detail": "Desarrollada por Edison y Swan en 1879 (Siglo XIX)"
          },
          {
            "label": "La World Wide Web (Internet moderno)",
            "correct": true,
            "detail": "Creada por Tim Berners-Lee en el CERN en 1989"
          },
          {
            "label": "El Avión a motor tripulado",
            "correct": true,
            "detail": "Hermanos Wright en 1903"
          },
          {
            "label": "La Dinamita",
            "correct": false,
            "detail": "Inventada por Alfred Nobel en 1867 (Siglo XIX)"
          },
          {
            "label": "La Tarjeta de crédito bancaria",
            "correct": true,
            "detail": "Diners Club en 1950"
          },
          {
            "label": "La Imprenta de tipos móviles",
            "correct": false,
            "detail": "Inventada por Johannes Gutenberg hacia 1440 (Siglo XV)"
          }
        ]
      },
      {
        "category": "Reino Animal",
        "type": "open",
        "question": "¿Qué animal ostenta cada una de estas curiosidades o marcas mundiales?",
        "instruction": "💡 Di el animal en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "El animal terrestre más rápido en carrera",
            "answer": "Guepardo (Chita)",
            "detail": "Alcanza hasta 115 km/h en aceleración corta"
          },
          {
            "label": "El animal más grande que jamás ha existido",
            "answer": "Ballena azul",
            "detail": "Supera los 30 metros y 150 toneladas"
          },
          {
            "label": "El ave no voladora que puede correr más rápido",
            "answer": "Avestruz",
            "detail": "Alcanza los 70 km/h sostenidos"
          },
          {
            "label": "El animal terrestre más alto del planeta",
            "answer": "Jirafa",
            "detail": "Puede superar los 5.5 metros de altura"
          },
          {
            "label": "El animal marino con 3 corazones y sangre azul",
            "answer": "Pulpo",
            "detail": "Usa hemocianina rica en cobre para transportar oxígeno"
          },
          {
            "label": "El animal con el cerebro más pesado del planeta",
            "answer": "Cachalote",
            "detail": "Su cerebro puede pesar hasta 8 o 9 kg"
          },
          {
            "label": "El reptil vivo más grande y pesado del mundo",
            "answer": "Cocodrilo marino",
            "detail": "Llega a medir más de 6 metros"
          },
          {
            "label": "El único mamífero capaz de volar",
            "answer": "Murciélago",
            "detail": "Vuelo activo con alas membranosas"
          },
          {
            "label": "El pez más grande del océano actual",
            "answer": "Tiburón ballena",
            "detail": "Pez dócil filtrador de hasta 12 metros"
          },
          {
            "label": "El mamífero terrestre más lento del mundo",
            "answer": "Perezoso",
            "detail": "Se desplaza a unos 0.2 km/h"
          }
        ]
      },
      {
        "category": "Series de Televisión",
        "type": "boolean",
        "question": "¿Cuáles de estas aclamadas series tienen MÁS DE 5 TEMPORADAS emitidas?",
        "yesText": "MÁS DE 5 TEMPORADAS (6+)",
        "noText": "5 TEMPORADAS O MENOS",
        "options": [
          {
            "label": "Breaking Bad",
            "correct": false,
            "detail": "Tiene exactamente 5 temporadas maestras"
          },
          {
            "label": "Friends",
            "correct": true,
            "detail": "Emitió 10 temporadas inolvidables"
          },
          {
            "label": "Juego de Tronos (Game of Thrones)",
            "correct": true,
            "detail": "Emitió 8 temporadas"
          },
          {
            "label": "Chernobyl",
            "correct": false,
            "detail": "Es una miniserie de solo 5 episodios"
          },
          {
            "label": "The Wire",
            "correct": false,
            "detail": "Tiene exactamente 5 temporadas"
          },
          {
            "label": "Los Soprano",
            "correct": true,
            "detail": "Tuvo 6 temporadas (la 6ª dividida en dos partes)"
          },
          {
            "label": "The Office (versión USA)",
            "correct": true,
            "detail": "Emitió 9 temporadas"
          },
          {
            "label": "Stranger Things",
            "correct": false,
            "detail": "Terminará con su 5ª temporada final"
          },
          {
            "label": "Lost (Perdidos)",
            "correct": true,
            "detail": "Emitió 6 temporadas"
          },
          {
            "label": "Peaky Blinders",
            "correct": true,
            "detail": "Emitió 6 temporadas"
          }
        ]
      },
      {
        "category": "Capitales del Mundo",
        "type": "open",
        "question": "¿Cuál es la capital oficial de cada uno de estos países?",
        "instruction": "💡 Di la capital en voz alta (¡cuidado con las trampas!) y destapa.",
        "options": [
          {
            "label": "Australia",
            "answer": "Canberra",
            "detail": "No es Sídney ni Melbourne, se eligió un punto medio"
          },
          {
            "label": "Brasil",
            "answer": "Brasilia",
            "detail": "No es Río de Janeiro ni São Paulo"
          },
          {
            "label": "Canadá",
            "answer": "Ottawa",
            "detail": "No es Toronto ni Montreal"
          },
          {
            "label": "Turquía",
            "answer": "Ankara",
            "detail": "No es Estambul"
          },
          {
            "label": "Marruecos",
            "answer": "Rabat",
            "detail": "No es Casablanca ni Marrakech"
          },
          {
            "label": "Suiza",
            "answer": "Berna (sede de gobierno)",
            "detail": "Suiza no tiene capital oficial de jure, pero Berna es la sede federal"
          },
          {
            "label": "Nueva Zelanda",
            "answer": "Wellington",
            "detail": "No es Auckland"
          },
          {
            "label": "Sudáfrica (capital administrativa)",
            "answer": "Pretoria",
            "detail": "Tiene 3 capitales: Pretoria (ejecutiva), C. del Cabo (legislativa) y Bloemfontein (judicial)"
          },
          {
            "label": "Países Bajos",
            "answer": "Ámsterdam",
            "detail": "Ámsterdam es la capital oficial aunque La Haya albergue el gobierno"
          },
          {
            "label": "Escocia",
            "answer": "Edimburgo",
            "detail": "No es Glasgow"
          }
        ]
      },
      {
        "category": "Videojuegos Legendarios",
        "type": "boolean",
        "question": "¿Cuáles de estos videojuegos fueron creados o publicados por NINTENDO?",
        "yesText": "ES DE NINTENDO",
        "noText": "OTRA COMPAÑÍA",
        "options": [
          {
            "label": "Super Mario Bros",
            "correct": true,
            "detail": "El icono por excelencia de Shigeru Miyamoto"
          },
          {
            "label": "The Legend of Zelda",
            "correct": true,
            "detail": "Franquicia legendaria creada por Nintendo"
          },
          {
            "label": "Sonic the Hedgehog",
            "correct": false,
            "detail": "Creado por SEGA para competir con Mario"
          },
          {
            "label": "Pokémon (Saga principal)",
            "correct": true,
            "detail": "Propiedad de The Pokémon Company / Nintendo / Game Freak"
          },
          {
            "label": "Crash Bandicoot",
            "correct": false,
            "detail": "Creado originalmente por Naughty Dog para PlayStation"
          },
          {
            "label": "Donkey Kong",
            "correct": true,
            "detail": "Juego arcade de Nintendo donde debutó Jumpman (Mario)"
          },
          {
            "label": "Halo: Combat Evolved",
            "correct": false,
            "detail": "Creado por Bungie para Xbox / Microsoft"
          },
          {
            "label": "Animal Crossing",
            "correct": true,
            "detail": "Simulador social exclusivo de consolas Nintendo"
          },
          {
            "label": "Metroid",
            "correct": true,
            "detail": "Saga de ciencia ficción protagonizada por Samus Aran"
          },
          {
            "label": "God of War",
            "correct": false,
            "detail": "Franquicia insignia de PlayStation / Sony"
          }
        ]
      },
      {
        "category": "Monedas del Mundo",
        "type": "open",
        "question": "¿Cuál es la moneda oficial de cada uno de estos países (no usan Euro)?",
        "instruction": "💡 Di el nombre de la divisa en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "Reino Unido",
            "answer": "Libra esterlina (Pound)",
            "detail": "Símbolo £"
          },
          {
            "label": "Japón",
            "answer": "Yen",
            "detail": "Símbolo ¥"
          },
          {
            "label": "Suiza",
            "answer": "Franco suizo",
            "detail": "Código CHF"
          },
          {
            "label": "México",
            "answer": "Peso mexicano",
            "detail": "Código MXN"
          },
          {
            "label": "China",
            "answer": "Yuan / Renminbi",
            "detail": "Símbolo ¥"
          },
          {
            "label": "India",
            "answer": "Rupia india",
            "detail": "Símbolo ₹"
          },
          {
            "label": "Noruega",
            "answer": "Corona noruega (Krone)",
            "detail": "Código NOK"
          },
          {
            "label": "Estados Unidos",
            "answer": "Dólar estadounidense",
            "detail": "Símbolo $"
          },
          {
            "label": "Polonia",
            "answer": "Zloty",
            "detail": "Moneda polaca tradicional"
          },
          {
            "label": "Australia",
            "answer": "Dólar australiano",
            "detail": "Código AUD"
          }
        ]
      },
      {
        "category": "Mitología Griega",
        "type": "boolean",
        "question": "¿Cuáles de estos dioses o figuras pertenecen a la MITOLOGÍA GRIEGA?",
        "yesText": "GRIEGO",
        "noText": "OTRA MITOLOGÍA (Nórdica, Egipcia, etc.)",
        "options": [
          {
            "label": "Zeus",
            "correct": true,
            "detail": "Rey de los dioses del monte Olimpo"
          },
          {
            "label": "Odín",
            "correct": false,
            "detail": "Padre de todos en la mitología nórdica"
          },
          {
            "label": "Poseidón",
            "correct": true,
            "detail": "Dios griego de los mares y terremotos"
          },
          {
            "label": "Thor",
            "correct": false,
            "detail": "Dios del trueno en la mitología nórdica"
          },
          {
            "label": "Anubis",
            "correct": false,
            "detail": "Dios de la momificación en el antiguo Egipto"
          },
          {
            "label": "Atenea",
            "correct": true,
            "detail": "Diosa griega de la sabiduría y la guerra estratégica"
          },
          {
            "label": "Loki",
            "correct": false,
            "detail": "Dios del engaño en la mitología nórdica"
          },
          {
            "label": "Hades",
            "correct": true,
            "detail": "Dios griego del inframundo"
          },
          {
            "label": "Ra",
            "correct": false,
            "detail": "Dios del sol en la mitología egipcia"
          },
          {
            "label": "Apolo",
            "correct": true,
            "detail": "Dios griego de la música, el sol y la profecía"
          }
        ]
      },
      {
        "category": "Fronteras de España",
        "type": "boolean",
        "question": "¿Cuáles de estos territorios tienen FRONTERA TERRESTRE directa con España?",
        "yesText": "TIENE FRONTERA",
        "noText": "NO TIENE FRONTERA",
        "options": [
          {
            "label": "Francia",
            "correct": true,
            "detail": "A lo largo de los Pirineos (~656 km)"
          },
          {
            "label": "Portugal",
            "correct": true,
            "detail": "La Raya fronteriza (~1214 km)"
          },
          {
            "label": "Andorra",
            "correct": true,
            "detail": "Enclavada en los Pirineos entre España y Francia"
          },
          {
            "label": "Marruecos",
            "correct": true,
            "detail": "Fronteras terrestres de Ceuta y Melilla"
          },
          {
            "label": "Reino Unido (Gibraltar)",
            "correct": true,
            "detail": "La Verja fronteriza de La Línea de la Concepción"
          },
          {
            "label": "Italia",
            "correct": false,
            "detail": "Separada por el mar Mediterráneo"
          },
          {
            "label": "Argelia",
            "correct": false,
            "detail": "Frontera marítima al sur"
          },
          {
            "label": "Mónaco",
            "correct": false,
            "detail": "Rodeado enteramente por territorio francés"
          },
          {
            "label": "Alemania",
            "correct": false,
            "detail": "Sin contacto fronterizo con la península ibérica"
          },
          {
            "label": "Bélgica",
            "correct": false,
            "detail": "Sin frontera con España"
          }
        ]
      },
      {
        "category": "Literatura Universal",
        "type": "open",
        "question": "¿Quién escribió cada una de estas grandes obras literarias?",
        "instruction": "💡 Di el autor en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "Don Quijote de la Mancha",
            "answer": "Miguel de Cervantes",
            "detail": "Publicado en 1605 y 1615"
          },
          {
            "label": "Cien años de soledad",
            "answer": "Gabriel García Márquez",
            "detail": "Realismo mágico en Macondo"
          },
          {
            "label": "1984",
            "answer": "George Orwell",
            "detail": "Distopía del Gran Hermano publicada en 1949"
          },
          {
            "label": "Romeo y Julieta",
            "answer": "William Shakespeare",
            "detail": "Tragedia de los amantes de Verona"
          },
          {
            "label": "El Principito",
            "answer": "Antoine de Saint-Exupéry",
            "detail": "Publicado en 1943"
          },
          {
            "label": "Crimen y Castigo",
            "answer": "Fiódor Dostoyevski",
            "detail": "Clásico de la literatura rusa"
          },
          {
            "label": "Orgullo y Prejuicio",
            "answer": "Jane Austen",
            "detail": "Publicada en 1813"
          },
          {
            "label": "La Odisea",
            "answer": "Homero",
            "detail": "Epopeya griega sobre el regreso de Odiseo"
          },
          {
            "label": "El Gran Gatsby",
            "answer": "F. Scott Fitzgerald",
            "detail": "Retrato de los locos años 20"
          },
          {
            "label": "Rayuela",
            "answer": "Julio Cortázar",
            "detail": "Novela contranovela argentina de 1963"
          }
        ]
      },
      {
        "category": "Astronomía & Cosmos",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre el ESPACIO son CIENTÍFICAMENTE CIERTAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "Un día en Venus dura más que un año en Venus",
            "correct": true,
            "detail": "Tarda 243 días terrestres en rotar y 225 en orbitar al Sol"
          },
          {
            "label": "La Luna se aleja de la Tierra unos 3.8 cm cada año",
            "correct": true,
            "detail": "Medido con láseres rebotados en reflectores lunares"
          },
          {
            "label": "Mercurio es el planeta con la superficie más caliente",
            "correct": false,
            "detail": "Venus es más caliente debido a su brutal efecto invernadero"
          },
          {
            "label": "El Sol contiene más del 99% de la masa de todo el Sistema Solar",
            "correct": true,
            "detail": "Aproximadamente el 99.86% de toda la masa"
          },
          {
            "label": "Saturno tiene una densidad tan baja que flotaría en agua",
            "correct": true,
            "detail": "Su densidad media es menor que la del agua líquida"
          },
          {
            "label": "En el vacío del espacio el sonido puede viajar a bajas frecuencias",
            "correct": false,
            "detail": "Las ondas sonoras necesitan un medio material para propagarse"
          },
          {
            "label": "Júpiter tiene más de 90 lunas confirmadas",
            "correct": true,
            "detail": "Actualmente cuenta con 95 satélites reconocidos"
          },
          {
            "label": "La Gran Mancha Roja de Júpiter es una tormenta gigante",
            "correct": true,
            "detail": "Lleva activa siglos y es más grande que la propia Tierra"
          },
          {
            "label": "Plutón es más grande en tamaño que la Luna de la Tierra",
            "correct": false,
            "detail": "Nuestra Luna tiene un diámetro mayor que Plutón"
          },
          {
            "label": "Se han encontrado fósiles de bacterias en Marte",
            "correct": false,
            "detail": "Aún no se ha confirmado evidencia irrefutable de vida fósil"
          }
        ]
      },
      {
        "category": "Cine de Quentin Tarantino",
        "type": "boolean",
        "question": "¿Cuáles de estas películas fueron DIRIGIDAS por Quentin Tarantino?",
        "yesText": "DIRIGIDA POR TARANTINO",
        "noText": "OTRO DIRECTOR",
        "options": [
          {
            "label": "Pulp Fiction (1994)",
            "correct": true,
            "detail": "Palma de Oro en Cannes"
          },
          {
            "label": "Reservoir Dogs (1992)",
            "correct": true,
            "detail": "Su ópera prima como director"
          },
          {
            "label": "El Club de la Lucha (Fight Club)",
            "correct": false,
            "detail": "Dirigida por David Fincher"
          },
          {
            "label": "Malditos Bastardos (Inglourious Basterds)",
            "correct": true,
            "detail": "Fantasía bélica ambientada en la Segunda Guerra Mundial"
          },
          {
            "label": "Django Desencadenado (2012)",
            "correct": true,
            "detail": "Ganó el Óscar a mejor guion original"
          },
          {
            "label": "El Lobo de Wall Street",
            "correct": false,
            "detail": "Dirigida por Martin Scorsese"
          },
          {
            "label": "Kill Bill: Vol. 1 y 2",
            "correct": true,
            "detail": "Homenaje al cine de artes marciales y spaghetti western"
          },
          {
            "label": "Érase una vez en Hollywood (2019)",
            "correct": true,
            "detail": "Protagonizada por DiCaprio y Brad Pitt"
          },
          {
            "label": "Seven (Los siete pecados capitales)",
            "correct": false,
            "detail": "Dirigida por David Fincher"
          },
          {
            "label": "Los Odiosos Ocho (The Hateful Eight)",
            "correct": true,
            "detail": "Western claustrofóbico con banda sonora de Morricone"
          }
        ]
      },
      {
        "category": "Tenis & Récords",
        "type": "open",
        "question": "¿Qué tenista legendario ostenta cada uno de estos hitos históricos?",
        "instruction": "💡 Di el nombre del tenista en voz alta y revela la tapa.",
        "options": [
          {
            "label": "Más títulos de Roland Garros de la historia (14)",
            "answer": "Rafael Nadal",
            "detail": "El rey indiscutible de la tierra batida"
          },
          {
            "label": "Más semanas acumuladas como número 1 del ranking ATP",
            "answer": "Novak Djokovic",
            "detail": "Más de 400 semanas al frente de la ATP"
          },
          {
            "label": "El jugador con más títulos individuales masculinos en Wimbledon (8)",
            "answer": "Roger Federer",
            "detail": "Dominador sobre la hierba de Londres"
          },
          {
            "label": "Tenista española con más Grand Slams individuales (4)",
            "answer": "Arantxa Sánchez Vicario",
            "detail": "3 Roland Garros y 1 US Open"
          },
          {
            "label": "La tenista con más títulos de Grand Slam individual en la Era Abierta (23)",
            "answer": "Serena Williams",
            "detail": "Récord estratosférico en la Era Abierta femenina"
          },
          {
            "label": "Primer tenista español masculino en ganar Wimbledon en la Era Abierta",
            "answer": "Rafael Nadal (2008)",
            "detail": "Manuel Santana lo ganó en 1966 antes de la Era Abierta"
          },
          {
            "label": "Jugador más joven de la historia en alcanzar el número 1 de la ATP",
            "answer": "Carlos Alcaraz",
            "detail": "Lo logró con 19 años y 4 meses tras ganar el US Open 2022"
          },
          {
            "label": "Ganador de los 4 Grand Slams y Oro Olímpico en su carrera (Golden Slam)",
            "answer": "Andre Agassi / Rafael Nadal / Novak Djokovic",
            "detail": "Exclusivo club de leyendas"
          },
          {
            "label": "Ganadora del Golden Slam en un solo año natural (1988)",
            "answer": "Steffi Graf",
            "detail": "Hito irrepetible en la historia del tenis"
          },
          {
            "label": "Conocido como 'El cañonero de Las Vegas' y pionero moderno",
            "answer": "Andre Agassi",
            "detail": "Carismático campeón de los años 90 y 2000"
          }
        ]
      },
      {
        "category": "Empresas & Marcas",
        "type": "boolean",
        "question": "¿Cuáles de estas grandes marcas nacieron y se fundaron en ESPAÑA?",
        "yesText": "FUNDADA EN ESPAÑA",
        "noText": "EXTRANJERA",
        "options": [
          {
            "label": "Zara (Grupo Inditex)",
            "correct": true,
            "detail": "Fundada por Amancio Ortega en A Coruña en 1975"
          },
          {
            "label": "SEAT",
            "correct": true,
            "detail": "Sociedad Española de Automóviles de Turismo (1950)"
          },
          {
            "label": "IKEA",
            "correct": false,
            "detail": "Fundada por Ingvar Kamprad en Suecia en 1943"
          },
          {
            "label": "Chupa Chups",
            "correct": true,
            "detail": "Creada por Enric Bernat en Asturias/Barcelona (logo diseñado por Dalí)"
          },
          {
            "label": "Banco Santander",
            "correct": true,
            "detail": "Fundado en Santander (Cantabria) en 1857"
          },
          {
            "label": "Danone",
            "correct": true,
            "detail": "Fundada en Barcelona en 1919 por Isaac Carasso (luego trasladada a Francia)"
          },
          {
            "label": "Spotify",
            "correct": false,
            "detail": "Fundada en Estocolmo (Suecia) por Daniel Ek y Martin Lorentzon"
          },
          {
            "label": "Mango",
            "correct": true,
            "detail": "Fundada por los hermanos Andic en Barcelona en 1984"
          },
          {
            "label": "Mercadona",
            "correct": true,
            "detail": "Fundada por la familia Roig en Tavernes Blanques (Valencia)"
          },
          {
            "label": "Red Bull",
            "correct": false,
            "detail": "Fundada en Austria por Dietrich Mateschitz inspirada en Tailandia"
          }
        ]
      },
      {
        "category": "Turismo en España",
        "type": "open",
        "question": "¿En qué provincia o ciudad española se encuentra cada monumento?",
        "instruction": "💡 Di la ciudad o provincia en voz alta y destapa la solución.",
        "options": [
          {
            "label": "La Alhambra",
            "answer": "Granada",
            "detail": "Complejo monumental nazarí"
          },
          {
            "label": "El Acueducto romano más famoso de España",
            "answer": "Segovia",
            "detail": "Construido a principios del siglo II d.C."
          },
          {
            "label": "La Mezquita-Catedral",
            "answer": "Córdoba",
            "detail": "Maravilla del arte andalusí"
          },
          {
            "label": "El Teatro y Anfiteatro Romano",
            "answer": "Mérida (Badajoz)",
            "detail": "Augusta Emerita, capital de Lusitania"
          },
          {
            "label": "Las Casas Colgadas",
            "answer": "Cuenca",
            "detail": "Sobre la hoz del río Huécar"
          },
          {
            "label": "La Basílica de la Sagrada Familia",
            "answer": "Barcelona",
            "detail": "Obra cumbre inacabada de Antoni Gaudí"
          },
          {
            "label": "La Ciudad de las Artes y las Ciencias",
            "answer": "Valencia",
            "detail": "Diseñada por Santiago Calatrava y Félix Candela"
          },
          {
            "label": "La Giralda y la Catedral",
            "answer": "Sevilla",
            "detail": "Antiguo alminar de la mezquita almohade"
          },
          {
            "label": "La Muralla romana mejor conservada del mundo",
            "answer": "Lugo",
            "detail": "Rodea íntegramente el casco histórico de la ciudad gallega"
          },
          {
            "label": "La Catedral del Apóstol y final del Camino",
            "answer": "Santiago de Compostela (A Coruña)",
            "detail": "Meta milenaria de peregrinación"
          }
        ]
      },
      {
        "category": "Superhéroes & Cómics",
        "type": "open",
        "question": "¿A qué superhéroe o heroína corresponde cada alter ego o identidad civil?",
        "instruction": "💡 Di el nombre del superhéroe en voz alta y comprueba si acertaste.",
        "options": [
          {
            "label": "Bruce Wayne",
            "answer": "Batman",
            "detail": "El Caballero Oscuro de Gotham City"
          },
          {
            "label": "Peter Parker",
            "answer": "Spider-Man",
            "detail": "Tu amigo y vecino el hombre araña"
          },
          {
            "label": "Clark Kent",
            "answer": "Superman",
            "detail": "El Hombre de Acero de Metrópolis"
          },
          {
            "label": "Diana Prince",
            "answer": "Wonder Woman (Mujer Maravilla)",
            "detail": "Princesa amazona de Temiscira"
          },
          {
            "label": "Barry Allen",
            "answer": "Flash",
            "detail": "El velocista escarlata de Central City"
          },
          {
            "label": "Bruce Banner",
            "answer": "Hulk",
            "detail": "Científico expuesto a la radiación gamma"
          },
          {
            "label": "Matt Murdock",
            "answer": "Daredevil",
            "detail": "El abogado ciego de Hell's Kitchen"
          },
          {
            "label": "Steve Rogers",
            "answer": "Capitán América",
            "detail": "El primer Vengador"
          },
          {
            "label": "Natasha Romanoff",
            "answer": "Black Widow (Viuda Negra)",
            "detail": "Espía y asesina rusa convertida en Vengadora"
          },
          {
            "label": "Stephen Strange",
            "answer": "Doctor Strange",
            "detail": "Hechicero Supremo de las artes místicas"
          }
        ]
      },
      {
        "category": "Quesos con D.O.P.",
        "type": "boolean",
        "question": "¿Cuáles de estos afamados quesos cuentan con Denominación de Origen en ESPAÑA?",
        "yesText": "D.O.P. ESPAÑA",
        "noText": "EXTRANJERO",
        "options": [
          {
            "label": "Queso Manchego",
            "correct": true,
            "detail": "Elaborado con leche de oveja manchega en Castilla-La Mancha"
          },
          {
            "label": "Queso de Cabrales",
            "correct": true,
            "detail": "Queso azul madurado en cuevas naturales de Asturias"
          },
          {
            "label": "Parmigiano Reggiano",
            "correct": false,
            "detail": "D.O.P. exclusiva de Italia (Parma, Reggio Emilia...)"
          },
          {
            "label": "Queso Idiazábal",
            "correct": true,
            "detail": "Elaborado en País Vasco y Navarra con leche de oveja latxa"
          },
          {
            "label": "Roquefort",
            "correct": false,
            "detail": "Famoso queso azul de leche de oveja de Francia"
          },
          {
            "label": "Queso Tetilla",
            "correct": true,
            "detail": "Tradicional queso cremoso gallego con forma cónica"
          },
          {
            "label": "Torta del Casar",
            "correct": true,
            "detail": "Queso cremoso untable de Extremadura cuajado con cardo"
          },
          {
            "label": "Gouda",
            "correct": false,
            "detail": "Queso originario de los Países Bajos (ciudad de Gouda)"
          },
          {
            "label": "Queso Mahón-Menorca",
            "correct": true,
            "detail": "Queso tradicional de la isla de Menorca (Baleares)"
          },
          {
            "label": "Camembert",
            "correct": false,
            "detail": "Queso blanco de pasta blanda originario de Normandía (Francia)"
          }
        ]
      },
      {
        "category": "Música & Instrumentos",
        "type": "open",
        "question": "¿A qué familia orquestal pertenece cada instrumento (Cuerda, Viento madera, Viento metal o Percusión)?",
        "instruction": "💡 Di la familia instrumental en voz alta y destapa la solución.",
        "options": [
          {
            "label": "Trompeta",
            "answer": "Viento metal",
            "detail": "Boquilla de copa y pistones"
          },
          {
            "label": "Violonchelo (Cello)",
            "answer": "Cuerda frotada",
            "detail": "Familia del violín, tocado con arco"
          },
          {
            "label": "Flauta travesera",
            "answer": "Viento madera",
            "detail": "Históricamente de madera, bisel sin lengüeta"
          },
          {
            "label": "Saxofón",
            "answer": "Viento madera",
            "detail": "Aunque sea de latón, usa lengüeta simple de caña"
          },
          {
            "label": "Timbales de orquesta",
            "answer": "Percusión afinada",
            "detail": "Membrana tensada sobre caldero de cobre"
          },
          {
            "label": "Clarinete",
            "answer": "Viento madera",
            "detail": "Tubo cilíndrico con boquilla de lengüeta simple"
          },
          {
            "label": "Trombón",
            "answer": "Viento metal",
            "detail": "Utiliza una vara móvil para cambiar las notas"
          },
          {
            "label": "Arpa",
            "answer": "Cuerda pulsada",
            "detail": "47 cuerdas y 7 pedales en la orquesta"
          },
          {
            "label": "Fagot",
            "answer": "Viento madera",
            "detail": "Tubo cónico con lengüeta doble"
          },
          {
            "label": "Xilófono",
            "answer": "Percusión afinada",
            "detail": "Láminas de madera percutidas con baquetas"
          }
        ]
      },
      {
        "category": "Geografía de Montañas",
        "type": "open",
        "question": "¿Cuál es la montaña o pico más alto de cada región o país?",
        "instruction": "💡 Nombra el pico más alto en voz alta y destapa la tapa.",
        "options": [
          {
            "label": "El pico más alto de España (territorio nacional)",
            "answer": "Teide (3.715 m)",
            "detail": "Volcán en la isla de Tenerife (Canarias)"
          },
          {
            "label": "El pico más alto de la Península Ibérica",
            "answer": "Mulhacén (3.479 m)",
            "detail": "En Sierra Nevada (Granada)"
          },
          {
            "label": "El pico más alto de los Pirineos",
            "answer": "Aneto (3.404 m)",
            "detail": "En el macizo de la Maladeta (Huesca, Aragón)"
          },
          {
            "label": "El pico más alto de toda Europa",
            "answer": "Monte Elbrús (5.642 m)",
            "detail": "En la cordillera del Cáucaso (Rusia)"
          },
          {
            "label": "El pico más alto de los Alpes",
            "answer": "Mont Blanc (4.808 m)",
            "detail": "En la frontera entre Francia e Italia"
          },
          {
            "label": "El pico más alto del continente americano",
            "answer": "Aconcagua (6.961 m)",
            "detail": "En la cordillera de los Andes (Argentina)"
          },
          {
            "label": "El pico más alto de África",
            "answer": "Kilimanjaro (5.895 m)",
            "detail": "Estratovolcán en Tanzania"
          },
          {
            "label": "El pico más alto de todo el planeta Tierra",
            "answer": "Monte Everest (8.849 m)",
            "detail": "En el Himalaya, frontera entre Nepal y China"
          },
          {
            "label": "El pico más alto de Japón",
            "answer": "Monte Fuji (3.776 m)",
            "detail": "Volcán sagrado icono nacional japonés"
          },
          {
            "label": "El pico más alto de América del Norte",
            "answer": "Denali / Monte McKinley (6.190 m)",
            "detail": "En Alaska (Estados Unidos)"
          }
        ]
      },
      {
        "category": "Historia del Fútbol",
        "type": "open",
        "question": "¿Qué club de fútbol ganó cada una de estas ediciones memorables de la Champions League?",
        "instruction": "💡 Di el club campeón en voz alta y revela la tapa.",
        "options": [
          {
            "label": "Champions League 2014 (La Décima de Lisboa)",
            "answer": "Real Madrid",
            "detail": "Gol de Sergio Ramos en el minuto 93 ante el At. Madrid"
          },
          {
            "label": "Champions League 2009 (El sextete de Guardiola)",
            "answer": "FC Barcelona",
            "detail": "Venció 2-0 al Manchester United en Roma"
          },
          {
            "label": "Champions League 2005 (El milagro de Estambul)",
            "answer": "Liverpool FC",
            "detail": "Remontó un 3-0 en la 2ª parte ante el AC Milan"
          },
          {
            "label": "Champions League 1999 (Final de infarto en el Camp Nou)",
            "answer": "Manchester United",
            "detail": "Dos goles en el descuento ante el Bayern Múnich"
          },
          {
            "label": "Champions League 2010 (El triplete de Mourinho)",
            "answer": "Inter de Milán",
            "detail": "Derrotó 2-0 al Bayern Múnich en el Bernabéu"
          },
          {
            "label": "Champions League 2021 (Final en Oporto)",
            "answer": "Chelsea FC",
            "detail": "Gol de Kai Havertz ante el Manchester City"
          },
          {
            "label": "Champions League 2023 (Primer título de su historia)",
            "answer": "Manchester City",
            "detail": "Gol de Rodri ante el Inter de Milán"
          },
          {
            "label": "Champions League 1992 (Gol de falta de Koeman)",
            "answer": "FC Barcelona",
            "detail": "Primera Copa de Europa culé en Wembley ante la Sampdoria"
          },
          {
            "label": "Champions League 2002 (La volea de Zidane en Glasgow)",
            "answer": "Real Madrid",
            "detail": "Golazo histórico ante el Bayer Leverkusen"
          },
          {
            "label": "Champions League 2004 (Sorpresa europea de Mourinho)",
            "answer": "FC Porto",
            "detail": "Goleó 3-0 al AS Mónaco en la final"
          }
        ]
      },
      {
        "category": "Cultura Popular & Fiestas",
        "type": "open",
        "question": "¿En qué ciudad o pueblo de España se celebra cada fiesta tradicional?",
        "instruction": "💡 Di la localidad en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "Los Sanfermines",
            "answer": "Pamplona (Navarra)",
            "detail": "Del 6 al 14 de julio en honor a San Fermín"
          },
          {
            "label": "Las Fallas",
            "answer": "Valencia",
            "detail": "Monumentos satíricos y la Cremà en la noche de San José"
          },
          {
            "label": "La Tomatina",
            "answer": "Buñol (Valencia)",
            "detail": "Batalla masiva de tomates el último miércoles de agosto"
          },
          {
            "label": "La Feria de Abril",
            "answer": "Sevilla",
            "detail": "Casetas, farolillos y rebujito en el Real de la Feria"
          },
          {
            "label": "El Descenso Internacional del Sella",
            "answer": "Arriondas y Ribadesella (Asturias)",
            "detail": "Fiesta piragüística de Interés Turístico Internacional"
          },
          {
            "label": "El Carnaval más famoso de la Península Ibérica",
            "answer": "Cádiz",
            "detail": "Famoso por sus chirigotas, comparsas y sátira callejera"
          },
          {
            "label": "La Tamborrada (20 de enero)",
            "answer": "San Sebastián (Gipuzkoa)",
            "detail": "24 horas ininterrumpidas de tambores y barriles"
          },
          {
            "label": "La Romería de El Rocío",
            "answer": "Almonte (Huelva)",
            "detail": "Peregrinación mariana masiva hacia la ermita"
          },
          {
            "label": "Las Fiestas del Pilar",
            "answer": "Zaragoza",
            "detail": "Semana grande de octubre con ofrenda floral a la Virgen"
          },
          {
            "label": "La Batalla del Vino",
            "answer": "Haro (La Rioja)",
            "detail": "Se riegan miles de litros de vino tinto el día de San Pedro"
          }
        ]
      },
      {
        "category": "Redes Sociales & Apps",
        "type": "open",
        "question": "¿En qué año se fundó o lanzó al público cada una de estas aplicaciones?",
        "instruction": "💡 Di el año de lanzamiento en voz alta y levanta la tapa.",
        "options": [
          {
            "label": "Facebook (TheFacebook)",
            "answer": "2004",
            "detail": "Lanzado por Mark Zuckerberg en Harvard"
          },
          {
            "label": "YouTube",
            "answer": "2005",
            "detail": "Primer vídeo 'Me at the zoo' subido en abril de 2005"
          },
          {
            "label": "Twitter (actual X)",
            "answer": "2006",
            "detail": "Fundado por Jack Dorsey, Biz Stone y Evan Williams"
          },
          {
            "label": "Instagram",
            "answer": "2010",
            "detail": "Lanzado exclusivamente para iPhone en octubre de 2010"
          },
          {
            "label": "WhatsApp",
            "answer": "2009",
            "detail": "Creado por Brian Acton y Jan Koum"
          },
          {
            "label": "TikTok (versión internacional)",
            "answer": "2017 / 2018",
            "detail": "De ByteDance, fusionada con Musical.ly en 2018"
          },
          {
            "label": "Spotify",
            "answer": "2008",
            "detail": "Lanzado al público en Suecia en octubre de 2008"
          },
          {
            "label": "Uber",
            "answer": "2009",
            "detail": "Fundado en San Francisco como UberCab"
          },
          {
            "label": "ChatGPT (OpenAI)",
            "answer": "2022",
            "detail": "Lanzado públicamente el 30 de noviembre de 2022"
          },
          {
            "label": "Google Search (Buscador)",
            "answer": "1997 / 1998",
            "detail": "Fundado por Larry Page y Sergey Brin en Stanford"
          }
        ]
      },
      // --- 50 TARJETAS NUEVAS (29/11/2026) ---
      {
        "category": "Cine de Animación",
        "type": "open",
        "question": "¿En qué película de animación aparece cada personaje?",
        "instruction": "💡 Di la película en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Rayo McQueen",
            "answer": "Cars",
            "detail": "Pixar, 2006"
          },
          {
            "label": "Dory",
            "answer": "Buscando a Nemo",
            "detail": "La pez cirujano con memoria a corto plazo (2003)"
          },
          {
            "label": "Mike Wazowski",
            "answer": "Monstruos S.A.",
            "detail": "El monstruo verde de un solo ojo (2001)"
          },
          {
            "label": "Olaf",
            "answer": "Frozen",
            "detail": "El muñeco de nieve que adora el verano (2013)"
          },
          {
            "label": "Carl Fredricksen",
            "answer": "Up",
            "detail": "El anciano que hace volar su casa con globos (2009)"
          },
          {
            "label": "Remy",
            "answer": "Ratatouille",
            "detail": "La rata cocinera de París (2007)"
          },
          {
            "label": "Asno (Burro)",
            "answer": "Shrek",
            "detail": "El inseparable y parlanchín amigo del ogro (2001)"
          },
          {
            "label": "Sid",
            "answer": "Ice Age (La edad de hielo)",
            "detail": "El perezoso más torpe de la prehistoria (2002)"
          },
          {
            "label": "Baymax",
            "answer": "Big Hero 6",
            "detail": "El robot sanitario hinchable (2014)"
          },
          {
            "label": "Miguel Rivera",
            "answer": "Coco",
            "detail": "El niño que viaja a la Tierra de los Muertos (2017)"
          }
        ]
      },
      {
        "category": "Geografía",
        "type": "open",
        "question": "¿Qué río atraviesa cada una de estas ciudades?",
        "instruction": "💡 Di el nombre del río y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "París",
            "answer": "Sena",
            "detail": "Cruza la ciudad bajo 37 puentes"
          },
          {
            "label": "Londres",
            "answer": "Támesis",
            "detail": "Pasa junto al Big Ben y la Torre de Londres"
          },
          {
            "label": "Roma",
            "answer": "Tíber",
            "detail": "Según la leyenda, Rómulo y Remo fueron abandonados en él"
          },
          {
            "label": "Sevilla",
            "answer": "Guadalquivir",
            "detail": "El único gran río navegable de España"
          },
          {
            "label": "Zaragoza",
            "answer": "Ebro",
            "detail": "El río más caudaloso de España"
          },
          {
            "label": "Bilbao",
            "answer": "Nervión (Ría de Bilbao)",
            "detail": "Junto al museo Guggenheim"
          },
          {
            "label": "Budapest",
            "answer": "Danubio",
            "detail": "Separa Buda de Pest"
          },
          {
            "label": "El Cairo",
            "answer": "Nilo",
            "detail": "Uno de los ríos más largos del mundo"
          },
          {
            "label": "Lisboa",
            "answer": "Tajo",
            "detail": "Desemboca en el Atlántico junto a la ciudad"
          },
          {
            "label": "Madrid",
            "answer": "Manzanares",
            "detail": "Pasa junto al Madrid Río y el Puente de Segovia"
          }
        ]
      },
      {
        "category": "Animales",
        "type": "open",
        "question": "¿Cuántas patas (o brazos) tiene cada animal?",
        "instruction": "💡 Di el número en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Araña",
            "answer": "8",
            "detail": "Es un arácnido, no un insecto"
          },
          {
            "label": "Hormiga",
            "answer": "6",
            "detail": "Como todos los insectos"
          },
          {
            "label": "Pulpo",
            "answer": "8 brazos",
            "detail": "Y además tiene tres corazones"
          },
          {
            "label": "Calamar",
            "answer": "10 (8 brazos + 2 tentáculos)",
            "detail": "Los dos tentáculos largos sirven para cazar"
          },
          {
            "label": "Estrella de mar",
            "answer": "5 (la mayoría)",
            "detail": "Algunas especies tienen hasta 40 brazos"
          },
          {
            "label": "Cangrejo",
            "answer": "10 (contando las pinzas)",
            "detail": "Es un crustáceo decápodo: 'diez patas'"
          },
          {
            "label": "Serpiente",
            "answer": "0",
            "detail": "Algunas, como las pitones, conservan restos de patas traseras"
          },
          {
            "label": "Escorpión",
            "answer": "8",
            "detail": "Más dos pinzas (pedipalpos); también es arácnido"
          },
          {
            "label": "Ciempiés",
            "answer": "Variable (de 30 a más de 350)",
            "detail": "Curiosidad: nunca tiene exactamente 100 patas, siempre un número impar de pares"
          },
          {
            "label": "Mariposa",
            "answer": "6",
            "detail": "Es un insecto, aunque algunas usan solo 4 para andar"
          }
        ]
      },
      {
        "category": "Deportes",
        "type": "open",
        "question": "¿En qué ciudad se encuentra cada estadio de fútbol?",
        "instruction": "💡 Di la ciudad en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Santiago Bernabéu",
            "answer": "Madrid",
            "detail": "Estadio del Real Madrid"
          },
          {
            "label": "Camp Nou",
            "answer": "Barcelona",
            "detail": "El estadio más grande de Europa"
          },
          {
            "label": "Old Trafford",
            "answer": "Mánchester",
            "detail": "El 'Teatro de los Sueños' del Manchester United"
          },
          {
            "label": "Anfield",
            "answer": "Liverpool",
            "detail": "Famoso por el 'You'll Never Walk Alone'"
          },
          {
            "label": "San Siro (Giuseppe Meazza)",
            "answer": "Milán",
            "detail": "Lo comparten el AC Milan y el Inter"
          },
          {
            "label": "Allianz Arena",
            "answer": "Múnich",
            "detail": "Estadio del Bayern, cambia de color por fuera"
          },
          {
            "label": "Maracaná",
            "answer": "Río de Janeiro",
            "detail": "Escenario del 'Maracanazo' de 1950"
          },
          {
            "label": "La Bombonera",
            "answer": "Buenos Aires",
            "detail": "Casa de Boca Juniors"
          },
          {
            "label": "San Mamés",
            "answer": "Bilbao",
            "detail": "La 'Catedral' del Athletic Club"
          },
          {
            "label": "Signal Iduna Park",
            "answer": "Dortmund",
            "detail": "Famoso por su 'Muro Amarillo'"
          }
        ]
      },
      {
        "category": "Idiomas",
        "type": "open",
        "question": "¿Cuál es el idioma oficial principal de cada país?",
        "instruction": "💡 Di el idioma en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Brasil",
            "answer": "Portugués",
            "detail": "El país con más hablantes de portugués del mundo"
          },
          {
            "label": "Austria",
            "answer": "Alemán",
            "detail": "Con algunas palabras propias del alemán austriaco"
          },
          {
            "label": "Egipto",
            "answer": "Árabe",
            "detail": "El árabe egipcio es el dialecto más entendido del mundo árabe"
          },
          {
            "label": "Irán",
            "answer": "Persa (farsi)",
            "detail": "No es árabe: es una lengua indoeuropea"
          },
          {
            "label": "Haití",
            "answer": "Francés y criollo haitiano",
            "detail": "El criollo es la lengua que habla casi toda la población"
          },
          {
            "label": "Mozambique",
            "answer": "Portugués",
            "detail": "Antigua colonia portuguesa en África"
          },
          {
            "label": "Surinam",
            "answer": "Neerlandés",
            "detail": "El único país de Sudamérica donde se habla neerlandés"
          },
          {
            "label": "Etiopía",
            "answer": "Amárico",
            "detail": "Tiene su propio alfabeto, el ge'ez"
          },
          {
            "label": "Pakistán",
            "answer": "Urdu e inglés",
            "detail": "Ambos son oficiales"
          },
          {
            "label": "Filipinas",
            "answer": "Filipino (tagalo) e inglés",
            "detail": "El español fue oficial hasta 1987"
          }
        ]
      },
      {
        "category": "Deportes",
        "type": "open",
        "question": "¿Cuántos jugadores por equipo hay en el campo en cada deporte?",
        "instruction": "💡 Di el número en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Fútbol",
            "answer": "11",
            "detail": "Incluido el portero"
          },
          {
            "label": "Baloncesto",
            "answer": "5",
            "detail": "Base, escolta, alero, ala-pívot y pívot"
          },
          {
            "label": "Balonmano",
            "answer": "7",
            "detail": "6 de campo y 1 portero"
          },
          {
            "label": "Voleibol",
            "answer": "6",
            "detail": "Rotan de posición cada vez que recuperan el saque"
          },
          {
            "label": "Rugby (XV)",
            "answer": "15",
            "detail": "En la modalidad olímpica de 'rugby 7' son 7"
          },
          {
            "label": "Waterpolo",
            "answer": "7",
            "detail": "6 de campo y 1 portero"
          },
          {
            "label": "Hockey sobre hielo",
            "answer": "6",
            "detail": "5 de campo y 1 portero"
          },
          {
            "label": "Béisbol",
            "answer": "9",
            "detail": "El equipo que batea solo tiene en el campo al bateador y a los corredores"
          },
          {
            "label": "Fútbol sala",
            "answer": "5",
            "detail": "4 de campo y 1 portero"
          },
          {
            "label": "Pádel",
            "answer": "2",
            "detail": "Siempre se juega por parejas"
          }
        ]
      },
      {
        "category": "Historia",
        "type": "open",
        "question": "¿De qué país era cada uno de estos personajes históricos?",
        "instruction": "💡 Di el país en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Napoleón Bonaparte",
            "answer": "Francia",
            "detail": "Nació en Córcega en 1769"
          },
          {
            "label": "Mahatma Gandhi",
            "answer": "India",
            "detail": "Líder de la independencia frente al Imperio británico"
          },
          {
            "label": "Wolfgang Amadeus Mozart",
            "answer": "Austria",
            "detail": "Nació en Salzburgo en 1756"
          },
          {
            "label": "Winston Churchill",
            "answer": "Reino Unido",
            "detail": "Primer ministro durante la Segunda Guerra Mundial"
          },
          {
            "label": "Frida Kahlo",
            "answer": "México",
            "detail": "Su Casa Azul de Coyoacán es hoy un museo"
          },
          {
            "label": "Albert Einstein",
            "answer": "Alemania",
            "detail": "Nació en Ulm; luego fue suizo y estadounidense"
          },
          {
            "label": "Marie Curie",
            "answer": "Polonia",
            "detail": "Nació en Varsovia; desarrolló su carrera en Francia"
          },
          {
            "label": "Simón Bolívar",
            "answer": "Venezuela",
            "detail": "Nació en Caracas, 'El Libertador'"
          },
          {
            "label": "Nelson Mandela",
            "answer": "Sudáfrica",
            "detail": "Primer presidente negro del país (1994)"
          },
          {
            "label": "Gengis Kan",
            "answer": "Mongolia",
            "detail": "Fundador del Imperio mongol"
          }
        ]
      },
      {
        "category": "Motor",
        "type": "open",
        "question": "¿Qué marca fabrica cada uno de estos modelos de coche?",
        "instruction": "💡 Di la marca en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Ibiza",
            "answer": "SEAT",
            "detail": "Fabricado desde 1984, el modelo estrella de la marca española"
          },
          {
            "label": "Golf",
            "answer": "Volkswagen",
            "detail": "Uno de los coches más vendidos de la historia"
          },
          {
            "label": "Corolla",
            "answer": "Toyota",
            "detail": "El coche más vendido de la historia"
          },
          {
            "label": "Clio",
            "answer": "Renault",
            "detail": "Utilitario francés lanzado en 1990"
          },
          {
            "label": "911",
            "answer": "Porsche",
            "detail": "Deportivo alemán con el motor detrás"
          },
          {
            "label": "Mustang",
            "answer": "Ford",
            "detail": "El 'muscle car' americano por excelencia"
          },
          {
            "label": "Qashqai",
            "answer": "Nissan",
            "detail": "Popularizó los SUV compactos en Europa"
          },
          {
            "label": "Model 3",
            "answer": "Tesla",
            "detail": "Eléctrico de la marca de Elon Musk"
          },
          {
            "label": "Panda",
            "answer": "Fiat",
            "detail": "Utilitario italiano desde 1980"
          },
          {
            "label": "Sandero",
            "answer": "Dacia",
            "detail": "Marca rumana del grupo Renault"
          }
        ]
      },
      {
        "category": "Animales",
        "type": "open",
        "question": "¿Cómo se llama la cría de cada animal?",
        "instruction": "💡 Di el nombre de la cría y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Caballo",
            "answer": "Potro",
            "detail": "La hembra joven es la potranca"
          },
          {
            "label": "Vaca",
            "answer": "Ternero (becerro)",
            "detail": "También se dice novillo cuando ya tiene 2-3 años"
          },
          {
            "label": "Oveja",
            "answer": "Cordero",
            "detail": "El 'lechal' es el que aún toma leche"
          },
          {
            "label": "Cerdo",
            "answer": "Lechón (cochinillo)",
            "detail": "Famoso el cochinillo asado de Segovia"
          },
          {
            "label": "Cabra",
            "answer": "Cabrito",
            "detail": "También se le llama choto"
          },
          {
            "label": "Rana",
            "answer": "Renacuajo",
            "detail": "Nace en el agua con cola y sin patas"
          },
          {
            "label": "Canguro",
            "answer": "Joey",
            "detail": "Al nacer mide unos 2 cm y vive en la bolsa de su madre"
          },
          {
            "label": "Ciervo",
            "answer": "Cervatillo",
            "detail": "Como Bambi"
          },
          {
            "label": "Burro",
            "answer": "Pollino (rucho)",
            "detail": "También se le llama rucho"
          },
          {
            "label": "Oso",
            "answer": "Osezno",
            "detail": "Nacen durante la hibernación de la madre"
          }
        ]
      },
      {
        "category": "Libros & Cine",
        "type": "open",
        "question": "¿A qué casa de Hogwarts pertenece cada personaje de Harry Potter?",
        "instruction": "💡 Di la casa (Gryffindor, Slytherin, Ravenclaw o Hufflepuff) y levanta la tapa.",
        "options": [
          {
            "label": "Harry Potter",
            "answer": "Gryffindor",
            "detail": "El Sombrero Seleccionador dudó con Slytherin"
          },
          {
            "label": "Draco Malfoy",
            "answer": "Slytherin",
            "detail": "Como toda su familia"
          },
          {
            "label": "Luna Lovegood",
            "answer": "Ravenclaw",
            "detail": "La casa de la inteligencia y la originalidad"
          },
          {
            "label": "Cedric Diggory",
            "answer": "Hufflepuff",
            "detail": "Campeón de Hogwarts en el Torneo de los Tres Magos"
          },
          {
            "label": "Hermione Granger",
            "answer": "Gryffindor",
            "detail": "El Sombrero también pensó en Ravenclaw"
          },
          {
            "label": "Cho Chang",
            "answer": "Ravenclaw",
            "detail": "Buscadora del equipo de quidditch de su casa"
          },
          {
            "label": "Severus Snape",
            "answer": "Slytherin",
            "detail": "Llegó a ser jefe de su casa"
          },
          {
            "label": "Newt Scamander",
            "answer": "Hufflepuff",
            "detail": "Protagonista de Animales Fantásticos"
          },
          {
            "label": "Lord Voldemort (Tom Ryddle)",
            "answer": "Slytherin",
            "detail": "Heredero de Salazar Slytherin"
          },
          {
            "label": "Neville Longbottom",
            "answer": "Gryffindor",
            "detail": "Fue quien mató a Nagini"
          }
        ]
      },
      {
        "category": "Historia",
        "type": "open",
        "question": "¿En qué siglo vivió cada uno de estos personajes?",
        "instruction": "💡 Di el siglo en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Julio César",
            "answer": "Siglo I a. C.",
            "detail": "Asesinado en los idus de marzo del 44 a. C."
          },
          {
            "label": "Carlomagno",
            "answer": "Siglos VIII-IX",
            "detail": "Coronado emperador en el año 800"
          },
          {
            "label": "Cristóbal Colón",
            "answer": "Siglo XV (y comienzos del XVI)",
            "detail": "Llegó a América en 1492 y murió en 1506"
          },
          {
            "label": "Leonardo da Vinci",
            "answer": "Siglos XV-XVI",
            "detail": "1452-1519"
          },
          {
            "label": "Miguel de Cervantes",
            "answer": "Siglos XVI-XVII",
            "detail": "1547-1616"
          },
          {
            "label": "William Shakespeare",
            "answer": "Siglos XVI-XVII",
            "detail": "1564-1616, murió casi a la vez que Cervantes"
          },
          {
            "label": "Isaac Newton",
            "answer": "Siglos XVII-XVIII",
            "detail": "1643-1727"
          },
          {
            "label": "Francisco de Goya",
            "answer": "Siglos XVIII-XIX",
            "detail": "1746-1828"
          },
          {
            "label": "Ludwig van Beethoven",
            "answer": "Siglos XVIII-XIX",
            "detail": "1770-1827"
          },
          {
            "label": "Pablo Picasso",
            "answer": "Siglo XX",
            "detail": "1881-1973"
          }
        ]
      },
      {
        "category": "Geografía",
        "type": "open",
        "question": "¿A qué país pertenece cada una de estas islas?",
        "instruction": "💡 Di el país en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Groenlandia",
            "answer": "Dinamarca",
            "detail": "Territorio autónomo, la isla más grande del mundo"
          },
          {
            "label": "Córcega",
            "answer": "Francia",
            "detail": "La isla natal de Napoleón"
          },
          {
            "label": "Cerdeña",
            "answer": "Italia",
            "detail": "La segunda isla más grande del Mediterráneo"
          },
          {
            "label": "Madeira",
            "answer": "Portugal",
            "detail": "La isla natal de Cristiano Ronaldo"
          },
          {
            "label": "Bali",
            "answer": "Indonesia",
            "detail": "La 'isla de los dioses'"
          },
          {
            "label": "Creta",
            "answer": "Grecia",
            "detail": "Allí floreció la civilización minoica"
          },
          {
            "label": "Hawái",
            "answer": "Estados Unidos",
            "detail": "Es el estado número 50 desde 1959"
          },
          {
            "label": "Tasmania",
            "answer": "Australia",
            "detail": "Hogar del famoso demonio de Tasmania"
          },
          {
            "label": "Islas Galápagos",
            "answer": "Ecuador",
            "detail": "Inspiraron la teoría de la evolución de Darwin"
          },
          {
            "label": "Zanzíbar",
            "answer": "Tanzania",
            "detail": "Archipiélago famoso por sus especias"
          }
        ]
      },
      {
        "category": "Tecnología",
        "type": "open",
        "question": "¿Qué empresa está detrás de cada producto o servicio?",
        "instruction": "💡 Di la empresa en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "iPhone",
            "answer": "Apple",
            "detail": "Presentado por Steve Jobs en 2007"
          },
          {
            "label": "Windows",
            "answer": "Microsoft",
            "detail": "El sistema operativo más usado en ordenadores"
          },
          {
            "label": "PlayStation",
            "answer": "Sony",
            "detail": "La primera salió en 1994"
          },
          {
            "label": "Android",
            "answer": "Google",
            "detail": "Google compró la empresa Android en 2005"
          },
          {
            "label": "Galaxy",
            "answer": "Samsung",
            "detail": "Gama de móviles de la empresa surcoreana"
          },
          {
            "label": "Kindle",
            "answer": "Amazon",
            "detail": "Lector de libros electrónicos lanzado en 2007"
          },
          {
            "label": "Xbox",
            "answer": "Microsoft",
            "detail": "Su primera consola salió en 2001"
          },
          {
            "label": "WhatsApp",
            "answer": "Meta",
            "detail": "La empresa de Mark Zuckerberg la compró en 2014"
          },
          {
            "label": "YouTube",
            "answer": "Google",
            "detail": "Comprado por Google en 2006"
          },
          {
            "label": "Photoshop",
            "answer": "Adobe",
            "detail": "Tan famoso que 'photoshopear' ya es un verbo"
          }
        ]
      },
      {
        "category": "Cultura General",
        "type": "open",
        "question": "¿Qué significan estas siglas?",
        "instruction": "💡 Di el significado en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "ONU",
            "answer": "Organización de las Naciones Unidas",
            "detail": "Fundada en 1945, con sede en Nueva York"
          },
          {
            "label": "OTAN",
            "answer": "Organización del Tratado del Atlántico Norte",
            "detail": "Alianza militar creada en 1949"
          },
          {
            "label": "ADN",
            "answer": "Ácido desoxirribonucleico",
            "detail": "Contiene la información genética"
          },
          {
            "label": "IVA",
            "answer": "Impuesto sobre el Valor Añadido",
            "detail": "En España el tipo general es del 21 %"
          },
          {
            "label": "NASA",
            "answer": "National Aeronautics and Space Administration",
            "detail": "Agencia espacial de EE. UU."
          },
          {
            "label": "RAE",
            "answer": "Real Academia Española",
            "detail": "Fundada en 1713"
          },
          {
            "label": "OVNI",
            "answer": "Objeto Volador No Identificado",
            "detail": "En inglés: UFO"
          },
          {
            "label": "DNI",
            "answer": "Documento Nacional de Identidad",
            "detail": "Obligatorio en España a partir de los 14 años"
          },
          {
            "label": "PIB",
            "answer": "Producto Interior Bruto",
            "detail": "Mide toda la riqueza que produce un país"
          },
          {
            "label": "UCI",
            "answer": "Unidad de Cuidados Intensivos",
            "detail": "También es la Unión Ciclista Internacional"
          }
        ]
      },
      {
        "category": "Matemáticas",
        "type": "open",
        "question": "¿Cuántos lados tiene cada figura geométrica?",
        "instruction": "💡 Di el número de lados y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Triángulo",
            "answer": "3",
            "detail": "La suma de sus ángulos siempre es 180°"
          },
          {
            "label": "Rombo",
            "answer": "4",
            "detail": "Todos sus lados son iguales"
          },
          {
            "label": "Trapecio",
            "answer": "4",
            "detail": "Tiene dos lados paralelos"
          },
          {
            "label": "Pentágono",
            "answer": "5",
            "detail": "También es la sede del Departamento de Defensa de EE. UU."
          },
          {
            "label": "Hexágono",
            "answer": "6",
            "detail": "La forma de las celdas de los panales"
          },
          {
            "label": "Heptágono",
            "answer": "7",
            "detail": "Forma de las monedas de 50 peniques británicas (con lados curvos)"
          },
          {
            "label": "Octógono",
            "answer": "8",
            "detail": "La forma de la señal de STOP"
          },
          {
            "label": "Eneágono",
            "answer": "9",
            "detail": "También llamado nonágono"
          },
          {
            "label": "Decágono",
            "answer": "10",
            "detail": "Deca = diez"
          },
          {
            "label": "Dodecágono",
            "answer": "12",
            "detail": "La moneda británica de 1 libra tiene 12 lados"
          }
        ]
      },
      {
        "category": "Matemáticas",
        "type": "open",
        "question": "¿Qué número es cada uno de estos números romanos?",
        "instruction": "💡 Di el número en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "IX",
            "answer": "9",
            "detail": "Uno antes de diez (X)"
          },
          {
            "label": "XIV",
            "answer": "14",
            "detail": "X + IV"
          },
          {
            "label": "XL",
            "answer": "40",
            "detail": "Diez antes de cincuenta (L)"
          },
          {
            "label": "LXXVII",
            "answer": "77",
            "detail": "L + XX + VII"
          },
          {
            "label": "XC",
            "answer": "90",
            "detail": "Diez antes de cien (C)"
          },
          {
            "label": "CD",
            "answer": "400",
            "detail": "Cien antes de quinientos (D)"
          },
          {
            "label": "DCCC",
            "answer": "800",
            "detail": "D + CCC"
          },
          {
            "label": "CM",
            "answer": "900",
            "detail": "Cien antes de mil (M)"
          },
          {
            "label": "MCMXCIX",
            "answer": "1999",
            "detail": "M + CM + XC + IX"
          },
          {
            "label": "MMXXVI",
            "answer": "2026",
            "detail": "¡Este año!"
          }
        ]
      },
      {
        "category": "Música",
        "type": "open",
        "question": "¿De qué banda es (o fue) cantante cada uno de estos artistas?",
        "instruction": "💡 Di el grupo en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Mick Jagger",
            "answer": "The Rolling Stones",
            "detail": "Fundados en Londres en 1962"
          },
          {
            "label": "Bono",
            "answer": "U2",
            "detail": "Banda irlandesa de Dublín"
          },
          {
            "label": "Chris Martin",
            "answer": "Coldplay",
            "detail": "Autores de 'Viva la Vida' y 'Yellow'"
          },
          {
            "label": "Axl Rose",
            "answer": "Guns N' Roses",
            "detail": "Famosos por 'Sweet Child O' Mine'"
          },
          {
            "label": "Jim Morrison",
            "answer": "The Doors",
            "detail": "Murió en París en 1971"
          },
          {
            "label": "Anthony Kiedis",
            "answer": "Red Hot Chili Peppers",
            "detail": "Autores de 'Californication'"
          },
          {
            "label": "Robert Plant",
            "answer": "Led Zeppelin",
            "detail": "Voz de 'Stairway to Heaven'"
          },
          {
            "label": "Amaia Montero",
            "answer": "La Oreja de Van Gogh",
            "detail": "Banda donostiarra, fue su primera vocalista"
          },
          {
            "label": "Dani Martín",
            "answer": "El Canto del Loco",
            "detail": "Grupo madrileño de los 2000"
          },
          {
            "label": "Enrique Bunbury",
            "answer": "Héroes del Silencio",
            "detail": "Banda zaragozana de 'Entre dos tierras'"
          }
        ]
      },
      {
        "category": "Astronomía",
        "type": "open",
        "question": "¿Qué planeta o astro del Sistema Solar es...?",
        "instruction": "💡 Di el nombre en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "El planeta más grande",
            "answer": "Júpiter",
            "detail": "Cabrían más de 1.300 Tierras dentro"
          },
          {
            "label": "El planeta más cercano al Sol",
            "answer": "Mercurio",
            "detail": "También es el más pequeño"
          },
          {
            "label": "El 'planeta rojo'",
            "answer": "Marte",
            "detail": "Su color se debe al óxido de hierro"
          },
          {
            "label": "El planeta de los anillos más famosos",
            "answer": "Saturno",
            "detail": "Hechos de hielo y roca"
          },
          {
            "label": "El planeta más caliente",
            "answer": "Venus",
            "detail": "Unos 465 °C por su efecto invernadero"
          },
          {
            "label": "El planeta que gira 'tumbado'",
            "answer": "Urano",
            "detail": "Su eje está inclinado unos 98°"
          },
          {
            "label": "El planeta más lejano del Sol",
            "answer": "Neptuno",
            "detail": "Desde que Plutón dejó de ser planeta en 2006"
          },
          {
            "label": "El planeta enano más famoso",
            "answer": "Plutón",
            "detail": "Visitado por la sonda New Horizons en 2015"
          },
          {
            "label": "La estrella del Sistema Solar",
            "answer": "El Sol",
            "detail": "Concentra el 99,8 % de su masa"
          },
          {
            "label": "El único satélite natural de la Tierra",
            "answer": "La Luna",
            "detail": "Se aleja de nosotros unos 3,8 cm al año"
          }
        ]
      },
      {
        "category": "Deportes",
        "type": "open",
        "question": "¿A qué deporte se dedica (o dedicó) cada deportista español?",
        "instruction": "💡 Di el deporte en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Pau Gasol",
            "answer": "Baloncesto",
            "detail": "Dos anillos de la NBA con los Lakers"
          },
          {
            "label": "Fernando Alonso",
            "answer": "Fórmula 1",
            "detail": "Campeón del mundo en 2005 y 2006"
          },
          {
            "label": "Carolina Marín",
            "answer": "Bádminton",
            "detail": "Oro olímpico en Río 2016"
          },
          {
            "label": "Mireia Belmonte",
            "answer": "Natación",
            "detail": "Oro olímpico en 200 m mariposa (Río 2016)"
          },
          {
            "label": "Marc Márquez",
            "answer": "Motociclismo (MotoGP)",
            "detail": "Varias veces campeón del mundo"
          },
          {
            "label": "Miguel Induráin",
            "answer": "Ciclismo",
            "detail": "Ganó cinco Tours de Francia seguidos"
          },
          {
            "label": "Severiano Ballesteros",
            "answer": "Golf",
            "detail": "Ganó tres Open Británicos y dos Masters de Augusta"
          },
          {
            "label": "Carlos Alcaraz",
            "answer": "Tenis",
            "detail": "Número 1 del mundo más joven de la historia"
          },
          {
            "label": "Alexia Putellas",
            "answer": "Fútbol",
            "detail": "Dos veces Balón de Oro (2021 y 2022)"
          },
          {
            "label": "Ana Peleteiro",
            "answer": "Atletismo (triple salto)",
            "detail": "Bronce olímpico en Tokio 2020"
          }
        ]
      },
      {
        "category": "Series",
        "type": "open",
        "question": "¿En qué serie aparece cada uno de estos personajes?",
        "instruction": "💡 Di la serie en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Walter White",
            "answer": "Breaking Bad",
            "detail": "El profesor de química convertido en 'Heisenberg'"
          },
          {
            "label": "Once (Eleven)",
            "answer": "Stranger Things",
            "detail": "La niña con poderes de Hawkins"
          },
          {
            "label": "Tyrion Lannister",
            "answer": "Juego de Tronos",
            "detail": "'Bebo y sé cosas'"
          },
          {
            "label": "Sheldon Cooper",
            "answer": "The Big Bang Theory",
            "detail": "El físico de '¡Bazinga!'"
          },
          {
            "label": "El Profesor",
            "answer": "La casa de papel",
            "detail": "El cerebro del atraco a la Fábrica de Moneda y Timbre"
          },
          {
            "label": "Michael Scott",
            "answer": "The Office",
            "detail": "El jefe de Dunder Mifflin en Scranton"
          },
          {
            "label": "Thomas Shelby",
            "answer": "Peaky Blinders",
            "detail": "Líder de la banda de Birmingham"
          },
          {
            "label": "Rachel Green",
            "answer": "Friends",
            "detail": "Camarera en el Central Perk"
          },
          {
            "label": "Antonio Recio",
            "answer": "La que se avecina",
            "detail": "'Mayorista, no limpio pescado'"
          },
          {
            "label": "Seong Gi-hun (Jugador 456)",
            "answer": "El juego del calamar",
            "detail": "El ganador del primer juego"
          }
        ]
      },
      {
        "category": "Geografía de España",
        "type": "open",
        "question": "¿Cuál es la capital de cada comunidad autónoma?",
        "instruction": "💡 Di la capital en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Galicia",
            "answer": "Santiago de Compostela",
            "detail": "Meta del Camino de Santiago"
          },
          {
            "label": "País Vasco",
            "answer": "Vitoria-Gasteiz",
            "detail": "Sede del Parlamento y el Gobierno Vasco"
          },
          {
            "label": "Extremadura",
            "answer": "Mérida",
            "detail": "La antigua Emerita Augusta romana"
          },
          {
            "label": "Cantabria",
            "answer": "Santander",
            "detail": "Con la playa de El Sardinero"
          },
          {
            "label": "Asturias",
            "answer": "Oviedo",
            "detail": "Escenario de La Regenta, de Clarín"
          },
          {
            "label": "Castilla-La Mancha",
            "answer": "Toledo",
            "detail": "La 'ciudad de las tres culturas'"
          },
          {
            "label": "Navarra",
            "answer": "Pamplona",
            "detail": "Famosa por los Sanfermines"
          },
          {
            "label": "La Rioja",
            "answer": "Logroño",
            "detail": "Famosa por la calle Laurel y sus pinchos"
          },
          {
            "label": "Castilla y León",
            "answer": "Valladolid",
            "detail": "Sede de las Cortes y la Junta (no tiene capital oficial en su Estatuto)"
          },
          {
            "label": "Canarias",
            "answer": "Santa Cruz de Tenerife y Las Palmas de Gran Canaria",
            "detail": "Capitalidad compartida entre las dos"
          }
        ]
      },
      {
        "category": "Física",
        "type": "open",
        "question": "¿Con qué unidad se mide cada magnitud en el Sistema Internacional?",
        "instruction": "💡 Di la unidad en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Masa",
            "answer": "Kilogramo (kg)",
            "detail": "Desde 2019 se define con la constante de Planck"
          },
          {
            "label": "Fuerza",
            "answer": "Newton (N)",
            "detail": "En honor a Isaac Newton"
          },
          {
            "label": "Energía",
            "answer": "Julio (J)",
            "detail": "En honor a James Prescott Joule"
          },
          {
            "label": "Potencia",
            "answer": "Vatio (W)",
            "detail": "En honor a James Watt"
          },
          {
            "label": "Temperatura",
            "answer": "Kelvin (K)",
            "detail": "0 K es el cero absoluto (-273,15 °C)"
          },
          {
            "label": "Presión",
            "answer": "Pascal (Pa)",
            "detail": "En honor a Blaise Pascal"
          },
          {
            "label": "Frecuencia",
            "answer": "Hercio (Hz)",
            "detail": "En honor a Heinrich Hertz"
          },
          {
            "label": "Corriente eléctrica",
            "answer": "Amperio (A)",
            "detail": "En honor a André-Marie Ampère"
          },
          {
            "label": "Voltaje (tensión)",
            "answer": "Voltio (V)",
            "detail": "En honor a Alessandro Volta"
          },
          {
            "label": "Resistencia eléctrica",
            "answer": "Ohmio (Ω)",
            "detail": "En honor a Georg Ohm"
          }
        ]
      },
      {
        "category": "Gastronomía",
        "type": "open",
        "question": "¿De qué ingrediente principal se hace cada bebida?",
        "instruction": "💡 Di el ingrediente en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Sidra",
            "answer": "Manzana",
            "detail": "Típica de Asturias y del País Vasco"
          },
          {
            "label": "Tequila",
            "answer": "Agave azul",
            "detail": "Solo puede llamarse tequila si es de ciertas zonas de México"
          },
          {
            "label": "Ron",
            "answer": "Caña de azúcar (melaza)",
            "detail": "Bebida clásica del Caribe"
          },
          {
            "label": "Sake",
            "answer": "Arroz",
            "detail": "El 'vino de arroz' japonés"
          },
          {
            "label": "Horchata",
            "answer": "Chufa",
            "detail": "La auténtica es la valenciana"
          },
          {
            "label": "Cerveza",
            "answer": "Cebada (malta)",
            "detail": "Más agua, lúpulo y levadura"
          },
          {
            "label": "Pacharán",
            "answer": "Endrinas",
            "detail": "Licor navarro de anís con endrinas"
          },
          {
            "label": "Kalimotxo",
            "answer": "Vino tinto y refresco de cola",
            "detail": "Nacido en Algorta (Getxo) en 1972"
          },
          {
            "label": "Pisco",
            "answer": "Uva",
            "detail": "Aguardiente que se disputan Perú y Chile"
          },
          {
            "label": "Vodka",
            "answer": "Cereales o patata",
            "detail": "Típico de Rusia y Polonia"
          }
        ]
      },
      {
        "category": "Música Clásica",
        "type": "open",
        "question": "¿Qué compositor creó cada una de estas obras?",
        "instruction": "💡 Di el compositor en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Las cuatro estaciones",
            "answer": "Antonio Vivaldi",
            "detail": "Cuatro conciertos para violín (1725)"
          },
          {
            "label": "Novena Sinfonía ('Oda a la alegría')",
            "answer": "Ludwig van Beethoven",
            "detail": "Hoy es el himno de la Unión Europea"
          },
          {
            "label": "La flauta mágica",
            "answer": "Wolfgang Amadeus Mozart",
            "detail": "Ópera estrenada en Viena en 1791"
          },
          {
            "label": "El lago de los cisnes",
            "answer": "Piotr Ilich Chaikovski",
            "detail": "El ballet más famoso del mundo"
          },
          {
            "label": "Bolero",
            "answer": "Maurice Ravel",
            "detail": "La misma melodía repetida en crescendo durante unos 15 minutos"
          },
          {
            "label": "Carmen",
            "answer": "Georges Bizet",
            "detail": "Ópera francesa ambientada en Sevilla"
          },
          {
            "label": "Concierto de Aranjuez",
            "answer": "Joaquín Rodrigo",
            "detail": "Para guitarra y orquesta (1939)"
          },
          {
            "label": "El Danubio azul",
            "answer": "Johann Strauss (hijo)",
            "detail": "El vals que suena cada Año Nuevo en Viena"
          },
          {
            "label": "La Traviata",
            "answer": "Giuseppe Verdi",
            "detail": "Ópera de 1853"
          },
          {
            "label": "Clair de lune (Claro de luna)",
            "answer": "Claude Debussy",
            "detail": "Tercer movimiento de la Suite bergamasque"
          }
        ]
      },
      {
        "category": "Geografía",
        "type": "open",
        "question": "¿En qué continente está cada uno de estos países?",
        "instruction": "💡 Di el continente en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Kazajistán",
            "answer": "Asia (con una pequeña parte en Europa)",
            "detail": "El país sin salida al mar más grande del mundo"
          },
          {
            "label": "Egipto",
            "answer": "África (la península del Sinaí está en Asia)",
            "detail": "Un país transcontinental"
          },
          {
            "label": "Surinam",
            "answer": "América del Sur",
            "detail": "El país más pequeño de Sudamérica"
          },
          {
            "label": "Papúa Nueva Guinea",
            "answer": "Oceanía",
            "detail": "Se hablan más de 800 idiomas"
          },
          {
            "label": "Mongolia",
            "answer": "Asia",
            "detail": "El país menos densamente poblado del mundo"
          },
          {
            "label": "Madagascar",
            "answer": "África",
            "detail": "La cuarta isla más grande del mundo"
          },
          {
            "label": "Islandia",
            "answer": "Europa",
            "detail": "Está sobre la dorsal entre las placas americana y euroasiática"
          },
          {
            "label": "Belice",
            "answer": "América (Central)",
            "detail": "El único país centroamericano con el inglés como idioma oficial"
          },
          {
            "label": "Nueva Zelanda",
            "answer": "Oceanía",
            "detail": "Donde se rodó El Señor de los Anillos"
          },
          {
            "label": "Turquía",
            "answer": "Asia y Europa",
            "detail": "Estambul está a ambos lados del Bósforo"
          }
        ]
      },
      {
        "category": "Ciencia & Biología",
        "type": "boolean",
        "question": "¿Cuáles de estos alimentos son FRUTOS desde el punto de vista botánico?",
        "yesText": "SÍ ES FRUTO",
        "noText": "NO ES FRUTO",
        "options": [
          {
            "label": "Tomate",
            "correct": true,
            "detail": "Botánicamente es un fruto (una baya)"
          },
          {
            "label": "Zanahoria",
            "correct": false,
            "detail": "Es una raíz"
          },
          {
            "label": "Pepino",
            "correct": true,
            "detail": "Es un fruto de la familia de las calabazas"
          },
          {
            "label": "Patata",
            "correct": false,
            "detail": "Es un tubérculo (un tallo subterráneo)"
          },
          {
            "label": "Aguacate",
            "correct": true,
            "detail": "Es una baya con una sola semilla grande"
          },
          {
            "label": "Espárrago",
            "correct": false,
            "detail": "Es un tallo tierno"
          },
          {
            "label": "Berenjena",
            "correct": true,
            "detail": "Es una baya, prima del tomate"
          },
          {
            "label": "Lechuga",
            "correct": false,
            "detail": "Son hojas"
          },
          {
            "label": "Pimiento",
            "correct": true,
            "detail": "Contiene las semillas: es un fruto"
          },
          {
            "label": "Cebolla",
            "correct": false,
            "detail": "Es un bulbo"
          }
        ]
      },
      {
        "category": "Geografía & Política",
        "type": "boolean",
        "question": "¿Cuáles de estos países forman parte de la UNIÓN EUROPEA?",
        "yesText": "SÍ ESTÁ EN LA UE",
        "noText": "NO ESTÁ EN LA UE",
        "options": [
          {
            "label": "Suiza",
            "correct": false,
            "detail": "Tiene acuerdos con la UE pero nunca ha entrado"
          },
          {
            "label": "Noruega",
            "correct": false,
            "detail": "Rechazó entrar en referéndum en 1972 y 1994"
          },
          {
            "label": "Croacia",
            "correct": true,
            "detail": "El último país en entrar (2013)"
          },
          {
            "label": "Irlanda",
            "correct": true,
            "detail": "Miembro desde 1973"
          },
          {
            "label": "Reino Unido",
            "correct": false,
            "detail": "Salió en 2020 con el Brexit"
          },
          {
            "label": "Malta",
            "correct": true,
            "detail": "El país más pequeño de la UE"
          },
          {
            "label": "Islandia",
            "correct": false,
            "detail": "Retiró su candidatura en 2015"
          },
          {
            "label": "Estonia",
            "correct": true,
            "detail": "Miembro desde 2004"
          },
          {
            "label": "Chipre",
            "correct": true,
            "detail": "Miembro desde 2004"
          },
          {
            "label": "Serbia",
            "correct": false,
            "detail": "Es país candidato"
          }
        ]
      },
      {
        "category": "Series & Dibujos",
        "type": "boolean",
        "question": "¿Cuáles de estos son personajes de LOS SIMPSON?",
        "yesText": "SÍ ES DE LOS SIMPSON",
        "noText": "NO ES DE LOS SIMPSON",
        "options": [
          {
            "label": "Ned Flanders",
            "correct": true,
            "detail": "El vecino de Homer: '¡Hola, holita, vecinito!'"
          },
          {
            "label": "Peter Griffin",
            "correct": false,
            "detail": "Es de Padre de familia (Family Guy)"
          },
          {
            "label": "Milhouse",
            "correct": true,
            "detail": "El mejor amigo de Bart"
          },
          {
            "label": "Stan Marsh",
            "correct": false,
            "detail": "Es de South Park"
          },
          {
            "label": "Apu",
            "correct": true,
            "detail": "El dependiente del Badulaque"
          },
          {
            "label": "Señor Burns",
            "correct": true,
            "detail": "Dueño de la central nuclear: 'Excelente...'"
          },
          {
            "label": "Bender",
            "correct": false,
            "detail": "Es el robot de Futurama"
          },
          {
            "label": "Moe",
            "correct": true,
            "detail": "El dueño de la Taberna de Moe"
          },
          {
            "label": "Rick Sánchez",
            "correct": false,
            "detail": "Es de Rick y Morty"
          },
          {
            "label": "Krusty el payaso",
            "correct": true,
            "detail": "El ídolo televisivo de Bart"
          }
        ]
      },
      {
        "category": "Lengua",
        "type": "boolean",
        "question": "¿Cuáles de estas palabras llevan TILDE según la RAE?",
        "yesText": "SÍ LLEVA TILDE",
        "noText": "NO LLEVA TILDE",
        "options": [
          {
            "label": "Examen",
            "correct": false,
            "detail": "Llana acabada en -n: no lleva tilde"
          },
          {
            "label": "Exámenes",
            "correct": true,
            "detail": "Es esdrújula: siempre lleva tilde"
          },
          {
            "label": "Guion",
            "correct": false,
            "detail": "Desde 2010 es monosílaba ortográfica: sin tilde"
          },
          {
            "label": "Imagen",
            "correct": false,
            "detail": "Llana acabada en -n"
          },
          {
            "label": "Árbol",
            "correct": true,
            "detail": "Llana acabada en -l"
          },
          {
            "label": "Fénix",
            "correct": true,
            "detail": "Llana acabada en -x"
          },
          {
            "label": "Joven",
            "correct": false,
            "detail": "Llana acabada en -n"
          },
          {
            "label": "Régimen",
            "correct": true,
            "detail": "Es esdrújula"
          },
          {
            "label": "Caracteres",
            "correct": false,
            "detail": "Es llana acabada en vocal + s (ca-rac-TE-res)"
          },
          {
            "label": "Huésped",
            "correct": true,
            "detail": "Llana acabada en -d"
          }
        ]
      },
      {
        "category": "Ciencia & Biología",
        "type": "boolean",
        "question": "¿Cuáles de estos animales son REPTILES?",
        "yesText": "SÍ ES REPTIL",
        "noText": "NO ES REPTIL",
        "options": [
          {
            "label": "Cocodrilo",
            "correct": true,
            "detail": "Es el pariente vivo más cercano de las aves y dinosaurios"
          },
          {
            "label": "Salamandra",
            "correct": false,
            "detail": "Es un anfibio"
          },
          {
            "label": "Tortuga",
            "correct": true,
            "detail": "Existen desde hace más de 200 millones de años"
          },
          {
            "label": "Rana",
            "correct": false,
            "detail": "Es un anfibio"
          },
          {
            "label": "Camaleón",
            "correct": true,
            "detail": "Cambia de color y mueve los ojos por separado"
          },
          {
            "label": "Tritón",
            "correct": false,
            "detail": "Es un anfibio"
          },
          {
            "label": "Iguana",
            "correct": true,
            "detail": "Reptil herbívoro de América"
          },
          {
            "label": "Ajolote",
            "correct": false,
            "detail": "Es un anfibio mexicano que puede regenerar extremidades"
          },
          {
            "label": "Dragón de Komodo",
            "correct": true,
            "detail": "El lagarto más grande del mundo"
          },
          {
            "label": "Serpiente",
            "correct": true,
            "detail": "Son reptiles escamosos, como los lagartos"
          }
        ]
      },
      {
        "category": "Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estos ríos desembocan en el MAR MEDITERRÁNEO?",
        "yesText": "SÍ, EN EL MEDITERRÁNEO",
        "noText": "NO, EN OTRO MAR",
        "options": [
          {
            "label": "Ebro",
            "correct": true,
            "detail": "Forma el delta del Ebro en Tarragona"
          },
          {
            "label": "Nilo",
            "correct": true,
            "detail": "Desemboca en un gran delta en Egipto"
          },
          {
            "label": "Tajo",
            "correct": false,
            "detail": "Desemboca en el Atlántico, en Lisboa"
          },
          {
            "label": "Ródano",
            "correct": true,
            "detail": "Desemboca en la Camarga francesa"
          },
          {
            "label": "Guadalquivir",
            "correct": false,
            "detail": "Desemboca en el Atlántico, en Sanlúcar de Barrameda"
          },
          {
            "label": "Po",
            "correct": true,
            "detail": "Desemboca en el Adriático, que forma parte del Mediterráneo"
          },
          {
            "label": "Segura",
            "correct": true,
            "detail": "Desemboca en Guardamar del Segura (Alicante)"
          },
          {
            "label": "Duero",
            "correct": false,
            "detail": "Desemboca en el Atlántico, en Oporto"
          },
          {
            "label": "Rin",
            "correct": false,
            "detail": "Desemboca en el Mar del Norte"
          },
          {
            "label": "Júcar",
            "correct": true,
            "detail": "Desemboca en Cullera (Valencia)"
          }
        ]
      },
      {
        "category": "Cine Español",
        "type": "boolean",
        "question": "¿Cuáles de estas películas dirigió PEDRO ALMODÓVAR?",
        "yesText": "SÍ ES DE ALMODÓVAR",
        "noText": "NO ES DE ALMODÓVAR",
        "options": [
          {
            "label": "Todo sobre mi madre",
            "correct": true,
            "detail": "Ganó el Óscar a mejor película extranjera (2000)"
          },
          {
            "label": "Volver",
            "correct": true,
            "detail": "Con Penélope Cruz (2006)"
          },
          {
            "label": "Mar adentro",
            "correct": false,
            "detail": "Es de Alejandro Amenábar"
          },
          {
            "label": "Hable con ella",
            "correct": true,
            "detail": "Óscar al mejor guion original (2003)"
          },
          {
            "label": "El laberinto del fauno",
            "correct": false,
            "detail": "Es de Guillermo del Toro"
          },
          {
            "label": "Dolor y gloria",
            "correct": true,
            "detail": "Con Antonio Banderas (2019)"
          },
          {
            "label": "Mujeres al borde de un ataque de nervios",
            "correct": true,
            "detail": "Su primer gran éxito internacional (1988)"
          },
          {
            "label": "Celda 211",
            "correct": false,
            "detail": "Es de Daniel Monzón"
          },
          {
            "label": "La piel que habito",
            "correct": true,
            "detail": "Thriller con Antonio Banderas (2011)"
          },
          {
            "label": "Ocho apellidos vascos",
            "correct": false,
            "detail": "Es de Emilio Martínez-Lázaro"
          }
        ]
      },
      {
        "category": "Química",
        "type": "boolean",
        "question": "¿Cuáles de estos elementos químicos son METALES?",
        "yesText": "SÍ ES METAL",
        "noText": "NO ES METAL",
        "options": [
          {
            "label": "Hierro",
            "correct": true,
            "detail": "El metal más usado por el ser humano"
          },
          {
            "label": "Oxígeno",
            "correct": false,
            "detail": "Es un gas no metálico"
          },
          {
            "label": "Mercurio",
            "correct": true,
            "detail": "El único metal líquido a temperatura ambiente"
          },
          {
            "label": "Helio",
            "correct": false,
            "detail": "Es un gas noble"
          },
          {
            "label": "Sodio",
            "correct": true,
            "detail": "Metal alcalino que reacciona violentamente con el agua"
          },
          {
            "label": "Carbono",
            "correct": false,
            "detail": "Es un no metal, base de la vida"
          },
          {
            "label": "Aluminio",
            "correct": true,
            "detail": "El metal más abundante en la corteza terrestre"
          },
          {
            "label": "Azufre",
            "correct": false,
            "detail": "Es un no metal amarillo"
          },
          {
            "label": "Litio",
            "correct": true,
            "detail": "El metal más ligero, clave en las baterías"
          },
          {
            "label": "Cloro",
            "correct": false,
            "detail": "Es un gas no metálico (halógeno)"
          }
        ]
      },
      {
        "category": "Animales",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre ANIMALES son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "Los pulpos tienen tres corazones",
            "correct": true,
            "detail": "Dos bombean sangre a las branquias y uno al resto del cuerpo"
          },
          {
            "label": "Las jirafas tienen 7 vértebras en el cuello, como nosotros",
            "correct": true,
            "detail": "Solo que cada una mide hasta 25 cm"
          },
          {
            "label": "Los murciélagos son ciegos",
            "correct": false,
            "detail": "Ven, y además se orientan por ecolocalización"
          },
          {
            "label": "El avestruz esconde la cabeza en la tierra cuando tiene miedo",
            "correct": false,
            "detail": "Es un mito: se tumba o huye corriendo"
          },
          {
            "label": "Los flamencos son rosas por lo que comen",
            "correct": true,
            "detail": "Por los pigmentos de las gambas y algas que comen"
          },
          {
            "label": "Los peces de colores solo tienen 3 segundos de memoria",
            "correct": false,
            "detail": "Pueden recordar cosas durante meses"
          },
          {
            "label": "Los koalas pueden dormir unas 20 horas al día",
            "correct": true,
            "detail": "Su dieta de eucalipto les da muy poca energía"
          },
          {
            "label": "El colibrí puede volar hacia atrás",
            "correct": true,
            "detail": "Es la única ave capaz de hacerlo de forma sostenida"
          },
          {
            "label": "Los elefantes no pueden saltar",
            "correct": true,
            "detail": "Siempre mantienen al menos una pata en el suelo"
          },
          {
            "label": "Los camellos almacenan agua en la joroba",
            "correct": false,
            "detail": "Almacenan grasa"
          }
        ]
      },
      {
        "category": "Lengua",
        "type": "boolean",
        "question": "¿Cuáles de estas lenguas son OFICIALES en España (o en alguna comunidad)?",
        "yesText": "SÍ ES OFICIAL",
        "noText": "NO ES OFICIAL",
        "options": [
          {
            "label": "Catalán",
            "correct": true,
            "detail": "Cooficial en Cataluña y Baleares"
          },
          {
            "label": "Gallego",
            "correct": true,
            "detail": "Cooficial en Galicia"
          },
          {
            "label": "Euskera",
            "correct": true,
            "detail": "Cooficial en el País Vasco y en parte de Navarra"
          },
          {
            "label": "Valenciano",
            "correct": true,
            "detail": "Cooficial en la Comunidad Valenciana"
          },
          {
            "label": "Aranés (occitano)",
            "correct": true,
            "detail": "Oficial en Cataluña, se habla en el Valle de Arán"
          },
          {
            "label": "Asturiano (bable)",
            "correct": false,
            "detail": "Está protegido, pero no es cooficial"
          },
          {
            "label": "Aragonés",
            "correct": false,
            "detail": "Está reconocido y protegido, pero no es cooficial"
          },
          {
            "label": "Silbo gomero",
            "correct": false,
            "detail": "Es un lenguaje silbado, Patrimonio de la Humanidad, no una lengua oficial"
          },
          {
            "label": "Portugués",
            "correct": false,
            "detail": "Se habla en algunos pueblos fronterizos, pero no es oficial"
          },
          {
            "label": "Castellano",
            "correct": true,
            "detail": "La lengua oficial del Estado"
          }
        ]
      },
      {
        "category": "Cine",
        "type": "boolean",
        "question": "¿Cuáles de estos personajes son de STAR WARS?",
        "yesText": "SÍ ES DE STAR WARS",
        "noText": "NO ES DE STAR WARS",
        "options": [
          {
            "label": "Yoda",
            "correct": true,
            "detail": "El maestro Jedi: 'Que la Fuerza te acompañe'"
          },
          {
            "label": "Spock",
            "correct": false,
            "detail": "Es de Star Trek"
          },
          {
            "label": "Chewbacca",
            "correct": true,
            "detail": "El wookiee copiloto del Halcón Milenario"
          },
          {
            "label": "Gandalf",
            "correct": false,
            "detail": "Es de El Señor de los Anillos"
          },
          {
            "label": "Boba Fett",
            "correct": true,
            "detail": "El cazarrecompensas más famoso de la galaxia"
          },
          {
            "label": "Darth Vader",
            "correct": true,
            "detail": "'Yo soy tu padre'"
          },
          {
            "label": "Neo",
            "correct": false,
            "detail": "Es de Matrix"
          },
          {
            "label": "R2-D2",
            "correct": true,
            "detail": "El droide astromecánico"
          },
          {
            "label": "Grogu",
            "correct": true,
            "detail": "'Baby Yoda', de The Mandalorian"
          },
          {
            "label": "Marty McFly",
            "correct": false,
            "detail": "Es de Regreso al futuro"
          }
        ]
      },
      {
        "category": "Historia & Inventos",
        "type": "boolean",
        "question": "¿Cuáles de estos inventos son obra de ESPAÑOLES?",
        "yesText": "SÍ, INVENTO ESPAÑOL",
        "noText": "NO ES ESPAÑOL",
        "options": [
          {
            "label": "La fregona",
            "correct": true,
            "detail": "Manuel Jalón, 1956"
          },
          {
            "label": "El Chupa Chups",
            "correct": true,
            "detail": "Enric Bernat, 1958 (el logo lo diseñó Dalí)"
          },
          {
            "label": "El submarino eléctrico",
            "correct": true,
            "detail": "Isaac Peral, botado en 1888"
          },
          {
            "label": "El autogiro",
            "correct": true,
            "detail": "Juan de la Cierva, precursor del helicóptero (1923)"
          },
          {
            "label": "El futbolín",
            "correct": true,
            "detail": "Se atribuye a Alejandro Finisterre (1937), aunque hay modelos anteriores en otros países"
          },
          {
            "label": "La bombilla",
            "correct": false,
            "detail": "Thomas Edison y Joseph Swan"
          },
          {
            "label": "El teléfono",
            "correct": false,
            "detail": "Antonio Meucci y Alexander Graham Bell"
          },
          {
            "label": "La penicilina",
            "correct": false,
            "detail": "Alexander Fleming, escocés"
          },
          {
            "label": "La imprenta",
            "correct": false,
            "detail": "Johannes Gutenberg, alemán"
          },
          {
            "label": "La dinamita",
            "correct": false,
            "detail": "Alfred Nobel, sueco"
          }
        ]
      },
      {
        "category": "Música",
        "type": "boolean",
        "question": "¿Cuáles de estos artistas son ESPAÑOLES?",
        "yesText": "SÍ ES ESPAÑOL/A",
        "noText": "NO ES ESPAÑOL/A",
        "options": [
          {
            "label": "Rosalía",
            "correct": true,
            "detail": "De Sant Esteve Sesrovires (Barcelona)"
          },
          {
            "label": "Shakira",
            "correct": false,
            "detail": "Es colombiana, de Barranquilla"
          },
          {
            "label": "Alejandro Sanz",
            "correct": true,
            "detail": "Madrileño de familia andaluza"
          },
          {
            "label": "Juanes",
            "correct": false,
            "detail": "Es colombiano"
          },
          {
            "label": "Aitana",
            "correct": true,
            "detail": "Salió de Operación Triunfo 2017"
          },
          {
            "label": "Karol G",
            "correct": false,
            "detail": "Es colombiana, de Medellín"
          },
          {
            "label": "Quevedo",
            "correct": true,
            "detail": "Canario, famoso por la sesión con Bizarrap"
          },
          {
            "label": "Ricky Martin",
            "correct": false,
            "detail": "Es puertorriqueño"
          },
          {
            "label": "Enrique Iglesias",
            "correct": true,
            "detail": "Nació en Madrid, hijo de Julio Iglesias"
          },
          {
            "label": "Bizarrap",
            "correct": false,
            "detail": "Es un productor argentino"
          }
        ]
      },
      {
        "category": "Economía",
        "type": "boolean",
        "question": "¿Cuáles de estos países usan el EURO como moneda oficial?",
        "yesText": "SÍ USA EL EURO",
        "noText": "NO USA EL EURO",
        "options": [
          {
            "label": "Croacia",
            "correct": true,
            "detail": "Desde el 1 de enero de 2023"
          },
          {
            "label": "Dinamarca",
            "correct": false,
            "detail": "Usa la corona danesa"
          },
          {
            "label": "Suecia",
            "correct": false,
            "detail": "Usa la corona sueca"
          },
          {
            "label": "Portugal",
            "correct": true,
            "detail": "Desde la llegada del euro en 2002"
          },
          {
            "label": "Polonia",
            "correct": false,
            "detail": "Usa el esloti"
          },
          {
            "label": "Eslovaquia",
            "correct": true,
            "detail": "Desde 2009"
          },
          {
            "label": "Hungría",
            "correct": false,
            "detail": "Usa el forinto"
          },
          {
            "label": "Grecia",
            "correct": true,
            "detail": "Desde 2001"
          },
          {
            "label": "Bulgaria",
            "correct": true,
            "detail": "El último en llegar: desde el 1 de enero de 2026"
          },
          {
            "label": "Chequia",
            "correct": false,
            "detail": "Usa la corona checa"
          }
        ]
      },
      {
        "category": "Anatomía",
        "type": "boolean",
        "question": "¿Cuáles de estos son HUESOS del cuerpo humano?",
        "yesText": "SÍ ES HUESO",
        "noText": "NO ES HUESO",
        "options": [
          {
            "label": "Fémur",
            "correct": true,
            "detail": "El hueso más largo del cuerpo"
          },
          {
            "label": "Bíceps",
            "correct": false,
            "detail": "Es un músculo del brazo"
          },
          {
            "label": "Esternón",
            "correct": true,
            "detail": "En el centro del pecho, une las costillas"
          },
          {
            "label": "Tendón de Aquiles",
            "correct": false,
            "detail": "Es un tendón: une el gemelo con el talón"
          },
          {
            "label": "Clavícula",
            "correct": true,
            "detail": "Une el hombro con el esternón"
          },
          {
            "label": "Estribo",
            "correct": true,
            "detail": "En el oído, el hueso más pequeño del cuerpo"
          },
          {
            "label": "Menisco",
            "correct": false,
            "detail": "Es un cartílago de la rodilla"
          },
          {
            "label": "Húmero",
            "correct": true,
            "detail": "El hueso del brazo"
          },
          {
            "label": "Glúteo",
            "correct": false,
            "detail": "Es un músculo"
          },
          {
            "label": "Tibia",
            "correct": true,
            "detail": "El hueso principal de la espinilla"
          }
        ]
      },
      {
        "category": "Cine de Animación",
        "type": "boolean",
        "question": "¿Cuáles de estas películas son de PIXAR?",
        "yesText": "SÍ ES DE PIXAR",
        "noText": "NO ES DE PIXAR",
        "options": [
          {
            "label": "Toy Story",
            "correct": true,
            "detail": "El primer largometraje hecho por ordenador (1995)"
          },
          {
            "label": "Shrek",
            "correct": false,
            "detail": "Es de DreamWorks"
          },
          {
            "label": "Del revés (Inside Out)",
            "correct": true,
            "detail": "Alegría, Tristeza, Ira, Miedo y Asco (2015)"
          },
          {
            "label": "WALL·E",
            "correct": true,
            "detail": "El robot que limpia la Tierra (2008)"
          },
          {
            "label": "Madagascar",
            "correct": false,
            "detail": "Es de DreamWorks"
          },
          {
            "label": "Luca",
            "correct": true,
            "detail": "Ambientada en la Riviera italiana (2021)"
          },
          {
            "label": "Gru, mi villano favorito",
            "correct": false,
            "detail": "Es de Illumination"
          },
          {
            "label": "Soul",
            "correct": true,
            "detail": "Ganó el Óscar a mejor película de animación (2021)"
          },
          {
            "label": "Kung Fu Panda",
            "correct": false,
            "detail": "Es de DreamWorks"
          },
          {
            "label": "Elemental",
            "correct": true,
            "detail": "Fuego y Agua en Ciudad Elemento (2023)"
          }
        ]
      },
      {
        "category": "Deportes",
        "type": "boolean",
        "question": "¿Cuáles de estos deportes fueron OLÍMPICOS en París 2024?",
        "yesText": "SÍ FUE OLÍMPICO",
        "noText": "NO FUE OLÍMPICO",
        "options": [
          {
            "label": "Breaking (breakdance)",
            "correct": true,
            "detail": "Debutó en París 2024"
          },
          {
            "label": "Pádel",
            "correct": false,
            "detail": "No es deporte olímpico"
          },
          {
            "label": "Surf",
            "correct": true,
            "detail": "Se disputó en Teahupo'o, Tahití"
          },
          {
            "label": "Skateboarding",
            "correct": true,
            "detail": "Desde Tokio 2020"
          },
          {
            "label": "Críquet",
            "correct": false,
            "detail": "No estuvo en París; volverá en Los Ángeles 2028"
          },
          {
            "label": "Golf",
            "correct": true,
            "detail": "Volvió a los Juegos en Río 2016"
          },
          {
            "label": "Ajedrez",
            "correct": false,
            "detail": "Está reconocido por el COI, pero no es olímpico"
          },
          {
            "label": "Escalada",
            "correct": true,
            "detail": "Desde Tokio 2020"
          },
          {
            "label": "Rugby 7",
            "correct": true,
            "detail": "Desde Río 2016"
          },
          {
            "label": "Kárate",
            "correct": false,
            "detail": "Solo estuvo en Tokio 2020"
          }
        ]
      },
      {
        "category": "Prehistoria",
        "type": "boolean",
        "question": "¿Cuáles de estos animales prehistóricos eran DINOSAURIOS?",
        "yesText": "SÍ ERA DINOSAURIO",
        "noText": "NO ERA DINOSAURIO",
        "options": [
          {
            "label": "Tiranosaurio rex",
            "correct": true,
            "detail": "Uno de los mayores depredadores terrestres de la historia"
          },
          {
            "label": "Pterodáctilo",
            "correct": false,
            "detail": "Era un pterosaurio, un reptil volador primo de los dinosaurios"
          },
          {
            "label": "Velociraptor",
            "correct": true,
            "detail": "En realidad era del tamaño de un pavo y tenía plumas"
          },
          {
            "label": "Plesiosaurio",
            "correct": false,
            "detail": "Era un reptil marino"
          },
          {
            "label": "Triceratops",
            "correct": true,
            "detail": "El de los tres cuernos"
          },
          {
            "label": "Mamut",
            "correct": false,
            "detail": "Era un mamífero, pariente del elefante"
          },
          {
            "label": "Diplodocus",
            "correct": true,
            "detail": "Medía unos 25 metros de largo"
          },
          {
            "label": "Dimetrodon",
            "correct": false,
            "detail": "Es más pariente de los mamíferos que de los dinosaurios"
          },
          {
            "label": "Estegosaurio",
            "correct": true,
            "detail": "Con placas en el lomo"
          },
          {
            "label": "Braquiosaurio",
            "correct": true,
            "detail": "Herbívoro gigante de cuello largo"
          }
        ]
      },
      {
        "category": "Historia de España",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre la HISTORIA DE ESPAÑA son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "Los Reyes Católicos fueron Isabel y Fernando",
            "correct": true,
            "detail": "Isabel I de Castilla y Fernando II de Aragón"
          },
          {
            "label": "La Constitución española vigente es de 1978",
            "correct": true,
            "detail": "Aprobada en referéndum el 6 de diciembre"
          },
          {
            "label": "Colón llegó a América en 1492",
            "correct": true,
            "detail": "El 12 de octubre, a la isla de Guanahaní"
          },
          {
            "label": "Madrid es la capital de España desde la época romana",
            "correct": false,
            "detail": "Lo es desde 1561, con Felipe II"
          },
          {
            "label": "La Guerra Civil terminó en 1939",
            "correct": true,
            "detail": "Duró de 1936 a 1939"
          },
          {
            "label": "Cervantes perdió la mano izquierda en la batalla de Lepanto",
            "correct": false,
            "detail": "No la perdió: le quedó inutilizada, de ahí 'el manco de Lepanto'"
          },
          {
            "label": "Los musulmanes estuvieron en la península menos de 100 años",
            "correct": false,
            "detail": "Casi 800 años: del 711 a 1492"
          },
          {
            "label": "La Armada Invencible derrotó a Inglaterra en 1588",
            "correct": false,
            "detail": "Fracasó en su intento de invasión"
          },
          {
            "label": "Juan Carlos I fue proclamado rey en 1975",
            "correct": true,
            "detail": "Dos días después de la muerte de Franco"
          },
          {
            "label": "La Segunda República se proclamó en 1931",
            "correct": true,
            "detail": "El 14 de abril de 1931"
          }
        ]
      },
      {
        "category": "Música",
        "type": "boolean",
        "question": "¿Cuáles de estas canciones son de SHAKIRA?",
        "yesText": "SÍ ES DE SHAKIRA",
        "noText": "NO ES DE SHAKIRA",
        "options": [
          {
            "label": "Waka Waka",
            "correct": true,
            "detail": "Himno del Mundial de Sudáfrica 2010"
          },
          {
            "label": "Hips Don't Lie",
            "correct": true,
            "detail": "Con Wyclef Jean (2006)"
          },
          {
            "label": "La bicicleta",
            "correct": true,
            "detail": "Con Carlos Vives (2016)"
          },
          {
            "label": "Bichota",
            "correct": false,
            "detail": "Es de Karol G"
          },
          {
            "label": "Despacito",
            "correct": false,
            "detail": "Es de Luis Fonsi y Daddy Yankee"
          },
          {
            "label": "Whenever, Wherever",
            "correct": true,
            "detail": "Su gran salto al mercado en inglés (2001)"
          },
          {
            "label": "Me enamoré",
            "correct": true,
            "detail": "Del disco El Dorado (2017)"
          },
          {
            "label": "Vivir mi vida",
            "correct": false,
            "detail": "Es de Marc Anthony"
          },
          {
            "label": "Bzrp Music Sessions Vol. 53",
            "correct": true,
            "detail": "Con Bizarrap (2023): 'las mujeres ya no lloran, las mujeres facturan'"
          },
          {
            "label": "Dura",
            "correct": false,
            "detail": "Es de Daddy Yankee"
          }
        ]
      },
      {
        "category": "Arte & Literatura",
        "type": "boolean",
        "question": "¿Cuáles de estos artistas pertenecen al SIGLO DE ORO español?",
        "yesText": "SÍ, SIGLO DE ORO",
        "noText": "NO, OTRA ÉPOCA",
        "options": [
          {
            "label": "Miguel de Cervantes",
            "correct": true,
            "detail": "Autor de El Quijote (1605)"
          },
          {
            "label": "Lope de Vega",
            "correct": true,
            "detail": "El 'Fénix de los ingenios'"
          },
          {
            "label": "Federico García Lorca",
            "correct": false,
            "detail": "Siglo XX, Generación del 27"
          },
          {
            "label": "Francisco de Quevedo",
            "correct": true,
            "detail": "Poeta y gran rival de Góngora"
          },
          {
            "label": "Diego Velázquez",
            "correct": true,
            "detail": "Pintor de Las Meninas (1656)"
          },
          {
            "label": "Gustavo Adolfo Bécquer",
            "correct": false,
            "detail": "Romanticismo, siglo XIX"
          },
          {
            "label": "Luis de Góngora",
            "correct": true,
            "detail": "Máximo exponente del culteranismo"
          },
          {
            "label": "Antonio Machado",
            "correct": false,
            "detail": "Siglo XX, Generación del 98"
          },
          {
            "label": "Pedro Calderón de la Barca",
            "correct": true,
            "detail": "Autor de La vida es sueño"
          },
          {
            "label": "Benito Pérez Galdós",
            "correct": false,
            "detail": "Realismo, siglo XIX"
          }
        ]
      },
      {
        "category": "Matemáticas",
        "type": "boolean",
        "question": "¿Cuáles de estos números son PRIMOS?",
        "yesText": "SÍ ES PRIMO",
        "noText": "NO ES PRIMO",
        "options": [
          {
            "label": "2",
            "correct": true,
            "detail": "El único número primo par"
          },
          {
            "label": "9",
            "correct": false,
            "detail": "3 × 3"
          },
          {
            "label": "17",
            "correct": true,
            "detail": "Solo divisible entre 1 y 17"
          },
          {
            "label": "1",
            "correct": false,
            "detail": "Por definición, el 1 no es primo"
          },
          {
            "label": "29",
            "correct": true,
            "detail": "Solo divisible entre 1 y 29"
          },
          {
            "label": "51",
            "correct": false,
            "detail": "3 × 17"
          },
          {
            "label": "21",
            "correct": false,
            "detail": "3 × 7"
          },
          {
            "label": "97",
            "correct": true,
            "detail": "El primo más grande menor de 100"
          },
          {
            "label": "57",
            "correct": false,
            "detail": "3 × 19 (el famoso 'primo de Grothendieck')"
          },
          {
            "label": "89",
            "correct": true,
            "detail": "Solo divisible entre 1 y 89"
          }
        ]
      },
      {
        "category": "Animales",
        "type": "boolean",
        "question": "¿Cuáles de estas son RAZAS DE PERRO?",
        "yesText": "SÍ ES RAZA DE PERRO",
        "noText": "NO ES DE PERRO",
        "options": [
          {
            "label": "Labrador",
            "correct": true,
            "detail": "Una de las razas más populares del mundo"
          },
          {
            "label": "Siamés",
            "correct": false,
            "detail": "Es una raza de gato"
          },
          {
            "label": "Beagle",
            "correct": true,
            "detail": "Como Snoopy"
          },
          {
            "label": "Persa",
            "correct": false,
            "detail": "Es una raza de gato de pelo largo"
          },
          {
            "label": "Caniche",
            "correct": true,
            "detail": "También llamado poodle"
          },
          {
            "label": "Maine Coon",
            "correct": false,
            "detail": "Es una de las razas de gato más grandes"
          },
          {
            "label": "Galgo español",
            "correct": true,
            "detail": "Uno de los perros más rápidos"
          },
          {
            "label": "Sphynx (Esfinge)",
            "correct": false,
            "detail": "Es un gato sin pelo"
          },
          {
            "label": "Dálmata",
            "correct": true,
            "detail": "Famosos por 101 dálmatas"
          },
          {
            "label": "Bulldog",
            "correct": true,
            "detail": "Hay bulldog inglés y francés"
          }
        ]
      },
      {
        "category": "Gastronomía",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre COMIDA son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "La paella valenciana tradicional lleva chorizo",
            "correct": false,
            "detail": "Lleva pollo, conejo, judía verde y garrofón; nunca chorizo"
          },
          {
            "label": "El 'wasabi' de muchos restaurantes es rábano picante teñido",
            "correct": true,
            "detail": "El wasabi auténtico es caro y escaso"
          },
          {
            "label": "La miel bien cerrada prácticamente no caduca",
            "correct": true,
            "detail": "Se ha encontrado miel comestible en tumbas egipcias"
          },
          {
            "label": "Los cacahuetes son frutos secos de árbol",
            "correct": false,
            "detail": "Son legumbres que crecen bajo tierra"
          },
          {
            "label": "El tomate llegó a Europa desde América",
            "correct": true,
            "detail": "Lo trajeron los españoles en el siglo XVI"
          },
          {
            "label": "Marco Polo trajo la pasta de China a Italia",
            "correct": false,
            "detail": "Es un mito: en Italia ya se comía pasta antes"
          },
          {
            "label": "El café es originario de Etiopía",
            "correct": true,
            "detail": "Según la leyenda, lo descubrió un pastor de cabras"
          },
          {
            "label": "'Sushi' significa 'pescado crudo' en japonés",
            "correct": false,
            "detail": "Se refiere al arroz avinagrado; el pescado crudo solo es 'sashimi'"
          },
          {
            "label": "El chocolate blanco se hace con manteca de cacao",
            "correct": true,
            "detail": "No lleva pasta de cacao, por eso es blanco"
          },
          {
            "label": "El kétchup se vendió como medicina en el siglo XIX",
            "correct": true,
            "detail": "En EE. UU., hacia 1830, en forma de píldoras"
          }
        ]
      },
      {
        "category": "Deportes",
        "type": "boolean",
        "question": "¿Cuáles de estos equipos han ganado alguna vez LA LIGA española de fútbol?",
        "yesText": "SÍ HA GANADO LIGA",
        "noText": "NUNCA HA GANADO",
        "options": [
          {
            "label": "Athletic Club",
            "correct": true,
            "detail": "8 Ligas, siempre con jugadores de la tierra"
          },
          {
            "label": "Deportivo de La Coruña",
            "correct": true,
            "detail": "En la temporada 1999-2000"
          },
          {
            "label": "Real Betis",
            "correct": true,
            "detail": "En la temporada 1934-35"
          },
          {
            "label": "Villarreal",
            "correct": false,
            "detail": "Su mayor título es la Europa League de 2021"
          },
          {
            "label": "Sevilla",
            "correct": true,
            "detail": "En la temporada 1945-46"
          },
          {
            "label": "Real Zaragoza",
            "correct": false,
            "detail": "Ganó Copas del Rey y una Recopa, pero nunca la Liga"
          },
          {
            "label": "Real Sociedad",
            "correct": true,
            "detail": "Dos seguidas: 1980-81 y 1981-82"
          },
          {
            "label": "Celta de Vigo",
            "correct": false,
            "detail": "Nunca ha ganado la Liga"
          },
          {
            "label": "Espanyol",
            "correct": false,
            "detail": "Nunca ha ganado la Liga"
          },
          {
            "label": "Valencia",
            "correct": true,
            "detail": "6 Ligas, la última en 2003-04"
          }
        ]
      },
      // --- 50 TARJETAS DIFÍCILES (29/11/2026) ---
      {
        "category": "🔥 Difícil · Geografía",
        "type": "open",
        "question": "¿Cuál es la capital de cada uno de estos países (¡ojo, no es la ciudad más famosa!)?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Myanmar (Birmania)",
            "answer": "Naipyidó",
            "detail": "Sustituyó a Rangún como capital en 2005"
          },
          {
            "label": "Kazajistán",
            "answer": "Astaná",
            "detail": "Se llamó Nur-Sultán entre 2019 y 2022"
          },
          {
            "label": "Nigeria",
            "answer": "Abuya",
            "detail": "Sustituyó a Lagos en 1991"
          },
          {
            "label": "Bolivia",
            "answer": "Sucre (constitucional) y La Paz (sede de gobierno)",
            "detail": "La Paz es la capital administrativa más alta del mundo"
          },
          {
            "label": "Sri Lanka",
            "answer": "Sri Jayawardenepura Kotte",
            "detail": "Colombo es la capital comercial"
          },
          {
            "label": "Tanzania",
            "answer": "Dodoma",
            "detail": "Dar es-Salam sigue siendo la ciudad más grande"
          },
          {
            "label": "Costa de Marfil",
            "answer": "Yamusukro",
            "detail": "Abiyán es el centro económico"
          },
          {
            "label": "Pakistán",
            "answer": "Islamabad",
            "detail": "Ciudad planificada en los años 60 (no es Karachi)"
          },
          {
            "label": "Belice",
            "answer": "Belmopán",
            "detail": "Se trasladó desde Belice City tras un huracán"
          },
          {
            "label": "Benín",
            "answer": "Porto Novo",
            "detail": "Cotonú es la sede de gobierno de facto"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Psicología",
        "type": "open",
        "question": "¿A qué tiene miedo quien sufre cada una de estas fobias?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Acrofobia",
            "answer": "A las alturas",
            "detail": "Del griego 'akros', lo más alto"
          },
          {
            "label": "Agorafobia",
            "answer": "A los espacios abiertos o sitios de los que es difícil escapar",
            "detail": "Del griego 'ágora', la plaza pública"
          },
          {
            "label": "Glosofobia",
            "answer": "A hablar en público",
            "detail": "Una de las fobias más comunes"
          },
          {
            "label": "Nictofobia",
            "answer": "A la oscuridad",
            "detail": "De 'nyx', noche"
          },
          {
            "label": "Tripofobia",
            "answer": "A los agujeros pequeños agrupados",
            "detail": "Como los de un panal o una flor de loto"
          },
          {
            "label": "Coulrofobia",
            "answer": "A los payasos",
            "detail": "Popularizada por el payaso de 'It'"
          },
          {
            "label": "Ofidiofobia",
            "answer": "A las serpientes",
            "detail": "De 'ophis', serpiente"
          },
          {
            "label": "Hematofobia",
            "answer": "A la sangre",
            "detail": "Puede provocar desmayos al verla"
          },
          {
            "label": "Nomofobia",
            "answer": "A quedarse sin el móvil",
            "detail": "Viene de 'no-mobile-phone phobia'"
          },
          {
            "label": "Hipopotomonstrosesquipedaliofobia",
            "answer": "A las palabras largas",
            "detail": "Irónicamente, es una de las palabras más largas"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Lengua",
        "type": "open",
        "question": "¿Cuál es el gentilicio de cada uno de estos lugares de España?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Alcalá de Henares",
            "answer": "Complutense",
            "detail": "Por su nombre romano, Complutum"
          },
          {
            "label": "Huelva",
            "answer": "Onubense",
            "detail": "Por la ciudad antigua de Onuba"
          },
          {
            "label": "Badajoz",
            "answer": "Pacense",
            "detail": "Por Pax Augusta"
          },
          {
            "label": "Lugo",
            "answer": "Lucense",
            "detail": "Por Lucus Augusti"
          },
          {
            "label": "Calatayud",
            "answer": "Bilbilitano",
            "detail": "Por la ciudad romana de Bílbilis"
          },
          {
            "label": "Huesca",
            "answer": "Oscense",
            "detail": "Por Osca, su nombre romano"
          },
          {
            "label": "Ávila",
            "answer": "Abulense",
            "detail": "Por su nombre antiguo, Abula"
          },
          {
            "label": "Elche",
            "answer": "Ilicitano",
            "detail": "Por Ilici, donde apareció la Dama de Elche"
          },
          {
            "label": "Guadalajara",
            "answer": "Alcarreño (o guadalajareño)",
            "detail": "Por la comarca de La Alcarria"
          },
          {
            "label": "Tarragona",
            "answer": "Tarraconense",
            "detail": "Por Tarraco, capital de la Hispania Citerior"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Química",
        "type": "open",
        "question": "¿Qué sustancia corresponde a cada fórmula química?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "NaCl",
            "answer": "Sal común (cloruro de sodio)",
            "detail": "La de cocina"
          },
          {
            "label": "H₂O₂",
            "answer": "Agua oxigenada (peróxido de hidrógeno)",
            "detail": "Se usa como desinfectante"
          },
          {
            "label": "NH₃",
            "answer": "Amoniaco",
            "detail": "Muy usado en productos de limpieza y fertilizantes"
          },
          {
            "label": "CH₄",
            "answer": "Metano",
            "detail": "El principal componente del gas natural"
          },
          {
            "label": "C₆H₁₂O₆",
            "answer": "Glucosa",
            "detail": "El azúcar que usan nuestras células como combustible"
          },
          {
            "label": "H₂SO₄",
            "answer": "Ácido sulfúrico",
            "detail": "El de las baterías de los coches"
          },
          {
            "label": "O₃",
            "answer": "Ozono",
            "detail": "La capa que nos protege de los rayos UV"
          },
          {
            "label": "CaCO₃",
            "answer": "Carbonato cálcico",
            "detail": "El componente de la caliza, el mármol y la tiza"
          },
          {
            "label": "NaHCO₃",
            "answer": "Bicarbonato sódico",
            "detail": "El de los bizcochos y la acidez de estómago"
          },
          {
            "label": "C₂H₅OH",
            "answer": "Etanol (alcohol etílico)",
            "detail": "El alcohol de las bebidas"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia",
        "type": "open",
        "question": "¿En qué guerra o conflicto tuvo lugar cada batalla?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Las Termópilas",
            "answer": "Guerras Médicas",
            "detail": "Leónidas y sus 300 espartanos contra los persas (480 a. C.)"
          },
          {
            "label": "Hastings",
            "answer": "Conquista normanda de Inglaterra",
            "detail": "Guillermo el Conquistador, 1066"
          },
          {
            "label": "Azincourt",
            "answer": "Guerra de los Cien Años",
            "detail": "Victoria inglesa gracias a sus arqueros (1415)"
          },
          {
            "label": "Lepanto",
            "answer": "Guerra de la Santa Liga contra el Imperio otomano",
            "detail": "1571, donde Cervantes resultó herido"
          },
          {
            "label": "Bailén",
            "answer": "Guerra de la Independencia española",
            "detail": "Primera gran derrota de un ejército napoleónico en campo abierto (1808)"
          },
          {
            "label": "Waterloo",
            "answer": "Guerras Napoleónicas",
            "detail": "La derrota final de Napoleón (1815)"
          },
          {
            "label": "Gettysburg",
            "answer": "Guerra de Secesión de EE. UU.",
            "detail": "1863, seguida del famoso discurso de Lincoln"
          },
          {
            "label": "Verdún",
            "answer": "Primera Guerra Mundial",
            "detail": "Una de las batallas más largas y sangrientas (1916)"
          },
          {
            "label": "Batalla del Ebro",
            "answer": "Guerra Civil española",
            "detail": "La más larga de la guerra (1938)"
          },
          {
            "label": "Stalingrado",
            "answer": "Segunda Guerra Mundial",
            "detail": "Punto de inflexión en el frente oriental (1942-1943)"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Ciencia",
        "type": "open",
        "question": "¿Quién descubrió, formuló o desarrolló cada uno de estos avances?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Ley de la gravitación universal",
            "answer": "Isaac Newton",
            "detail": "Publicada en 1687 en los Principia"
          },
          {
            "label": "Teoría de la evolución por selección natural",
            "answer": "Charles Darwin",
            "detail": "El origen de las especies (1859)"
          },
          {
            "label": "Tabla periódica de los elementos",
            "answer": "Dmitri Mendeléyev",
            "detail": "Dejó huecos para elementos aún no descubiertos (1869)"
          },
          {
            "label": "Leyes de la herencia genética",
            "answer": "Gregor Mendel",
            "detail": "Experimentando con guisantes"
          },
          {
            "label": "Vacuna contra la viruela",
            "answer": "Edward Jenner",
            "detail": "La primera vacuna de la historia (1796)"
          },
          {
            "label": "Estructura de doble hélice del ADN",
            "answer": "Watson y Crick (con datos de Rosalind Franklin)",
            "detail": "Publicada en 1953"
          },
          {
            "label": "Modelo heliocéntrico moderno",
            "answer": "Nicolás Copérnico",
            "detail": "El Sol en el centro, publicado en 1543"
          },
          {
            "label": "Rayos X",
            "answer": "Wilhelm Röntgen",
            "detail": "Primer Nobel de Física de la historia (1901)"
          },
          {
            "label": "Radiactividad",
            "answer": "Henri Becquerel (y el matrimonio Curie)",
            "detail": "Los tres compartieron el Nobel de Física de 1903"
          },
          {
            "label": "La neurona como unidad del sistema nervioso",
            "answer": "Santiago Ramón y Cajal",
            "detail": "Nobel de Medicina en 1906"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Música & Cine",
        "type": "open",
        "question": "¿Cuál es el nombre real de cada uno de estos artistas?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Freddie Mercury",
            "answer": "Farrokh Bulsara",
            "detail": "Nació en Zanzíbar en 1946"
          },
          {
            "label": "Lady Gaga",
            "answer": "Stefani Germanotta",
            "detail": "Su nombre artístico viene de la canción 'Radio Ga Ga'"
          },
          {
            "label": "Elton John",
            "answer": "Reginald Dwight",
            "detail": "Se cambió el nombre legalmente en 1972"
          },
          {
            "label": "Bruno Mars",
            "answer": "Peter Hernández",
            "detail": "Su padre le llamaba 'Bruno' de pequeño"
          },
          {
            "label": "Raphael",
            "answer": "Miguel Rafael Martos",
            "detail": "Nacido en Linares (Jaén)"
          },
          {
            "label": "Camarón de la Isla",
            "answer": "José Monje Cruz",
            "detail": "De San Fernando (Cádiz)"
          },
          {
            "label": "C. Tangana",
            "answer": "Antón Álvarez Alfaro",
            "detail": "También se hizo llamar 'Pucho'"
          },
          {
            "label": "Sting",
            "answer": "Gordon Sumner",
            "detail": "El apodo viene de un jersey a rayas que parecía una avispa"
          },
          {
            "label": "Bono",
            "answer": "Paul Hewson",
            "detail": "Líder de U2"
          },
          {
            "label": "Marilyn Monroe",
            "answer": "Norma Jeane Mortenson",
            "detail": "Más tarde bautizada como Norma Jeane Baker"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Arte",
        "type": "open",
        "question": "¿En qué museo (o lugar) se encuentra cada obra?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "La Gioconda",
            "answer": "Museo del Louvre (París)",
            "detail": "Detrás de un cristal blindado"
          },
          {
            "label": "Las Meninas",
            "answer": "Museo del Prado (Madrid)",
            "detail": "Velázquez, 1656"
          },
          {
            "label": "Guernica",
            "answer": "Museo Reina Sofía (Madrid)",
            "detail": "Llegó a España en 1981"
          },
          {
            "label": "La noche estrellada",
            "answer": "MoMA (Nueva York)",
            "detail": "Van Gogh la pintó desde el sanatorio"
          },
          {
            "label": "El nacimiento de Venus",
            "answer": "Galería Uffizi (Florencia)",
            "detail": "Botticelli, hacia 1485"
          },
          {
            "label": "La joven de la perla",
            "answer": "Mauritshuis (La Haya)",
            "detail": "Vermeer, hacia 1665"
          },
          {
            "label": "La ronda de noche",
            "answer": "Rijksmuseum (Ámsterdam)",
            "detail": "Rembrandt, 1642"
          },
          {
            "label": "El beso (Klimt)",
            "answer": "Palacio Belvedere (Viena)",
            "detail": "Con pan de oro auténtico"
          },
          {
            "label": "La última cena",
            "answer": "Santa Maria delle Grazie (Milán)",
            "detail": "Pintada en la pared del refectorio del convento"
          },
          {
            "label": "La persistencia de la memoria",
            "answer": "MoMA (Nueva York)",
            "detail": "Los relojes blandos de Dalí"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Literatura",
        "type": "open",
        "question": "¿En qué obra literaria aparece cada personaje?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Rodión Raskólnikov",
            "answer": "Crimen y castigo (Dostoievski)",
            "detail": "El estudiante que comete un asesinato en San Petersburgo"
          },
          {
            "label": "Aureliano Buendía",
            "answer": "Cien años de soledad (García Márquez)",
            "detail": "El coronel que promovió 32 levantamientos armados"
          },
          {
            "label": "Jean Valjean",
            "answer": "Los miserables (Victor Hugo)",
            "detail": "Encarcelado por robar una barra de pan"
          },
          {
            "label": "Holden Caulfield",
            "answer": "El guardián entre el centeno (Salinger)",
            "detail": "El adolescente que deambula por Nueva York"
          },
          {
            "label": "Ana Ozores",
            "answer": "La Regenta (Clarín)",
            "detail": "Ambientada en Vetusta, trasunto de Oviedo"
          },
          {
            "label": "Gregorio Samsa",
            "answer": "La metamorfosis (Kafka)",
            "detail": "Despierta convertido en un insecto"
          },
          {
            "label": "Capitán Ahab",
            "answer": "Moby Dick (Melville)",
            "detail": "Obsesionado con la ballena blanca"
          },
          {
            "label": "Winston Smith",
            "answer": "1984 (Orwell)",
            "detail": "Vive vigilado por el Gran Hermano"
          },
          {
            "label": "Segismundo",
            "answer": "La vida es sueño (Calderón)",
            "detail": "El príncipe encerrado en una torre"
          },
          {
            "label": "Pip",
            "answer": "Grandes esperanzas (Dickens)",
            "detail": "El huérfano con un benefactor misterioso"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "open",
        "question": "¿Cuál es el río más largo de cada país o continente?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "África",
            "answer": "Nilo",
            "detail": "Unos 6.650 km"
          },
          {
            "label": "América",
            "answer": "Amazonas",
            "detail": "El más caudaloso del mundo, y para muchos también el más largo"
          },
          {
            "label": "Europa",
            "answer": "Volga",
            "detail": "Unos 3.500 km, íntegramente en Rusia"
          },
          {
            "label": "Asia",
            "answer": "Yangtsé (río Azul)",
            "detail": "Unos 6.300 km, en China"
          },
          {
            "label": "Australia",
            "answer": "Murray",
            "detail": "Unos 2.500 km"
          },
          {
            "label": "Estados Unidos",
            "answer": "Misuri",
            "detail": "Seguido muy de cerca por el Misisipi, del que es afluente"
          },
          {
            "label": "Francia",
            "answer": "Loira",
            "detail": "Famoso por sus castillos"
          },
          {
            "label": "Reino Unido",
            "answer": "Severn",
            "detail": "Más largo que el Támesis"
          },
          {
            "label": "Italia",
            "answer": "Po",
            "detail": "Atraviesa la llanura Padana"
          },
          {
            "label": "Portugal (íntegramente portugués)",
            "answer": "Mondego",
            "detail": "El Tajo es más largo, pero nace en España"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Deportes",
        "type": "open",
        "question": "¿A qué deporte pertenece cada uno de estos términos?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Eagle",
            "answer": "Golf",
            "detail": "Dos golpes por debajo del par"
          },
          {
            "label": "Ippon",
            "answer": "Judo",
            "detail": "La puntuación máxima, gana el combate"
          },
          {
            "label": "Touchdown",
            "answer": "Fútbol americano",
            "detail": "Vale 6 puntos"
          },
          {
            "label": "Chukker",
            "answer": "Polo",
            "detail": "Cada periodo de juego, de unos 7 minutos"
          },
          {
            "label": "Ensayo (try)",
            "answer": "Rugby",
            "detail": "Apoyar el balón tras la línea de marca"
          },
          {
            "label": "Alley-oop",
            "answer": "Baloncesto",
            "detail": "Pase en el aire que un compañero machaca"
          },
          {
            "label": "Telemark",
            "answer": "Saltos de esquí",
            "detail": "La forma correcta de aterrizar, con una pierna adelantada"
          },
          {
            "label": "Love",
            "answer": "Tenis",
            "detail": "Significa cero en el marcador"
          },
          {
            "label": "Fianchetto",
            "answer": "Ajedrez",
            "detail": "Desarrollar el alfil en la diagonal larga"
          },
          {
            "label": "Ollie",
            "answer": "Skateboarding",
            "detail": "El salto básico sin agarrar la tabla"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "open",
        "question": "¿Qué país (o países) tiene esto en su bandera?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Un cedro",
            "answer": "Líbano",
            "detail": "El cedro del Líbano es su símbolo nacional"
          },
          {
            "label": "Un dragón rojo",
            "answer": "Gales",
            "detail": "Y Bután tiene uno blanco"
          },
          {
            "label": "Un fusil AK-47",
            "answer": "Mozambique",
            "detail": "Junto a una azada y un libro"
          },
          {
            "label": "Un águila devorando una serpiente",
            "answer": "México",
            "detail": "Según la leyenda de la fundación de Tenochtitlan"
          },
          {
            "label": "Una estrella de David",
            "answer": "Israel",
            "detail": "Azul sobre fondo blanco"
          },
          {
            "label": "Un sol con cara (Sol de Mayo)",
            "answer": "Argentina y Uruguay",
            "detail": "Símbolo de la independencia"
          },
          {
            "label": "Una rueda azul de 24 radios",
            "answer": "India",
            "detail": "La chakra de Ashoka"
          },
          {
            "label": "El mapa del propio país",
            "answer": "Chipre (y Kosovo)",
            "detail": "Muy pocas banderas lo hacen"
          },
          {
            "label": "Un templo",
            "answer": "Camboya",
            "detail": "Aparece Angkor Wat"
          },
          {
            "label": "La Union Jack y la Cruz del Sur",
            "answer": "Australia y Nueva Zelanda",
            "detail": "Australia añade una gran estrella de siete puntas"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Cultura General",
        "type": "open",
        "question": "¿Cuántos hay de cada cosa?",
        "instruction": "💡 Di el número exacto en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Huesos en el cuerpo de un adulto",
            "answer": "206",
            "detail": "Un recién nacido tiene unos 300 que luego se fusionan"
          },
          {
            "label": "Teclas de un piano estándar",
            "answer": "88",
            "detail": "52 blancas y 36 negras"
          },
          {
            "label": "Casillas de un tablero de ajedrez",
            "answer": "64",
            "detail": "8 × 8"
          },
          {
            "label": "Cartas de una baraja española",
            "answer": "40 (o 48 con ochos y nueves)",
            "detail": "Cuatro palos: oros, copas, espadas y bastos"
          },
          {
            "label": "Dientes de un adulto",
            "answer": "32",
            "detail": "Contando las cuatro muelas del juicio"
          },
          {
            "label": "Cromosomas de una célula humana",
            "answer": "46",
            "detail": "23 pares"
          },
          {
            "label": "Provincias de España",
            "answer": "50",
            "detail": "Más las ciudades autónomas de Ceuta y Melilla"
          },
          {
            "label": "Países de la Unión Europea",
            "answer": "27",
            "detail": "Tras la salida del Reino Unido en 2020"
          },
          {
            "label": "Cuerdas de una guitarra española",
            "answer": "6",
            "detail": "Mi, si, sol, re, la, mi"
          },
          {
            "label": "Minutos en un día",
            "answer": "1.440",
            "detail": "24 × 60"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Cine",
        "type": "open",
        "question": "¿Quién dirigió cada una de estas películas?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Psicosis",
            "answer": "Alfred Hitchcock",
            "detail": "La famosa escena de la ducha (1960)"
          },
          {
            "label": "El Padrino",
            "answer": "Francis Ford Coppola",
            "detail": "1972, con Marlon Brando"
          },
          {
            "label": "Tiburón",
            "answer": "Steven Spielberg",
            "detail": "1975, considerado el primer 'blockbuster'"
          },
          {
            "label": "2001: Una odisea del espacio",
            "answer": "Stanley Kubrick",
            "detail": "1968, con el ordenador HAL 9000"
          },
          {
            "label": "Taxi Driver",
            "answer": "Martin Scorsese",
            "detail": "'¿Hablas conmigo?' (1976)"
          },
          {
            "label": "Amélie",
            "answer": "Jean-Pierre Jeunet",
            "detail": "Ambientada en Montmartre (2001)"
          },
          {
            "label": "Los otros",
            "answer": "Alejandro Amenábar",
            "detail": "Con Nicole Kidman (2001)"
          },
          {
            "label": "Roma",
            "answer": "Alfonso Cuarón",
            "detail": "Rodada en blanco y negro (2018)"
          },
          {
            "label": "El club de la lucha",
            "answer": "David Fincher",
            "detail": "'La primera regla del club de la lucha...' (1999)"
          },
          {
            "label": "Ciudadano Kane",
            "answer": "Orson Welles",
            "detail": "Considerada a menudo la mejor película de la historia (1941)"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Mitología",
        "type": "open",
        "question": "¿De qué era dios o diosa cada una de estas divinidades?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Ra (egipcio)",
            "answer": "Del Sol",
            "detail": "Viajaba cada noche en una barca por el inframundo"
          },
          {
            "label": "Anubis (egipcio)",
            "answer": "De los muertos y el embalsamamiento",
            "detail": "Con cabeza de chacal"
          },
          {
            "label": "Thor (nórdico)",
            "answer": "Del trueno",
            "detail": "Con su martillo Mjölnir"
          },
          {
            "label": "Odín (nórdico)",
            "answer": "Padre de los dioses: sabiduría y guerra",
            "detail": "Sacrificó un ojo a cambio de sabiduría"
          },
          {
            "label": "Freyja (nórdica)",
            "answer": "Del amor y la fertilidad",
            "detail": "Viajaba en un carro tirado por gatos"
          },
          {
            "label": "Hefesto (griego)",
            "answer": "Del fuego y la forja",
            "detail": "El herrero de los dioses; en Roma, Vulcano"
          },
          {
            "label": "Deméter (griega)",
            "answer": "De la agricultura y las cosechas",
            "detail": "En Roma, Ceres (de ahí 'cereal')"
          },
          {
            "label": "Jano (romano)",
            "answer": "De las puertas y los comienzos",
            "detail": "Con dos caras; de él viene 'enero'"
          },
          {
            "label": "Baco (romano)",
            "answer": "Del vino y las fiestas",
            "detail": "En Grecia, Dioniso"
          },
          {
            "label": "Quetzalcóatl (azteca)",
            "answer": "La serpiente emplumada: viento y sabiduría",
            "detail": "Una de las grandes deidades mesoamericanas"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Negocios",
        "type": "open",
        "question": "¿Qué empresa fundó (o cofundó) cada una de estas personas?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Amancio Ortega",
            "answer": "Inditex (Zara)",
            "detail": "Abrió la primera tienda Zara en A Coruña en 1975"
          },
          {
            "label": "Jeff Bezos",
            "answer": "Amazon",
            "detail": "Empezó vendiendo libros desde un garaje (1994)"
          },
          {
            "label": "Bill Gates",
            "answer": "Microsoft",
            "detail": "Con Paul Allen, en 1975"
          },
          {
            "label": "Larry Page",
            "answer": "Google",
            "detail": "Con Sergey Brin, en 1998"
          },
          {
            "label": "Reed Hastings",
            "answer": "Netflix",
            "detail": "Empezó alquilando DVD por correo (1997)"
          },
          {
            "label": "Ingvar Kamprad",
            "answer": "IKEA",
            "detail": "El nombre viene de sus iniciales y su granja y pueblo natal"
          },
          {
            "label": "Phil Knight",
            "answer": "Nike",
            "detail": "Empezó revendiendo zapatillas japonesas"
          },
          {
            "label": "Jack Ma",
            "answer": "Alibaba",
            "detail": "Fundada en su piso de Hangzhou en 1999"
          },
          {
            "label": "Enzo Ferrari",
            "answer": "Ferrari",
            "detail": "Antes fue piloto de Alfa Romeo"
          },
          {
            "label": "Daniel Ek",
            "answer": "Spotify",
            "detail": "Fundada en Estocolmo en 2006"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Matemáticas",
        "type": "open",
        "question": "¿A cuánto equivale cada una de estas unidades en el sistema métrico?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "1 milla",
            "answer": "1,609 km",
            "detail": "La milla terrestre"
          },
          {
            "label": "1 pulgada",
            "answer": "2,54 cm",
            "detail": "La de las pantallas de televisión"
          },
          {
            "label": "1 pie",
            "answer": "30,48 cm",
            "detail": "12 pulgadas"
          },
          {
            "label": "1 yarda",
            "answer": "91,44 cm",
            "detail": "3 pies"
          },
          {
            "label": "1 libra (peso)",
            "answer": "Unos 454 g",
            "detail": "16 onzas"
          },
          {
            "label": "1 onza",
            "answer": "Unos 28,35 g",
            "detail": "Típica de los guantes de boxeo"
          },
          {
            "label": "1 galón (EE. UU.)",
            "answer": "Unos 3,785 litros",
            "detail": "El británico es mayor: unos 4,546 litros"
          },
          {
            "label": "1 nudo",
            "answer": "1,852 km/h",
            "detail": "Una milla náutica por hora"
          },
          {
            "label": "1 hectárea",
            "answer": "10.000 m²",
            "detail": "Más o menos un campo de fútbol y medio"
          },
          {
            "label": "1 año luz",
            "answer": "Unos 9,46 billones de km",
            "detail": "Es una distancia, no un tiempo"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía de España",
        "type": "open",
        "question": "¿En qué provincia nace cada uno de estos ríos?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Ebro",
            "answer": "Cantabria",
            "detail": "En Fontibre, cerca de Reinosa"
          },
          {
            "label": "Tajo",
            "answer": "Teruel",
            "detail": "En los Montes Universales (Frías de Albarracín)"
          },
          {
            "label": "Duero",
            "answer": "Soria",
            "detail": "En los Picos de Urbión"
          },
          {
            "label": "Guadalquivir",
            "answer": "Jaén",
            "detail": "En la Sierra de Cazorla"
          },
          {
            "label": "Guadiana",
            "answer": "Ciudad Real (Lagunas de Ruidera)",
            "detail": "Famoso por 'desaparecer' bajo tierra y reaparecer en los Ojos del Guadiana"
          },
          {
            "label": "Júcar",
            "answer": "Cuenca",
            "detail": "En la Serranía de Cuenca, cerca de Tragacete"
          },
          {
            "label": "Miño",
            "answer": "Lugo",
            "detail": "En la sierra de Meira"
          },
          {
            "label": "Segura",
            "answer": "Jaén",
            "detail": "En Santiago-Pontones, aunque desemboca en Alicante"
          },
          {
            "label": "Genil",
            "answer": "Granada",
            "detail": "En Sierra Nevada; es el principal afluente del Guadalquivir"
          },
          {
            "label": "Turia",
            "answer": "Teruel",
            "detail": "Allí se le llama Guadalaviar"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Espacio",
        "type": "open",
        "question": "¿Quién o qué logró cada uno de estos hitos espaciales?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Primer ser humano en el espacio",
            "answer": "Yuri Gagarin",
            "detail": "12 de abril de 1961"
          },
          {
            "label": "Primera mujer en el espacio",
            "answer": "Valentina Tereshkova",
            "detail": "16 de junio de 1963"
          },
          {
            "label": "Primer satélite artificial",
            "answer": "Sputnik 1",
            "detail": "Lanzado por la URSS en 1957"
          },
          {
            "label": "Primer ser vivo en orbitar la Tierra",
            "answer": "La perra Laika",
            "detail": "A bordo del Sputnik 2, en 1957"
          },
          {
            "label": "Segundo hombre en pisar la Luna",
            "answer": "Buzz Aldrin",
            "detail": "Bajó unos 19 minutos después de Armstrong"
          },
          {
            "label": "Primer astronauta español",
            "answer": "Pedro Duque",
            "detail": "Viajó en el transbordador Discovery en 1998"
          },
          {
            "label": "Primera mujer en caminar por el espacio",
            "answer": "Svetlana Savítskaya",
            "detail": "En 1984"
          },
          {
            "label": "Primer turista espacial",
            "answer": "Dennis Tito",
            "detail": "Pagó unos 20 millones de dólares en 2001"
          },
          {
            "label": "Primera sonda en salir de la heliosfera",
            "answer": "Voyager 1",
            "detail": "Lo logró en 2012, 35 años después de su lanzamiento"
          },
          {
            "label": "Telescopio espacial lanzado en diciembre de 2021",
            "answer": "James Webb",
            "detail": "Observa en infrarrojo desde el punto L2"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia de España",
        "type": "open",
        "question": "¿Con qué apodo pasó a la historia cada monarca?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Felipe I de Castilla",
            "answer": "El Hermoso",
            "detail": "Esposo de Juana I"
          },
          {
            "label": "Juana I de Castilla",
            "answer": "La Loca",
            "detail": "Madre de Carlos I"
          },
          {
            "label": "Carlos II",
            "answer": "El Hechizado",
            "detail": "El último Austria, murió sin descendencia"
          },
          {
            "label": "Felipe IV",
            "answer": "El Rey Planeta (o el Grande)",
            "detail": "El rey de Velázquez"
          },
          {
            "label": "Alfonso X de Castilla",
            "answer": "El Sabio",
            "detail": "Impulsó la Escuela de Traductores de Toledo"
          },
          {
            "label": "Fernando VII",
            "answer": "El Deseado (y luego 'el Rey Felón')",
            "detail": "Abolió la Constitución de Cádiz"
          },
          {
            "label": "Carlos III",
            "answer": "El mejor alcalde de Madrid",
            "detail": "Puerta de Alcalá, el Prado..."
          },
          {
            "label": "Pedro I de Castilla",
            "answer": "El Cruel (o el Justiciero)",
            "detail": "Según quién lo contara"
          },
          {
            "label": "Enrique IV de Castilla",
            "answer": "El Impotente",
            "detail": "Hermano de Isabel la Católica"
          },
          {
            "label": "Isabel II",
            "answer": "La de los tristes destinos",
            "detail": "Destronada por la revolución de 1868"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Deportes",
        "type": "open",
        "question": "¿Quién ganó el Balón de Oro masculino en cada año?",
        "instruction": "💡 Di el jugador en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "1960",
            "answer": "Luis Suárez Miramontes",
            "detail": "Fue el único español hasta Rodri"
          },
          {
            "label": "1998",
            "answer": "Zinedine Zidane",
            "detail": "Tras ganar el Mundial con Francia"
          },
          {
            "label": "2000",
            "answer": "Luís Figo",
            "detail": "El año de su polémico fichaje por el Real Madrid"
          },
          {
            "label": "2001",
            "answer": "Michael Owen",
            "detail": "Jugaba en el Liverpool"
          },
          {
            "label": "2003",
            "answer": "Pavel Nedvěd",
            "detail": "Centrocampista checo de la Juventus"
          },
          {
            "label": "2006",
            "answer": "Fabio Cannavaro",
            "detail": "Defensa, campeón del mundo con Italia"
          },
          {
            "label": "2007",
            "answer": "Kaká",
            "detail": "El último antes del dominio Messi-Cristiano"
          },
          {
            "label": "2018",
            "answer": "Luka Modrić",
            "detail": "Rompió la racha de Messi y Cristiano"
          },
          {
            "label": "2022",
            "answer": "Karim Benzema",
            "detail": "Tras ganar la Champions con el Madrid"
          },
          {
            "label": "2024",
            "answer": "Rodri",
            "detail": "Campeón de la Eurocopa con España"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia & Geografía",
        "type": "open",
        "question": "¿Cómo se llamaba antes cada uno de estos países o ciudades?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Sri Lanka",
            "answer": "Ceilán",
            "detail": "Famosa por su té"
          },
          {
            "label": "Tailandia",
            "answer": "Siam",
            "detail": "De ahí los gatos siameses"
          },
          {
            "label": "Irán",
            "answer": "Persia",
            "detail": "Cambió de nombre internacionalmente en 1935"
          },
          {
            "label": "Estambul",
            "answer": "Constantinopla (y antes Bizancio)",
            "detail": "Capital del Imperio bizantino y luego del otomano"
          },
          {
            "label": "Zimbabue",
            "answer": "Rodesia",
            "detail": "Por el colonizador Cecil Rhodes"
          },
          {
            "label": "Ghana",
            "answer": "Costa de Oro",
            "detail": "Primera colonia africana subsahariana en independizarse (1957)"
          },
          {
            "label": "República Democrática del Congo",
            "answer": "Zaire",
            "detail": "Entre 1971 y 1997"
          },
          {
            "label": "Tokio",
            "answer": "Edo",
            "detail": "Cambió de nombre en 1868"
          },
          {
            "label": "Nueva York",
            "answer": "Nueva Ámsterdam",
            "detail": "Fue colonia neerlandesa"
          },
          {
            "label": "Burkina Faso",
            "answer": "Alto Volta",
            "detail": "Cambió de nombre en 1984"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Lengua",
        "type": "open",
        "question": "¿Qué significa cada una de estas expresiones latinas?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": "Carpe diem",
            "answer": "Aprovecha el día",
            "detail": "Del poeta Horacio"
          },
          {
            "label": "Alea iacta est",
            "answer": "La suerte está echada",
            "detail": "Julio César al cruzar el Rubicón"
          },
          {
            "label": "Veni, vidi, vici",
            "answer": "Llegué, vi, vencí",
            "detail": "Julio César, tras una victoria relámpago"
          },
          {
            "label": "In vino veritas",
            "answer": "En el vino está la verdad",
            "detail": "El alcohol suelta la lengua"
          },
          {
            "label": "Mens sana in corpore sano",
            "answer": "Mente sana en cuerpo sano",
            "detail": "Del poeta Juvenal"
          },
          {
            "label": "Quid pro quo",
            "answer": "Algo a cambio de algo",
            "detail": "Un intercambio de favores"
          },
          {
            "label": "Statu quo",
            "answer": "El estado actual de las cosas",
            "detail": "Mantener la situación como está"
          },
          {
            "label": "Sine die",
            "answer": "Sin fecha fijada",
            "detail": "Aplazado indefinidamente"
          },
          {
            "label": "Ad hoc",
            "answer": "Para esto, para un fin concreto",
            "detail": "Hecho a medida"
          },
          {
            "label": "Tempus fugit",
            "answer": "El tiempo huye (vuela)",
            "detail": "Típico de los relojes de sol"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Tradiciones",
        "type": "open",
        "question": "¿Qué aniversario de boda se celebra con cada nombre?",
        "instruction": "💡 Di los años en voz alta y levanta la tapa (según la tradición más extendida).",
        "options": [
          {
            "label": "Bodas de papel",
            "answer": "1 año",
            "detail": "Lo frágil del primer año"
          },
          {
            "label": "Bodas de madera",
            "answer": "5 años",
            "detail": "La relación empieza a echar raíces"
          },
          {
            "label": "Bodas de cristal",
            "answer": "15 años",
            "detail": "Transparencia en la pareja"
          },
          {
            "label": "Bodas de porcelana",
            "answer": "20 años",
            "detail": "Bonita pero delicada"
          },
          {
            "label": "Bodas de plata",
            "answer": "25 años",
            "detail": "Un cuarto de siglo"
          },
          {
            "label": "Bodas de perla",
            "answer": "30 años",
            "detail": "Como la perla, se forma con los años"
          },
          {
            "label": "Bodas de rubí",
            "answer": "40 años",
            "detail": "El rojo de la pasión que perdura"
          },
          {
            "label": "Bodas de oro",
            "answer": "50 años",
            "detail": "Medio siglo juntos"
          },
          {
            "label": "Bodas de diamante",
            "answer": "60 años",
            "detail": "En algunas tradiciones se celebran a los 75"
          },
          {
            "label": "Bodas de platino",
            "answer": "65 años",
            "detail": "Algunas listas las sitúan en los 70"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Tecnología",
        "type": "open",
        "question": "¿A qué país o territorio pertenece cada dominio de internet?",
        "instruction": "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar.",
        "options": [
          {
            "label": ".de",
            "answer": "Alemania",
            "detail": "Por 'Deutschland'"
          },
          {
            "label": ".ch",
            "answer": "Suiza",
            "detail": "Por 'Confoederatio Helvetica'"
          },
          {
            "label": ".at",
            "answer": "Austria",
            "detail": "Ojo: no es Argentina, que usa .ar"
          },
          {
            "label": ".za",
            "answer": "Sudáfrica",
            "detail": "Por 'Zuid-Afrika' en neerlandés"
          },
          {
            "label": ".tv",
            "answer": "Tuvalu",
            "detail": "Ganan mucho dinero vendiéndolo a canales de televisión"
          },
          {
            "label": ".io",
            "answer": "Territorio Británico del Océano Índico",
            "detail": "Muy popular entre empresas tecnológicas"
          },
          {
            "label": ".ai",
            "answer": "Anguila",
            "detail": "Un pequeño territorio caribeño que se ha forrado con la IA"
          },
          {
            "label": ".me",
            "answer": "Montenegro",
            "detail": "Muy usado para webs personales"
          },
          {
            "label": ".ly",
            "answer": "Libia",
            "detail": "Usado por acortadores como bit.ly"
          },
          {
            "label": ".co",
            "answer": "Colombia",
            "detail": "Muy usado como alternativa a .com"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estos países tienen MÁS DE UN HUSO HORARIO?",
        "yesText": "SÍ, VARIOS HUSOS",
        "noText": "NO, SOLO UNO",
        "options": [
          {
            "label": "Francia",
            "correct": true,
            "detail": "Con sus territorios de ultramar tiene 12, el récord mundial"
          },
          {
            "label": "China",
            "correct": false,
            "detail": "Pese a su tamaño, usa una sola hora oficial"
          },
          {
            "label": "España",
            "correct": true,
            "detail": "Canarias va una hora por detrás"
          },
          {
            "label": "India",
            "correct": false,
            "detail": "Una sola hora, con desfase de media hora (UTC+5:30)"
          },
          {
            "label": "Brasil",
            "correct": true,
            "detail": "Tiene 4 husos horarios"
          },
          {
            "label": "Argentina",
            "correct": false,
            "detail": "Usa una sola hora en todo el país"
          },
          {
            "label": "México",
            "correct": true,
            "detail": "Tiene 4 husos horarios"
          },
          {
            "label": "Japón",
            "correct": false,
            "detail": "Una sola hora para todo el país"
          },
          {
            "label": "Australia",
            "correct": true,
            "detail": "Con husos de media hora incluidos"
          },
          {
            "label": "Rusia",
            "correct": true,
            "detail": "Tiene 11 husos horarios"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estas ciudades están en el HEMISFERIO SUR?",
        "yesText": "SÍ, HEMISFERIO SUR",
        "noText": "NO, HEMISFERIO NORTE",
        "options": [
          {
            "label": "Lima",
            "correct": true,
            "detail": "A unos 12° sur"
          },
          {
            "label": "Bogotá",
            "correct": false,
            "detail": "A unos 4,7° norte"
          },
          {
            "label": "Quito",
            "correct": true,
            "detail": "Por muy poco: a unos 0,2° sur del ecuador"
          },
          {
            "label": "Nairobi",
            "correct": true,
            "detail": "A unos 1,3° sur"
          },
          {
            "label": "Singapur",
            "correct": false,
            "detail": "A unos 1,3° norte"
          },
          {
            "label": "Yakarta",
            "correct": true,
            "detail": "A unos 6° sur"
          },
          {
            "label": "Kampala",
            "correct": false,
            "detail": "A unos 0,3° norte"
          },
          {
            "label": "Luanda",
            "correct": true,
            "detail": "A unos 8,8° sur"
          },
          {
            "label": "Caracas",
            "correct": false,
            "detail": "A unos 10,5° norte"
          },
          {
            "label": "Libreville",
            "correct": false,
            "detail": "A unos 0,4° norte, justo encima del ecuador"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Literatura",
        "type": "boolean",
        "question": "¿Cuáles de estos escritores ganaron el PREMIO NOBEL DE LITERATURA?",
        "yesText": "SÍ GANÓ EL NOBEL",
        "noText": "NUNCA LO GANÓ",
        "options": [
          {
            "label": "Mario Vargas Llosa",
            "correct": true,
            "detail": "En 2010"
          },
          {
            "label": "Jorge Luis Borges",
            "correct": false,
            "detail": "Uno de los grandes olvidados del Nobel"
          },
          {
            "label": "Gabriela Mistral",
            "correct": true,
            "detail": "En 1945, la primera persona latinoamericana en ganarlo"
          },
          {
            "label": "Camilo José Cela",
            "correct": true,
            "detail": "En 1989"
          },
          {
            "label": "Juan Ramón Jiménez",
            "correct": true,
            "detail": "En 1956, autor de Platero y yo"
          },
          {
            "label": "Miguel Delibes",
            "correct": false,
            "detail": "Ganó el Cervantes, pero nunca el Nobel"
          },
          {
            "label": "Julio Cortázar",
            "correct": false,
            "detail": "Nunca lo ganó"
          },
          {
            "label": "Bob Dylan",
            "correct": true,
            "detail": "En 2016, por sus letras"
          },
          {
            "label": "Haruki Murakami",
            "correct": false,
            "detail": "Es candidato habitual en las quinielas, pero no lo ha ganado"
          },
          {
            "label": "León Tolstói",
            "correct": false,
            "detail": "Estuvo nominado varias veces, pero nunca lo ganó"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Política",
        "type": "boolean",
        "question": "¿Cuáles de estos países son MONARQUÍAS actualmente?",
        "yesText": "SÍ ES MONARQUÍA",
        "noText": "NO ES MONARQUÍA",
        "options": [
          {
            "label": "Suecia",
            "correct": true,
            "detail": "Monarquía parlamentaria"
          },
          {
            "label": "Japón",
            "correct": true,
            "detail": "La monarquía hereditaria más antigua del mundo"
          },
          {
            "label": "Tailandia",
            "correct": true,
            "detail": "Monarquía constitucional"
          },
          {
            "label": "Grecia",
            "correct": false,
            "detail": "Abolió la monarquía en 1974"
          },
          {
            "label": "Italia",
            "correct": false,
            "detail": "República desde el referéndum de 1946"
          },
          {
            "label": "Bután",
            "correct": true,
            "detail": "El 'Reino del Dragón del Trueno'"
          },
          {
            "label": "Nepal",
            "correct": false,
            "detail": "Abolió la monarquía en 2008"
          },
          {
            "label": "Portugal",
            "correct": false,
            "detail": "República desde 1910"
          },
          {
            "label": "Canadá",
            "correct": true,
            "detail": "Su jefe de Estado es el rey Carlos III"
          },
          {
            "label": "Irán",
            "correct": false,
            "detail": "El sha fue derrocado en 1979"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Ciencia",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones CIENTÍFICAS son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "En la cima del Everest el agua hierve a 100 °C",
            "correct": false,
            "detail": "Hierve a unos 70 °C por la menor presión"
          },
          {
            "label": "Los diamantes están hechos de carbono",
            "correct": true,
            "detail": "Como el grafito de los lápices"
          },
          {
            "label": "El vidrio es un líquido que fluye muy lentamente",
            "correct": false,
            "detail": "Es un mito: es un sólido amorfo"
          },
          {
            "label": "Un rayo puede caer dos veces en el mismo sitio",
            "correct": true,
            "detail": "El Empire State recibe unos 20 al año"
          },
          {
            "label": "La Gran Muralla china se ve a simple vista desde la Luna",
            "correct": false,
            "detail": "Ni siquiera se distingue bien desde la órbita baja"
          },
          {
            "label": "El cero absoluto está a -273,15 °C",
            "correct": true,
            "detail": "Equivale a 0 kelvin"
          },
          {
            "label": "El sonido viaja más rápido en el agua que en el aire",
            "correct": true,
            "detail": "Unas 4 veces más rápido"
          },
          {
            "label": "La sangre de las venas es azul",
            "correct": false,
            "detail": "Siempre es roja, más oscura sin oxígeno"
          },
          {
            "label": "Los humanos solo usamos el 10 % del cerebro",
            "correct": false,
            "detail": "Es un mito: usamos todas sus partes"
          },
          {
            "label": "La luz blanca contiene todos los colores",
            "correct": true,
            "detail": "Lo demostró Newton con un prisma"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Deportes",
        "type": "boolean",
        "question": "¿Cuáles de estos países han ORGANIZADO un Mundial de fútbol masculino?",
        "yesText": "SÍ LO HA ORGANIZADO",
        "noText": "NUNCA LO HA ORGANIZADO",
        "options": [
          {
            "label": "Suecia",
            "correct": true,
            "detail": "En 1958, el primero que ganó Brasil"
          },
          {
            "label": "Suiza",
            "correct": true,
            "detail": "En 1954"
          },
          {
            "label": "Chile",
            "correct": true,
            "detail": "En 1962"
          },
          {
            "label": "Portugal",
            "correct": false,
            "detail": "Aún no; será coanfitrión en 2030"
          },
          {
            "label": "Países Bajos",
            "correct": false,
            "detail": "Nunca lo ha organizado"
          },
          {
            "label": "Australia",
            "correct": false,
            "detail": "Organizó el Mundial femenino de 2023, pero nunca el masculino"
          },
          {
            "label": "Catar",
            "correct": true,
            "detail": "En 2022"
          },
          {
            "label": "Colombia",
            "correct": false,
            "detail": "Iba a organizar el de 1986, pero renunció"
          },
          {
            "label": "Bélgica",
            "correct": false,
            "detail": "Solo coorganizó la Eurocopa 2000"
          },
          {
            "label": "Uruguay",
            "correct": true,
            "detail": "El primer Mundial de la historia, en 1930"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Arte",
        "type": "boolean",
        "question": "¿Cuáles de estos cuadros pintó FRANCISCO DE GOYA?",
        "yesText": "SÍ ES DE GOYA",
        "noText": "NO ES DE GOYA",
        "options": [
          {
            "label": "El 3 de mayo en Madrid (Los fusilamientos)",
            "correct": true,
            "detail": "1814"
          },
          {
            "label": "Saturno devorando a su hijo",
            "correct": true,
            "detail": "Una de sus Pinturas Negras"
          },
          {
            "label": "La maja desnuda",
            "correct": true,
            "detail": "Hacia 1797-1800"
          },
          {
            "label": "La rendición de Breda",
            "correct": false,
            "detail": "Es de Velázquez"
          },
          {
            "label": "El entierro del conde de Orgaz",
            "correct": false,
            "detail": "Es de El Greco"
          },
          {
            "label": "La familia de Carlos IV",
            "correct": true,
            "detail": "En el Prado (1800)"
          },
          {
            "label": "El quitasol",
            "correct": true,
            "detail": "Un cartón para tapiz (1777)"
          },
          {
            "label": "Las hilanderas",
            "correct": false,
            "detail": "Es de Velázquez"
          },
          {
            "label": "El perro semihundido",
            "correct": true,
            "detail": "Otra de sus Pinturas Negras"
          },
          {
            "label": "El carro de heno",
            "correct": false,
            "detail": "Es de El Bosco"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Química",
        "type": "boolean",
        "question": "¿Cuáles de estos son ELEMENTOS QUÍMICOS REALES de la tabla periódica?",
        "yesText": "SÍ ES REAL",
        "noText": "ES DE FICCIÓN",
        "options": [
          {
            "label": "Kriptón",
            "correct": true,
            "detail": "Un gas noble (número 36)"
          },
          {
            "label": "Kriptonita",
            "correct": false,
            "detail": "Es el mineral de Superman"
          },
          {
            "label": "Tecnecio",
            "correct": true,
            "detail": "El primer elemento creado artificialmente (1937)"
          },
          {
            "label": "Vibranio",
            "correct": false,
            "detail": "Es el metal del escudo del Capitán América y de Wakanda"
          },
          {
            "label": "Oganesón",
            "correct": true,
            "detail": "El número 118, el más pesado conocido"
          },
          {
            "label": "Adamantium",
            "correct": false,
            "detail": "Es el metal de las garras de Lobezno"
          },
          {
            "label": "Prometio",
            "correct": true,
            "detail": "Un lantánido radiactivo (número 61)"
          },
          {
            "label": "Mithril",
            "correct": false,
            "detail": "Es el metal élfico de El Señor de los Anillos"
          },
          {
            "label": "Teneso",
            "correct": true,
            "detail": "El número 117, nombrado por el estado de Tennessee"
          },
          {
            "label": "Unobtainium",
            "correct": false,
            "detail": "Es el mineral de Avatar"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estos países COMPARTEN ISLA con otro país?",
        "yesText": "SÍ COMPARTE ISLA",
        "noText": "NO COMPARTE",
        "options": [
          {
            "label": "Irlanda",
            "correct": true,
            "detail": "Con Reino Unido (Irlanda del Norte)"
          },
          {
            "label": "Haití",
            "correct": true,
            "detail": "Con República Dominicana, en La Española"
          },
          {
            "label": "Indonesia",
            "correct": true,
            "detail": "Borneo, Nueva Guinea y Timor"
          },
          {
            "label": "Islandia",
            "correct": false,
            "detail": "Toda la isla es suya"
          },
          {
            "label": "Japón",
            "correct": false,
            "detail": "Todas sus islas son solo suyas"
          },
          {
            "label": "Madagascar",
            "correct": false,
            "detail": "Toda la isla es suya"
          },
          {
            "label": "Timor Oriental",
            "correct": true,
            "detail": "Con Indonesia, en la isla de Timor"
          },
          {
            "label": "Cuba",
            "correct": false,
            "detail": "La isla es solo suya"
          },
          {
            "label": "Brunéi",
            "correct": true,
            "detail": "Con Malasia e Indonesia, en Borneo"
          },
          {
            "label": "Sri Lanka",
            "correct": false,
            "detail": "Toda la isla es suya"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Lengua",
        "type": "boolean",
        "question": "¿Cuáles de estas lenguas son ROMANCES (derivadas del latín)?",
        "yesText": "SÍ, VIENE DEL LATÍN",
        "noText": "NO VIENE DEL LATÍN",
        "options": [
          {
            "label": "Rumano",
            "correct": true,
            "detail": "La lengua romance más oriental"
          },
          {
            "label": "Euskera",
            "correct": false,
            "detail": "Es anterior al latín y no tiene parientes conocidos"
          },
          {
            "label": "Albanés",
            "correct": false,
            "detail": "Es una rama propia de las lenguas indoeuropeas"
          },
          {
            "label": "Occitano",
            "correct": true,
            "detail": "La lengua de los trovadores medievales"
          },
          {
            "label": "Húngaro",
            "correct": false,
            "detail": "Es una lengua urálica, pariente lejana del finés"
          },
          {
            "label": "Inglés",
            "correct": false,
            "detail": "Es germánica, aunque con mucho vocabulario latino"
          },
          {
            "label": "Romanche",
            "correct": true,
            "detail": "Una de las lenguas nacionales de Suiza"
          },
          {
            "label": "Maltés",
            "correct": false,
            "detail": "Es semítica, emparentada con el árabe"
          },
          {
            "label": "Gallego",
            "correct": true,
            "detail": "Hermano del portugués"
          },
          {
            "label": "Sardo",
            "correct": true,
            "detail": "Considerado uno de los idiomas más cercanos al latín"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Astronomía",
        "type": "boolean",
        "question": "¿Cuáles de estos son LUNAS DE JÚPITER?",
        "yesText": "SÍ, DE JÚPITER",
        "noText": "NO, DE OTRO PLANETA",
        "options": [
          {
            "label": "Ío",
            "correct": true,
            "detail": "El cuerpo con más volcanes activos del Sistema Solar"
          },
          {
            "label": "Europa",
            "correct": true,
            "detail": "Bajo su hielo podría haber un océano"
          },
          {
            "label": "Titán",
            "correct": false,
            "detail": "Es de Saturno"
          },
          {
            "label": "Ganímedes",
            "correct": true,
            "detail": "La luna más grande del Sistema Solar"
          },
          {
            "label": "Calisto",
            "correct": true,
            "detail": "Una de las cuatro descubiertas por Galileo"
          },
          {
            "label": "Tritón",
            "correct": false,
            "detail": "Es de Neptuno"
          },
          {
            "label": "Fobos",
            "correct": false,
            "detail": "Es de Marte"
          },
          {
            "label": "Encélado",
            "correct": false,
            "detail": "Es de Saturno"
          },
          {
            "label": "Amaltea",
            "correct": true,
            "detail": "Una pequeña luna interior de Júpiter"
          },
          {
            "label": "Caronte",
            "correct": false,
            "detail": "Es de Plutón"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia de España",
        "type": "boolean",
        "question": "¿Cuáles de estas personas han sido PRESIDENTE DEL GOBIERNO de España?",
        "yesText": "SÍ FUE PRESIDENTE/A",
        "noText": "NUNCA LO FUE",
        "options": [
          {
            "label": "Adolfo Suárez",
            "correct": true,
            "detail": "El primero de la democracia (1976-1981)"
          },
          {
            "label": "Leopoldo Calvo-Sotelo",
            "correct": true,
            "detail": "Entre 1981 y 1982"
          },
          {
            "label": "Manuel Fraga",
            "correct": false,
            "detail": "Fue ministro y presidente de la Xunta de Galicia"
          },
          {
            "label": "Felipe González",
            "correct": true,
            "detail": "El que más tiempo ha gobernado (1982-1996)"
          },
          {
            "label": "Alfonso Guerra",
            "correct": false,
            "detail": "Fue vicepresidente"
          },
          {
            "label": "José María Aznar",
            "correct": true,
            "detail": "Entre 1996 y 2004"
          },
          {
            "label": "Alfredo Pérez Rubalcaba",
            "correct": false,
            "detail": "Fue vicepresidente y candidato en 2011"
          },
          {
            "label": "José Luis Rodríguez Zapatero",
            "correct": true,
            "detail": "Entre 2004 y 2011"
          },
          {
            "label": "Soraya Sáenz de Santamaría",
            "correct": false,
            "detail": "Fue vicepresidenta"
          },
          {
            "label": "Mariano Rajoy",
            "correct": true,
            "detail": "Entre 2011 y 2018"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Música",
        "type": "boolean",
        "question": "¿Cuáles de estos artistas GANARON Eurovisión?",
        "yesText": "SÍ GANÓ",
        "noText": "NO GANÓ",
        "options": [
          {
            "label": "Massiel ('La, la, la')",
            "correct": true,
            "detail": "En 1968, la primera victoria de España"
          },
          {
            "label": "Mocedades ('Eres tú')",
            "correct": false,
            "detail": "Quedaron segundos en 1973"
          },
          {
            "label": "ABBA ('Waterloo')",
            "correct": true,
            "detail": "En 1974, por Suecia"
          },
          {
            "label": "Céline Dion",
            "correct": true,
            "detail": "En 1988, ¡representando a Suiza!"
          },
          {
            "label": "Chanel ('SloMo')",
            "correct": false,
            "detail": "Quedó tercera en 2022"
          },
          {
            "label": "Måneskin",
            "correct": true,
            "detail": "En 2021, por Italia"
          },
          {
            "label": "Julio Iglesias ('Gwendolyne')",
            "correct": false,
            "detail": "Quedó cuarto en 1970"
          },
          {
            "label": "Loreen ('Tattoo')",
            "correct": true,
            "detail": "En 2023; ya había ganado en 2012 con 'Euphoria'"
          },
          {
            "label": "Raphael",
            "correct": false,
            "detail": "Participó en 1966 y 1967 sin ganar"
          },
          {
            "label": "Nemo ('The Code')",
            "correct": true,
            "detail": "En 2024, por Suiza"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre HISTORIA UNIVERSAL son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "Cleopatra vivió más cerca de la llegada a la Luna que de la construcción de la Gran Pirámide",
            "correct": true,
            "detail": "La pirámide ya tenía unos 2.500 años cuando ella nació"
          },
          {
            "label": "Napoleón era extraordinariamente bajito",
            "correct": false,
            "detail": "Medía alrededor de 1,69 m, lo normal en su época"
          },
          {
            "label": "Los vikingos llevaban cascos con cuernos",
            "correct": false,
            "detail": "Es un invento del siglo XIX"
          },
          {
            "label": "La Revolución francesa empezó en 1789",
            "correct": true,
            "detail": "Con la toma de la Bastilla el 14 de julio"
          },
          {
            "label": "El Imperio romano de Oriente cayó en 1453",
            "correct": true,
            "detail": "Con la toma de Constantinopla por los otomanos"
          },
          {
            "label": "La Primera Guerra Mundial empezó tras el asesinato de Francisco Fernando",
            "correct": true,
            "detail": "En Sarajevo, en 1914"
          },
          {
            "label": "El Muro de Berlín cayó en 1991",
            "correct": false,
            "detail": "Cayó el 9 de noviembre de 1989"
          },
          {
            "label": "Einstein suspendía matemáticas en el colegio",
            "correct": false,
            "detail": "Es un mito: era muy bueno en matemáticas"
          },
          {
            "label": "La Universidad de Oxford es más antigua que el Imperio azteca",
            "correct": true,
            "detail": "Ya se enseñaba en Oxford en 1096; Tenochtitlan se fundó en 1325"
          },
          {
            "label": "La Guerra de los Cien Años duró 100 años",
            "correct": false,
            "detail": "Duró 116 años (1337-1453)"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Literatura",
        "type": "boolean",
        "question": "¿Cuáles de estas obras escribió WILLIAM SHAKESPEARE?",
        "yesText": "SÍ, DE SHAKESPEARE",
        "noText": "NO ES SUYA",
        "options": [
          {
            "label": "Macbeth",
            "correct": true,
            "detail": "La tragedia de la ambición"
          },
          {
            "label": "Fausto",
            "correct": false,
            "detail": "Es de Goethe"
          },
          {
            "label": "La tempestad",
            "correct": true,
            "detail": "Una de sus últimas obras"
          },
          {
            "label": "Tartufo",
            "correct": false,
            "detail": "Es de Molière"
          },
          {
            "label": "Coriolano",
            "correct": true,
            "detail": "Tragedia ambientada en la antigua Roma"
          },
          {
            "label": "Edipo rey",
            "correct": false,
            "detail": "Es de Sófocles"
          },
          {
            "label": "Tito Andrónico",
            "correct": true,
            "detail": "Su tragedia más sangrienta"
          },
          {
            "label": "Volpone",
            "correct": false,
            "detail": "Es de Ben Jonson, contemporáneo suyo"
          },
          {
            "label": "Mucho ruido y pocas nueces",
            "correct": true,
            "detail": "Comedia ambientada en Mesina"
          },
          {
            "label": "La gaviota",
            "correct": false,
            "detail": "Es de Antón Chéjov"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Nutrición",
        "type": "boolean",
        "question": "¿Cuáles de estas vitaminas son LIPOSOLUBLES (se disuelven en grasa)?",
        "yesText": "SÍ, LIPOSOLUBLE",
        "noText": "NO, HIDROSOLUBLE",
        "options": [
          {
            "label": "Vitamina A",
            "correct": true,
            "detail": "Importante para la vista"
          },
          {
            "label": "Vitamina C",
            "correct": false,
            "detail": "Es hidrosoluble: se elimina por la orina"
          },
          {
            "label": "Vitamina D",
            "correct": true,
            "detail": "La fabricamos con la luz del sol"
          },
          {
            "label": "Vitamina B12",
            "correct": false,
            "detail": "Es hidrosoluble, aunque el hígado la almacena"
          },
          {
            "label": "Vitamina E",
            "correct": true,
            "detail": "Un potente antioxidante"
          },
          {
            "label": "Vitamina B1 (tiamina)",
            "correct": false,
            "detail": "Es hidrosoluble"
          },
          {
            "label": "Vitamina K",
            "correct": true,
            "detail": "Clave para la coagulación"
          },
          {
            "label": "Vitamina B9 (ácido fólico)",
            "correct": false,
            "detail": "Es hidrosoluble"
          },
          {
            "label": "Vitamina B6",
            "correct": false,
            "detail": "Es hidrosoluble"
          },
          {
            "label": "Vitamina B3 (niacina)",
            "correct": false,
            "detail": "Es hidrosoluble"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Idiomas",
        "type": "boolean",
        "question": "¿En cuáles de estos países o territorios es el ESPAÑOL idioma oficial?",
        "yesText": "SÍ ES OFICIAL",
        "noText": "NO ES OFICIAL",
        "options": [
          {
            "label": "Guinea Ecuatorial",
            "correct": true,
            "detail": "El único país de África con el español como lengua oficial"
          },
          {
            "label": "Belice",
            "correct": false,
            "detail": "Su idioma oficial es el inglés, aunque mucha gente habla español"
          },
          {
            "label": "Filipinas",
            "correct": false,
            "detail": "Dejó de ser oficial en 1987"
          },
          {
            "label": "Puerto Rico",
            "correct": true,
            "detail": "Cooficial junto al inglés"
          },
          {
            "label": "Andorra",
            "correct": false,
            "detail": "Su única lengua oficial es el catalán"
          },
          {
            "label": "Paraguay",
            "correct": true,
            "detail": "Cooficial junto al guaraní"
          },
          {
            "label": "Gibraltar",
            "correct": false,
            "detail": "Su idioma oficial es el inglés"
          },
          {
            "label": "Bolivia",
            "correct": true,
            "detail": "Junto a más de 30 lenguas indígenas"
          },
          {
            "label": "Haití",
            "correct": false,
            "detail": "Francés y criollo haitiano"
          },
          {
            "label": "Costa Rica",
            "correct": true,
            "detail": "Es el idioma oficial"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Tecnología",
        "type": "boolean",
        "question": "¿Cuáles de estos son LENGUAJES DE PROGRAMACIÓN?",
        "yesText": "SÍ ES LENGUAJE",
        "noText": "NO ES LENGUAJE",
        "options": [
          {
            "label": "Python",
            "correct": true,
            "detail": "Su nombre viene de los Monty Python, no de la serpiente"
          },
          {
            "label": "HTML",
            "correct": false,
            "detail": "Es un lenguaje de marcado, no de programación"
          },
          {
            "label": "Rust",
            "correct": true,
            "detail": "Creado en Mozilla"
          },
          {
            "label": "Kotlin",
            "correct": true,
            "detail": "El preferido para Android"
          },
          {
            "label": "Wi-Fi",
            "correct": false,
            "detail": "Es una tecnología de red inalámbrica"
          },
          {
            "label": "Swift",
            "correct": true,
            "detail": "El lenguaje de Apple para iOS"
          },
          {
            "label": "Linux",
            "correct": false,
            "detail": "Es un sistema operativo (núcleo)"
          },
          {
            "label": "Haskell",
            "correct": true,
            "detail": "Lenguaje funcional puro"
          },
          {
            "label": "Bluetooth",
            "correct": false,
            "detail": "Es una tecnología inalámbrica, nombrada por un rey vikingo"
          },
          {
            "label": "COBOL",
            "correct": true,
            "detail": "De 1959, aún se usa en muchos bancos"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Animales",
        "type": "boolean",
        "question": "¿Cuáles de estos animales son VENENOSOS o tienen veneno?",
        "yesText": "SÍ TIENE VENENO",
        "noText": "NO TIENE VENENO",
        "options": [
          {
            "label": "Ornitorrinco",
            "correct": true,
            "detail": "Los machos tienen un espolón venenoso en las patas traseras"
          },
          {
            "label": "Boa constrictor",
            "correct": false,
            "detail": "Mata por constricción"
          },
          {
            "label": "Pulpo de anillos azules",
            "correct": true,
            "detail": "Uno de los animales marinos más venenosos"
          },
          {
            "label": "Pitón",
            "correct": false,
            "detail": "Mata por constricción"
          },
          {
            "label": "Monstruo de Gila",
            "correct": true,
            "detail": "Uno de los pocos lagartos venenosos"
          },
          {
            "label": "Tiburón blanco",
            "correct": false,
            "detail": "No tiene veneno"
          },
          {
            "label": "Rana dardo venenosa",
            "correct": true,
            "detail": "Su piel contiene toxinas muy potentes"
          },
          {
            "label": "Anaconda",
            "correct": false,
            "detail": "Mata por constricción"
          },
          {
            "label": "Pez piedra",
            "correct": true,
            "detail": "El pez más venenoso del mundo"
          },
          {
            "label": "Cocodrilo",
            "correct": false,
            "detail": "No tiene veneno; su arma es la mordida"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estas ciudades tienen MÁS HABITANTES que Madrid (contando solo el municipio)?",
        "yesText": "SÍ, MÁS QUE MADRID",
        "noText": "NO, MENOS QUE MADRID",
        "options": [
          {
            "label": "Berlín",
            "correct": true,
            "detail": "Unos 3,8 millones frente a los 3,4 de Madrid"
          },
          {
            "label": "Roma",
            "correct": false,
            "detail": "Unos 2,8 millones"
          },
          {
            "label": "París",
            "correct": false,
            "detail": "Unos 2,1 millones en el municipio (aunque su área metropolitana es enorme)"
          },
          {
            "label": "Londres",
            "correct": true,
            "detail": "Unos 9 millones"
          },
          {
            "label": "Barcelona",
            "correct": false,
            "detail": "Unos 1,7 millones"
          },
          {
            "label": "Moscú",
            "correct": true,
            "detail": "Más de 13 millones"
          },
          {
            "label": "Estambul",
            "correct": true,
            "detail": "Más de 15 millones"
          },
          {
            "label": "Viena",
            "correct": false,
            "detail": "Unos 2 millones"
          },
          {
            "label": "Atenas",
            "correct": false,
            "detail": "Unos 650.000 en el municipio"
          },
          {
            "label": "Bucarest",
            "correct": false,
            "detail": "Unos 1,7 millones"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia",
        "type": "boolean",
        "question": "¿Cuáles de estos personajes EXISTIERON REALMENTE?",
        "yesText": "SÍ EXISTIÓ",
        "noText": "ES DE LEYENDA",
        "options": [
          {
            "label": "El rey Arturo",
            "correct": false,
            "detail": "No hay pruebas históricas de su existencia"
          },
          {
            "label": "Robin Hood",
            "correct": false,
            "detail": "Es un personaje de leyendas medievales inglesas"
          },
          {
            "label": "El Cid",
            "correct": true,
            "detail": "Rodrigo Díaz de Vivar, siglo XI"
          },
          {
            "label": "Juana de Arco",
            "correct": true,
            "detail": "Quemada en Ruan en 1431"
          },
          {
            "label": "Vlad el Empalador",
            "correct": true,
            "detail": "Príncipe de Valaquia que inspiró a Drácula"
          },
          {
            "label": "Guillermo Tell",
            "correct": false,
            "detail": "Es un héroe legendario suizo"
          },
          {
            "label": "Pocahontas",
            "correct": true,
            "detail": "Hija de un jefe powhatan; murió en Inglaterra en 1617"
          },
          {
            "label": "Mulán",
            "correct": false,
            "detail": "Proviene de un poema chino"
          },
          {
            "label": "Espartaco",
            "correct": true,
            "detail": "Gladiador que lideró una rebelión contra Roma (73 a. C.)"
          },
          {
            "label": "Ulises",
            "correct": false,
            "detail": "Es un héroe de la mitología griega"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Deportes",
        "type": "boolean",
        "question": "¿Cuáles de estos ciclistas GANARON el Tour de Francia?",
        "yesText": "SÍ LO GANÓ",
        "noText": "NUNCA LO GANÓ",
        "options": [
          {
            "label": "Federico Martín Bahamontes",
            "correct": true,
            "detail": "En 1959, el primer español en ganarlo"
          },
          {
            "label": "Luis Ocaña",
            "correct": true,
            "detail": "En 1973"
          },
          {
            "label": "Pedro Delgado",
            "correct": true,
            "detail": "En 1988"
          },
          {
            "label": "Carlos Sastre",
            "correct": true,
            "detail": "En 2008"
          },
          {
            "label": "Óscar Pereiro",
            "correct": true,
            "detail": "En 2006, tras la descalificación de Floyd Landis"
          },
          {
            "label": "Alejandro Valverde",
            "correct": false,
            "detail": "Su mejor puesto fue un tercero, en 2015"
          },
          {
            "label": "Joaquim 'Purito' Rodríguez",
            "correct": false,
            "detail": "Fue tercero en 2013"
          },
          {
            "label": "Mikel Landa",
            "correct": false,
            "detail": "Nunca lo ha ganado"
          },
          {
            "label": "Lance Armstrong",
            "correct": false,
            "detail": "Ganó siete, pero se los anularon todos por dopaje"
          },
          {
            "label": "Tadej Pogačar",
            "correct": true,
            "detail": "Lo ha ganado varias veces desde 2020"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Historia de España",
        "type": "boolean",
        "question": "¿Cuáles de estas ciudades españolas FUNDARON LOS ROMANOS?",
        "yesText": "SÍ, FUNDACIÓN ROMANA",
        "noText": "NO, OTRO ORIGEN",
        "options": [
          {
            "label": "Zaragoza",
            "correct": true,
            "detail": "Caesaraugusta, en honor al emperador Augusto"
          },
          {
            "label": "Mérida",
            "correct": true,
            "detail": "Emerita Augusta, fundada en el 25 a. C."
          },
          {
            "label": "León",
            "correct": true,
            "detail": "Nació como campamento de la Legio VII"
          },
          {
            "label": "Lugo",
            "correct": true,
            "detail": "Lucus Augusti, con su muralla romana intacta"
          },
          {
            "label": "Cádiz",
            "correct": false,
            "detail": "La fundaron los fenicios (Gadir)"
          },
          {
            "label": "Málaga",
            "correct": false,
            "detail": "La fundaron los fenicios (Malaka)"
          },
          {
            "label": "Cartagena",
            "correct": false,
            "detail": "La fundaron los cartagineses (Qart Hadasht)"
          },
          {
            "label": "Madrid",
            "correct": false,
            "detail": "La fundaron los musulmanes en el siglo IX (Mayrit)"
          },
          {
            "label": "Valencia",
            "correct": true,
            "detail": "Valentia, fundada en el 138 a. C."
          },
          {
            "label": "Ibiza",
            "correct": false,
            "detail": "La fundaron los fenicios (Ebusus)"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Geografía",
        "type": "boolean",
        "question": "¿Cuáles de estas afirmaciones sobre la TIERRA son VERDADERAS?",
        "yesText": "VERDADERO",
        "noText": "FALSO",
        "options": [
          {
            "label": "El Everest es el punto más alejado del centro de la Tierra",
            "correct": false,
            "detail": "Es el Chimborazo (Ecuador), por el abultamiento del ecuador"
          },
          {
            "label": "El Mauna Kea es más alto que el Everest si se mide desde su base",
            "correct": true,
            "detail": "Más de 10.000 m desde el fondo del océano"
          },
          {
            "label": "El océano Pacífico es más grande que toda la tierra firme junta",
            "correct": true,
            "detail": "Ocupa casi un tercio del planeta"
          },
          {
            "label": "La Antártida es el mayor desierto del mundo",
            "correct": true,
            "detail": "Un desierto es una zona con muy pocas precipitaciones"
          },
          {
            "label": "Rusia tiene más superficie que Plutón",
            "correct": true,
            "detail": "17,1 millones de km² frente a unos 16,7 de Plutón"
          },
          {
            "label": "El Sáhara siempre ha sido un desierto",
            "correct": false,
            "detail": "Hace unos 6.000 años era verde, con lagos"
          },
          {
            "label": "Australia es más ancha que la Luna",
            "correct": true,
            "detail": "Unos 4.000 km frente a los 3.474 km de diámetro lunar"
          },
          {
            "label": "La Tierra es una esfera perfecta",
            "correct": false,
            "detail": "Está achatada por los polos"
          },
          {
            "label": "El mar Muerto está por debajo del nivel del mar",
            "correct": true,
            "detail": "A más de 400 m bajo el nivel del mar"
          },
          {
            "label": "La fosa de las Marianas es el punto más profundo del océano",
            "correct": true,
            "detail": "Unos 11.000 m de profundidad"
          }
        ]
      },
      {
        "category": "🔥 Difícil · Animales",
        "type": "boolean",
        "question": "¿Cuáles de estos animales son MARSUPIALES?",
        "yesText": "SÍ ES MARSUPIAL",
        "noText": "NO ES MARSUPIAL",
        "options": [
          {
            "label": "Koala",
            "correct": true,
            "detail": "Su cría vive en la bolsa unos 6 meses"
          },
          {
            "label": "Wombat",
            "correct": true,
            "detail": "Su bolsa se abre hacia atrás para no llenarse de tierra"
          },
          {
            "label": "Zarigüeya",
            "correct": true,
            "detail": "El único marsupial de Norteamérica"
          },
          {
            "label": "Demonio de Tasmania",
            "correct": true,
            "detail": "El marsupial carnívoro más grande que existe"
          },
          {
            "label": "Ornitorrinco",
            "correct": false,
            "detail": "Es un monotrema: pone huevos"
          },
          {
            "label": "Equidna",
            "correct": false,
            "detail": "También es un monotrema que pone huevos"
          },
          {
            "label": "Perezoso",
            "correct": false,
            "detail": "Es un mamífero placentario"
          },
          {
            "label": "Armadillo",
            "correct": false,
            "detail": "Es un mamífero placentario"
          },
          {
            "label": "Oso panda",
            "correct": false,
            "detail": "Es un mamífero placentario"
          },
          {
            "label": "Ualabí",
            "correct": true,
            "detail": "Pariente pequeño del canguro"
          }
        ]
      }
    ]
  },

  // 8. ACERTIJOS Y DILEMAS TED-ED
  riddles: [
    {
      title: "El Botín de los 5 Piratas",
      tag: "TED-ED / TEORÍA DE JUEGOS",
      difficulty: "Difícil",
      premise: `Cinco piratas racionales y despiadados (A, B, C, D y E, por orden de antigüedad: A es el más veterano y E el más novato) encuentran un cofre con <strong>100 monedas de oro</strong>.<br><br>
      El pirata de mayor rango (A) debe proponer cómo repartir las 100 monedas. Luego, todos los piratas con vida (incluido el que propone) votan SÍ o NO.<br><br>
      • Si al menos el <strong>50%</strong> vota SÍ, el reparto se acepta.<br>
      • Si menos del 50% vota SÍ, lanzan al proponente por la borda a los tiburones y el siguiente pirata (B) propone un nuevo reparto bajo las mismas reglas.<br><br>
      <strong>Todos los piratas:</strong><br>
      1. Quieren maximizar sus monedas de oro.<br>
      2. Si van a recibir las mismas monedas, prefieren ver morir al capitán arrojado al mar.<br>
      3. Son genios de la lógica y saben que todos los demás piensan igual.<br><br>
      ¿Qué reparto exacto debe proponer el pirata A para salvar la vida y quedarse con la mayor cantidad de oro posible?`,
      hints: [
        "Pista 1: Aplica inducción hacia atrás. ¿Qué ocurriría en el caso extremo si solo quedaran con vida D y E?",
        "Pista 2: Si solo quedaran D y E, D propondría 100 para él y 0 para E (y como D tiene el 50% de los votos, se aprueba). Por tanto, a E no le conviene en absoluto que queden solo 2.",
        "Pista 3: Si quedaran C, D y E... ¿cuántas monedas necesita ofrecer C para conseguir un solo voto más y tener el 50%?"
      ],
      solution: `<strong>Reparto óptimo para A:</strong><br>
      • A (Capitán): <strong>98 monedas</strong><br>
      • B: <strong>0 monedas</strong><br>
      • C: <strong>1 moneda</strong><br>
      • D: <strong>0 monedas</strong><br>
      • E: <strong>1 moneda</strong><br><br>
      <strong>Explicación paso a paso:</strong><br>
      1. Si solo quedan <strong>D y E</strong>: D propone (100 para D, 0 para E). Como D vota SÍ, tiene el 50% y gana. E se queda con 0.<br>
      2. Si quedan <strong>C, D y E</strong>: C sabe que E recibirá 0 si C muere. Por tanto, C solo necesita ofrecerle 1 moneda a E para comprar su voto: (C: 99, D: 0, E: 1). E vota que SÍ (1 es mejor que 0). D se queda con 0.<br>
      3. Si quedan <strong>B, C, D y E</strong>: B sabe que en el turno de C, D se quedaría con 0. Por tanto B solo necesita darle 1 moneda a D: (B: 99, C: 0, D: 1, E: 0). D vota SÍ y B se salva con 99.<br>
      4. Llegamos al pirata <strong>A</strong>: Sabe que si muere, en el reparto de B tanto C como E se quedarán con 0 monedas. Por lo tanto, A solo necesita ofrecer <strong>1 moneda a C y 1 moneda a E</strong> para comprar sus votos a favor. A vota SÍ, C vota SÍ y E vota SÍ (3 de 5 = 60%).<br><br>
      ¡El capitán A se queda con 98 monedas de oro y sobrevive!`
    },
    {
      title: "El Puente Nocturno y la Linterna",
      tag: "CLÁSICO TED-ED",
      difficulty: "Medio",
      premise: `Cuatro viajeros deben cruzar un estrecho y frágil puente colgante de noche en medio de una tormenta. El puente colapsará en <strong>17 minutos</strong>.<br><br>
      • El puente solo aguanta el peso de <strong>2 personas a la vez</strong>.<br>
      • Es obligatorio llevar una linterna para no caer al abismo, y el grupo solo tiene <strong>una linterna</strong>.<br>
      • Cada persona camina a un ritmo diferente:<br>
      &nbsp;&nbsp;- Viajero 1: tarda <strong>1 minuto</strong> en cruzar.<br>
      &nbsp;&nbsp;- Viajero 2: tarda <strong>2 minutos</strong> en cruzar.<br>
      &nbsp;&nbsp;- Viajero 3: tarda <strong>7 minutos</strong> en cruzar.<br>
      &nbsp;&nbsp;- Viajero 4: tarda <strong>10 minutos</strong> en cruzar.<br>
      • Cuando dos personas cruzan juntas, deben ir al ritmo del más lento.<br><br>
      ¿Cómo pueden cruzar todos al otro lado en 17 minutos exactos?`,
      hints: [
        "Pista 1: Si los dos más rápidos (1 y 2) se dedican a hacer de taxistas llevando la linterna de vuelta una y otra vez, la suma supera los 17 minutos.",
        "Pista 2: La clave es que los dos más lentos (7 y 10) crucen JUNTOS para que sus tiempos se solapen en un solo viaje de 10 minutos.",
        "Pista 3: ¿Quién debe estar al otro lado para devolver la linterna cuando crucen el de 7 y el de 10?"
      ],
      solution: `<strong>Estrategia en 17 minutos:</strong><br><br>
      1. <strong>Cruzan los dos rápidos (1 y 2):</strong> Tardan 2 min. (Tiempo transcurrido: 2 min).<br>
      2. <strong>Vuelve el Viajero 1 con la linterna:</strong> Tarda 1 min. (Tiempo: 3 min).<br>
      3. <strong>Cruzan los dos más lentos (7 y 10) JUNTOS:</strong> Tardan 10 min. (Tiempo: 13 min).<br>
      4. <strong>Vuelve el Viajero 2 con la linterna</strong> (que estaba esperando al otro lado): Tarda 2 min. (Tiempo: 15 min).<br>
      5. <strong>Cruzan de nuevo los dos rápidos (1 y 2):</strong> Tardan 2 min. (Tiempo total: <strong>17 minutos</strong>).<br><br>
      ¡Todos cruzan a salvo justo antes de que el puente caiga!`
    },
    {
      title: "El Dilema de las Tres Puertas (Monty Hall)",
      tag: "PROBABILIDAD",
      difficulty: "Fácil / Debate",
      premise: `Estás en la final de un concurso de televisión. Ante ti hay <strong>3 puertas cerradas</strong>:<br>
      • Detrás de una de ellas hay un flamante <strong>coche de lujo</strong>.<br>
      • Detrás de las otras dos hay <strong>cabras</strong>.<br><br>
      1. Eliges una puerta (por ejemplo, la <strong>Puerta 1</strong>).<br>
      2. El presentador, que sabe exactamente qué hay detrás de cada puerta, abre una de las otras dos donde hay una cabra (por ejemplo, la <strong>Puerta 3</strong>).<br>
      3. Entonces te mira y te ofrece: <em>"¿Quieres quedarte con la Puerta 1 o prefieres cambiar a la Puerta 2?"</em>.<br><br>
      ¿Es matemáticamente mejor cambiar de puerta, quedarse con la elegida, o da exactamente igual (50/50)?`,
      hints: [
        "Pista 1: ¿Qué probabilidad tenías de haber acertado el coche en tu primera elección cuando había 3 puertas?",
        "Pista 2: El presentador NO abre una puerta al azar; está obligado a buscar y mostrarte una cabra entre las que no elegiste.",
        "Pista 3: Si cambias de puerta, ¿en qué casos ganas el coche? (Piensa qué pasa si al principio habías elegido una cabra)."
      ],
      solution: `<strong>¡SIEMPRE DEBES CAMBIAR DE PUERTA!</strong><br><br>
      • Si te quedas con tu puerta inicial, tu probabilidad de ganar es de <strong>1/3 (33,3%)</strong>.<br>
      • Si <strong>cambias de puerta</strong>, tu probabilidad de ganar el coche se DUPLICA al <strong>2/3 (66,7%)</strong>.<br><br>
      <strong>¿Por qué?</strong><br>
      Al principio elegiste una cabra el 66,7% de las veces (2 de cada 3). Si al principio habías elegido una cabra, el presentador está obligado a enseñarte la OTRA cabra, por lo que la puerta restante <strong>TIENE EL COCHE SÍ O SÍ</strong>. Por tanto, cambiando de puerta ganas el coche siempre que al inicio hubieras elegido una cabra (2 de cada 3 veces).`
    },
    {
      title: "Los Sombreros en Fila India",
      tag: "TED-ED / DEDUCCIÓN",
      difficulty: "Difícil",
      premise: `10 prisioneros son colocados en fila india mirando hacia adelante. Cada uno lleva un sombrero en la cabeza que puede ser <strong>Negro o Blanco</strong> (los colores se repartieron al azar).<br><br>
      • El prisionero número 10 (el último) ve los 9 sombreros delante de él.<br>
      • El prisionero número 9 ve los 8 sombreros de delante, y así sucesivamente hasta el prisionero 1 (el primero), que no ve ningún sombrero.<br>
      • Ninguno ve el color de su propio sombrero ni los de detrás.<br><br>
      Empezando por el último (el 10) y avanzando en orden hacia adelante, cada uno debe decir en voz alta una sola palabra: <em>"Blanco"</em> o <em>"Negro"</em>. Si acierta su propio sombrero, queda libre. Si falla, es ejecutado.<br><br>
      Pudieron pactar una estrategia la noche anterior. ¿Cómo pueden salvarse con certeza al menos <strong>9 de los 10 prisioneros</strong> (y el primero con 50% de probabilidad)?`,
      hints: [
        "Pista 1: El último prisionero (el 10) tiene que sacrificar su turno para transmitir información valiosa a todos los demás.",
        "Pista 2: No puede decir nada más que 'Blanco' o 'Negro'. Por tanto, solo puede transmitir 1 bit de información.",
        "Pista 3: Piensa en la PARIDAD (número par o impar) de sombreros de un color específico que ve el prisionero 10."
      ],
      solution: `<strong>La Estrategia de Paridad:</strong><br><br>
      1. El prisionero 10 (el último) cuenta cuántos <strong>sombreros negros</strong> ve delante de él (entre los 9 prisioneros).<br>
      • Si ve un número <strong>PAR</strong> de sombreros negros, grita: <em>"Negro"</em>.<br>
      • Si ve un número <strong>IMPAR</strong> de sombreros negros, grita: <em>"Blanco"</em>.<br>
      (El prisionero 10 tiene un 50% de acertar el suyo, pero su función es dar la clave matemática a los 9 restantes).<br><br>
      2. El prisionero 9 mira a los 8 que tiene delante y cuenta los sombreros negros que ve:<br>
      • Si ve la misma paridad que anunció el 10, significa que su propio sombrero es BLANCO.<br>
      • Si la paridad ha cambiado (ej. el 10 vio par y él ve impar), significa que el sombrero que falta en la cuenta es el suyo, luego su sombrero es NEGRO.<br><br>
      3. El prisionero 9 dice su color con 100% de certeza. El prisionero 8 escucha la respuesta del 9, actualiza la cuenta mental de paridad y deduce su propio color con 100% de certeza, y así sucesivamente hasta el primero.<br><br>
      ¡9 prisioneros se salvan con 100% de seguridad matemática y el 10º con 50%!`
    },
    {
      title: "Los Dos Relojes de Arena (9 Minutos)",
      tag: "LÓGICA TEMPORAL",
      difficulty: "Fácil / Medio",
      premise: `Para cocinar un pastel perfecto necesitas medir exactamente <strong>9 minutos</strong>.<br><br>
      Sin embargo, solo dispones de <strong>dos relojes de arena</strong>:<br>
      • Uno de <strong>4 minutos</strong>.<br>
      • Uno de <strong>7 minutos</strong>.<br><br>
      ¿Cómo puedes medir exactamente 9 minutos usando solo estos dos relojes de arena?`,
      hints: [
        "Pista 1: Arranca ambos relojes de arena al mismo tiempo en el minuto 0.",
        "Pista 2: Cuando se acabe el reloj de 4 minutos, ¿cuánto tiempo le quedará cayendo al de 7 minutos?",
        "Pista 3: Dale la vuelta al de 4 minutos de inmediato cuando se vacíe."
      ],
      solution: `<strong>Pasos para medir 9 minutos exactos:</strong><br><br>
      1. <strong>Minuto 0:</strong> Voltea ambos relojes de arena (el de 4 min y el de 7 min) a la vez.<br>
      2. <strong>Minuto 4:</strong> El reloj de 4 min se agota. Le das la vuelta inmediatamente. (Al de 7 min le quedan exactamente 3 minutos de arena).<br>
      3. <strong>Minuto 7:</strong> El reloj de 7 min se agota. En ese instante, al de 4 min le queda exactamente <strong>1 minuto de arena</strong> en la parte superior.<br>
      4. <strong>¡Aquí empieza a cocinarse el pastel!</strong> Le das la vuelta a ese reloj de 4 minutos (que solo tenía 1 minuto de arena acumulada). Cuando caiga ese minuto, habrá pasado 1 minuto.<br>
      5. En cuanto se agote ese minuto, le das la vuelta completa dos veces consecutivas al reloj de 4 minutos (4 min + 4 min = 8 min).<br><br>
      1 min + 4 min + 4 min = <strong>¡9 minutos exactos!</strong>`
    }
  ,
    {
      "title": "El Enigma de los 100 Prisioneros y las Cajas",
      "tag": "TED-ED / CICLOS MATEMÁTICOS",
      "difficulty": "Muy Difícil",
      "premise": "El alcaide propone un reto a 100 prisioneros (numerados del 1 al 100). En una sala cerrada hay 100 cajas con números desordenados del 1 al 100 en su interior. Cada prisionero puede entrar a solas y abrir un máximo de 50 cajas buscando su propio número. No pueden comunicarse una vez comenzado el reto ni dejar marcas en las cajas.<br><br>\n    • Si <strong>TODOS</strong> y cada uno de los 100 prisioneros encuentran su número dentro de las 50 cajas que abran, todos son liberados.<br>\n    • Si un solo prisionero falla, todos son ejecutados.<br><br>\n    Si cada uno elige 50 cajas al azar, la probabilidad de éxito de cada uno es 1/2, por lo que la probabilidad conjunta de que todos se salven es (1/2)^100 ≈ 0.0000000000000000000000000000008% (prácticamente cero).<br><br>\n    ¿Existe alguna estrategia lógica y coordinada previa que eleve la probabilidad de salvarse a <strong>más del 30%</strong>?",
      "hints": [
        "No pienses en elecciones aleatorias independientes. La información que hay dentro de una caja puede dirigirte a la siguiente.",
        "Cualquier distribución desordenada de números dentro de cajas forma 'ciclos cerrados' o bucles de permutación matemática.",
        "¿Qué ocurre si cada prisionero abre primero la caja que lleva SU propio número en la tapa exterior, y luego abre la caja que indique el número de su interior?"
      ],
      "solution": "<strong>¡La Estrategia de los Bucles de Permutación!</strong> (Probabilidad de éxito: <strong>31.18%</strong>).<br><br>\n    <strong>Estrategia a seguir:</strong><br>\n    1. Cada prisionero entra a la sala y abre en primer lugar la caja con <strong>su propio número</strong>.<br>\n    2. Mira el número que hay dentro: si coincide con el suyo, ¡ha ganado! Si no coincide, ese número le indica el número de la siguiente caja que debe abrir.<br>\n    3. Continúa siguiendo esta cadena o ciclo hasta encontrar su número o agotar sus 50 intentos.<br><br>\n    <strong>¿Por qué funciona matemáticamente?</strong><br>\n    Cualquier permutación de 100 números se descompone de forma obligatoria y natural en ciclos cerrados disjuntos. Como cada prisionero empieza en la caja de su propio número, está garantizado que pertenece al ciclo que contiene su tarjeta. Si el ciclo tiene una longitud de 50 o menos cajas, ¡el prisionero encontrará su número con 100% de certeza!<br><br>\n    Por tanto, el grupo entero se salvará si y solo si <strong>ningún ciclo de la sala tiene una longitud mayor a 50</strong>. El cálculo analítico demuestra que la probabilidad de que NO exista ningún ciclo de longitud mayor que 50 es <em>1 - ln(2) ≈ 31.18%</em>. ¡Pasan de una probabilidad nula a casi una de cada tres!"
    },
    {
      "title": "Los Leones Racionales en la Isla",
      "tag": "TED-ED / TEORÍA DE JUEGOS",
      "difficulty": "Difícil",
      "premise": "En una isla desierta mágica hay 1 oveja y varios leones con las siguientes características:<br><br>\n    1. Son <strong>100% racionales, genios de la lógica</strong> y saben que todos los demás leones son igual de inteligentes.<br>\n    2. Su prioridad número 1 es <strong>SOBREVIVIR</strong>. Su prioridad número 2 es <strong>COMER CARNE</strong>.<br>\n    3. Si un león se come a la oveja, le entra una somnolencia mágica irreversible y se queda profundamente dormido e indefenso durante 24 horas, tiempo durante el cual otro león podría comérselo a él.<br><br>\n    Si hay 1 oveja y exactamente <strong>3 leones</strong> en la isla, ¿se comerá algún león a la oveja? ¿Y qué ocurriría si hubiera <strong>4 leones</strong>?",
      "hints": [
        "Aplica el método de inducción hacia atrás (Backward Induction): ¿qué pasaría en el caso base más elemental si solo hubiera 1 león?",
        "¿Qué pasaría si hubiera 2 leones? Recuerda que el león que come se duerme y se convierte en 'la nueva oveja indefensa'.",
        "Descubrirás una regla alterna universal entre números impares y pares de leones."
      ],
      "solution": "<strong>Con 3 leones: ¡SÍ se la comen! Con 4 leones: ¡NINGUNO se atreve a comer!</strong><br><br>\n    <strong>Deducción lógica paso a paso:</strong><br>\n    • <strong>Caso 1 león:</strong> Se come a la oveja al instante porque no hay nadie que pueda atacarlo mientras duerme.<br>\n    • <strong>Caso 2 leones (A y B):</strong> El león A sabe que si se come a la oveja, se dormirá y quedará 1 solo león despierto (B). Y ya sabemos que con 1 león, B se comería al león dormido. Por tanto, el león A prefiere no comer para no morir. <em>Con 2 leones: la oveja sobrevive (0 comen)</em>.<br>\n    • <strong>Caso 3 leones (A, B y C):</strong> El león A piensa: <em>'Si me como a la oveja, me dormiré y quedarán 2 leones despiertos (B y C). ¡Y ya sabemos que cuando hay 2 leones ninguno se atreve a comer por miedo al otro!'</em> Por lo tanto, el león A sabe que está 100% a salvo y se come a la oveja de inmediato.<br>\n    • <strong>Caso 4 leones:</strong> Si el león A come, quedarán 3 leones despiertos, y con 3 ya sabemos que uno comerá. Por tanto A moriría. Conclusión: ninguno come.<br><br>\n    <strong>Regla general:</strong> Con cualquier número <strong>IMPAR</strong> de leones (1, 3, 5, 7...) la oveja es devorada por el león más rápido. Con cualquier número <strong>PAR</strong> de leones (2, 4, 6, 8...) nadie come y la oveja vive tranquila."
    },
    {
      "title": "Las 1.000 Botellas de Vino y el Código Binario",
      "tag": "INFORMÁTICA Y LÓGICA",
      "difficulty": "Medio / Difícil",
      "premise": "El rey prepara una gran fiesta mañana y tiene <strong>1.000 botellas de vino</strong> en su bodega. Un espía envenena exactamente <strong>1 botella</strong>. El veneno es letal, insípido e incoloro, pero sus efectos tardan exactamente <strong>24 horas</strong> en matar a quien lo beba.<br><br>\n    El rey dispone de <strong>10 prisioneros condenados</strong> y la fiesta empieza en exactamente 24 horas (por lo que solo dispone de tiempo para <strong>un único ensayo simultáneo</strong>, no puede esperar varias tandas).<br><br>\n    ¿Cómo puede el rey averiguar con 100% de certeza cuál de las 1.000 botellas está envenenada usando solo a sus 10 prisioneros en ese único test de 24 horas?",
      "hints": [
        "No puedes hacer pruebas secuenciales: el resultado de todas las catas se revelará al mismo tiempo a las 24 horas exactas.",
        "Fíjate en las matemáticas: ¿por qué exactamente 10 prisioneros para 1.000 botellas?",
        "Piensa en el sistema binario (base 2): ¿cuánto es 2 elevado a la décima potencia (2^10)?"
      ],
      "solution": "<strong>¡Solución mediante Código Binario!</strong><br><br>\n    Como <strong>2^10 = 1.024</strong> (mayor que 1.000), 10 dígitos binarios (bits) bastan para codificar de forma única cualquier número del 1 al 1.000.<br><br>\n    <strong>Procedimiento exacto:</strong><br>\n    1. Numera las botellas del 1 al 1.000.<br>\n    2. Escribe el número de cada botella en código binario de 10 dígitos. Por ejemplo:<br>\n       • Botella 1: <code>0000000001</code><br>\n       • Botella 2: <code>0000000010</code><br>\n       • Botella 3: <code>0000000011</code><br>\n       • Botella 1.000: <code>1111101000</code><br>\n    3. Asigna a cada uno de los 10 prisioneros una posición del bit (Prisionero 1 = bit 1, Prisionero 2 = bit 2, ..., Prisionero 10 = bit 10).<br>\n    4. Cada prisionero toma una gota de todas aquellas botellas que tengan un <strong>'1'</strong> en su bit correspondiente.<br>\n    5. A las 24 horas, los prisioneros que mueran representan un '1' y los supervivientes un '0'. La combinación de 10 bits resultante revela <strong>el número exacto de la botella envenenada</strong> en el acto."
    },
    {
      "title": "El Acertijo de las Dos Puertas y los Dos Guardianes",
      "tag": "LÓGICA PURA (SMULLYAN)",
      "difficulty": "Medio",
      "premise": "Estás atrapado en una mazmorra con dos puertas idénticas: una conduce a la <strong>libertad absoluta</strong> y la otra conduce a la <strong>muerte inmediata</strong>.<br><br>\n    Cada puerta está custodiada por un guardián:<br>\n    • Uno de los guardianes <strong>SIEMPRE dice la verdad</strong>.<br>\n    • El otro guardián <strong>SIEMPRE miente</strong>.<br><br>\n    Tú no sabes cuál puerta es cuál, ni cuál de los dos guardianes es el sincero o el mentiroso. Solo puedes hacer <strong>una única pregunta de Sí o No a uno solo de los guardianes</strong> para averiguar con seguridad qué puerta elegir.<br><br>\n    ¿Qué pregunta exacta debes formular?",
      "hints": [
        "No intentes averiguar quién es el mentiroso: tu único objetivo es saber cuál es la puerta correcta.",
        "Necesitas crear un circuito lógico donde la Verdad y la Mentira se multipliquen (Verdad × Mentira = Mentira, y Mentira × Verdad = Mentira).",
        "Haz que el guardián al que le preguntes hable sobre lo que diría el OTRO guardián."
      ],
      "solution": "<strong>La pregunta infalible:</strong><br><br>\n    Elige a cualquiera de los dos guardianes, señala una de las puertas (por ejemplo la puerta izquierda) y pregúntale:<br>\n    <em>'Si le preguntara al OTRO guardián si esta puerta conduce a la libertad, ¿qué me diría?'</em><br><br>\n    • <strong>Si te responde que 'SÍ'</strong>: Esa puerta es la de la MUERTE (debes cruzar la contraria).<br>\n    • <strong>Si te responde que 'NO'</strong>: Esa puerta es la de la LIBERTAD (debes cruzarla).<br><br>\n    <strong>Demostración lógica:</strong><br>\n    • <strong>Si le preguntas al sincero:</strong> Él te dirá la verdad sobre lo que diría el mentiroso. Como el mentiroso mentiría, el sincero te dirá la respuesta falsa.<br>\n    • <strong>Si le preguntas al mentiroso:</strong> Él mentirá sobre la respuesta sincera del otro. Como el sincero diría la verdad, el mentiroso invertirá la respuesta y también te dirá la respuesta falsa.<br><br>\n    Ambos guardianes coinciden en darte <strong>siempre la respuesta invertida</strong>, por lo que la opción contraria a lo que respondan es la libertad garantizada."
    },
    {
      "title": "El Enigma de los Dragones de Ojos Verdes",
      "tag": "TED-ED / COMMON KNOWLEDGE",
      "difficulty": "Muy Difícil",
      "premise": "En una isla remota viven <strong>100 dragones</strong> mágicos. Todos ellos tienen los <strong>ojos verdes</strong>, pero ellos no lo saben porque en la isla no hay espejos ni superficies reflectantes y tienen prohibido hablar entre sí sobre el color de sus ojos.<br><br>\n    Tienen una ley sagrada milenaria: si un dragón llega a deducir lógicamente y con 100% de certeza que tiene los ojos verdes, a medianoche exacta debe renunciar a sus poderes y convertirse en un gorrión para volar fuera de la isla.<br><br>\n    Todos los dragones son genios supremos de la deducción lógica y ven a los otros 99 dragones con ojos verdes todos los días. Un día, un monje humano visita la isla, reúne a todos los dragones y antes de irse proclama en voz alta:<br>\n    <em>'Al menos uno de vosotros tiene los ojos verdes'</em>.<br><br>\n    ¿Ocurre algo después de que el monje diga esto? Si todos ya veían a 99 dragones de ojos verdes... ¿cambió algo en realidad?",
      "hints": [
        "Aplica inducción matemática elemental. ¿Qué ocurriría si en la isla solo hubiera 1 dragón de ojos verdes?",
        "¿Qué ocurriría si hubiera exactamente 2 dragones de ojos verdes?",
        "La frase del monje no añade información sobre el color, sino sobre lo que CADA dragón sabe que los DEMÁS saben (Conocimiento Común)."
      ],
      "solution": "<strong>A la medianoche del día 100, ¡los 100 dragones se transforman en gorriones a la vez!</strong><br><br>\n    <strong>Demostración por Inducción:</strong><br>\n    • <strong>Si hubiera 1 solo dragón (N=1):</strong> Al oír al monje y mirar a su alrededor sin ver a ningún otro con ojos verdes, deduciría de inmediato que él es el único. Esa misma medianoche se transformaría.<br>\n    • <strong>Si hubiera 2 dragones (A y B, N=2):</strong> El dragón A mira a B y piensa: <em>'Si yo no tengo ojos verdes, B se ve como el único y se transformará esta noche (día 1)'</em>. B piensa exactamente lo mismo sobre A. Al llegar la mañana del día 2 y ver que ninguno de los dos se fue, ambos deducen con absoluta certeza: <em>'¡No se fue porque me vio a mí con ojos verdes!'</em>. A la medianoche del día 2, ambos se transforman.<br>\n    • <strong>Por inducción para N dragones:</strong> Para N dragones, el razonamiento necesita exactamente N días. Durante 99 noches nadie se transforma porque todos esperan a ver qué hacen los demás. En la mañana del día 100, al ver que ninguno de los 99 se ha marchado, cada uno comprende que él mismo es el dragón número 100 que faltaba. ¡A la medianoche 100, los 100 dragones vuelan libres a la vez!"
    },
    {
      "title": "El Cruce del Río: El Lobo, la Cabra y la Col",
      "tag": "ALGORITMOS CLÁSICOS",
      "difficulty": "Fácil / Medio",
      "premise": "Un campesino viaja con un <strong>lobo hambriento</strong>, una <strong>cabra</strong> y una <strong>col gigante</strong>. Llega a la orilla de un río ancho y encuentra una pequeña barca en la que solo cabe él y <strong>uno solo</strong> de los tres elementos a la vez.<br><br>\n    <strong>Peligros inminentes:</strong><br>\n    • Si el lobo se queda a solas con la cabra en cualquier orilla sin la presencia del campesino, el lobo se come a la cabra.<br>\n    • Si la cabra se queda a solas con la col sin el campesino, la cabra se come la col.<br>\n    • El lobo no come vegetales (la col está a salvo con el lobo).<br><br>\n    ¿Cuál es el número mínimo de viajes y la secuencia exacta para transportar a los tres al otro lado sanos y salvos?",
      "hints": [
        "El primer viaje es obligatorio: ¿cuál de los tres elementos no puede quedarse a solas con ninguno de los otros dos?",
        "En los viajes de vuelta, ¡la barca no tiene por qué ir vacía! Puedes regresar con un pasajero para deshacer un conflicto.",
        "Se resuelve en exactamente 7 viajes de barca."
      ],
      "solution": "<strong>Secuencia óptima en 7 viajes:</strong><br><br>\n    1. <strong>Viaje 1 (Ida):</strong> El campesino cruza con la <strong>cabra</strong> (el lobo y la col se quedan solos en paz). Deja a la cabra en la orilla B.<br>\n    2. <strong>Viaje 2 (Vuelta):</strong> El campesino regresa solo a la orilla A.<br>\n    3. <strong>Viaje 3 (Ida):</strong> El campesino cruza con el <strong>lobo</strong> a la orilla B.<br>\n    4. <strong>Viaje 4 (Vuelta CLAVE):</strong> Para no dejar al lobo con la cabra, el campesino <strong>se lleva de vuelta a la cabra</strong> a la orilla A.<br>\n    5. <strong>Viaje 5 (Ida):</strong> El campesino deja a la cabra en A y cruza con la <strong>col</strong> a la orilla B (junto al lobo pacífico).<br>\n    6. <strong>Viaje 6 (Vuelta):</strong> El campesino regresa solo a la orilla A.<br>\n    7. <strong>Viaje 7 (Ida final):</strong> El campesino recoge a la <strong>cabra</strong> y la cruza a la orilla B.<br><br>\n    ¡Los tres han cruzado indemnes!"
    },
    {
      "title": "El Gran Hotel de Hilbert (Huéspedes Infinitos)",
      "tag": "TED-ED / PARADOJAS MATEMÁTICAS",
      "difficulty": "Medio / Difícil",
      "premise": "El Gran Hotel de Hilbert tiene un número <strong>infinito numerable de habitaciones</strong> (1, 2, 3, 4, 5...) y todas están completamente ocupadas por un huésped cada una.<br><br>\n    <strong>Problema 1:</strong> Llega un nuevo huésped solitario pidiendo habitación. ¿Cómo puede el recepcionista darle una habitación privada sin echar a ningún huésped previo?<br><br>\n    <strong>Problema 2 (El reto real):</strong> Llega un autobús de longitud infinita transportando a un número <strong>infinito de nuevos viajeros</strong>. ¿Cómo puede el recepcionista alojar a todos los infinitos nuevos viajeros en habitaciones individuales sin desalojar a nadie a la calle?",
      "hints": [
        "En el infinito, 'estar lleno' no significa lo mismo que en un hotel finito. El infinito más uno sigue siendo infinito (∞ + 1 = ∞).",
        "Para el caso de 1 nuevo huésped: haz que cada huésped actual se mude a la habitación siguiente (n → n + 1).",
        "Para infinitos nuevos huéspedes: ¿cómo puedes vaciar un número infinito de habitaciones usando una operación matemática como la multiplicación?"
      ],
      "solution": "<strong>Solución basada en la aritmética de cardinales infinitos (David Hilbert):</strong><br><br>\n    <strong>Para alojar a 1 nuevo huésped:</strong><br>\n    El recepcionista pide a cada huésped de la habitación <em>n</em> que se mude a la habitación <em>n + 1</em>. El de la 1 pasa a la 2, el de la 2 a la 3, etc. Todos siguen teniendo habitación y la <strong>habitación 1 queda libre</strong> para el recién llegado.<br><br>\n    <strong>Para alojar al autobús de INFINITOS nuevos viajeros:</strong><br>\n    El recepcionista pide a cada huésped actual de la habitación <em>n</em> que se traslade a la habitación <strong>2n (el doble de su número actual)</strong>.<br>\n    • El huésped de la 1 va a la 2.<br>\n    • El de la 2 va a la 4.<br>\n    • El de la 3 va a la 6... y así sucesivamente.<br><br>\n    De este modo, todos los huéspedes originales ocupan ahora las habitaciones <strong>PARES</strong>, ¡dejando completamente vacías todas las habitaciones <strong>IMPARES (1, 3, 5, 7, 9...)</strong>! Como hay infinitos números impares, los infinitos nuevos pasajeros del autobús se alojan cómodamente uno en cada habitación impar."
    },
    {
      "title": "La Balanza y las 12 Monedas (El Enigma Clásico)",
      "tag": "TEORÍA DE INFORMACIÓN",
      "difficulty": "Extrema",
      "premise": "Tienes <strong>12 monedas de oro</strong> aparentemente idénticas en forma, tamaño y brillo. Sin embargo, exactamente <strong>1 de ellas es FALSA</strong>: tiene un peso diferente a las demás, pero tú <strong>NO sabes si pesa MÁS o pesa MENOS</strong>.<br><br>\n    Dispones de una balanza clásica de dos platos.<br><br>\n    ¿Cómo puedes identificar con total seguridad cuál es la moneda falsa y determinar si es más pesada o más liviana utilizando la balanza <strong>exactamente 3 veces</strong>?",
      "hints": [
        "Cada pesada en una balanza de dos platos tiene 3 posibles resultados: se inclina a la izquierda, a la derecha, o se equilibra. En 3 pesadas tienes 3^3 = 27 resultados posibles de información.",
        "Empieza dividiendo las monedas en tres grupos iguales de 4 monedas: (4 vs 4, dejando 4 fuera).",
        "Si los dos platos pesan igual en la primera pesada, ¡sabes que las 8 monedas pesadas son auténticas y la falsa está entre las 4 restantes!"
      ],
      "solution": "<strong>Estrategia óptima de 3 pesadas:</strong><br><br>\n    Numera las monedas del 1 al 12 y divide en tres grupos: A (1,2,3,4), B (5,6,7,8) y C (9,10,11,12).<br><br>\n    <strong>Pesada 1:</strong> Pesas el grupo A (1,2,3,4) contra el grupo B (5,6,7,8).<br><br>\n    • <strong>Caso 1: Se equilibran.</strong> La moneda falsa está obligatoriamente en C (9,10,11,12) y sabemos que 1 al 8 son 100% auténticas.<br>\n      - <em>Pesada 2:</em> Pesas (9,10,11) contra 3 monedas auténticas (1,2,3). Si se equilibran, la falsa es la 12 (en la <em>Pesada 3</em> la comparas con la 1 y sabes si pesa más o menos). Si no se equilibran, ya sabes si la falsa es más pesada o más ligera, y pesando la 9 contra la 10 en la <em>Pesada 3</em> la descubres en el acto.<br><br>\n    • <strong>Caso 2: La balanza se inclina (por ejemplo A baja y B sube).</strong> Sabes que C (9,10,11,12) son auténticas, y que o bien en A hay una moneda pesada o en B hay una liviana.<br>\n      - <em>Pesada 2 (Rotación clave):</em> Pesas (1, 2, 5) en un plato contra (3, 4, 6) en el otro, dejando fuera la 7 y la 8, y reemplazando con monedas auténticas de C.<br>\n      - Observando si la inclinación se mantiene, se invierte o se equilibra, aislarás la moneda falsa en la <strong>Pesada 3</strong> de forma infalible."
    },
    {
      "title": "Las Tres Cajas Mal Etiquetadas",
      "tag": "TED-ED / DEDUCCIÓN MÍNIMA",
      "difficulty": "Fácil / Medio",
      "premise": "Frente a ti hay 3 cajas cerradas:<br>\n    • Una caja contiene solo <strong>Manzanas</strong>.<br>\n    • Otra caja contiene solo <strong>Naranjas</strong>.<br>\n    • La tercera caja contiene una <strong>Mezcla de Manzanas y Naranjas</strong>.<br><br>\n    Cada caja tiene una etiqueta pegada exteriormente ('Manzanas', 'Naranjas', 'Mezcla'). Sin embargo, te avisan de que <strong>ABSOLUTAMENTE TODAS LAS ETIQUETAS ESTÁN MAL COLOCADAS</strong> (ninguna caja coincide con su etiqueta).<br><br>\n    Solo se te permite meter la mano con los ojos cerrados en <strong>UNA SOLA CAJA</strong> y sacar <strong>UNA SOLA FRUTA</strong> sin mirar el resto. ¿De qué caja debes sacar esa fruta para etiquetar correctamente las 3 cajas?",
      "hints": [
        "La clave crucial es que el 100% de las etiquetas están equivocadas: no hay ninguna etiqueta correcta.",
        "Si sacas una fruta de la caja que dice 'Manzanas' y sale una manzana, ¿puedes deducir qué hay en esa caja? (Podría ser la de mezcla).",
        "¿Qué caja te garantiza que lo que saques define el contenido total de esa caja?"
      ],
      "solution": "<strong>¡Debes sacar una fruta de la caja con la etiqueta 'MEZCLA'!</strong><br><br>\n    <strong>Demostración lógica:</strong><br>\n    Como sabes con certeza que la etiqueta 'Mezcla' está <strong>MAL</strong>, esa caja solo puede contener una de dos cosas: o es 100% Manzanas o es 100% Naranjas (no puede ser mezcla).<br><br>\n    1. Metes la mano en la caja etiquetada como <strong>'Mezcla'</strong> y sacas una fruta:<br>\n       • Supongamos que sacas una <strong>MANZANA</strong>. ¡Significa que esa caja es la de <strong>MANZANAS</strong>!<br>\n    2. Ahora solo te quedan dos cajas por etiquetar: la que tiene la etiqueta 'Naranjas' y la que tiene la etiqueta 'Manzanas'.<br>\n    3. Como la caja etiquetada 'Naranjas' NO puede ser la de naranjas (porque todas están mal) y tampoco puede ser la de manzanas (ya la encontramos), <strong>¡por eliminación obligatoria tiene que ser la de MEZCLA!</strong><br>\n    4. Y la caja etiquetada como 'Manzanas' es por tanto la de <strong>NARANJAS</strong>.<br><br>\n    ¡Con una sola fruta de la caja 'Mezcla' resuelves el problema por completo!"
    },
    {
      "title": "La Cuerda Ardiente y los 45 Minutos",
      "tag": "PENSAMIENTO LATERAL / FÍSICA",
      "difficulty": "Medio",
      "premise": "Dispones de <strong>dos cuerdas</strong> de tela y una caja de cerillas. Sabes que cada una de las cuerdas tarda <strong>exactamente 1 hora (60 minutos)</strong> en quemarse de un extremo al otro.<br><br>\n    Sin embargo, las cuerdas son <strong>no homogéneas</strong>: su grosor y densidad varían de forma irregular a lo largo de su longitud (por ejemplo, la primera mitad de la cuerda podría tardar 10 minutos y la otra mitad 50 minutos). No puedes cortar las cuerdas por la mitad porque no arden de forma uniforme.<br><br>\n    ¿Cómo puedes medir con absoluta precisión un lapso de <strong>exactamente 45 minutos</strong>?",
      "hints": [
        "Si prendes fuego a una cuerda de 60 minutos por ambos extremos a la vez... ¿cuánto tardará en consumirse por completo?",
        "No importa que la cuerda sea irregular: si arde por los dos extremos a la vez, las dos llamas se encontrarán en exactamente la mitad del tiempo total (30 minutos).",
        "Combina las dos cuerdas encendiendo varios extremos simultáneamente."
      ],
      "solution": "<strong>Procedimiento para 45 minutos exactos:</strong><br><br>\n    1. <strong>Minuto 0:</strong> Enciende la <strong>Cuerda A por AMBOS extremos</strong> a la vez, y simultáneamente enciende la <strong>Cuerda B por UN solo extremo</strong>.<br><br>\n    2. Como la Cuerda A arde por ambos lados al mismo tiempo, tardará exactamente <strong>30 minutos</strong> en consumirse por completo (las dos llamas se juntan en el medio).<br><br>\n    3. <strong>Minuto 30 exacto:</strong> En el momento justo en que la Cuerda A se extingue por completo, a la Cuerda B le quedan exactamente <strong>30 minutos de combustión</strong> restante.<br><br>\n    4. En ese mismo instante (minuto 30), <strong>enciendes el OTRO extremo de la Cuerda B</strong>. Al estar ardiendo ahora por ambos extremos, esos 30 minutos restantes se consumirán a doble velocidad, tardando <strong>exactamente 15 minutos</strong> en extinguirse.<br><br>\n    30 minutos + 15 minutos = <strong>¡45 minutos exactos medidos a la perfección!</strong>"
    },
    {
      "title": "El Cumpleaños Secreto de Cheryl",
      "tag": "ENIGMA VIRAL DE SINGAPUR",
      "difficulty": "Muy Difícil",
      "premise": "Albert y Bernard acaban de conocer a Cheryl y quieren saber cuándo es su cumpleaños. Cheryl les da una lista con <strong>10 posibles fechas</strong>:<br>\n    • 15 de mayo, 16 de mayo, 19 de mayo<br>\n    • 17 de junio, 18 de junio<br>\n    • 14 de julio, 16 de julio<br>\n    • 14 de agosto, 15 de agosto, 17 de agosto<br><br>\n    Luego, Cheryl le susurra al oído a Albert <strong>solo el MES</strong>, y a Bernard <strong>solo el DÍA</strong>.<br><br>\n    A continuación se produce la siguiente conversación lógica entre ellos:<br>\n    1. <strong>Albert dice:</strong> <em>'Yo no sé cuándo es el cumpleaños de Cheryl, pero sé con certeza que Bernard tampoco lo sabe.'</em><br>\n    2. <strong>Bernard responde:</strong> <em>'Al principio yo no lo sabía, pero ahora que has dicho eso, ¡ya sé exactamente cuándo es!'</em><br>\n    3. <strong>Albert concluye:</strong> <em>'¡Pues ahora yo también sé cuándo es!'</em><br><br>\n    ¿En qué fecha exacta es el cumpleaños de Cheryl?",
      "hints": [
        "Fíjate en los días únicos: el 18 y el 19 solo aparecen una vez en toda la lista (18 de junio y 19 de mayo).",
        "Si Bernard tuviera el 18 o el 19, sabría la fecha de inmediato. ¿Cómo puede estar Albert 100% seguro de que Bernard NO lo sabe?",
        "Albert sabe el mes. Para que Albert esté seguro de que Bernard no lo sabe, el mes de Albert no puede contener ni el 18 ni el 19. Eso descarta Mayo y Junio enteros."
      ],
      "solution": "<strong>¡El cumpleaños de Cheryl es el 16 de JULIO!</strong><br><br>\n    <strong>Deducción paso a paso:</strong><br>\n    1. <strong>Primera frase de Albert:</strong> Los únicos días únicos son el 19 (mayo) y el 18 (junio). Si Bernard tuviera esos números, sabría la fecha en el acto. Pero Albert dice que sabe con total certeza que Bernard no lo sabe. Eso significa que el mes que le dijeron a Albert <strong>NO puede ser ni Mayo ni Junio</strong>. Quedan solo <strong>Julio y Agosto</strong>.<br><br>\n    2. <strong>Frase de Bernard:</strong> Bernard dice que ahora ya lo sabe. Bernard tenía los días restantes de Julio y Agosto: 14, 15, 16, 17. Si su número fuera 14, no sabría si es 14 de julio o 14 de agosto. Como dice que ya lo sabe, su número <strong>NO es 14</strong>. Quedan solo tres fechas posibles: <strong>16 de julio, 15 de agosto y 17 de agosto</strong>.<br><br>\n    3. <strong>Segunda frase de Albert:</strong> Albert dice que ahora él también lo sabe. Si el mes de Albert fuera Agosto, dudaría entre el 15 y el 17 de agosto. Como Albert ya sabe la fecha sin dudar, su mes tiene que ser <strong>JULIO</strong>.<br><br>\n    Por tanto, la única fecha posible en julio que quedaba es el <strong>16 de julio</strong>."
    },
    {
      "title": "El Problema del Jeep y el Cruce del Desierto",
      "tag": "TED-ED / OPTIMIZACIÓN DE RECURSOS",
      "difficulty": "Difícil",
      "premise": "Deseas cruzar la mayor distancia posible en un desierto implacable. Dispones de <strong>3 jeeps idénticos</strong> y una base de combustible ilimitada en el punto de partida.<br><br>\n    • Cada jeep tiene un depósito con capacidad para <strong>100 litros</strong> de combustible.<br>\n    • Cada jeep consume <strong>1 litro por cada kilómetro</strong> recorrido (autonomía máxima de 100 km en solitario).<br>\n    • Los jeeps pueden transferir combustible entre sí en cualquier momento.<br>\n    • Para que la misión tenga éxito, <strong>un solo jeep explorador debe llegar lo más lejos posible</strong> hacia adelante, mientras que los otros 2 jeeps de apoyo deben regresar a la base sanos y salvos sin quedarse sin gasolina en el desierto.<br><br>\n    ¿A qué distancia máxima de la base puede llegar el jeep explorador?",
      "hints": [
        "Los 3 jeeps empiezan viajando juntos. En cierto punto X, un jeep transfiere su gasolina sobrante a los otros dos y se da la vuelta a la base.",
        "Para que el jeep de apoyo regrese a la base, debe guardar exactamente tantos litros como kilómetros haya recorrido.",
        "Calcula cuándo los depósitos de los jeeps restantes pueden llenarse al 100%."
      ],
      "solution": "<strong>¡La distancia máxima alcanzada es de 150 Kilómetros!</strong> (Un 50% más que la capacidad del tanque).<br><br>\n    <strong>Estrategia coordinada de relevos:</strong><br>\n    1. <strong>Kilómetro 0 a 20:</strong> Salen los 3 jeeps juntos. Al recorrer 20 km, los 3 jeeps han consumido 20 litros cada uno (les quedan 80 L a cada uno).<br>\n    2. En el km 20, el <strong>Jeep 3</strong> transfiere 20 litros al Jeep 1 y 20 litros al Jeep 2. Ahora el Jeep 1 y el Jeep 2 vuelven a tener sus depósitos llenos al <strong>100% (100 litros)</strong>, mientras que al Jeep 3 le quedan 40 litros: los justos para recorrer los 20 km de vuelta a la base.<br>\n    3. <strong>Kilómetro 20 a 50 (30 km más):</strong> El Jeep 1 y el Jeep 2 continúan juntos hasta el km 50. Ambos han consumido 30 litros (les quedan 70 L a cada uno).<br>\n    4. En el km 50, el <strong>Jeep 2</strong> transfiere 20 litros al Jeep 1 (llenando el depósito del Jeep 1 de nuevo a 100 L) y se queda con 50 litros: exactos para regresar los 50 km de vuelta a la base.<br>\n    5. <strong>Kilómetro 50 en adelante:</strong> El Jeep 1 tiene ahora el depósito al 100% en el kilómetro 50. ¡Avanza sus 100 km de autonomía completa y alcanza el <strong>Kilómetro 150</strong>!"
    },
    {
      "title": "Los 3 Dioses de la Lógica (Verdad, Mentira y Azar)",
      "tag": "GEORGE BOOLOS / MÁXIMA DIFICULTAD",
      "difficulty": "Extrema",
      "premise": "Frente a ti hay tres dioses llamados <strong>Verdad</strong>, <strong>Mentira</strong> y <strong>Azar</strong> (no sabes cuál es cuál):<br>\n    • <strong>Verdad</strong> siempre dice la verdad.<br>\n    • <strong>Mentira</strong> siempre miente.<br>\n    • <strong>Azar</strong> responde de forma completamente aleatoria (verdad o mentira según una moneda al aire).<br><br>\n    Los dioses entienden español pero responden en su propia lengua sagrada con las palabras <strong>'da'</strong> y <strong>'ja'</strong>. Una significa 'SÍ' y la otra significa 'NO', pero tú <strong>NO sabes qué palabra significa cuál</strong>.<br><br>\n    Puedes hacer exactamente <strong>tres preguntas de Sí o No</strong> (cada pregunta dirigida a un solo dios). ¿Cómo puedes descubrir la identidad de los tres dioses?",
      "hints": [
        "El dios del Azar es inútil porque sus respuestas no contienen información. Tu primera pregunta debe identificar a un dios que con seguridad NO sea Azar.",
        "Para resolver el problema del idioma ('da' y 'ja'), formula una pregunta condicional anidada: '¿'da' significa sí si y solo si...?'",
        "Si preguntas: '¿'da' significa sí si y solo si tú eres Verdad?', la respuesta 'da' te dará la misma verdad tanto si 'da' significa sí como si significa no."
      ],
      "solution": "<strong>Considerado por los lógicos como 'El acertijo lógico más difícil del mundo'.</strong><br><br>\n    <strong>El truco lingüístico universal:</strong><br>\n    A cualquier pregunta P, debes añadir la estructura: <em>'Si yo te preguntara P, ¿responderías 'da'?'</em>. Esta construcción neutraliza matemáticamente tanto la mentira del dios como el significado desconocido de 'da'/'ja'. Si P es verdad, el dios siempre dirá 'da'; si P es falso, siempre dirá 'ja'.<br><br>\n    <strong>Las 3 Preguntas:</strong><br>\n    1. <strong>Pregunta 1 (al Dios B):</strong> <em>'Si yo te preguntara si el Dios A es Azar, ¿responderías 'da'?'</em><br>\n       • Si B responde 'da': Si B no es Azar, entonces A es Azar. Si B es Azar, B no es C. En cualquier caso, <strong>C NO es Azar</strong>.<br>\n       • Si B responde 'ja': Por la misma simetría lógica, <strong>A NO es Azar</strong>.<br>\n       (Ahora tienes un dios identificado que con certeza es Verdad o Mentira, llamémosle X).<br><br>\n    2. <strong>Pregunta 2 (al Dios X que no es Azar):</strong> <em>'Si yo te preguntara si tú eres Verdad, ¿responderías 'da'?'</em>. Te revelará de inmediato si él es Verdad o Mentira.<br><br>\n    3. <strong>Pregunta 3 (al mismo Dios X):</strong> <em>'Si yo te preguntara si el Dios B es Azar, ¿responderías 'da'?'</em>. Te revelará si B es Azar.<br><br>\n    ¡Por descarte, las 3 identidades quedan perfectamente establecidas!"
    },
    {
      "title": "El Reto de los Sombreros de Hamming",
      "tag": "TED-ED / CÓDIGOS DE INFORMACIÓN",
      "difficulty": "Muy Difícil",
      "premise": "<strong>7 prisioneros</strong> son colocados en una sala. A cada uno se le coloca en la cabeza un sombrero que puede ser <strong>ROJO o AZUL</strong> de forma completamente independiente y aleatoria.<br><br>\n    • Cada prisionero puede ver los sombreros de los otros 6 compañeros, pero <strong>no puede ver su propio sombrero</strong> ni hablar.<br>\n    • Al sonar una campana, todos deben escribir simultáneamente en una pizarra una de tres opciones: <strong>'ROJO'</strong>, <strong>'AZUL'</strong> o <strong>'PASO' (en blanco)</strong>.<br>\n    • El grupo entero queda en libertad si y solo si: <strong>al menos un prisionero adivina correctamente su color Y ninguno comete ningún fallo</strong> (los que pasan no cuentan como fallo ni acierto).<br><br>\n    Si adivinan al azar, la probabilidad de éxito es ínfima. ¿Qué estrategia colectiva les permite salvarse con un asombroso <strong>87.5% de probabilidad (7 de cada 8 veces)</strong>?",
      "hints": [
        "Para ganar, necesitas que cuando fallen, fallen TODOS juntos a la vez (concentrar todos los errores en un solo caso), y que cuando acierten, acierte exactamente 1.",
        "7 sombreros binarios dan 2^7 = 128 combinaciones posibles.",
        "Usa la teoría de códigos de Hamming (7,4) de detección y corrección de errores de telecomunicaciones."
      ],
      "solution": "<strong>¡Estrategia basada en Códigos de Corrección de Errores de Hamming! (87.5% de éxito).</strong><br><br>\n    <strong>La clave conceptual:</strong><br>\n    Los prisioneros acuerdan de antemano un conjunto de 16 combinaciones especiales de sombreros llamadas 'palabras de código' (separadas entre sí por al menos 3 diferencias, como en el código de Hamming 7,4).<br><br>\n    <strong>Regla individual para cada prisionero:</strong><br>\n    Cada prisionero mira los 6 sombreros de sus compañeros:<br>\n    1. Si asumiendo que él tiene sombrero ROJO se forma una palabra de código especial, entonces él <strong>adivina AZUL</strong> (lo contrario).<br>\n    2. Si asumiendo que él tiene sombrero AZUL se forma una palabra de código especial, entonces él <strong>adivina ROJO</strong>.<br>\n    3. En cualquier otro caso, el prisionero <strong>PASA</strong>.<br><br>\n    <strong>Resultado matemático:</strong><br>\n    • En 16 de las 128 configuraciones (12.5% de las veces), la combinación real es exactamente una palabra de código: los 7 prisioneros se equivocan a la vez y pierden.<br>\n    • En las 112 configuraciones restantes (<strong>87.5% de las veces</strong>), la combinación real está a exactamente 1 sombrero de distancia de una palabra de código: ¡exactamente 1 prisionero adivina su color correctamente y los otros 6 pasan!<br><br>\n    ¡Se salvan 7 de cada 8 partidas!"
    },
    {
      "title": "Las 100 Lámparas en el Pasillo",
      "tag": "TEORÍA DE NÚMEROS",
      "difficulty": "Medio",
      "premise": "En un pasillo larguísimo hay <strong>100 lámparas numeradas del 1 al 100</strong>, cada una con su interruptor de cadena. Inicialmente, todas las lámparas están <strong>APAGADAS</strong>.<br><br>\n    Pasan 100 personas consecutivas por el pasillo realizando la siguiente acción:<br>\n    • La <strong>persona 1</strong> pasa y tira de la cadena de todas las lámparas (todas las que sean múltiplos de 1: 1, 2, 3, 4, 5... encendiéndolas todas).<br>\n    • La <strong>persona 2</strong> pasa y tira de la cadena de los múltiplos de 2 (2, 4, 6, 8...), apagándolas.<br>\n    • La <strong>persona 3</strong> tira de la cadena de los múltiplos de 3 (3, 6, 9, 12...), alternando su estado.<br>\n    • Y así sucesivamente, hasta que la <strong>persona 100</strong> solo cambia el interruptor de la lámpara 100.<br><br>\n    Al finalizar el desfile de las 100 personas... ¿qué números de lámparas quedan exactamente <strong>ENCENDIDAS</strong> y qué propiedad matemática única comparten?",
      "hints": [
        "Una lámpara cambia de estado cada vez que pasa un divisor de su número. Por ejemplo, la lámpara 12 cambia con las personas 1, 2, 3, 4, 6 y 12.",
        "Para que una lámpara quede encendida al final, su interruptor ha tenido que ser accionado un número IMPAR de veces.",
        "¿Qué tipo de números tienen un número impar de divisores positivos?"
      ],
      "solution": "<strong>Quedan encendidas exactamente las lámparas: 1, 4, 9, 16, 25, 36, 49, 64, 81 y 100.</strong><br><br>\n    <strong>Explicación matemática (Cuadrados Perfectos):</strong><br>\n    El interruptor de la lámpara <em>N</em> es presionado exactamente tantas veces como <strong>divisores</strong> tenga el número <em>N</em>.<br><br>\n    Casi todos los números enteros tienen divisores que vienen en <strong>parejas distintas</strong> (por ejemplo para el 12: 1×12, 2×6, 3×4 = 6 divisores, número par). Como cada par de pulsaciones enciende y vuelve a apagar la bombilla, cualquier número con una cantidad par de divisores termina <strong>APAGADO</strong>.<br><br>\n    Los <strong>ÚNICOS números que tienen un número impar de divisores</strong> son los <strong>cuadrados perfectos</strong>, porque uno de sus divisores se multiplica por sí mismo (por ejemplo para el 16: 1×16, 2×8, y 4×4; el 4 no tiene una pareja distinta y solo se cuenta una vez, dando 5 divisores).<br><br>\n    Por tanto, ¡solo los 10 cuadrados perfectos del 1 al 100 permanecen encendidos!"
    },
    {
      "title": "Suma y Producto (El Acertijo Imposible de Freudenthal)",
      "tag": "LÓGICA EPISTÉMICA / 1969",
      "difficulty": "Extremo",
      "premise": "Se eligen dos números enteros distintos, ambos <strong>mayores que 1</strong>, cuya suma es <strong>100 o menos</strong>. Al señor S se le dice solo su <strong>Suma</strong> y al señor P solo su <strong>Producto</strong>. Ambos son lógicos perfectos y lo saben.<br><br>Mantienen esta conversación:<br>• <strong>P:</strong> «No sé cuáles son los números».<br>• <strong>S:</strong> «Ya sabía que no lo sabías».<br>• <strong>P:</strong> «Pues ahora ya los sé».<br>• <strong>S:</strong> «Entonces yo también».<br><br>¿Cuáles son los dos números?",
      "hints": [
        "Si el producto fuera de dos primos (por ejemplo 3×7=21), P lo sabría al instante. Así que el producto NO se descompone de una sola forma.",
        "S sabe de antemano que P no puede saberlo: eso significa que NINGUNA forma de partir su suma en dos números da dos primos. Por la conjetura de Goldbach, la suma es impar y suma−2 no es primo.",
        "Las sumas que cumplen eso son: 11, 17, 23, 27, 29, 35, 37, 41, 47, 53. Ahora busca un producto que, de todas sus descomposiciones, solo una tenga una suma de esa lista."
      ],
      "solution": "<strong>Los números son 4 y 13</strong> (S tiene 17 y P tiene 52).<br><br>1. P tiene 52 = 4×13 = 2×26. No sabe cuál es.<br>2. S tiene 17. Todas sus particiones (2+15, 3+14, 4+13…) dan productos ambiguos, así que sabía que P no podía saberlo. Las sumas que cumplen esto son 11, 17, 23, 27, 29, 35, 37, 41, 47 y 53.<br>3. P descarta 2+26 = 28 (no está en la lista). Solo le queda 4+13 = 17: ¡ya lo sabe!<br>4. S revisa sus particiones de 17 y comprueba que 4+13 es la ÚNICA que permitiría a P deducirlo. Por eso él también lo sabe.<br><br>Lo planteó el matemático Hans Freudenthal en 1969 y fue popularizado por Martin Gardner. Es famoso porque parece que no hay información suficiente… y la hay."
    },
    {
      "title": "Los 100 Prisioneros y la Bombilla",
      "tag": "PROTOCOLOS / ESTRATEGIA",
      "difficulty": "Difícil",
      "premise": "100 prisioneros están en celdas aisladas. Cada día el alcaide elige a uno <strong>al azar</strong> (puede repetir) y lo lleva a una sala con una única <strong>bombilla</strong> y su interruptor. El prisionero puede encenderla, apagarla o dejarla como está. Nadie más ve la bombilla.<br><br>En cualquier momento, cualquier prisionero puede declarar: <strong>«Todos hemos pasado ya por la sala»</strong>. Si es verdad, todos son liberados. Si es mentira, todos son ejecutados.<br><br>Antes de empezar pueden reunirse una vez para acordar un plan. La bombilla empieza apagada. ¿Qué plan garantiza la libertad al 100%?",
      "hints": [
        "La bombilla solo guarda 1 bit de información. No intentes que todos cuenten: que cuente uno solo.",
        "Elegid a un prisionero como 'Contador'. Es el único que puede APAGAR la bombilla.",
        "Cada uno de los demás solo puede ENCENDERLA una única vez en toda su vida."
      ],
      "solution": "<strong>Estrategia del Contador.</strong><br><br>• Se elige a un prisionero como <strong>Contador</strong>.<br>• Los otros 99: la primera vez que entren y vean la bombilla <strong>apagada</strong>, la encienden. Solo lo hacen UNA vez. En el resto de visitas no tocan nada.<br>• El Contador: cada vez que entra y la ve <strong>encendida</strong>, la apaga y suma 1 a su cuenta mental.<br>• Cuando su cuenta llega a <strong>99</strong>, sabe con certeza que los 99 restantes han pasado por la sala, y hace la declaración.<br><br>Es lento (de media unos 28 años), pero infalible."
    },
    {
      "title": "Los Dos Huevos y el Rascacielos de 100 Plantas",
      "tag": "ENTREVISTA DE GOOGLE / OPTIMIZACIÓN",
      "difficulty": "Difícil",
      "premise": "Tienes <strong>2 huevos idénticos</strong> y un edificio de <strong>100 plantas</strong>. Existe una planta crítica: desde ella o más arriba, el huevo se rompe al caer; desde más abajo, no se rompe (y puedes reutilizarlo).<br><br>Si rompes los dos huevos sin haber descubierto la planta crítica, pierdes.<br><br>¿Cuál es el <strong>número mínimo de lanzamientos</strong> que garantiza encontrar la planta crítica en el peor de los casos? ¿Desde qué plantas lanzarías?",
      "hints": [
        "Con un solo huevo no tienes elección: deberías probar planta a planta desde abajo.",
        "El primer huevo sirve para acotar un tramo; el segundo, para recorrerlo de uno en uno.",
        "Si el primer lanzamiento es desde la planta N y se rompe, te quedan N−1 lanzamientos. Por eso los saltos deben ir reduciéndose de uno en uno: N, N−1, N−2…"
      ],
      "solution": "<strong>14 lanzamientos en el peor caso.</strong><br><br>Se busca el menor N tal que N + (N−1) + (N−2) + … + 1 ≥ 100. Como 14×15/2 = 105, N = 14.<br><br>Lanza el primer huevo desde las plantas: <strong>14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100</strong>.<br><br>Cuando se rompa, usa el segundo huevo planta a planta desde la última planta segura. Como cada salto es uno más corto que el anterior, la suma total de lanzamientos nunca pasa de 14.<br><br>Ejemplo: se rompe en la 14 → pruebas de la 1 a la 13 (1 + 13 = 14). Se rompe en la 27 → pruebas de la 15 a la 26 (2 + 12 = 14)."
    },
    {
      "title": "Los 25 Caballos sin Cronómetro",
      "tag": "ENTREVISTA TÉCNICA / ELIMINACIÓN",
      "difficulty": "Medio",
      "premise": "Tienes <strong>25 caballos</strong> y un hipódromo con solo <strong>5 calles</strong>. No tienes cronómetro: lo único que sabes de cada carrera es el <strong>orden de llegada</strong>. Cada caballo corre siempre igual de rápido.<br><br>¿Cuál es el <strong>número mínimo de carreras</strong> necesario para saber cuáles son los <strong>3 caballos más rápidos</strong>, y en qué orden?",
      "hints": [
        "Empieza haciendo 5 carreras de 5 caballos. Con eso no basta, pero ya puedes eliminar a muchos.",
        "Haz una sexta carrera con los 5 ganadores. El ganador de esa carrera es el más rápido de todos.",
        "Piensa qué caballos todavía pueden ser el 2º y el 3º. Son exactamente 5."
      ],
      "solution": "<strong>7 carreras.</strong><br><br>• <strong>Carreras 1–5:</strong> 5 grupos de 5. Los dos últimos de cada grupo quedan eliminados.<br>• <strong>Carrera 6:</strong> los 5 ganadores. Supón que el orden es A1, B1, C1, D1, E1. A1 es el caballo más rápido. Los grupos D y E quedan eliminados enteros (ni sus ganadores entran en el top 3).<br>• Candidatos al 2º y 3º puesto: <strong>A2, A3, B1, B2 y C1</strong> (C2 no puede, porque C1, B1 y A1 ya van por delante).<br>• <strong>Carrera 7:</strong> esos 5. Los dos primeros son el 2º y el 3º más rápidos del total."
    },
    {
      "title": "El Tablero de Ajedrez Mutilado",
      "tag": "MARTIN GARDNER / INVARIANTES",
      "difficulty": "Medio",
      "premise": "Un tablero de ajedrez de 8×8 tiene 64 casillas. Le recortamos <strong>dos esquinas opuestas</strong> (la de abajo a la izquierda y la de arriba a la derecha), quedando <strong>62 casillas</strong>.<br><br>Tienes <strong>31 fichas de dominó</strong>, y cada una cubre exactamente 2 casillas adyacentes.<br><br>¿Puedes cubrir por completo el tablero mutilado con las 31 fichas, sin solaparlas ni sacarlas del tablero?",
      "hints": [
        "No intentes probar combinaciones: hay demasiadas. Busca una propiedad que no cambie.",
        "Fíjate en los colores de las casillas. ¿De qué color son las dos esquinas recortadas?",
        "¿Qué colores cubre siempre una ficha de dominó, se ponga como se ponga?"
      ],
      "solution": "<strong>Es imposible.</strong><br><br>Las dos esquinas opuestas de un tablero son siempre del <strong>mismo color</strong>. Al quitarlas, quedan <strong>32 casillas de un color y 30 del otro</strong>.<br><br>Cada ficha de dominó cubre siempre <strong>una casilla blanca y una negra</strong>, así que 31 fichas cubren 31 blancas y 31 negras. Nunca podrán cubrir 32 de un color y 30 del otro.<br><br>Es el ejemplo clásico de cómo un 'invariante' (algo que no cambia hagas lo que hagas) resuelve en un segundo un problema que parece de fuerza bruta."
    },
    {
      "title": "La Hormiga en la Cuerda Elástica",
      "tag": "PARADOJA MATEMÁTICA / SERIES",
      "difficulty": "Difícil",
      "premise": "Una hormiga empieza a caminar por una cuerda elástica de <strong>1 km</strong> de longitud, a <strong>1 cm por segundo</strong>.<br><br>Al final de cada segundo, alguien estira la cuerda de forma uniforme y la alarga <strong>1 km más</strong> (1 km, luego 2 km, luego 3 km…). Al estirarse, la hormiga es arrastrada junto con el trozo de cuerda en el que está.<br><br>¿Llegará la hormiga alguna vez al otro extremo de la cuerda?",
      "hints": [
        "No pienses en centímetros: piensa en qué FRACCIÓN de la cuerda ha recorrido la hormiga.",
        "Al estirar la cuerda de forma uniforme, la fracción ya recorrida no cambia.",
        "En el segundo n la hormiga avanza 1/(100.000·n) de la cuerda. ¿Qué pasa con la suma 1 + 1/2 + 1/3 + 1/4…?"
      ],
      "solution": "<strong>Sí, llega. Aunque parezca imposible.</strong><br><br>Cuando la cuerda se estira de forma uniforme, la hormiga conserva la <strong>fracción</strong> del recorrido que ya llevaba. En el primer segundo recorre 1 cm de 1 km (1/100.000 de la cuerda); en el segundo, 1 cm de 2 km (1/200.000), y así sucesivamente.<br><br>La fracción total recorrida es (1/100.000) × (1 + 1/2 + 1/3 + 1/4 + …). Esta suma es la <strong>serie armónica</strong>, que crece sin límite (muy despacio, pero sin límite). Así que en algún momento la fracción llega a 1.<br><br>Eso sí: tardaría aproximadamente e<sup>100.000</sup> segundos, un número con más de 43.000 cifras. Muchísimo más que la edad del universo."
    },
    {
      "title": "La Caja con Dos Candados y el Cartero Ladrón",
      "tag": "CRIPTOGRAFÍA / INTERCAMBIO DE CLAVES",
      "difficulty": "Medio",
      "premise": "Ana quiere enviar un anillo de diamantes a Bruno por correo. El problema: el cartero <strong>roba todo lo que no va cerrado con candado</strong>.<br><br>Ana tiene una caja con argollas para varios candados, y tiene su propio candado con su llave. Bruno también tiene su propio candado con su llave. Pero <strong>ninguno tiene la llave del otro</strong>, y si envían una llave por correo, el cartero la copia o la roba.<br><br>¿Cómo puede Ana hacerle llegar el anillo a Bruno sin que se lo roben?",
      "hints": [
        "La caja puede viajar varias veces de ida y vuelta.",
        "La caja puede llevar dos candados puestos a la vez.",
        "Ana no necesita abrir el candado de Bruno, ni Bruno el de Ana."
      ],
      "solution": "<strong>Tres envíos.</strong><br><br>1. Ana mete el anillo, cierra la caja con <strong>su candado</strong> y la envía.<br>2. Bruno no puede abrirla, pero le pone también <strong>su candado</strong> y se la devuelve.<br>3. Ana quita <strong>su</strong> candado con su llave y la vuelve a enviar (ahora solo lleva el de Bruno).<br>4. Bruno abre su candado y saca el anillo.<br><br>La caja nunca viaja sin candado. Es la idea que hay detrás del protocolo de tres pasos de Shamir y del intercambio de claves de Diffie-Hellman, que protege las conexiones seguras de internet."
    },
    {
      "title": "El Problema de Josefo (El Círculo de los 41)",
      "tag": "HISTORIA / RECURSIÓN",
      "difficulty": "Difícil",
      "premise": "Según una leyenda inspirada en el historiador Flavio Josefo, <strong>41 personas</strong> atrapadas en una cueva se colocan en círculo y se numeran del 1 al 41.<br><br>Empezando por el 1, se van saltando de uno en uno y <strong>se elimina a cada segunda persona</strong>: cae el 2, luego el 4, el 6… y se sigue dando vueltas al círculo saltando siempre a los que ya han caído, hasta que solo queda <strong>uno</strong>.<br><br>¿Qué número debes elegir para ser el último superviviente?",
      "hints": [
        "Prueba con círculos pequeños: con 1, 2, 4 u 8 personas, ¿quién sobrevive siempre?",
        "Cuando el número de personas es una potencia de 2, siempre sobrevive el número 1.",
        "Escribe 41 como 32 + algo. ¿Cuántas personas tienen que caer para que queden exactamente 32?"
      ],
      "solution": "<strong>Debes ponerte en la posición 19.</strong><br><br>Si el círculo tiene un número de personas que es potencia de 2 (1, 2, 4, 8, 16, 32…), siempre sobrevive el que empieza a contar.<br><br>41 = 32 + 9. Cuando hayan caído 9 personas (el 2, 4, 6, 8, 10, 12, 14, 16 y 18), quedan exactamente 32 y le toca empezar a contar al <strong>19</strong>, así que él es el superviviente.<br><br>Fórmula general: si n = 2<sup>m</sup> + L, el superviviente es <strong>2L + 1</strong>. Aquí: 2×9 + 1 = 19."
    },
    {
      "title": "El Tablero del Diablo (64 Monedas)",
      "tag": "TEORÍA DE LA INFORMACIÓN / XOR",
      "difficulty": "Extremo",
      "premise": "Un carcelero coloca una moneda en cada una de las <strong>64 casillas</strong> de un tablero de ajedrez, cada una en cara o cruz al azar. Después esconde una llave bajo una casilla y se la enseña al <strong>prisionero 1</strong>.<br><br>El prisionero 1 debe dar la vuelta a <strong>exactamente una moneda</strong> (ni más ni menos) y salir. Luego entra el <strong>prisionero 2</strong>, que no ha visto nada, mira el tablero y debe señalar dónde está la llave.<br><br>Pueden pactar una estrategia antes. ¿Existe alguna que funcione <strong>siempre</strong>?",
      "hints": [
        "Numera las casillas del 0 al 63 y escribe cada número en binario con 6 cifras.",
        "Define el 'valor del tablero' como la operación XOR de los números de todas las casillas con la moneda en cara.",
        "Si el valor actual es V y la llave está en K, ¿qué casilla hay que voltear para que el nuevo valor sea exactamente K?"
      ],
      "solution": "<strong>Sí, gracias a la operación XOR.</strong><br><br>1. Numerad las casillas del 0 al 63 (6 bits cada una).<br>2. El 'valor del tablero' es el XOR (suma binaria sin acarreo) de los números de todas las casillas cuyas monedas están en <strong>cara</strong>.<br>3. El prisionero 1 calcula el valor actual V y la casilla de la llave K. Voltea la moneda de la casilla <strong>V XOR K</strong>. Voltear una moneda añade o quita ese número del XOR, así que el nuevo valor es V XOR (V XOR K) = <strong>K</strong>.<br>4. El prisionero 2 calcula el valor del tablero y le sale directamente la casilla de la llave.<br><br>Funciona con cualquier disposición inicial, incluso si la llave ya está 'bien señalada': en ese caso V XOR K = 0 y se voltea la casilla 0."
    },
    {
      "title": "El Niño que Nació en Martes",
      "tag": "PARADOJA DE PROBABILIDAD",
      "difficulty": "Muy Difícil",
      "premise": "Una persona te dice: <strong>«Tengo dos hijos. Uno de ellos es un niño que nació en martes»</strong>.<br><br>Supón que cada hijo tiene la misma probabilidad de ser niño o niña y de nacer en cualquier día de la semana, de forma independiente.<br><br>¿Cuál es la probabilidad de que <strong>los dos</strong> sean niños? (La respuesta intuitiva, 1/2, es incorrecta. Y la otra respuesta 'de experto', 1/3, también).",
      "hints": [
        "Cada hijo tiene 14 posibilidades (2 sexos × 7 días). Dos hijos: 14 × 14 = 196 combinaciones igual de probables.",
        "Cuenta solo las combinaciones en las que al menos uno es un niño nacido en martes.",
        "Cuidado con contar dos veces el caso 'niño-martes y niño-martes'."
      ],
      "solution": "<strong>La probabilidad es 13/27 (≈ 48%).</strong><br><br>Casos con al menos un niño nacido en martes:<br>• Primer hijo niño-martes: 14 combinaciones para el segundo.<br>• Segundo hijo niño-martes: 14 combinaciones para el primero.<br>• Hemos contado dos veces 'niño-martes / niño-martes': 14 + 14 − 1 = <strong>27</strong> casos.<br><br>De esos, ¿cuántos tienen dos niños? 7 + 7 − 1 = <strong>13</strong>.<br><br>Resultado: 13/27. El dato del martes, que parece irrelevante, cambia la probabilidad porque hace más especial al niño descrito. Cuanto más concreto es el dato, más se acerca el resultado a 1/2. Fue presentado por Gary Foshee en un congreso de 2010 y desató discusiones en medio mundo."
    },
    {
      "title": "Las 100 Hormigas en el Palo",
      "tag": "FÍSICA / CAMBIO DE PERSPECTIVA",
      "difficulty": "Medio",
      "premise": "Hay <strong>100 hormigas</strong> colocadas en posiciones al azar sobre un palo de <strong>1 metro</strong>, cada una mirando hacia un extremo al azar. Todas caminan a <strong>1 cm por segundo</strong>.<br><br>Cuando dos hormigas chocan de frente, ambas <strong>dan media vuelta</strong> al instante y siguen andando. Cuando una hormiga llega a un extremo, se cae del palo.<br><br>En el peor de los casos, ¿cuánto tiempo hay que esperar para estar seguros de que todas las hormigas se han caído?",
      "hints": [
        "Seguir los choques uno a uno es una pesadilla. Busca otra forma de mirarlo.",
        "Desde lejos, sin ver qué hormiga es cuál, ¿qué diferencia hay entre 'chocan y se dan la vuelta' y 'se cruzan sin tocarse'?",
        "Si las hormigas pudieran atravesarse, ¿cuánto tardaría la que más?"
      ],
      "solution": "<strong>100 segundos.</strong><br><br>Que dos hormigas choquen y se den la vuelta es, a efectos del conjunto, exactamente igual que si <strong>se atravesaran como fantasmas</strong>: solo se intercambian las 'etiquetas'.<br><br>Así que cada hormiga equivale a un punto que avanza recto hasta caerse. Lo máximo que puede recorrer es el palo entero: 100 cm a 1 cm/s = <strong>100 segundos</strong>, da igual cuántas hormigas haya o cómo choquen."
    },
    {
      "title": "Los 10 Sacos y la Báscula de Una Sola Pesada",
      "tag": "INGENIO / CODIFICACIÓN",
      "difficulty": "Medio",
      "premise": "Tienes <strong>10 sacos</strong> llenos de monedas de oro. En 9 de ellos cada moneda pesa <strong>10 gramos</strong>. En uno de ellos, todas las monedas son falsas y pesan <strong>9 gramos</strong>.<br><br>Tienes una <strong>báscula digital</strong> que indica el peso exacto, pero solo puedes usarla <strong>una única vez</strong>.<br><br>¿Cómo descubres cuál es el saco falso?",
      "hints": [
        "No hace falta pesar un saco entero. Puedes sacar monedas de los sacos.",
        "Si cogieras el mismo número de monedas de cada saco, no sabrías de dónde viene la diferencia.",
        "¿Y si sacas una cantidad distinta de cada saco?"
      ],
      "solution": "<strong>Coge 1 moneda del saco 1, 2 del saco 2, 3 del saco 3… y 10 del saco 10.</strong><br><br>En total son 55 monedas. Si todas fueran buenas, pesarían <strong>550 gramos</strong>.<br><br>Pésalas juntas. Cada moneda falsa resta 1 gramo, así que los gramos que falten te dicen el número del saco: si la báscula marca 543 g, faltan 7 g → el saco falso es el <strong>7</strong>."
    },
    {
      "title": "La Mosca de John von Neumann",
      "tag": "ANÉCDOTA HISTÓRICA / VELOCIDAD",
      "difficulty": "Fácil",
      "premise": "Dos trenes están a <strong>200 km</strong> de distancia en la misma vía y avanzan el uno hacia el otro, cada uno a <strong>50 km/h</strong>.<br><br>Una mosca sale de la parte delantera de un tren a <strong>75 km/h</strong>, vuela hasta el otro tren, da la vuelta al instante, vuelve al primero, y así una y otra vez, hasta que los trenes chocan y la aplastan.<br><br>¿Cuántos kilómetros ha volado la mosca en total?",
      "hints": [
        "Puedes sumar los infinitos tramos de ida y vuelta… o buscar un camino mucho más corto.",
        "¿Cuánto tiempo tardan los trenes en chocar?",
        "La mosca vuela sin parar a la misma velocidad durante todo ese tiempo."
      ],
      "solution": "<strong>150 km.</strong><br><br>Los trenes se acercan a 50 + 50 = 100 km/h, así que chocan en <strong>2 horas</strong>. La mosca vuela sin parar a 75 km/h durante esas 2 horas: 75 × 2 = 150 km.<br><br>Cuenta la anécdota que se lo plantearon a John von Neumann, que respondió al instante. Le dijeron: «Ah, ha visto el truco; la mayoría intenta sumar la serie infinita». Y él contestó, extrañado: «¿Qué truco? He sumado la serie»."
    },
    {
      "title": "La Isla de los Caballeros y los Bribones",
      "tag": "RAYMOND SMULLYAN / LÓGICA",
      "difficulty": "Medio",
      "premise": "En una isla viven dos tipos de personas: los <strong>caballeros</strong>, que siempre dicen la verdad, y los <strong>bribones</strong>, que siempre mienten.<br><br>Te encuentras con dos habitantes, Álex y Bea. Álex dice:<br><br><strong>«Al menos uno de nosotros dos es un bribón»</strong>.<br><br>¿Qué es cada uno?",
      "hints": [
        "Prueba a suponer que Álex es un bribón. ¿Su frase sería verdadera o falsa?",
        "Un bribón nunca puede decir algo que sea verdad.",
        "Si Álex es caballero, su frase es cierta. ¿Quién es entonces el bribón?"
      ],
      "solution": "<strong>Álex es caballero y Bea es bribona.</strong><br><br>Si Álex fuera bribón, la frase «al menos uno de nosotros es bribón» sería <strong>verdad</strong> (él mismo lo sería). Pero un bribón no puede decir la verdad: contradicción.<br><br>Por tanto, Álex es caballero y su frase es cierta: al menos uno es bribón. Como no es él, tiene que ser <strong>Bea</strong>.<br><br>Raymond Smullyan llenó libros enteros con esta isla, como «¿Cómo se llama este libro?» (1978)."
    },
    {
      "title": "El Duelo de las Monedas en la Mesa Redonda",
      "tag": "TEORÍA DE JUEGOS / SIMETRÍA",
      "difficulty": "Difícil",
      "premise": "Dos jugadores se sientan ante una <strong>mesa redonda</strong> vacía y tienen un montón ilimitado de monedas idénticas.<br><br>Por turnos, cada uno coloca una moneda plana sobre la mesa. Las monedas <strong>no pueden solaparse</strong> ni sobresalir del borde. Pierde el primer jugador que no puede colocar ninguna moneda.<br><br>¿Hay alguna estrategia con la que uno de los dos <strong>gane siempre</strong>? ¿Prefieres empezar o ir segundo?",
      "hints": [
        "La mesa tiene un punto muy especial.",
        "Piensa en un espejo: si el otro juega en un sitio, ¿tiene siempre un 'sitio gemelo' libre?",
        "La primera jugada debe romper la simetría a tu favor."
      ],
      "solution": "<strong>Gana siempre quien empieza.</strong><br><br>1. Pon la primera moneda exactamente en el <strong>centro</strong> de la mesa.<br>2. A partir de ahí, cada vez que el rival coloque una moneda, tú pon otra en la posición <strong>diametralmente opuesta</strong> (simétrica respecto al centro).<br><br>Como la mesa es simétrica y el centro ya está ocupado, si el rival ha podido colocar una moneda, el sitio simétrico siempre estará libre. Nunca te quedarás sin jugada: el que se quedará sin sitio es él."
    },
    {
      "title": "Misioneros y Caníbales",
      "tag": "CLÁSICO DEL SIGLO XIX / ESTADOS",
      "difficulty": "Medio",
      "premise": "Tres misioneros y tres caníbales deben cruzar un río en una barca en la que caben <strong>como máximo 2 personas</strong>. La barca necesita al menos una persona para moverse.<br><br>Regla: si en alguna orilla (contando a los que están en la barca amarrada allí) hay en algún momento <strong>más caníbales que misioneros</strong>, y hay al menos un misionero, los caníbales se los comen.<br><br>¿Cómo cruzan todos sanos y salvos? ¿Cuál es el número mínimo de viajes?",
      "hints": [
        "Los caníbales pueden ir solos sin peligro: sin misioneros delante no hay riesgo.",
        "Primero lleva caníbales al otro lado, y deja allí a dos.",
        "El momento clave es en mitad del proceso: hay que cruzar un misionero y un caníbal juntos de vuelta."
      ],
      "solution": "<strong>11 viajes</strong> (M = misionero, C = caníbal):<br><br>1. Cruzan C C. Vuelve C.<br>2. Cruzan C C. Vuelve C. (Al otro lado hay 2 C).<br>3. Cruzan M M. Vuelven M y C. (Al otro lado: 1 M y 1 C).<br>4. Cruzan M M. Vuelve C. (Al otro lado: 3 M).<br>5. Cruzan C C. Vuelve C.<br>6. Cruzan C C. ¡Todos al otro lado!<br><br>Ida y vuelta cuenta como 2 viajes: en total 11 cruces. En ningún momento hay más caníbales que misioneros en una orilla con misioneros."
    },
    {
      "title": "Las Pastillas Mezcladas",
      "tag": "INGENIO PRÁCTICO",
      "difficulty": "Difícil",
      "premise": "Por prescripción médica, debes tomar cada día <strong>exactamente una pastilla A y una pastilla B</strong>. Si tomas de más o de menos de cualquiera, mueres.<br><br>Las pastillas A y B son <strong>idénticas</strong> en tamaño, color, forma, peso y olor. Están en dos frascos distintos.<br><br>Un día sacas una pastilla del frasco A a la mano y, al agitar el frasco B, se te caen <strong>dos</strong> pastillas B en la misma mano. Ahora tienes 3 pastillas iguales y no sabes cuál es cuál. Son carísimas: no puedes tirarlas.<br><br>¿Cómo te tomas la dosis correcta?",
      "hints": [
        "Ahora mismo tienes 1 A y 2 B. ¿Y si añadieras algo para que la mezcla fuera simétrica?",
        "Saca otra pastilla A del frasco.",
        "Puedes partir las pastillas."
      ],
      "solution": "<strong>Añade una A y parte todas por la mitad.</strong><br><br>1. Saca otra pastilla del frasco A. Ahora tienes 4 pastillas: <strong>2 A y 2 B</strong>.<br>2. Parte cada una de las 4 pastillas por la mitad y pon una mitad en un montón y la otra en otro.<br>3. Cada montón tiene: ½ + ½ de A y ½ + ½ de B = <strong>1 A y 1 B</strong>.<br><br>Te tomas un montón hoy y guardas el otro para mañana. No se pierde nada."
    },
    {
      "title": "Mil con Ocho Ochos",
      "tag": "ARITMÉTICA RECREATIVA",
      "difficulty": "Fácil",
      "premise": "Usando <strong>exactamente ocho cifras 8</strong> y solo la operación de <strong>suma</strong>, consigue que el resultado sea <strong>1000</strong>.<br><br>Puedes juntar varios ochos para formar números de varias cifras (por ejemplo, 88 o 888).",
      "hints": [
        "Con ochos sueltos (8 × 8 = 64 como máximo) no llegas ni de lejos.",
        "Empieza por el número más grande que puedas formar sin pasarte de 1000.",
        "888 + 88 = 976. ¿Cuántos ochos te quedan y cuánto te falta?"
      ],
      "solution": "<strong>888 + 88 + 8 + 8 + 8 = 1000</strong><br><br>Cuenta los ochos: 3 + 2 + 1 + 1 + 1 = 8. ✔️"
    },
    {
      "title": "El Monje en la Montaña",
      "tag": "ARTHUR KOESTLER / TOPOLOGÍA",
      "difficulty": "Medio",
      "premise": "Un monje empieza a subir una montaña por un único sendero <strong>al amanecer</strong> y llega a la cima <strong>al atardecer</strong>. Por el camino va a ritmos distintos, se para a descansar, a comer, incluso retrocede a veces.<br><br>Pasa la noche en el templo de la cima. Al día siguiente, también <strong>al amanecer</strong>, baja por el mismo sendero, de nuevo a ritmos variables, y llega abajo al atardecer.<br><br>¿Existe necesariamente un punto del sendero por el que el monje pasa <strong>a la misma hora exacta</strong> los dos días?",
      "hints": [
        "No hace falta ninguna cuenta.",
        "Imagina que los dos días ocurren a la vez.",
        "Piensa en dos monjes: uno sube y otro baja por el mismo sendero el mismo día."
      ],
      "solution": "<strong>Sí, siempre existe ese punto.</strong><br><br>Imagina los dos viajes el mismo día: un monje empieza a subir desde abajo al amanecer y otro empieza a bajar desde la cima al amanecer, por el mismo sendero. Vayan como vayan, <strong>tienen que cruzarse</strong> en algún punto.<br><br>En ese punto, y a esa hora, están los dos a la vez. Así que el monje real pasa por ese punto a la misma hora los dos días. Lo popularizó Arthur Koestler como ejemplo de que a veces la solución aparece al cambiar la forma de ver el problema."
    },
    {
      "title": "Los Apretones de Manos de Halmos",
      "tag": "PAUL HALMOS / GRAFOS",
      "difficulty": "Muy Difícil",
      "premise": "Tú y tu pareja organizáis una cena con otras <strong>4 parejas</strong> (10 personas en total). Al llegar, algunos se dan la mano y otros no. Nadie se da la mano a sí mismo ni a su propia pareja, y nadie da la mano dos veces a la misma persona.<br><br>Al final de la noche, preguntas a las otras <strong>9 personas</strong> (incluida tu pareja) a cuántas personas han dado la mano. ¡Las 9 te dan respuestas <strong>distintas</strong>!<br><br>¿A cuántas personas ha dado la mano <strong>tu pareja</strong>?",
      "hints": [
        "Cada persona puede haber dado la mano a entre 0 y 8 personas. Como hay 9 respuestas distintas, son exactamente 0, 1, 2, 3, 4, 5, 6, 7 y 8.",
        "La persona que dio 8 apretones saludó a todos menos a su pareja. ¿Quién puede ser su pareja?",
        "La pareja del 8 tiene que ser el 0. Quita a esa pareja y repite el razonamiento con los que quedan."
      ],
      "solution": "<strong>Tu pareja ha dado la mano a 4 personas.</strong><br><br>Las respuestas son 0, 1, 2… 8.<br>• Quien dio <strong>8</strong> saludó a todos menos a su pareja, así que su pareja no saludó a nadie: es el <strong>0</strong>. Pareja 8–0.<br>• Quitando a esa pareja, el razonamiento se repite: el <strong>7</strong> es pareja del <strong>1</strong>, el <strong>6</strong> del <strong>2</strong>, el <strong>5</strong> del <strong>3</strong>.<br>• Solo queda el <strong>4</strong> sin emparejar entre los invitados… así que tiene que ser tu pareja (y tú también diste 4 apretones).<br><br>Aparece en el libro de Paul Halmos «Problems for Mathematicians, Young and Old»."
    }
  ],

  // 9. BLACK STORIES (MISTERIOS DE PENSAMIENTO LATERAL)
  blackstories: [
    {
      title: "El Vaso de Agua y la Escopeta",
      difficulty: "Clásico Popular",
      premise: "Un hombre entra a un bar y le pide amablemente un vaso de agua al camarero. El camarero se agacha, saca una escopeta recortada y le apunta directamente a la cara. El hombre sonríe, dice 'Muchas gracias' y se marcha del bar.",
      solution: "El hombre tenía un ataque insoportable y desesperado de hipo. Al pedir agua, el camarero se percató de inmediato de su problema y decidió darle un susto tremendo apuntándole con el arma. El susto le curó el hipo en el acto, por lo que el hombre le dio las gracias aliviado y ya no necesitó el agua.",
      hints: [
        "¿El hombre tenía sed de verdad? (No particularmente, el agua tenía otra finalidad).",
        "¿El camarero quería hacerle daño o robarle? (No, quería ayudarle).",
        "El hombre padecía una molestia física involuntaria muy común."
      ]
    },
    {
      title: "El Hombre del Ascensor",
      difficulty: "Fácil",
      premise: "Un hombre vive en el piso 10 de un edificio alto. Cada mañana baja en ascensor hasta la planta baja para ir a trabajar. Pero cuando vuelve por la tarde, entra al ascensor, pulsa el piso 7 y sube los últimos 3 pisos a pie por las escaleras. Solo sube directamente al piso 10 si llueve o si viaja acompañado.",
      solution: "El hombre es una persona de muy baja estatura (un enano o un niño pequeño). Su brazo solo alcanza la altura del botón del piso 7. En días de lluvia utiliza la punta del paraguas para pulsar el botón del piso 10, y si va acompañado en el ascensor le pide amablemente a otra persona que pulse el 10 por él.",
      hints: [
        "¿El hombre sube los 3 pisos por hacer ejercicio o salud? (No).",
        "El motivo reside en una característica física del hombre.",
        "¿Por qué la lluvia o ir con alguien cambia la situación? ¿Qué objeto o ayuda tiene en esos casos?"
      ]
    },
    {
      title: "Muerte en la Cabina Telefónica",
      difficulty: "Medio",
      premise: "Encuentran a un hombre desangrado y muerto dentro de una cabina telefónica pública. Los cristales laterales de la cabina están rotos de dentro hacia afuera y el auricular del teléfono cuelga balanceándose. En el suelo hay una caña de pescar rota.",
      solution: "El hombre era aficionado a la pesca y acababa de pescar un pez monstruoso. Llamó entusiasmado a su mejor amigo desde la cabina para presumir. En plena conversación, abrió los brazos de par en par gritando '¡Así de grande era el pez!', reventó los cristales con los brazos por el espacio reducido, se seccionó las venas de las muñecas y murió desangrado antes de poder pedir auxilio.",
      hints: [
        "¿El hombre fue atacado por otra persona o un animal? (No, estuvo solo todo el tiempo).",
        "La caña de pescar es la clave de lo que estaba hablando por teléfono.",
        "Hizo un gesto físico muy típico con los brazos mientras hablaba."
      ]
    },
    {
      title: "La Cerilla Rota en el Desierto",
      difficulty: "Difícil",
      premise: "Encuentran el cadáver desnudo de un hombre en mitad de un desierto ardiente. Lleva una mochila cerrada a la espalda y sujeta una cerilla rota en la mano. No hay ninguna huella humana ni de vehículo en kilómetros a la redonda.",
      solution: "El hombre viajaba junto a varios amigos en un globo aerostático que comenzó a perder altura peligrosamente. Para aligerar peso y evitar estrellarse, tiraron sacos de arena, comida y toda su ropa. Al ver que seguían cayendo, decidieron que uno debía sacrificarse saltando al vacío. Echaron a suertes con cerillas: el que sacara la cerilla rota (la más corta) debía saltar. Él perdió el sorteo y saltó.",
      hints: [
        "¿El hombre llegó al desierto caminando o en coche? (No, cayó desde el cielo).",
        "La mochila no es un paracaídas; es simplemente su equipaje que no soltó.",
        "¿Por qué está desnudo y qué significa sujetar una cerilla rota?"
      ]
    },
    {
      title: "El Veneno en el Hielo",
      difficulty: "Medio",
      premise: "Dos amigas entran a un bar en un día muy caluroso y piden exactamente la misma bebida con hielo. Una de ellas tiene muchísima sed y se bebe su copa entera de un solo trago en diez segundos. La otra bebe muy despacio a sorbitos mientras charlan. Al cabo de media hora, la que bebió despacio cae muerta envenenada, mientras que la que bebió rápido sobrevive ilesa.",
      solution: "El veneno estaba congelado dentro de los cubitos de hielo, no en el líquido de la bebida. La chica que bebió de golpe se tomó el refresco antes de que el hielo tuviera tiempo de derretirse y liberar el veneno. En cambio, en la copa de la amiga que bebió despacio el hielo se fundió por completo, envenenando el líquido que ingirió.",
      hints: [
        "Las dos copas salieron de la misma botella y con los mismos ingredientes.",
        "¿Dónde estaba exactamente el veneno colocado?",
        "El tiempo que tardó cada una en beber es el factor determinante."
      ]
    },
    {
      title: "La Música Cesó",
      difficulty: "Difícil",
      premise: "La música cesó de repente. La mujer se detuvo, abrió los ojos en la más absoluta oscuridad y supo inmediatamente que iba a morir segundos después.",
      solution: "La mujer era una acróbata y equilibrista ciega que actuaba en el circo cruzando la cuerda floja. Se orientaba y calculaba sus pasos exactamente al compás de la música de la orquesta. El director de la orquesta sufrió un infarto fulminante y la música se cortó en seco. Ella perdió la cuenta de los pasos, dio un paso en el vacío creyendo que ya había alcanzado la plataforma y cayó al vacío.",
      hints: [
        "¿La mujer estaba en un lugar normal o en un espectáculo?",
        "Tenía una discapacidad física importante.",
        "¿Por qué necesitaba la música para orientar sus movimientos?"
      ]
    },
    {
      title: "El Farero Despistado",
      difficulty: "Fácil / Medio",
      premise: "Un hombre llega a casa cansado por la noche, cena, apaga la luz de su dormitorio y se acuesta a dormir plácidamente. A la mañana siguiente se despierta, lee las noticias en la radio y se suicida horrorizado.",
      solution: "El hombre era el farero encargado de un gran faro costero en un acantilado peligroso. La noche anterior, estando ebrio o distraído, apagó por error la linterna principal del faro en lugar de la luz de su habitación. Durante la tormenta de esa noche, un transatlántico con cientos de pasajeros se estrelló contra las rocas al no ver la señal luminosa. Al enterarse de la tragedia provocada por su error, no pudo soportar la culpa.",
      hints: [
        "¿Cuál era la profesión de este hombre?",
        "¿Qué luz apagó en realidad antes de acostarse?",
        "Su despiste provocó una catástrofe marítima monumental."
      ]
    },
    {
      title: "El Coche en la Lluvia",
      difficulty: "Fácil",
      premise: "En una noche de lluvia torrencial, un ladrón comete un robo millonario y huye en su coche hasta el aparcamiento de un centro comercial repleto de vehículos. No hay cámaras ni nadie lo vio llegar. La policía llega diez minutos después e identifica el coche exacto del ladrón de inmediato.",
      solution: "Como había estado lloviendo con fuerza durante horas y el ladrón acababa de aparcar su coche hacía pocos minutos, el suelo debajo de su vehículo era el único que estaba completamente empapado por la lluvia reciente (o el motor estaba caliente mientras todos los demás estaban fríos y con el suelo seco debajo de ellos).",
      hints: [
        "El clima (la lluvia) dejó una prueba física evidente en el aparcamiento.",
        "Fíjate en el asfalto debajo o alrededor de los coches que llevan horas aparcados frente al que acaba de llegar."
      ]
    }
  ,
    {
      "title": "El Paquete Sin Abrir",
      "difficulty": "Misterio Clásico",
      "premise": "Un hombre yace muerto boca abajo en medio de un campo abierto y solitario. No hay huellas de personas ni de vehículos a su alrededor. No hay armas ni signos de violencia exterior. A su lado descansa una mochila cerrada que nunca llegó a abrirse.",
      "solution": "El hombre era un paracaidista. Saltó desde un avión pero su paracaídas principal falló, y la mochila cerrada que yace a su lado era su paracaídas de emergencia, el cual no logró accionar a tiempo antes del impacto fatal contra el suelo.",
      "hints": [
        "¿Cómo llegó el hombre al centro del campo sin dejar huellas en la hierba? (Vino desde arriba).",
        "¿Qué tipo de paquete o mochila es de vida o muerte cuando te encuentras a miles de metros de altura?",
        "El hombre murió por el tremendo impacto de una caída libre."
      ]
    },
    {
      "title": "Carne de Gaviota",
      "difficulty": "Siniestro / Macabro",
      "premise": "Un hombre entra a un restaurante costero de lujo, pide la especialidad de la casa: carne de gaviota. Tras dar un único bocado, su rostro palidece de horror, se levanta sin decir palabra, paga la cuenta, camina hasta el acantilado cercano y se suicida tirándose al vacío.",
      "solution": "Años atrás, el hombre sufrió un devastador naufragio en una isla desierta junto a su esposa enferma y su mejor amigo. Para evitar que el hombre se dejara morir de hambre, su amigo le servía a diario un plato de carne asegurándole que era 'carne de gaviota' que había cazado. Su esposa supuestamente había muerto y desaparecido en el mar. Al probar por primera vez en el restaurante el auténtico sabor de la carne de gaviota y descubrir que no se parecía en nada, comprendió con horror que en la isla estuvo alimentándose del cadáver de su propia esposa cocinado por su amigo.",
      "hints": [
        "El hombre había vivido una experiencia traumática en el mar tiempo atrás.",
        "El sabor de la carne en el restaurante no era desagradable ni estaba envenenado: lo aterrador fue que era completamente DIFERENTE a lo que él recordaba.",
        "Hubo canibalismo involuntario para sobrevivir en el pasado."
      ]
    },
    {
      "title": "El Buzo en el Incendio Forestal",
      "difficulty": "Misterio Surrealista",
      "premise": "Tras sofocarse un catastrófico incendio forestal en lo alto de una montaña seca a muchos kilómetros de la costa, los bomberos encuentran entre las ramas carbonizadas de un pino el cadáver de un hombre equipado con traje de neopreno, aletas y bombona de oxígeno.",
      "solution": "El hombre estaba practicando submarinismo tranquilamente en un lago o embalse cercano. Durante la emergencia del incendio, un hidroavión cisterna de bomberos amerizó a gran velocidad sobre el agua para cargar automáticamente toneladas de agua en sus tanques, succionando accidentalmente al buceador y arrojándolo minutos después sobre las llamas junto con el agua de extinción.",
      "hints": [
        "El hombre no subió a la montaña por su propio pie ni fue víctima de un asesinato intencionado.",
        "¿Qué vehículo absorbe gigantescos volúmenes de agua en las inmediaciones durante un gran incendio forestal?",
        "Un hidroavión cisterna de extinción de incendios."
      ]
    },
    {
      "title": "Muerte en la Nieve (La Cabaña de Hielo)",
      "difficulty": "Misterio Helado",
      "premise": "En lo alto de una cumbre nevada inaccesible de los Andes, se encuentra una pequeña cabina herméticamente cerrada. En su interior yacen 30 personas muertas congeladas. La cabina no tiene calefacción, pero no faltaba comida ni provisiones. Fuera, la nieve está totalmente virgen y no hay una sola pisada alrededor.",
      "solution": "La 'cabina' no era una casa, sino la sección del fuselaje de un avión de pasajeros que sufrió un accidente y se estrelló en la cima de la cordillera. Los pasajeros sobrevivieron inicialmente al impacto pero murieron por las temperaturas extremas de congelación mientras esperaban un rescate que nunca llegó.",
      "hints": [
        "La estructura no fue construida allí por albañiles.",
        "¿Cómo llegaron 30 personas de golpe a la cima de una montaña sin dejar huellas en la nieve?",
        "Era un medio de transporte aéreo."
      ]
    },
    {
      "title": "Los Zapatos de Tacón",
      "difficulty": "Oscuro / Trágico",
      "premise": "Una mujer se compra unos elegantes zapatos nuevos de tacón alto para ir a su trabajo muy contenta. Dos horas después de comenzar su jornada laboral, yace muerta por un corte mortal en el cuello.",
      "solution": "La mujer trabajaba en un circo como la ayudante del lanzador de cuchillos. El lanzador realizaba su espectáculo diario con los ojos vendados, guiándose por su memoria muscular milimétrica y la altura exacta habitual de la mujer. Los nuevos zapatos tenían un tacón varios centímetros más alto de lo normal, elevando la cabeza de la mujer justo a la trayectoria del cuchillo.",
      "hints": [
        "¿Cuál era la profesión de la mujer? Su trabajo implicaba un peligro mortal milimétricamente calculado.",
        "Los zapatos cambiaron una medida corporal crítica sin que su compañero se diera cuenta.",
        "Un espectáculo de lanzamiento de cuchillos a ciegas."
      ]
    },
    {
      "title": "El Brazo en el Paquete Postal",
      "difficulty": "Macabro / Venganza",
      "premise": "Un reputado cirujano recibe por correo un paquete sellado con hielo seco. Al abrirlo, encuentra un brazo humano amputado. Lo examina fríamente durante un minuto, lo vuelve a empaquetar con una sonrisa de alivio y lo arroja al contenedor de basura de la clínica.",
      "solution": "Años atrás, tres amigos médicos sufrieron un naufragio y quedaron atrapados en un bote salvavidas sin provisiones. Para no morir de inanición, pactaron que el cirujano les amputaría un brazo a cada uno para alimentarse. Amputó el brazo del primer amigo y luego el del segundo. Justo antes de que le tocara cortarse el brazo al cirujano, fueron rescatados. Con el tiempo, los dos amigos mutilados le exigieron que cumpliera su promesa de honor. El cirujano, que no quería perder su brazo, sobornó a un forense, amputó el brazo de un cadáver sin identificar y se lo envió a sus amigos para saldar la deuda.",
      "hints": [
        "El brazo no pertenecía al remitente ni fue un crimen pasional reciente.",
        "Había un pacto de supervivencia extrema entre náufragos del pasado.",
        "El cirujano engañó a sus antiguos compañeros para conservar su propio brazo."
      ]
    },
    {
      "title": "El Hombre que Recuperó la Vista",
      "difficulty": "Tragedia Psicológica",
      "premise": "Un hombre sale de una clínica con una alegría inmensa tras someterse a una revolucionaria operación quirúrgica. Se sube al vagón de un tren de cercanías. Quince minutos después, se escucha un disparo: el hombre se ha suicidado de un tiro en la sien.",
      "solution": "El hombre había sido ciego de nacimiento y la operación quirúrgica acababa de devolverle la vista por primera vez en su vida. Cuando el tren entró a gran velocidad en un túnel largo y oscuro, las luces del vagón fallaron por una avería eléctrica momentánea. Al quedar en la más absoluta penumbra, el hombre creyó desesperado que la operación había fracasado y que había vuelto a quedarse ciego para siempre, por lo que no pudo soportarlo y se quitó la vida.",
      "hints": [
        "¿Qué problema médico le acababan de solucionar en la clínica?",
        "¿Qué ocurrió físicamente dentro del tren cuando entró en el túnel?",
        "Una avería en las luces del vagón coincidió con la oscuridad del túnel."
      ]
    },
    {
      "title": "Muerte por Silencio (El Tren Nocturno)",
      "difficulty": "Ingenioso / Lateral",
      "premise": "Un hombre que vive en una casa solitaria junto a las vías del ferrocarril se despierta sobresaltado en mitad de la noche a las 3:05 am. Se levanta alarmado, mira fijamente el reloj de la mesilla, sufre un paro cardíaco por la angustia y muere en el acto precisamente por lo que NO escuchó.",
      "solution": "El hombre sufría de sonambulismo severo y apnea mortal, por lo que tenía una estricta medicación programada que debía tomar todas las noches al paso ruidoso del tren de mercancías de las 3:00 am, el cual hacía temblar la casa y le servía de alarma infalible desde hacía años. Esa noche el sindicato ferroviario inició una huelga sorpresa y el tren no pasó. Al despertar y ver la hora, se dio cuenta de que se le había pasado la ventana crítica para inyectarse el antídoto y su corazón colapsó.",
      "hints": [
        "El sonido habitual del tren era un recordatorio vital imprescindible para su supervivencia diaria.",
        "Esa noche el tren nunca llegó a pasar por un motivo laboral.",
        "La ausencia del ruido le impidió recibir su tratamiento médico a tiempo."
      ]
    },
    {
      "title": "El Ladrón en la Cámara Frigorífica",
      "difficulty": "Psicológico / Nocebo",
      "premise": "Un ladrón entra a robar de madrugada a un restaurante y queda atrapado accidentalmente dentro de la cámara frigorífica hermética. A la mañana siguiente, el dueño encuentra al ladrón muerto con todos los síntomas clínicos evidentes de hipotermia extrema (congelación). Sin embargo, el termómetro de la cámara marcaba 19°C y el sistema de refrigeración llevaba meses estropeado.",
      "solution": "El ladrón creía con absoluta certeza que la cámara frigorífica estaba funcionando a temperaturas bajo cero. El pánico psicológico, la sugestión mental extrema y el efecto 'nocebo' hicieron que su mente convenciera a su cuerpo de que se estaba congelando, provocando que su sistema nervioso colapsara y su temperatura corporal descendiera drásticamente hasta morir de hipotermia psicosomática.",
      "hints": [
        "La temperatura real de la sala era templada y completamente inofensiva.",
        "¿El hombre sabía que el motor del frío estaba apagado? (No, pensaba que estaba encendido).",
        "El poder demoledor de la mente sobre la biología humana (efecto nocebo extremo)."
      ]
    },
    {
      "title": "El Suicidio que Fue Asesinato",
      "difficulty": "Investigación Policial",
      "premise": "Un multimillonario aparece muerto de un disparo en la cabeza en su despacho cerrado. Sobre la mesa hay una grabadora de casete de voz. El inspector de policía entra, pulsa el botón 'PLAY' y se escucha la voz de la víctima diciendo: 'No soporto más esta vida, he decidido acabar con todo', seguido inmediatamente por el sonido del disparo. El policía apaga el aparato y dice: 'Esto es un claro caso de asesinato'.",
      "solution": "Si el hombre se hubiera disparado en la cabeza quitándose la vida inmediatamente después de pronunciar esas palabras en la cinta, ¡era físicamente imposible que él mismo hubiera rebobinado la cinta de casete hacia atrás para que estuviera lista para ser reproducida desde el principio cuando la policía pulsó 'PLAY'! Fue el asesino quien manipuló la grabadora tras matarlo.",
      "hints": [
        "Fíjate en el funcionamiento técnico de las grabadoras analógicas de cinta de casete.",
        "¿Qué acción mecánica obligatoria tuvo que ocurrir entre el disparo y la llegada de la policía?",
        "Rebobinar la cinta tras la grabación."
      ]
    },
    {
      "title": "El Veneno del Secador de Pelo",
      "difficulty": "Crimen Frío",
      "premise": "Una mujer adinerada acude a su sesión habitual en una lujosa peluquería. Se sienta bajo el gran secador de casco caliente y se pone música en los auriculares. Veinte minutos después, la empleada retira el casco y descubre que la mujer ha muerto envenenada por inhalación de cianuro, a pesar de que nadie se le acercó en ningún momento.",
      "solution": "Su esposo, que deseaba cobrar la herencia, le había regalado esa misma mañana una elegante red para el pelo o diadema que había impregnado previamente con un compuesto de cianuro cristalizado sólido e inodoro a temperatura ambiente. Al encenderse el secador de casco a 60°C, el calor provocó la sublimación instantánea del veneno en gas letal, el cual fue inhalado directamente por la mujer concentrado bajo la campana del casco.",
      "hints": [
        "El veneno no estaba en la comida ni en la bebida, ni fue inyectado por las peluqueras.",
        "¿Qué efecto físico produce el secador de casco sobre los objetos que lleva la clienta en la cabeza?",
        "El calor evaporó una sustancia tóxica impregnada en su accesorio del pelo."
      ]
    },
    {
      "title": "El Reflejo Mortal",
      "difficulty": "Misterio de Noche",
      "premise": "Dos hermanos gemelos idénticos se odian a muerte. Una noche de tormenta, uno de ellos ve a su hermano parado a través del cristal de una ventana de la casa de campo, le dispara a quemarropa con un rifle de caza, pero el único que cae fulminado al suelo con una herida de bala en el pecho es el propio tirador.",
      "solution": "Era de noche cerrada y las luces del interior de la casa estaban encendidas mientras que afuera reinaba la más absoluta oscuridad. El cristal de la ventana actuaba como un espejo perfecto. El hombre vio el reflejo idéntico de su hermano gemelo (que en realidad era su propio reflejo en el cristal), disparó a bocajarro contra el cristal blindado y la bala rebotó en la superficie reforzada impactándole directamente a él en el pecho.",
      "hints": [
        "¿Qué ocurre cuando miras por una ventana de noche con las luces encendidas por dentro?",
        "Eran gemelos idénticos: su propio reflejo se veía idéntico a su enemigo.",
        "El cristal no se rompió y la bala rebotó."
      ]
    },
    {
      "title": "La Partida de Cartas en las Profundidades",
      "difficulty": "Tensión Extrema",
      "premise": "Cuatro hombres juegan una tensa partida de cartas sentados en una pequeña mesa de metal. De repente, uno de ellos arroja un revólver sobre la mesa, le dispara un tiro mortal en la cabeza a uno de sus compañeros por tener 5 cartas en la mano, y los otros dos supervivientes suspiran de alivio y felicitan al tirador.",
      "solution": "Los hombres eran tripulantes de un submarino militar hundido en el fondo marino cuyo sistema de oxígeno de emergencia se estaba agotando rápidamente. No había aire suficiente para que los cuatro sobrevivieran hasta la llegada del rescate exterior: necesitaban sacrificar a uno de ellos para reducir el consumo de oxígeno. Jugaron una mano de póker para elegir al sacrificado, pero el tramposo intentó esconder una quinta carta para salvar su vida. Al ser descubierto haciendo trampas, fue ejecutado en el acto para garantizar el aire de los demás.",
      "hints": [
        "El lugar donde estaban tenía un recurso vital escaso y medido al segundo.",
        "Estaban bajo el mar sin escapatoria.",
        "La vida de los tres dependía de reducir el consumo de oxígeno eliminando a una persona."
      ]
    },
    {
      "title": "El Cinturón de Seguridad Paradójico",
      "difficulty": "Accidente Inusual",
      "premise": "Dos coches idénticos colisionan de frente en un viaducto a 100 km/h. Uno de los conductores llevaba perfectamente abrochado el cinturón de seguridad y murió casi de inmediato. El otro conductor no llevaba cinturón de seguridad y sobrevivió sin apenas un rasguño.",
      "solution": "El impacto reventó la barandilla de protección del viaducto y el primer vehículo cayó al fondo de un río caudaloso y profundo. El conductor con cinturón quedó atrapado aturdido bajo el agua sin poder soltar el anclaje bloqueado y murió ahogado. Por el contrario, el conductor sin cinturón salió despedido violentamente por el parabrisas justo antes de la caída, aterrizando milagrosamente sobre una densa masa de árboles y matorrales que amortiguaron su caída en la orilla.",
      "hints": [
        "La causa de la muerte del primer conductor no fueron los traumatismos del golpe con el salpicadero.",
        "El accidente ocurrió sobre un puente o viaducto sobre el agua.",
        "El cinturón le impidió escapar de un coche que se hundía en el río."
      ]
    },
    {
      "title": "El Faro Móvil en la Niebla",
      "difficulty": "Tragedia Marina",
      "premise": "En una noche de niebla impenetrable en la costa de Terranova, el capitán de un moderno barco pesquero navega confiado siguiendo fijamente la luz blanca regular de un faro costero en su trayectoria. Veinte minutos después, el barco se estrella a toda máquina contra un acantilado de roca y naufraga.",
      "solution": "La 'luz del faro' que seguía el capitán no estaba en tierra firme: era la luz de popa de una barcaza a la deriva cuyos tripulantes la habían abandonado tras romperse las amarras, o la luz de un faro flotante portátil que una tripulación de piratas costeros (saqueadores de naufragios) colocó deliberadamente en una lancha sobre las rocas para engañar a los barcos y hacerlos encallar para robar su carga.",
      "hints": [
        "¿La luz procedía de un edificio fijo de hormigón en la costa? (No).",
        "La luz fue colocada a propósito para provocar el desastre.",
        "Saqueadores de barcos ('wreckers') que fingían ser un faro para provocar naufragios."
      ]
    },
    {
      "title": "Las 53 Bicicletas",
      "difficulty": "Muy Rebuscado",
      "premise": "Encuentran a un hombre muerto de un disparo en una habitación cerrada. A su alrededor hay exactamente 53 bicicletas. Los otros hombres que estaban en la habitación dicen que se lo merecía.",
      "solution": "Las 'bicicletas' son naipes de la marca Bicycle, la baraja de póker más famosa del mundo (llevan esa palabra en el dorso). Una baraja tiene 52 cartas, pero en la mesa había 53: el hombre llevaba una carta escondida para hacer trampas. Los demás jugadores lo descubrieron y le dispararon.",
      "hints": [
        "¿Son bicicletas de verdad, con ruedas y pedales? (No).",
        "Estaban jugando a algo alrededor de una mesa.",
        "Cuenta cuántas cartas tiene una baraja normal de póker."
      ]
    },
    {
      "title": "El Hombre Más Bajo del Circo",
      "difficulty": "Muy Rebuscado",
      "premise": "Un hombre aparece muerto en la caravana en la que vive. Se ha quitado la vida. En el suelo, junto a las patas de la mesa, las sillas y la cama, hay pequeños montoncitos de serrín.",
      "solution": "El hombre era la estrella de un circo como 'el hombre más bajo del mundo', y vivía de ello. Su rival, el segundo hombre más bajo, quería quitarle el puesto: cada noche entraba a escondidas y serraba un poco las patas de todos sus muebles. El hombre vio que cada día los muebles le quedaban más bajos y creyó que estaba creciendo. Pensando que perdería su fama y su trabajo, se suicidó.",
      "hints": [
        "La profesión del hombre dependía de su cuerpo.",
        "Alguien entraba en la caravana por las noches con una herramienta.",
        "Él no se miraba a sí mismo: comparaba su altura con la de sus muebles."
      ]
    },
    {
      "title": "El Ahorcado en la Habitación Vacía",
      "difficulty": "Clásico Rebuscado",
      "premise": "Encuentran a un hombre ahorcado de una viga en el centro de una habitación completamente vacía, cerrada por dentro. No hay ninguna silla, mesa ni escalera. Sus pies cuelgan a medio metro del suelo. Lo único que hay es un charco de agua bajo sus pies.",
      "solution": "El hombre se subió a un gran bloque de hielo para atarse la cuerda. Después lo empujó o simplemente esperó: con el calor, el hielo se derritió por completo y solo quedó el charco de agua.",
      "hints": [
        "Necesitó subirse a algo para llegar a la viga. (Sí).",
        "Ese 'algo' ya no está en la habitación… o sí, pero de otra forma.",
        "El charco no es casualidad."
      ]
    },
    {
      "title": "El Pájaro que Dejó de Cantar",
      "difficulty": "Medio",
      "premise": "Un hombre trabaja tranquilamente cuando, de repente, se da cuenta de que su pequeño pájaro amarillo ha dejado de cantar. Tira sus herramientas y sale corriendo despavorido. Gracias a eso salva su vida.",
      "solution": "Era un minero de carbón. Antes de existir los detectores, los mineros bajaban canarios a las minas porque son muy sensibles a los gases tóxicos (monóxido de carbono, grisú). Si el canario dejaba de cantar o caía desmayado, significaba que había gas y había que salir inmediatamente. Se usaron en minas británicas hasta 1986.",
      "hints": [
        "¿Estaba en su casa? (No, estaba trabajando bajo tierra).",
        "El pájaro no era una mascota: era una herramienta de seguridad.",
        "Había algo en el aire que el hombre no podía ver ni oler."
      ]
    },
    {
      "title": "El Fotógrafo Asesino",
      "difficulty": "Juego de Palabras",
      "premise": "Una mujer dispara a su marido. Después lo sumerge en agua durante cinco minutos. Por último, lo cuelga. Diez minutos más tarde, los dos salen juntos a cenar tan contentos.",
      "solution": "La mujer es fotógrafa y lo que hace es con una cámara analógica: le 'dispara' una foto a su marido, revela la foto en la cubeta del cuarto oscuro (sumergiéndola en líquido de revelado) y la cuelga con una pinza para que se seque. Después se van a cenar.",
      "hints": [
        "¿El marido sufre algún daño? (Ninguno).",
        "Las palabras 'disparar', 'sumergir' y 'colgar' tienen trampa.",
        "La escena sucede en un cuarto con luz roja."
      ]
    },
    {
      "title": "El Asesino que No Pudo Ir a la Cárcel",
      "difficulty": "Muy Rebuscado",
      "premise": "Un hombre mata a otro a sangre fría delante de varios testigos. Confiesa el crimen y el juez lo declara culpable. Sin embargo, el juez dice que no puede enviarlo a la cárcel porque cometería una injusticia terrible.",
      "solution": "El asesino era un gemelo siamés, unido por el cuerpo a su hermano. Su hermano no había hecho nada y había intentado impedirlo. Si el juez encarcelaba al culpable, también encarcelaba a un inocente, y no había forma de castigar a uno sin castigar al otro.",
      "hints": [
        "El problema no es de pruebas: está claro quién lo hizo.",
        "Encerrar al asesino supondría encerrar también a otra persona inocente.",
        "El asesino tiene un hermano del que no se separa nunca… literalmente."
      ]
    },
    {
      "title": "Romeo y Julieta en el Suelo",
      "difficulty": "Clásico Rebuscado",
      "premise": "Romeo y Julieta yacen muertos en el suelo del salón. Junto a ellos hay cristales rotos y un charco de agua. La ventana está abierta y las cortinas se agitan. No hay ninguna herida en sus cuerpos.",
      "solution": "Romeo y Julieta eran dos peces de colores. Una ráfaga de viento entró por la ventana abierta, movió las cortinas, que tiraron la pecera al suelo. La pecera se rompió y los peces murieron asfixiados fuera del agua.",
      "hints": [
        "¿Romeo y Julieta eran personas? (No).",
        "El agua y los cristales venían del mismo objeto.",
        "El viento tuvo la culpa de todo."
      ]
    },
    {
      "title": "El Hombre Helado que Cayó del Cielo",
      "difficulty": "Caso Real",
      "premise": "En pleno verano, una familia encuentra a un hombre muerto en el jardín de su casa, en un barrio de Londres. El cuerpo está parcialmente congelado. No hay huellas que lleguen hasta él, ni marcas en la valla. Nadie del barrio lo conoce.",
      "solution": "Era un polizón que se había escondido en el compartimento del tren de aterrizaje de un avión de largo recorrido. A más de 10.000 metros la temperatura baja a −50 °C y casi no hay oxígeno, así que murió congelado o asfixiado. Cuando el avión desplegó las ruedas para aterrizar en Heathrow, el cuerpo cayó al jardín. Ha pasado varias veces (por ejemplo, en Clapham en 2019).",
      "hints": [
        "¿Llegó caminando al jardín? (No).",
        "Pasó horas en un lugar extremadamente frío y sin aire.",
        "El jardín está bajo la ruta de aproximación de un gran aeropuerto."
      ]
    },
    {
      "title": "El Submarino que se Hundió por un Váter",
      "difficulty": "Caso Real",
      "premise": "En abril de 1945, un moderno submarino alemán navega sin problemas frente a la costa de Escocia. No hay ningún barco enemigo cerca. De repente, la tripulación tiene que salir a la superficie y abandonar el submarino, que acaba en el fondo del mar. Varios marineros mueren.",
      "solution": "Es la historia real del U-1206. Tenía un váter de alta presión muy complicado de usar en inmersión. El comandante lo usó mal (o un técnico lo manipuló mal) y entró agua de mar a chorro. El agua llegó a las baterías, que soltaron gas cloro venenoso. Tuvieron que emerger, fueron atacados desde el aire y el comandante hundió el submarino. Ha pasado a la historia como el submarino hundido por un váter.",
      "hints": [
        "¿Fue un ataque enemigo lo que empezó todo? (No).",
        "El problema empezó en la parte más 'íntima' del submarino.",
        "El agua de mar mezclada con las baterías produjo un gas tóxico."
      ]
    },
    {
      "title": "La Ola Dulce de Boston",
      "difficulty": "Caso Real",
      "premise": "Un día de enero de 1919, en un barrio del puerto de Boston, 21 personas mueren ahogadas en plena calle. No llovía, no hubo tormenta, no se desbordó ningún río y el mar estaba en calma.",
      "solution": "Explotó un enorme depósito con más de 8 millones de litros de melaza (un jarabe espeso de azúcar). Una ola marrón de varios metros de altura recorrió las calles a unos 50 km/h, arrastrando carros, caballos y personas. Al enfriarse, la melaza se volvió todavía más espesa y atrapó a las víctimas. Dicen que en verano el barrio siguió oliendo a dulce durante décadas.",
      "hints": [
        "¿Se ahogaron en agua? (No).",
        "Lo que los mató es algo que normalmente se come.",
        "Era muy espeso y pegajoso, y había millones de litros en un depósito."
      ]
    },
    {
      "title": "La Profecía de Esquilo",
      "difficulty": "Leyenda Histórica",
      "premise": "En el año 456 a.C., un oráculo le dice al famoso dramaturgo griego Esquilo que morirá aplastado por algo que caerá del cielo. Asustado, abandona la ciudad y pasa sus días al aire libre, lejos de cualquier techo o pared. Aun así, muere exactamente como decía la profecía.",
      "solution": "Según cuenta la leyenda, un águila que llevaba una tortuga entre sus garras buscaba una roca para dejarla caer y romperle el caparazón. Confundió la brillante cabeza calva de Esquilo con una piedra y soltó la tortuga encima. Esquilo murió en el acto. Huyendo de los techos, se puso justo en el lugar más peligroso.",
      "hints": [
        "Lo que cayó del cielo no era una piedra, ni un rayo, ni parte de un edificio.",
        "Un animal tuvo la culpa, aunque no quería hacerle daño a él.",
        "El aspecto de la cabeza de Esquilo fue clave."
      ]
    },
    {
      "title": "El Abogado que Ganó el Juicio",
      "difficulty": "Caso Real",
      "premise": "En 1871, un brillante abogado de Ohio defiende a un hombre acusado de asesinato. Logra que su cliente sea declarado inocente. Pero el abogado no puede celebrarlo: muere durante el juicio.",
      "solution": "Clement Vallandigham defendía a un hombre acusado de matar a otro en una pelea de bar. Su teoría era que la víctima se disparó sola por accidente al sacar su pistola. Mientras preparaba la demostración, cogió una pistola que creía descargada, la sacó del bolsillo tal como lo habría hecho la víctima… y se disparó a sí mismo. Murió al día siguiente. Su demostración resultó convincente: el cliente fue absuelto.",
      "hints": [
        "Nadie atacó al abogado.",
        "Estaba demostrando cómo pudo haber ocurrido la muerte de la víctima.",
        "Creía que el arma que usaba no tenía balas."
      ]
    },
    {
      "title": "El Cristal Irrompible",
      "difficulty": "Caso Real",
      "premise": "En 1993, un abogado de Toronto está enseñando sus oficinas, en la planta 24 de un rascacielos, a un grupo de estudiantes. Unos minutos después, el abogado está muerto en la calle. El cristal de la ventana, en cambio, no se rompió.",
      "solution": "Garry Hoy tenía la costumbre de demostrar lo resistentes que eran los cristales de su oficina lanzándose contra ellos con el hombro. Lo había hecho otras veces sin problema. Esta vez, el cristal aguantó sin romperse… pero se salió entero del marco, y él cayó con él al vacío.",
      "hints": [
        "Él mismo provocó el accidente, a propósito.",
        "Quería impresionar a los estudiantes.",
        "El cristal no falló. Lo que falló fue otra cosa."
      ]
    },
    {
      "title": "El Compositor que Llevaba el Ritmo",
      "difficulty": "Caso Real",
      "premise": "En 1687, el compositor favorito del rey Luis XIV dirige un concierto para celebrar que el rey se ha recuperado de una operación. Dos meses después, el compositor muere por culpa de ese concierto.",
      "solution": "Jean-Baptiste Lully dirigía la orquesta golpeando el suelo con un largo bastón para marcar el ritmo (aún no se usaba la batuta). En pleno concierto se golpeó el pie con el bastón. La herida se infectó y se gangrenó. Los médicos le dijeron que había que amputar, pero se negó porque era bailarín y no quería perder la pierna. La gangrena acabó con él.",
      "hints": [
        "Nadie le atacó. Se hizo daño él solo.",
        "Tiene que ver con la forma en que se dirigía una orquesta en aquella época.",
        "Una pequeña herida se infectó y él rechazó la única solución."
      ]
    },
    {
      "title": "El Pollo Relleno de Nieve",
      "difficulty": "Leyenda Histórica",
      "premise": "En el invierno de 1626, uno de los grandes filósofos y científicos de Inglaterra viaja en carruaje por las afueras de Londres. Ve nieve en el campo, compra un pollo a una campesina… y pocos días después muere.",
      "solution": "Francis Bacon, padre del método científico, quiso comprobar si el frío podía conservar la carne. Mandó parar el carruaje, compró un pollo, lo mató y lo rellenó de nieve con sus propias manos. Se quedó helado, enfermó de neumonía y murió días después. Según la versión más conocida, murió por su propio experimento sobre la refrigeración.",
      "hints": [
        "No se comió el pollo, ni estaba en mal estado.",
        "Era un experimento científico.",
        "Quería saber si el frío servía para conservar los alimentos."
      ]
    },
    {
      "title": "Asesinado por un Muerto",
      "difficulty": "Leyenda Vikinga",
      "premise": "Hacia el año 892, un poderoso conde vikingo gana una batalla y mata a su enemigo. Vuelve a casa triunfante. Pocos días después muere, y todos dicen que lo mató el enemigo al que él había matado.",
      "solution": "Sigurd el Poderoso, conde de las Orcadas, decapitó a su rival Máel Brigte, apodado 'el Dientes Salidos', y colgó su cabeza de la silla de montar como trofeo. Mientras cabalgaba, uno de los dientes salientes de la cabeza le arañó la pierna. La herida se infectó y Sigurd murió. Para colmo, había ganado la batalla con trampa: acordaron luchar con 40 hombres cada uno y él llevó 80, dos por caballo.",
      "hints": [
        "El enemigo estaba realmente muerto y no tenía cómplices.",
        "El vikingo se llevó parte de su enemigo como trofeo.",
        "Lo que lo mató fue una herida minúscula que se infectó."
      ]
    },
    {
      "title": "El Hombre del Funeral",
      "difficulty": "Muy Oscuro",
      "premise": "Durante el funeral de su madre, una mujer ve a un hombre que no conoce. Es atractivo y le parece el hombre de su vida, pero se marcha antes de que ella pueda hablar con él. Unos días después, la mujer mata a su propia hermana.",
      "solution": "La mujer quería volver a ver a aquel desconocido. Pensó que, si había ido al funeral de su madre, probablemente iría también al funeral de otro miembro de la familia. Así que mató a su hermana para que hubiera otro funeral al que él pudiera acudir. Se dice (sin base científica) que es un 'test de psicópatas'.",
      "hints": [
        "La hermana no tenía nada que ver con el hombre.",
        "La mujer quería provocar una situación en la que volviera a verlo.",
        "¿Dónde lo había visto? ¿Qué tendría que pasar para que se repitiera?"
      ]
    },
    {
      "title": "Carbón, Zanahoria y Bufanda",
      "difficulty": "Fácil",
      "premise": "En medio de un jardín aparecen dos trozos de carbón, una zanahoria, un sombrero viejo y una bufanda, todo sobre la hierba mojada. Nadie ha tocado nada y no hay huellas. Los niños de la casa lloran desconsolados.",
      "solution": "Eran los restos de un muñeco de nieve. Llegó un día de sol, la nieve se derritió y solo quedaron los ojos de carbón, la nariz de zanahoria, el sombrero y la bufanda sobre la hierba mojada.",
      "hints": [
        "¿Ha muerto alguna persona? (No).",
        "Los objetos estaban colocados a cierta altura hace unos días.",
        "El sol es el culpable."
      ]
    },
    {
      "title": "Alguien Llama a la Puerta del Hotel",
      "difficulty": "Medio",
      "premise": "Una mujer está sola en su habitación de hotel. Llaman a la puerta. Ella abre y un hombre que no conoce le dice: 'Uy, perdone, me he equivocado, creía que esta era mi habitación'. Se marcha por el pasillo. Ella cierra la puerta y llama inmediatamente a seguridad.",
      "solution": "Nadie llama a la puerta de su propia habitación. Si el hombre de verdad hubiera creído que era la suya, habría intentado abrir con la llave o la tarjeta. Llamar fue la prueba de que estaba comprobando si había alguien dentro, seguramente para robar.",
      "hints": [
        "Lo que le dijo el hombre no encaja con lo que hizo.",
        "¿Qué haces tú cuando llegas a tu habitación de hotel?",
        "Él no intentó abrir la puerta: llamó."
      ]
    },
    {
      "title": "El Vigilante que Soñó con el Accidente",
      "difficulty": "Medio",
      "premise": "Un vigilante de noche le cuenta a su jefe por la mañana que ha soñado que el avión en el que el jefe va a viajar ese día se estrella. El jefe, por si acaso, cancela el viaje. Esa misma tarde, el avión se estrella. El jefe le da las gracias al vigilante… y lo despide.",
      "solution": "Era el vigilante de NOCHE. Si había soñado algo durante la noche, significa que se había dormido en su turno de trabajo. El jefe le agradeció que le salvara la vida, pero lo despidió por dormir mientras debía vigilar.",
      "hints": [
        "El jefe estaba agradecido de verdad.",
        "El despido no tiene nada que ver con el avión.",
        "¿Cuándo sueña la gente? ¿Y cuándo trabaja un vigilante nocturno?"
      ]
    }
  ]
};
