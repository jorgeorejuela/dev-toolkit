---
name: scaffold
version: "1.0.0"
description: "Create production-ready JS/TS projects with auto-detected stack. Supports React, Next.js, Express, Fastify. Slash commands: /dt-create (new project), /dt-init (existing project), /dt-setup (install dependencies)."
compatibility: "Node.js 18+, npm/yarn/pnpm"
---

# Scaffold Skill

**MANDATORY: DO NOT SKIP — This skill must be loaded before any project creation or setup work.**

## Purpose

Create production-ready JS/TS projects with zero manual configuration. The skill detects your stack automatically and applies appropriate templates, linting, testing, and CI/CD configuration.

## When to Use

- Creating a new project from scratch
- Adding DevToolkit to an existing project
- Setting up development environment

## Commands

| Command | Description |
|---------|-------------|
| `/dt-create` | Create a new project with template |
| `/dt-init` | Initialize DevToolkit in existing project |
| `/dt-setup` | Install and configure dev dependencies |

## Workflow

### 1. Create New Project (`/dt-create`)

**User provides:** Project name + template (or let auto-detect choose)

**Agent performs:**
1. Ask for project name (if not provided)
2. Ask for template: `react-app`, `next-app`, `express-api`, or `auto`
3. If `auto`, run detection on current directory to suggest appropriate template
4. Create project directory
5. Copy template files
6. Adapt template to project name
7. Run `npm install` (or detected package manager)
8. Run initial lint + typecheck
9. Print success message with next steps

**Output:**
```
✅ Project created: my-app
📦 Stack: Next.js + TypeScript + Tailwind + Vitest
📁 Location: ./my-app

Next steps:
  cd my-app
  npm run dev
```

### 2. Initialize Existing Project (`/dt-init`)

**User provides:** Path to existing project (or current directory)

**Agent performs:**
1. Run stack detection on the project
2. Identify missing configurations (linting, testing, types, CI/CD)
3. Generate missing config files
4. Add DevToolkit scripts to package.json
5. Create `.github/workflows/ci.yml` if missing
6. Print summary of what was added

**Output:**
```
✅ DevToolkit initialized for: my-existing-app
🔍 Detected: React + TypeScript + Vite

Added:
  ✓ ESLint config (was missing)
  ✓ Vitest config (was missing)
  ✓ TypeScript strict mode (was loose)
  ✓ GitHub Actions CI (was missing)
  ✓ package.json scripts (lint, test, typecheck)

Already present:
  ✓ Tailwind CSS
  ✓ Prettier
```

### 3. Setup Development Environment (`/dt-setup`)

**User provides:** None (works on current project)

**Agent performs:**
1. Run stack detection
2. Install recommended dev dependencies based on stack
3. Configure git hooks (husky + lint-staged) if not present
4. Setup VS Code settings (if .vscode exists)
5. Print installation summary

## Rules

### Template Selection

| User Input | Template | Stack |
|------------|----------|-------|
| `react`, `react-app`, `spa` | react-app | React + Vite + TypeScript |
| `next`, `nextjs`, `next-app` | next-app | Next.js + TypeScript + Tailwind |
| `api`, `express`, `rest` | express-api | Express + TypeScript + Zod |
| `auto` or no input | Based on detection | Matches current project |

### Generated Structure

All projects include:
- TypeScript configuration (strict mode)
- ESLint + Prettier
- Vitest for testing
- GitHub Actions CI
- `.env.example` with common variables
- `README.md` with stack-specific sections

### Quality Gates

Before marking setup complete, verify:
- [ ] `npm run lint` passes (0 errors)
- [ ] `npm run typecheck` passes (0 errors)
- [ ] `npm test` passes (or no tests configured yet)
- [ ] `npm run build` succeeds (if build script exists)

## References

- `references/template-structure.md` — Detailed template layouts
- `references/dependency-matrix.md` — Stack → dependency mapping

## Metrics

Track via `.meta.json`:
- `template_used`: Which template was selected
- `time_to_complete_ms`: Setup duration
- `detection_confidence`: Stack detection score
