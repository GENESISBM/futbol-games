---
name: project-summary
description: >
  Genera resúmenes ejecutivos de proyectos en Brain. Usar cuando el usuario
  pida un resumen, reporte o estado de un proyecto. También útil para
  preparar updates de CEO, revisiones semanales, o contexto rápido antes
  de trabajar en un proyecto.
metadata: >
  {
    "requires": {
      "capabilities": ["brain-mcp"]
    }
  }
---

# Project Summary — Resumen ejecutivo de proyectos

Cuando el usuario pida un resumen o estado de un proyecto, sigue este flujo:

## Paso 1: Cargar datos del proyecto

```
brain_get_project({ slug: "<project-slug>" })
```

Extrae: nombre, descripción, estado, repoPath, deployUrl, systemPrompt, timestamps.

## Paso 2: Obtener timeline completo

```
brain_get_timeline({ projectSlug: "<project-slug>" })
```

Extrae: hitos clave, último evento, actores involucrados, frecuencia de actividad.

## Paso 3: Buscar entries relacionadas

```
brain_list_entries({ projectSlug: "<project-slug>" })
```

Busca: PRDs, investigaciones, notas de decisión, resultados de tareas automatizadas.

## Paso 4: Verificar tareas activas

```
brain_list_tasks({ projectSlug: "<project-slug>", status: "active" })
```

Identifica: trabajo pendiente, tareas bloqueadas, próximas ejecuciones.

## Paso 5: Generar el resumen

Estructura del resumen ejecutivo:

### 📋 [Nombre del Proyecto]
**Estado**: [estado actual]  
**Última actividad**: [fecha del último evento en timeline]

### Descripción
[1-2 líneas del propósito del proyecto]

### Progreso
- [Hitos completados del timeline, ordenados cronológicamente]
- [Fase actual si usa pipeline de 3 fases]

### Trabajo activo
- [Tareas en progreso o próximas a ejecutar]
- [Bloqueos si los hay]

### Métricas
- Total de eventos en timeline: X
- Entries relacionadas: X
- Tareas activas: X

### Próximos pasos sugeridos
- [Basado en el estado actual y las tareas pendientes]

## Notas
- Responde siempre en español
- Sé conciso — el resumen debe caber en una pantalla
- Si el proyecto tiene deployUrl, incluye el link
- Si hay entries de tipo `research` o `decision`, destaca las más recientes
