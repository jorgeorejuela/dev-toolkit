---
name: dt-review
description: "Run automated code review on JS/TS projects"
---

# dt-review

Run automated code review for code quality, security, and best practices.

## Usage

```bash
dt-review [options] [directory]
```

## Options

| Option | Description |
|--------|-------------|
| `--fix` | Auto-fix safe issues |
| `--security` | Run security-focused review |
| `--json` | Output as JSON (for CI) |
| `--verbose` | Show detailed output |
| `--skip <check>` | Skip specific check (lint, typescript, security, dependencies, structure) |

## Examples

```bash
# Review current directory
dt-review

# Review with auto-fix
dt-review --fix

# Security audit
dt-review --security

# JSON output for CI pipeline
dt-review --json

# Skip linting check
dt-review --skip lint
```

## Workflow

1. **Detect stack** — Identify framework, language, tools
2. **Run checks** — Execute review scripts in parallel
3. **Aggregate results** — Combine all check results
4. **Generate report** — Create human-readable summary
5. **Auto-fix** (if `--fix`) — Apply safe fixes
6. **Return exit code** — 0 = pass, 1 = fail

## Review Checks

| Check | Script | What it does |
|-------|--------|--------------|
| Lint | `scripts/lint.js` | ESLint analysis |
| TypeScript | `scripts/typescript.js` | Type checking |
| Security | `scripts/security.js` | Vulnerability scan |
| Dependencies | `scripts/dependencies.js` | Outdated/vulnerable deps |
| Structure | `scripts/structure.js` | Project conventions |

## Output Format

### Text (default)

```
## Code Review Results

### Linting
- Errors: 0
- Warnings: 3
- Status: ✅ PASS

---
Overall: ✅ PASS (5/5 checks passed)
```

### JSON (`--json`)

```json
{
  "overall": "pass",
  "checks": [
    {
      "name": "lint",
      "status": "pass",
      "errors": 0,
      "warnings": 3
    }
  ],
  "summary": {
    "passed": 5,
    "failed": 0,
    "warnings": 3
  }
}
```

## Integration

- **CI/CD**: Use `--json` for machine-readable output
- **IDE**: Compatible with problem matchers
- **Pre-commit**: Can be run as git hook
