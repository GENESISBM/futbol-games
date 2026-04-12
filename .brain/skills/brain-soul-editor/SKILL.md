---
name: brain-soul-editor
description: >
  Editar segmentos de soul (identidad de Stella), skills y agentes directamente
  desde el chat. Usar cuando el usuario quiera cambiar la personalidad, reglas,
  o comportamiento de Stella, o gestionar skills y agentes.
allowed-tools: Read, Edit, Write, Bash
---

# Editor de Soul, Skills y Agentes

## Soul Segments
Los segmentos de la identidad de Stella están en `src/soul/`.
- Cada archivo es `NNNN-nombre.md` (ej: `0100-identity.md`)
- Números con gaps de 100 para insertar entre ellos
- Al editar cualquier segmento, CLAUDE.md se regenera automáticamente

### Crear nuevo segmento
1. Elige un número de orden (ej: 0150 para insertar entre 0100 y 0200)
2. Escribe el archivo en `src/soul/NNNN-nombre.md`
3. CLAUDE.md se regenerará en el siguiente mensaje

### Editar segmento existente
1. Lee el segmento: `Read src/soul/NNNN-nombre.md`
2. Edita con `Edit`
3. CLAUDE.md se regenerará automáticamente

## Skills
Las skills están en `src/skills/nombre/SKILL.md`.
- Activar: crear symlink `ln -s ../../src/skills/nombre .claude/skills/nombre`
- Desactivar: eliminar symlink `rm .claude/skills/nombre`

## Agents
Los agentes están en `.claude/agents/nombre.md`.
- Crear: escribir archivo con frontmatter (name, description, tools, model)
- Editar: modificar el .md directamente
- Eliminar: borrar el archivo
