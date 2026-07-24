---
name: review
description: "Review JS/TS projects for code quality, security, and best practices. Triggers: /dt-review, review code, code quality, security audit"
---

# Review Skill

Review JavaScript and TypeScript projects for code quality, security, and best practices.

## When to Use

- `/dt-review` — Run automated code review
- "review code" — Trigger manual review
- "code quality" — Check code standards
- "security audit" — Run security checks

## Workflows

### 1. Code Review (`dt-review`)

**Orchestrator:**
- Greet user and confirm target directory
- Detect project stack (use `../scaffold/assets/templates/` patterns)
- Run deterministic review scripts from `scripts/`
- Generate structured report with PASS/FAIL status
- Offer to fix issues automatically

**Review Scripts:**

| Script | Purpose | Exit 0 = |
|--------|---------|----------|
| `scripts/lint.js` | ESLint analysis | No errors |
| `scripts/typescript.js` | TypeScript compilation | No errors |
| `scripts/security.js` | Security vulnerabilities | No critical issues |
| `scripts/dependencies.js` | Dependency health | No outdated/high-risk |
| `scripts/structure.js` | Project structure | Follows conventions |

**Report Format:**

```
## Code Review Results

### Linting
- Errors: 0
- Warnings: 3
- Status: ✅ PASS

### TypeScript
- Errors: 0
- Status: ✅ PASS

### Security
- Critical: 0
- High: 0
- Medium: 2
- Status: ✅ PASS

### Dependencies
- Outdated: 5
- Vulnerabilities: 0
- Status: ⚠️ WARNING

### Structure
- Files checked: 45
- Status: ✅ PASS

---
Overall: ✅ PASS (4/5 checks passed)
```

### 2. Auto-Fix (`dt-review --fix`)

When `--fix` flag is provided:
- Run ESLint with `--fix` flag
- Run TypeScript compiler with `--fix` (if supported)
- Apply safe structural fixes
- Re-run review to confirm fixes

### 3. Security Deep Dive (`dt-review --security`)

Run `npm audit` and dependency vulnerability checks:
- Check for known CVEs
- Analyze dependency tree
- Flag unused dependencies
- Check for outdated packages with security patches

## Review Rules (`.mdc`)

Located in `rules/` directory:

| Rule File | Description |
|-----------|-------------|
| `project-structure.mdc` | File organization conventions |
| `typescript.mdc` | TypeScript best practices |
| `security.mdc` | Security patterns and anti-patterns |
| `testing.mdc` | Test coverage and quality |
| `performance.mdc` | Performance considerations |

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | All checks passed |
| 1 | One or more checks failed |
| 2 | Script error (not review failure) |

## Integration

- **Scaffold**: Review after `dt-init` or `dt-setup`
- **CI/CD**: Can be run as GitHub Action step
- **IDE**: Output compatible with problem matchers

## Examples

```bash
# Basic review
dt-review

# Review with auto-fix
dt-review --fix

# Security-focused review
dt-review --security

# Review specific directory
dt-review ./src

# JSON output for CI
dt-review --json
```
