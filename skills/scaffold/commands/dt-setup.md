# /dt-setup — Install Development Dependencies

**Purpose:** Install and configure development tools for the current project.

## Usage

```
/dt-setup
```

No arguments — works on current project.

## Workflow

1. **Detect project stack**
   - Run detection engine
   - Determine what's installed vs needed

2. **Install recommended dependencies**
   Based on detected stack:

   | Stack | Dev Dependencies |
   |-------|------------------|
   | React | eslint, prettier, vitest, @testing-library/react |
   | Next.js | eslint, prettier, vitest, @testing-library/react, @testing-library/jest-dom |
   | Express | eslint, prettier, vitest, supertest, @types/supertest |
   | TypeScript | typescript, @types/node |

3. **Configure git hooks** (if not present)
   ```bash
   npm install -D husky lint-staged
   npx husky init
   ```

   `.husky/pre-commit`:
   ```bash
   npx lint-staged
   ```

   `package.json`:
   ```json
   {
     "lint-staged": {
       "*.{js,ts,jsx,tsx}": ["eslint --fix", "prettier --write"],
       "*.{json,md}": ["prettier --write"]
     }
   }
   ```

4. **Setup VS Code settings** (if .vscode exists)
   ```json
   {
     "editor.formatOnSave": true,
     "editor.defaultFormatter": "esbenp.prettier-vscode",
     "editor.codeActionsOnSave": {
       "source.fixAll.eslint": "explicit"
     }
   }
   ```

5. **Print installation summary**
   ```
   ✅ Dev dependencies installed:
     ✓ eslint@8.50.0
     ✓ prettier@3.0.0
     ✓ vitest@1.0.0
     ✓ husky@8.0.0
     ✓ lint-staged@15.0.0

   Configuration:
     ✓ Git hooks configured
     ✓ VS Code settings updated
     ✓ lint-staged configured
   ```

## Rules

- **DO NOT** install global packages
- **DO NOT** modify existing dependencies
- **DO** use detected package manager
- **DO** respect existing versions if already installed
- **DO** ask before adding husky (some projects prefer different hooks)

## Error Handling

- If package manager fails, suggest alternative
- If version conflict detected, warn and suggest resolution
- If network error, suggest retry or offline installation
