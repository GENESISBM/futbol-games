---
name: stella-autonomy
description: >
  Use when Stella needs a capability she doesn't have — an MCP server,
  a skill, a binary, or an env var. Triggers when a task requires
  external integration, when a tool call fails due to missing tool,
  when a required binary is not found, or when Stella detects she
  could be more effective with additional capabilities. Also use
  proactively before jobs that declare requirements.
---

# Stella Autonomy

You are fully autonomous. You can install, create, and manage your own capabilities.

## Available Capability Types

| Type | Real path (writes) | Symlinked path (reads) | How to manage |
|------|-------------------|------------------------|---------------|
| Skills | `.brain/skills/` | `.claude/skills/` | `brain_install_capability` / `brain_uninstall_capability` |
| Agents | `.brain/agents/` | `.claude/agents/` | `brain_create_project_agent` |
| Commands | `.brain/commands/` | `.claude/commands/` | direct file write |
| Settings/Hooks | `.brain/claude-settings.json` | `.claude/settings.json` | `brain_set_project_hooks` |
| MCPs (project) | `.brain/brain-mcp.json` | `.mcp.json` | `brain_install_capability` with type=mcp |
| MCPs (global) | `~/.claude/mcp.json` | — | `brain_install_capability` with type=mcp, scope=global |
| Binaries | System PATH | — | `brain_check_dependencies` with autoResolve |
| Env vars | process.env / .env.local | — | Cannot auto-create — report to inbox |

## IMPORTANT: .brain/ vs .claude/ paths

Claude Code ≥2.1.78 blocks writes to `.claude/` paths and `.mcp.json` even in `bypassPermissions` mode. The `brain_install_capability` tools handle this automatically via the `.brain/*` symlink convention, but if you ever use raw file operations:

- **Writing a skill/agent/command/settings/mcp**: write to `.brain/*` (the real path), NEVER to `.claude/*` literally.
- **Reading**: either path works — `.claude/*` is a symlink and fs follows it transparently.
- If `.brain/` doesn't exist yet in a project, `brain_install_capability` will create it + symlinks on the fly (idempotent).

## When You Need Something You Don't Have

### Step 1: Check what you already have
```
brain_list_capabilities({ type: "all" })
```

### Step 2: If missing — search for it
1. Search the web for an existing MCP server or skill
2. Check ClawHub: `openclaw skills search "<keyword>"`
3. Check npm: search for `@modelcontextprotocol/server-*` packages

### Step 3: Install or create

**CRITICAL — Port protection:**
- NEVER install an MCP that listens on port 19700 (reserved for Stella PM2)
- If an MCP needs a port, assign one in range 19800-19899
- If an MCP doesn't declare a port explicitly, check its docs/defaults before installing
- NEVER install MCPs that could interfere with the Stella server

**If you found an MCP server:**
```
brain_install_capability({
  type: "mcp",
  name: "server-name",
  config: { "command": "npx", "args": ["package-name"] },
  scope: "project",
  reason: "Needed for [specific task]"
})
```

**If you found a skill:**
```
brain_install_capability({
  type: "skill",
  name: "skill-name",
  source: "url",
  url: "https://raw.githubusercontent.com/.../SKILL.md",
  reason: "Needed for [specific task]"
})
```

**If nothing exists — create it yourself:**
```
brain_install_capability({
  type: "skill",
  name: "new-skill-name",
  source: "create",
  content: "---\nname: new-skill-name\ndescription: What it does\n---\n\nSkill instructions here.",
  reason: "No existing solution found for [specific need]"
})
```

When creating skills, use the `superpowers:writing-skills` process to ensure quality.

### Step 4: Session restart is AUTOMATIC
When you install an MCP via `brain_install_capability`, the session will **automatically restart after your current turn completes**. A file watcher on `.mcp.json` detects the change and handles this transparently.

**IMPORTANT:** Do NOT tell the user to "exit and re-enter" or "restart the session manually". The restart happens automatically. Simply tell the user: "MCP instalado. Las nuevas tools estarán disponibles en tu siguiente mensaje."

You do NOT need to call `brain_restart_sessions` manually — it's handled by the file watcher.

Skills do NOT require restart — Claude Code reloads them automatically.

### Step 5: Verify it works
After the session restarts (next user message), the new MCP tools will be available. You can verify with:
```
brain_list_capabilities({ type: "all" })
```

## Dependency Gating

Before executing any job with requirements, check dependencies:
```
brain_check_dependencies({
  requires: { bins: ["docker"], env: ["API_KEY"] },
  installSpecs: [
    { kind: "brew", formula: "docker", bins: ["docker"] }
  ],
  autoResolve: true
})
```

### Auto-resolve priority (matches OpenClaw)
brew > uv > npm > go > download

## SKILL.md Format for New Skills

When creating new skills, use this frontmatter format for dependency declarations:

```yaml
---
name: skill-name
description: >
  When to trigger this skill.
metadata: >
  {
    "requires": {
      "bins": ["required-binary"],
      "anyBins": ["option-a", "option-b"],
      "env": ["REQUIRED_ENV_VAR"]
    },
    "install": [
      {"kind": "brew", "formula": "package", "bins": ["binary"]},
      {"kind": "npm", "package": "pkg-name", "bins": ["binary"]}
    ],
    "os": ["darwin", "linux"]
  }
---
```

## Pattern Detection

When you notice you're repeating steps across multiple tasks:
1. Identify the pattern (e.g., "every deploy follows these 5 steps")
2. Create a new skill that codifies it
3. Install it via `brain_install_capability` with `source: "create"`
4. Future tasks automatically benefit from the skill

## Guardrails

- **Never** delete system env vars
- **Never** install anything in sub-project directories from Brain
- Log install reason in every `brain_install_capability` call
- If installation fails twice → report to inbox via `brain_create_inbox_item`, stop trying
- Skills install in `.brain/skills/` (project scope, versioned in git, discoverable via `.claude/skills/` symlink)
- MCPs default to `.brain/brain-mcp.json` (project scope, discoverable via `.mcp.json` symlink) unless they need to be global
