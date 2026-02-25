# Investigación: Juegos de Fútbol tipo Quiz/Puzzle

## Contexto

Investigación sobre los juegos de fútbol que juegan los streamers argentinos Davoo Xeneize y La Cobra en sus streams. Estos juegos son tipo quiz/puzzle donde se adivinan jugadores de fútbol en base a diferentes criterios.

## Streamers de referencia

- **Davoo Xeneize** (@DavooXeneizeJRR) - Streamer argentino, fanático de Boca Juniors. Streams en Kick y YouTube. Juega regularmente a juegos de trivia de fútbol.
- **La Cobra** (@lautarodelcampo) - Lautaro del Campo, 27 años, streamer argentino. Presidente de La Capital FC en Kings League (junto a Lamine Yamal). Ex-streamer de League of Legends, ahora enfocado en contenido de fútbol.

Ambos juegan juntos en competencias de conocimiento futbolístico. En un enfrentamiento directo, Davoo respondió 21 preguntas correctas vs 18 de La Cobra.

## Plataformas existentes

### playfootball.games
Plataforma principal con múltiples juegos:
- Who Are Ya?, Missing XI, Futbol List A, Football Connections, Contextinho, Football Bingo, Footy TenaBall, Career Path Challenge, Tiki-Taka-Toe, SuperDraft Soccer, Guess the Football Club, Football Wordle, BOX2BOX, Pack 11

### futbol-11.com
Juegos diarios: Grid, Bingo, Wordle, Connections, Impostor, Legacy, Goltexto, Top10. Los juegos se reinician cada día a medianoche.

### 11-inicial.com
Wordle futbolero y "Los Titulares" (adivinar titulares de partidos clásicos).

### missing11.com
Juego Missing XI dedicado.

## Juegos identificados (7 modos)

### 1. Who Are Ya? (¿Quién Sos?)
- **Mecánica**: Adivinar un jugador a partir de una foto borrosa que se va aclarando
- **Pistas**: Nacionalidad, liga, equipo actual, posición, edad
- **Intentos**: 8
- **Feedback**: Verde (correcto), amarillo (parcial/cercano), rojo (incorrecto) por cada atributo
- **Fuente**: playfootball.games, testfootball.com

### 2. Football Wordle (Wordle Futbolero)
- **Mecánica**: Adivinar el apellido del jugador letra por letra, estilo Wordle clásico
- **Intentos**: 6
- **Feedback**: Verde (letra correcta en posición correcta), amarillo (letra en otra posición), gris (letra no está)
- **Modos**: Easy (cualquier palabra), Normal (solo nombres reales de futbolistas)
- **Fuente**: futbol-11.com, 11-inicial.com

### 3. Career Path (Trayectoria)
- **Mecánica**: Adivinar un jugador por los clubes de su carrera
- **Intentos**: 5
- **Revelación**: Cada intento fallido revela un club adicional
- **Modo Easy**: Clubes en orden cronológico
- **Fuente**: playfootball.games

### 4. Tiki-Taka-Toe (Tres en Raya Futbolero)
- **Mecánica**: Tres en raya donde cada celda tiene criterios cruzados (fila × columna)
- **Ejemplo**: Fila = "Jugó en Barcelona", Columna = "Argentino" → nombrar un jugador que cumpla ambos
- **Modos**: vs amigo (misma pantalla), vs online, vs IA
- **Fuente**: playfootball.games, tikitakatoe.io

### 5. Football Connections (Conexiones)
- **Mecánica**: 16 items a agrupar en 4 categorías de 4 (estilo NYT Connections)
- **Intentos**: 4 errores permitidos
- **Categorías ejemplo**: "Ganaron Balón de Oro", "Jugaron en el Milan", "Brasileños en Premier League"
- **Colores**: Amarillo (fácil), verde, azul, púrpura (difícil)
- **Fuente**: futbol-11.com, playfootball.games

### 6. Missing XI (El 11 Perdido)
- **Mecánica**: Adivinar los 11 titulares de un partido histórico
- **Sub-mecánica**: Cada jugador es un mini-puzzle tipo Wordle (6 intentos por jugador)
- **Partidos**: Finales de Champions, Mundiales, partidos icónicos
- **Fuente**: missing11.com, playfootball.games

### 7. Football Grid (La Grilla)
- **Mecánica**: Grilla 3x3 con criterios en filas y columnas
- **Criterios**: Equipo × nacionalidad, liga × posición, equipo × equipo (jugó en ambos)
- **Similar a**: Immaculate Grid (baseball)
- **Fuente**: futbol-11.com (como "Grid"), playfootball.games (como "BOX2BOX")

## Características comunes

- **Diarios**: Todos generan un nuevo desafío cada día a medianoche
- **Compartibles**: Resultados se comparten como emojis en redes sociales
- **Sin registro**: Se juegan directamente sin crear cuenta
- **Estadísticas**: Racha de victorias, porcentaje de aciertos
- **Temporizador**: Algunos ofrecen modo con tiempo (60s o 90s)

## Datos necesarios para implementar

Para todos los juegos se necesita una base de datos de jugadores con:
- Nombre completo, nacionalidad, posición
- Edad, fecha de nacimiento
- Equipo actual, liga
- Historial de carrera (clubes con años)
- Foto (para Who Are Ya)
- Logros/premios (para Connections)
- Dorsal, pie hábil, altura (datos extra)

APIs potenciales: football-data.org, api-football.com, transfermarkt (scraping).
Alternativa: dataset estático curado manualmente con 100-200 jugadores top.
