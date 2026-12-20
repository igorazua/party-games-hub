# Modo Avión — Party Games Hub

Web de juegos en grupo, para dos y en solitario pensada para jugar con un solo móvil y sin internet, más un par de utilidades para viajes y sobremesas.

*Pass-and-play group, two-player, and solo games built to play on a single phone with no internet connection, plus a few travel utilities.*

- Web principal / Main web: https://juegos.canteraslife.com
- When I Dream (ES / EN): https://whenidream.canteraslife.com

## Juegos incluidos / Included games

**En grupo / Group games**
- **El Espía** — preguntas sutiles para descubrir quién no conoce el lugar secreto / *subtle questions to spot who doesn't know the secret location.*
- **El Impostor (Mr. White)** — palabras parecidas entre civiles y un infiltrado / *similar words between civilians and an undercover player.*
- **Wavelength** — dar pistas para afinar un dial entre dos extremos / *give clues to dial in between two extremes.*
- **Time's Up! / Monikers** — tres rondas a contrarreloj (descripción, una palabra y mímica) / *three timed rounds (describe, one word, charades).*
- **Just One** — pistas de una palabra que se anulan si alguien repite / *one-word clues where duplicates cancel out.*
- **¿Quién es más probable...?** — preguntas rápidas para señalar a la de tres / *quick prompts to point on three.*
- **Smart 10** — una pregunta central y diez respuestas posibles / *one prompt and ten possible answers.*
- **When I Dream** — uno adivina con los ojos cerrados mientras hadas, duendes y embaucadores le ayudan o le confunden / *guess blindfolded while fairies, bogeymen and sandmen help or mislead.*
- **Adivínalo** — palabras con reloj y marcador por equipos / *timed word guessing with team scores.*
- **Patata bomba** — pasa el móvil superando mini pruebas antes de que explote / *pass the phone clearing quick prompts before it blows.*

**Para dos o en solitario / Two-player & Solo**
- **Acertijos & TED-Ed**, **Black Stories**, **4 en raya**, **3 en raya infinito**, **Lógica y Series**.

**Utilidades / Utilities**
- **Equipos y quién empieza** (reparto, ruleta, dado, moneda), **Ganadores** (marcador acumulado) y **Gastos compartidos** (`/gastos/`, sincronizado con Supabase).

## Estructura / Structure

Proyecto estático en HTML, CSS y JS sin paso de build. Funciona offline con service worker (`sw.js`).  
*Plain static HTML, CSS, and JS with no build step. Works offline via service worker (`sw.js`).*

## Arrancarlo en local / Run locally

```bash
python -m http.server 8000
```

o / or:

```bash
npx serve .
```
