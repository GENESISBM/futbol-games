# Futbol Games - Juegos Diarios de Fútbol

## Descripcion

App web de juegos diarios de fútbol inspirada en los juegos que juegan streamers como Davoo Xeneize y La Cobra. 7 modos de juego con desafíos nuevos cada día generados automáticamente.

## Diseño de interfaces

Para TODA creacion de paginas, componentes o interfaces, usar la skill `/frontend-design`.
Esto garantiza un diseño de alta calidad, distintivo y production-grade. NUNCA crear UI sin esta skill.

## Stack

- **Frontend**: Next.js 15 + React 19 + Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Base de datos**: Supabase (primera opcion). Alternativa: Vercel Postgres
- **Deploy**: Vercel (MCP configurado globalmente)

## Brain Integration

Este proyecto esta gestionado por Brain. MCP tools disponibles via `.mcp.json`:
- `brain_add_timeline` - Registrar hitos en el timeline del proyecto
- `brain_update_project` - Actualizar estado del proyecto
- `brain_create_entry` - Crear entries vinculadas al proyecto
- `brain_finish_execution` - **IMPORTANTE**: Llamar al terminar una tarea automatizada
- El slug de este proyecto en Brain es: futbol-games
- Entry origen: 73025135

## GitHub

- Repo: GENESISBM/futbol-games (publico)
- Gestionar issues con GitHub MCP o `gh` CLI
- Al cerrar issues, registrar en Brain timeline
- Al completar un hito, actualizar status del proyecto en Brain
- Labels: feature, bug, enhancement, docs, mvp, p0, p1, p2

## Modos de juego

### 1. Who Are Ya? (¿Quién Sos?)
- Adivinar jugador por foto borrosa + atributos
- 8 intentos, foto se aclara progresivamente
- Pistas: nacionalidad, liga, equipo, posición, edad

### 2. Football Wordle (Wordle Futbolero)
- Adivinar apellido del jugador letra por letra
- 6 intentos, feedback verde/amarillo/gris por letra

### 3. Career Path (Trayectoria)
- Adivinar jugador por clubes de su carrera
- Se revela un club por intento, 5 intentos

### 4. Tiki-Taka-Toe (Tres en Raya Futbolero)
- 3x3 grid con criterios en filas y columnas
- Nombrar jugador que cumpla ambos criterios
- Modo single player o vs amigo

### 5. Connections (Conexiones)
- 16 items a agrupar en 4 categorías de 4
- Temáticas futbolísticas

### 6. Missing XI (El 11 Perdido)
- 11 titulares de un partido histórico
- Cada jugador es un mini-wordle

### 7. Grid (La Grilla)
- Grilla con criterios cruzados
- Cada celda: jugador que cumpla fila + columna

## Base de datos de jugadores

Campos principales:
- name, fullName, nationality, position, age, currentTeam, league
- careerHistory (JSON: array de {club, startYear, endYear})
- photoUrl, shirtNumber, foot, height
- achievements (JSON: array de logros)
- marketValue, birthDate

Minimo 100 jugadores top con datos completos.

## Generación diaria

Cada día a medianoche se generan nuevos desafíos para los 7 juegos. El algoritmo:
1. Selecciona jugadores/datos apropiados para cada modo
2. Garantiza que el desafío sea resoluble
3. Balancea dificultad (ni muy fácil ni muy difícil)
4. Evita repetir jugadores recientes

## Referentes

- playfootball.games — Plataforma con múltiples juegos similares (Who Are Ya, Missing XI, Tiki-Taka-Toe, etc.)
- futbol-11.com — Juegos diarios de fútbol (Grid, Bingo, Wordle, Connections)
- 11-inicial.com — Wordle futbolero
- missing11.com — Missing XI

## Convenciones

- Contenido y commits en español
- Código y variables en inglés
- UI mobile-first, responsive
- Animaciones con CSS transitions/Tailwind
- Colores de feedback: verde (#22c55e), amarillo (#eab308), rojo/gris (#6b7280)
