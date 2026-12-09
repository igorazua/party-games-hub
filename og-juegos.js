/* Rutas de cada juego (/espia, /patata-bomba…) y lo que sale al mandar el enlace (vista previa de WhatsApp, Telegram…).
   Una sola tabla para tres sitios:
   - app.js: abre el juego al entrar por su ruta y pone la ruta al abrirlo.
   - middleware.js (Vercel): cambia título, descripción e imagen de la página según la ruta.
   - scripts/og-previews.py: dibuja las imágenes og/<slug>.jpg.
   Al añadir un juego: una línea aquí, su ruta en el matcher de middleware.js y en vercel.json, y volver a pasar el script.
   When I Dream no va aquí: vive en su carpeta /whenidream/ y sus etiquetas están en whenidream/index.html. */
(function (raiz) {
  var OG = {
    portada: {
      titulo: "Juegos de viaje sin internet",
      texto: "Juegos de grupo y para dos que funcionan sin internet en un solo móvil: El Espía, Time's Up!, Patata bomba y más.",
      arte: "assets/ilustraciones/portada.webp"
    },
    juegos: {
      "espia": { id: "spyfall", titulo: "El Espía", texto: "Todos saben el lugar secreto y su rol salvo el espía. ¡Preguntas sutiles y farol!", chip: "4–10 jugadores · un solo móvil", arte: "assets/juegos/spyfall.webp" },
      "impostor": { id: "undercover", titulo: "El Impostor", texto: "Palabras parecidas entre civiles y un infiltrado que no sabe de qué va la cosa.", chip: "4–8 jugadores · un solo móvil", arte: "assets/juegos/undercover.webp" },
      "wavelength": { id: "wavelength", titulo: "Wavelength", texto: "Telepatía y debate de sofá. Da una pista para que tus amigos afinen el dial.", chip: "2–10 jugadores · un solo móvil", arte: "assets/juegos/wavelength.webp" },
      "times-up": { id: "timesup", titulo: "Time's Up!", texto: "3 rondas a contrarreloj: todo vale, luego una sola palabra y al final ¡mímica!", chip: "4–12 jugadores · un solo móvil", arte: "assets/juegos/timesup.webp" },
      "just-one": { id: "justone", titulo: "Just One", texto: "Dad una palabra de pista cada uno. ¡Si repetís la misma, se cancelan!", chip: "4–7 jugadores · un solo móvil", arte: "assets/juegos/justone.webp" },
      "quien-es-mas-probable": { id: "mostlikely", titulo: "¿Quién es más probable?", texto: "Preguntas para señalar con el dedo a la de 3. Ideal para sobremesas o copas.", chip: "3–10 jugadores · un solo móvil", arte: "assets/juegos/mostlikely.webp" },
      "smart-10": { id: "smart10", titulo: "Smart 10", texto: "1 pregunta y 10 tapas. Arriesga y acierta, o pasa para asegurar tus puntos.", chip: "2–8 jugadores · un solo móvil", arte: "assets/juegos/smart10.webp" },
      "acertijos": { id: "riddles", titulo: "Acertijos Lógicos", texto: "Los 5 piratas, el puente nocturno y dilemas lógicos para debatir con pistas y solución.", chip: "1–10 jugadores · sin internet", arte: "assets/juegos/riddles.webp" },
      "black-stories": { id: "blackstories", titulo: "Black Stories", texto: "Misterios de pensamiento lateral. El narrador ve la solución y solo responde Sí, No o Irrelevante.", chip: "2–10 jugadores · un solo móvil", arte: "assets/juegos/blackstories.webp" },
      "logica": { id: "logic", titulo: "Lógica y Series", texto: "¿Qué viene después? Series de números, letras y patrones. Bate tu récord y tu racha.", chip: "1 jugador · series sin fin", arte: "assets/juegos/logic.webp" },
      "4-en-raya": { id: "cuatro", titulo: "4 en raya", texto: "Deja caer tus fichas y junta cuatro seguidas antes que el otro.", chip: "Contra el móvil o a dos", arte: "assets/juegos/cuatro.webp" },
      "3-en-raya": { id: "tres", titulo: "3 en raya infinito", texto: "Solo tienes 3 fichas: al poner la cuarta, desaparece la más antigua. Nunca hay empate.", chip: "1–2 jugadores · partidas de un minuto", arte: "assets/juegos/tres.webp" },
      "adivinalo": { id: "adivinalo", titulo: "Adivínalo", texto: "Palabras con reloj y marcador por equipos: mímica, dibujo, descripción o tarareo.", chip: "4–12 jugadores · 2–4 equipos", arte: "assets/juegos/adivinalo.webp" },
      "patata-bomba": { id: "patata", titulo: "Patata bomba", texto: "El móvil es la bomba: pasa de mano en mano y, para soltarlo, hay que superar una prueba. Nadie sabe cuándo explota.", chip: "3–12 jugadores · un solo móvil", arte: "assets/juegos/patata.webp" },
      "equipos": { id: "equipos", titulo: "Equipos y quién empieza", texto: "Equipos al azar, ruleta para ver quién empieza, orden de turnos, dado y moneda.", chip: "Para cualquier juego de mesa", arte: "assets/juegos/equipos.webp" }
    },
    // Con imagen propia pero sin ruta aquí: /whenidream/ es su propia página (etiquetas en whenidream/index.html)
    fuera: {
      "whenidream": { titulo: "When I Dream", texto: "Uno sueña con los ojos cerrados y adivina palabras; hadas, duendes y embaucadores le ayudan… o le lían.", chip: "4–10 jugadores · un solo móvil", arte: "assets/juegos/whenidream.webp" }
    }
  };
  // id del juego -> slug, para la app
  OG.slugDe = {};
  Object.keys(OG.juegos).forEach(function (s) { OG.slugDe[OG.juegos[s].id] = s; });
  raiz.OG_JUEGOS = OG;
  if (typeof module !== "undefined" && module.exports) module.exports = OG;
})(typeof globalThis !== "undefined" ? globalThis : this);
