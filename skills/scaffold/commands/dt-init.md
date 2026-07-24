# /dt-init — Initialize DevToolkit in Existing Project

**Purpose:** Add DevToolkit configurations to an existing project.

## Usage

```
/dt-init [path]
```

- If `path` provided, initialize that project
- If no `path`, initialize current directory

## Workflow

1. **Run stack detection**
   ```javascript
   const detection = await detect(projectPath);
   ```

2. **Identify gaps**
   Compare detection result against ideal configuration:
   - Missing: ESLint, TypeScript, Vitest, CI/CD, etc.
   - Present but misconfigured: loose TypeScript, no strict mode
   - Present and correct: skip

3. **Generate missing configs**
   | Missing | Generate |
   |---------|----------|
   | ESLint | `.eslintrc.json` with TypeScript rules |
   | TypeScript | `tsconfig.json` with strict mode |
   | Vitest | `vitest.config.ts` with coverage |
   | CI/CD | `.github/workflows/ci.yml` |
   | Prettier | `.prettierrc` with standard config |
   | .env | `.env.example` with common variables |

4. **Update package.json**
   Add scripts if missing:
   ```json
   {
     "scripts": {
       "lint": "eslint src/",
       "lint:fix": "eslint src/ --fix",
       "typecheck": "tsc --noEmit",
       "test": "vitest",
       "test:coverage": "vitest --coverage"
     }
   }
   ```

5. **Print summary**
   ```
   ✅ DevToolkit initialized for: <project>
   🔍 Detected: <stack>

   Added:
     ✓ <config> (was missing)
     ✓ <config> (was missing)

   Already present:
     ✓ <config>
   ```

## Rules

- **DO NOT** overwrite existing configs without asking
- **DO NOT** modify existing scripts in package.json
- **DO** prompt before adding potentially breaking changes
- **DO** backup existing configs before modification
- **DO** respect existing project conventions

## Edge Cases

- **No package.json:** Ask if user wants to create one or use `/dt-create` instead
- **Monorepo:** Detect workspace config, warn about limited support
- **Multiple frameworks:** Use highest confidence detection, ask user to confirm
