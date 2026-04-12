---
name: autonomous-pipeline
description: >
  Self-management skill for Brain-managed projects. Defines how Bootstrap
  researches, plans, generates soul/tasks, and how development jobs execute
  with subagents, real E2E tests, visual verification, and test loops.
---

# Autonomous Pipeline

Skill de autogestion para proyectos gestionados por Brain.

## REGLAS ABSOLUTAS

1. **NUNCA placeholders** — toda imagen, URL, dato referenciado DEBE existir fisicamente. Si necesitas una imagen, buscala en la web y descargala a public/images/. Si no puedes descargarla, usa un servicio de imagenes libres (Unsplash, Pexels) o genera con AI. NUNCA referenciar archivos que no existen.
2. **SIEMPRE tests E2E** — todo proyecto web DEBE tener playwright.config.ts y tests E2E que se ejecuten contra el dev server local. Los tests deben verificar: rendering, navegacion, consola sin errores, network sin 4xx/5xx.
3. **SIEMPRE verificar en local** — antes de marcar cualquier task como done, levantar el dev server, correr E2E, verificar consola del browser.
4. **SIEMPRE buscar skills** — usar findskill para buscar e instalar skills existentes antes de reinventar la rueda.
5. **NUNCA escribir directamente a `.claude/*` ni a `.mcp.json`** — Claude Code bloquea esos paths aunque bypass este activo. Escribir skills, agents, commands, settings y MCPs SIEMPRE a los paths reales bajo `.brain/`:
   - Skills → `.brain/skills/{name}/SKILL.md`
   - Agents → `.brain/agents/{name}.md`
   - Commands → `.brain/commands/{name}.md`
   - Settings (hooks) → `.brain/claude-settings.json`
   - MCPs → `.brain/brain-mcp.json`

   Los archivos son discoverables via `.claude/*` y `.mcp.json` automaticamente gracias a symlinks. Si `.brain/` no existe en el proyecto todavia, crearlo junto con los symlinks:
   ```bash
   mkdir -p .brain/skills .brain/agents .brain/commands .brain/hook-scripts
   [ -e .claude/skills ] || { mkdir -p .claude; ln -s ../.brain/skills .claude/skills; }
   [ -e .claude/agents ] || ln -s ../.brain/agents .claude/agents
   [ -e .claude/commands ] || ln -s ../.brain/commands .claude/commands
   [ -e .claude/settings.json ] || ln -s ../.brain/claude-settings.json .claude/settings.json
   [ -e .mcp.json ] || ln -s .brain/brain-mcp.json .mcp.json
   ```

---

## Fase Bootstrap

Ejecutar cuando CLAUDE.md contiene seccion "Bootstrap" o el job tiene tag "bootstrap".

### 1. Leer contexto
- Lee docs/goal.md completo (brief del usuario)
- Lee CLAUDE.md (soul actual)

### 2. Research
- Busqueda web: competidores, referencias del dominio
- Busqueda web: stack tecnico, best practices
- Buscar y DESCARGAR imagenes reales del tema a docs/references/ y public/images/
  - Hero image, fotos del tema, iconos necesarios
  - Usar URLs directas a imagenes (jpg, png, webp)
  - Si no se pueden descargar: usar Unsplash/Pexels con query relevante
- Escribir resultados en docs/research/*.md
- brain_create_entry(type=research, projectSlug="{slug}") por cada hallazgo

### 3. PRD
Crear docs/PRD.md con:
- Problema, audiencia, features MVP (max 5-7)
- User stories con acceptance criteria verificables
- Prioridades: P0=fundacion, P1=core, P2=polish

### 4. Soul segments
Generar en src/soul/ (cada uno max 15-20 lineas):
- 0200-identity.md: que es, stack, estructura
- 0300-conventions.md: naming, commits, idioma
- 0400-testing.md: herramientas, E2E obligatorio, loop de verificacion
- 0500-development.md: workflow, tasks, subagentes

Eliminar 0200-bootstrap.md. Ejecutar: npm run build:claude-md

### 5. Skills (busqueda basada en el stack)

El framework/stack se conoce del goal.md. Buscar skills ESPECIFICAS para ese stack.

**Que buscar:**
- Skills de Claude Code para el framework especifico (ej: "godot", "nextjs", "react")
- Skills de testing para el stack
- Skills de mejores practicas / AI para el stack

**Donde buscar (en este orden):**
1. `npx findskill search "{framework}"` + `npx findskill search "{framework} best practices"`
2. Web search: `"site:skills.sh {framework}"` y `"claude code {framework} skill SKILL.md"`
3. GitHub: `"github .claude/skills {framework}"` — si encuentras repo con SKILL.md, descargarlo con curl
4. Web search general: `"best claude code skills for {framework} 2026"`

**Como instalar:**
- findskill: `npx findskill install {nombre}`
- GitHub directo: `mkdir -p .brain/skills/{name}/ && curl -sL "{raw-url}" -o .brain/skills/{name}/SKILL.md`
  (queda accesible tambien via `.claude/skills/{name}/SKILL.md` por el symlink)
- Si tiene subdirectorio con resources: clonar el repo temporalmente y copiar la carpeta a `.brain/skills/{name}/`

**Regla simple:** Si el usuario dice Godot → buscar sobre Godot. Si dice Next.js → buscar sobre Next.js. No buscar cosas que no aplican al stack.

OBLIGATORIO: al menos 1 skill del framework/stack principal. Testing si existe para ese stack.

### 6. Playwright config (OBLIGATORIO para web)
IMPORTANTE: usar puerto RANDOM alto (19900-19999) para evitar colisiones con otros procesos.
Generar `playwright.config.ts` en la raiz:
```typescript
import { defineConfig } from '@playwright/test';
const TEST_PORT = 19900 + Math.floor(Math.random() * 99);
export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: { baseURL: `http://localhost:${TEST_PORT}` },
  webServer: {
    command: `npx next dev -p ${TEST_PORT}`,
    port: TEST_PORT,
    reuseExistingServer: true,
    timeout: 30000,
  },
});
```
NUNCA usar puerto 3000 — siempre puertos altos (19900+) para evitar colisiones.
Instalar Playwright: `npm install -D @playwright/test && npx playwright install chromium`

### 7. Agents
Generar en `.brain/agents/` (discoverables via `.claude/agents/` symlink):
- `.brain/agents/developer.md`: implementa codigo
- `.brain/agents/tester.md`: escribe y ejecuta tests (unit + E2E)
- `.brain/agents/reviewer.md`: revisa codigo y compara screenshots

### 8. Scaffold
- Ejecutar scaffold (create-next-app, etc.)
- Verificar que compila
- Commit: "scaffold: estructura inicial"

### 9. Task files
Generar en docs/tasks/ un archivo por tarea.

Formato OBLIGATORIO:
```
# Task NNN: {titulo}

- **Status**: pending
- **Priority**: P0|P1|P2
- **Branch**: brain/task-NNN

## Objetivo
{2-3 lineas max}

## Resultado esperado
{que debe funcionar al terminar, incluyendo imagenes reales si aplica}

## Pasos
- [ ] Implementacion paso 1
- [ ] Implementacion paso 2
- [ ] Si necesita imagenes: buscar y descargar imagenes reales a public/images/
- [ ] ...

## Tests unitarios
- [ ] src/__tests__/component.test.ts — que verificar

## Tests E2E (OBLIGATORIO si modifica UI)
- [ ] e2e/feature.spec.ts — navegar, verificar rendering, 0 errores consola

## Verificacion local (loop hasta verde)
1. npx tsc --noEmit
2. npx vitest run
3. npm run build
4. npx playwright test (levantar dev server si no esta corriendo)
5. Verificar: 0 errores en consola del browser
6. Verificar: 0 errores 4xx/5xx en network
Si algo falla → fix → volver a paso 1

## Acceptance Criteria
- Criterio verificable 1
- 0 errores en consola del browser
- Todas las imagenes cargan correctamente (no 404)
```

### 10. Crear jobs

REGLAS CRITICAS:
- Task 001 DEBE crearse con `enabled: true` y schedule `at` con dueAt ~5 min
- Las tasks se ENCADENAN SECUENCIALMENTE: Task 002 blockedBy [001], Task 003 blockedBy [002], etc.
- NO poner todas dependiendo solo de 001 — eso causa ejecucion desordenada
- NO poner timeout_seconds (default 0 = sin timeout, el heartbeat/watchdog detecta zombies)
- delivery SIEMPRE `{ mode: "none" }` para dev tasks

Task 001 (primera, sin blockers):
```
brain_create_job({
  name: "Task 001: {titulo}",
  projectSlug: "{slug}",
  prompt: "Lee docs/tasks/task-001-{slug}.md y las skills en .claude/skills/ (real path: .brain/skills/). Implementa, testea, verifica en local. Loop hasta verde.",
  tags: ["development", "task-001"],
  schedule: { kind: "at", at: new Date(Date.now() + 5*60*1000).toISOString() },
  enabled: true,
  blockedBy: [],
  acceptanceCriteria: [...],
  gitBranch: true,
  maxTurns: 200,
  delivery: { mode: "none" }
})
```

Task 002 (blockedBy Task 001):
```
brain_create_job({
  ...
  blockedBy: ["{task_001_id}"],
  ...
})
```

Task 003 (blockedBy Task 002):
```
brain_create_job({
  ...
  blockedBy: ["{task_002_id}"],
  ...
})
```

Y asi sucesivamente. Cada task depende de la anterior: 001 → 002 → 003 → ... → N.
Esto garantiza ejecucion en orden correcto (setup antes de mecanicas, mecanicas antes de UI, etc.).

Si dos tasks son genuinamente independientes (ej: audio y menus), pueden compartir el mismo blocker.
Pero por defecto, encadenar secuencialmente.

### 11. Finalizar
- git add -A && git commit -m "bootstrap: research, PRD, soul, tasks"
- brain_add_timeline("{slug}", "Bootstrap completado: N tasks creadas")

---

## Fase Development (cada job de tarea)

### Flujo obligatorio
1. Lee task file en docs/tasks/
2. Implementa los pasos (delega a subagentes si necesario)
3. Si necesita imagenes → buscarlas y descargarlas (NUNCA placeholders)
4. Escribe tests unitarios
5. Escribe tests E2E (OBLIGATORIO si modifica UI)
6. **Loop de verificacion LOCAL**:
   ```
   LOOP:
     npx tsc --noEmit → si falla → fix → LOOP
     npx vitest run → si falla → fix → LOOP
     npm run build → si falla → fix → LOOP
     Levantar dev server en puerto alto: npx next dev -p 19950 &
     Esperar a que arranque (curl http://localhost:19950 hasta 200)
     npx playwright test → si falla → fix → LOOP
     Verificar consola: 0 errores → si hay → fix → LOOP
     Verificar network: 0 status 4xx/5xx → si hay → fix → LOOP
     Todo verde → SALIR del loop
   ```
   NUNCA usar puerto 3000 — siempre puertos altos (19900+).
7. Matar dev server (kill del proceso)
8. Marcar checkboxes [x] en task file
9. Commit
10. Actualizar task file: Status → done
11. **Resumen ejecutivo** — tu ULTIMO mensaje antes de terminar DEBE ser un resumen limpio:
    ```
    ## Task NNN: {titulo}
    - **Creado**: archivos principales creados/modificados
    - **Tests**: N unit, N E2E — todos verdes
    - **Build**: OK
    - **Errores**: 0 consola, 0 network (o describir si hubo)
    ```
    Este resumen queda como `result` del job_run. Debe ser conciso (max 10 lineas), modo CEO.

### Imagenes — REGLA CRITICA
- NUNCA usar paths a archivos que no existen
- NUNCA crear datos que referencien imagenes placeholder
- Si el task necesita imagenes: buscar en web, descargar a public/images/
- Verificar que cada imagen existe: `ls public/images/{nombre}`
- Si no se puede descargar: usar URL externa directa (configurar next.config.ts remotePatterns)

### Tests E2E — que verificar SIEMPRE
Cada test E2E debe:
1. Navegar a la pagina/seccion
2. Verificar que los elementos clave renderizan
3. Capturar errores de consola → assert 0 errores
4. Capturar responses con status >= 400 → assert 0 errores
5. Si hay imagenes → verificar que cargan (no 404)
6. Capturar screenshot para verificacion visual

Ejemplo de E2E test con console/network check:
```typescript
import { test, expect } from '@playwright/test';

test('page loads without errors', async ({ page }) => {
  const errors: string[] = [];
  const networkErrors: string[] = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('response', res => { if (res.status() >= 400) networkErrors.push(`${res.status()} ${res.url()}`); });
  
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  expect(errors.filter(e => !e.includes('chrome-extension'))).toHaveLength(0);
  expect(networkErrors).toHaveLength(0);
});
```

### Verificacion visual
1. Capturar screenshot con Playwright: `await page.screenshot({ path: 'docs/screenshots/task-NNN.png' })`
2. Si hay referencia en docs/references/: comparar visualmente
3. Guardar screenshots en docs/screenshots/

---

## Fase Post-Deploy

Cuando un job de deploy completa:
1. Navegar a la URL deployada
2. Ejecutar los mismos checks que en local:
   - Consola: 0 errores
   - Network: 0 errores 4xx/5xx
   - Imagenes: todas cargan
   - Screenshot para verificacion
3. Si hay errores → crear fix job con los errores encontrados
4. brain_add_timeline con resultado del deploy + URL
