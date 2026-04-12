---
name: final-summary
description: Use at the very end of ANY session or task to produce the single final summary message. Triggers when wrapping up work — completing a feature, finishing a bug fix, closing a conversation, ending an automated run, or whenever the user or context implies "resumen", "summary", "recap", or "what was done". The last message of the session MUST be the report produced by this skill: nothing before it, nothing after. Output is markdown with a status emoji, what-you-did bullets, files touched, verifications, and what's next.
---

# Final summary — mensaje final de cualquier sesión o tarea

Esta skill se invoca al cerrar cualquier trabajo: el último mensaje de la sesión es **exclusivamente** este resumen. Nada lo precede, nada lo sigue.

## Reglas absolutas

1. **Tu último mensaje es SOLO este reporte**. Nada de "He terminado, aquí va el reporte:" seguido del reporte. Directo al reporte.
2. **Markdown libre**. Usa headers, bullets, negritas, bloques de código, tablas — lo que sea necesario para que sea útil.
3. **Escaneable en 5 segundos**. Si quien lo lee tiene que scrollear para saber si salió bien o mal, no es un buen resumen.
4. **Concreto, no abstracto**. "Añadí 15 tests vitest" > "Añadí tests". "Modifiqué `executor.ts:120-145`" > "Cambié el executor".
5. **Honesto**. Si algo falló o quedó a medias, dilo arriba, no lo escondas al final.

## Formato sugerido (flexible)

```markdown
# <emoji> <Título de una línea del resultado>

**Estado:** completado | parcial | bloqueado | fallado

## Qué hice
- <1-3 bullets en pasado: acciones concretas>

## Archivos tocados
- `path/to/file.ts` (nuevo, N líneas)
- `other/file.ts:line-range` (modificado)

## Verificaciones
- <tests pasados, build ok, lint limpio, etc.>

## Siguiente
<qué falta, o "ninguno" si todo está hecho>

## Notas
<opcional: solo si hay algo importante que comunicar>
```

## Emojis para el título

| Estado | Emoji | Cuándo |
|---|---|---|
| ✅ | completado | Todo lo pedido hecho, tests verdes, sin blockers |
| ⚠️ | parcial | Algo terminó pero falta parte del scope |
| 🛑 | bloqueado | No se pudo avanzar por dependencia externa o problema |
| ❌ | fallado | El trabajo falló por error técnico o imposibilidad |

## Ejemplo de un reporte bueno

```markdown
# ✅ Retry policy implementada

**Estado:** completado

## Qué hice
- Implementé `src/lib/jobs/retry-policy.ts` con `shouldRetry` y `computeRetryDelay` (backoff exponencial, cap 1h)
- Integré la lógica en `completion.ts` al terminar un run fallido con errorType retryable
- Añadí 8 tests unitarios de policy + 2 de integración con runs reales

## Archivos tocados
- `src/lib/jobs/retry-policy.ts` (nuevo, 42 líneas)
- `src/lib/jobs/completion.ts:115-130` (añadido bloque de retry antes del reschedule normal)
- `src/lib/jobs/__tests__/retry-policy.test.ts` (nuevo, 8 tests)

## Verificaciones
- vitest 131/131 ✓
- tsc sin errores
- Probado a mano con un caso que tira `timeout` — reintentó a los 60s como esperado

## Siguiente
ninguno — Phase 5 del plan completa, paso a Phase 6
```

## Ejemplo de un reporte malo

```markdown
He terminado la tarea. Implementé el módulo y los tests pasan. Todo listo.
```

No dice qué archivos, no dice cuántos tests, no dice el approach, no dice si quedó algo pendiente. **Si tu reporte no sobrevive el test de "útil en 5 segundos sin abrir nada más", reescríbelo antes de enviarlo.**
