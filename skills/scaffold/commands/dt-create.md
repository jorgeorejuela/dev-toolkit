# /dt-create — Create New Project

**Purpose:** Create a production-ready JS/TS project with DevToolkit defaults.

## Usage

```
/dt-create <template> [project-name]
```

**Templates:**
- `react-app` — React + Vite + TypeScript + Tailwind + Vitest
- `next-app` — Next.js + TypeScript + Tailwind + Vitest
- `express-api` — Express + TypeScript + Zod + Vitest
- `auto` — Detect from current directory and suggest

## Workflow

1. **Parse arguments**
   - If no template provided, ask user to choose or use `auto`
   - If no project name provided, ask user

2. **Detect environment**
   - Check Node.js version (>=18)
   - Check package manager availability
   - If `auto`, detect stack in current directory

3. **Create project**
   ```bash
   mkdir <project-name>
   cd <project-name>
   ```

4. **Copy template files**
   - Copy from `assets/templates/<template>/`
   - Adapt `package.json` name field
   - Replace placeholders in all files

5. **Install dependencies**
   ```bash
   <package-manager> install
   ```

6. **Verify setup**
   ```bash
   npm run lint        # Should pass
   npm run typecheck   # Should pass
   npm test            # Should pass (or skip if no tests)
   ```

7. **Print success**
   ```
   ✅ Project created: <name>
   📦 Stack: <detected stack>
   📁 Location: ./<name>

   Next steps:
     cd <name>
     npm run dev
   ```

## Rules

- **DO NOT** create project without confirming name
- **DO NOT** skip dependency installation
- **DO NOT** skip verification step
- **DO** use detected package manager (npm/yarn/pnpm)
- **DO** add .gitignore if not in template
- **DO** initialize git repo: `git init`

## Error Handling

- If `npm install` fails, print error and suggest `--force` or manual install
- If verification fails, print specific errors and suggest fixes
- If template not found, list available templates
