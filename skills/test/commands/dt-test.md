---
name: dt-test
description: "Run tests and generate coverage reports"
---

# dt-test

Run tests, generate coverage reports, and validate test quality.

## Usage

```bash
dt-test [options] [file|pattern]
```

## Options

| Option | Description |
|--------|-------------|
| `--coverage` | Generate coverage report |
| `--validate` | Check test quality |
| `--watch` | Run tests in watch mode |
| `--grep <pattern>` | Run tests matching pattern |
| `--verbose` | Show detailed output |
| `--reporter <type>` | Output format (default, json, html) |
| `--threshold <metric>:<value>` | Set coverage threshold |

## Examples

```bash
# Run all tests
dt-test

# Run with coverage
dt-test --coverage

# Validate test quality
dt-test --validate

# Watch mode
dt-test --watch

# Run specific test file
dt-test tests/api.test.ts

# Run tests matching pattern
dt-test --grep "UserAPI"

# JSON output for CI
dt-test --reporter json
```

## Workflow

1. **Detect runner** — Find vitest, jest, or playwright config
2. **Run tests** — Execute with appropriate flags
3. **Parse results** — Extract pass/fail/duration
4. **Generate report** — Create human-readable summary
5. **Coverage** (if `--coverage`) — Run with coverage flags
6. **Validate** (if `--validate`) — Check test quality
7. **Return exit code** — 0 = pass, 1 = fail

## Test Runner Detection

| Runner | Config File | Run Command |
|--------|-------------|-------------|
| Vitest | `vitest.config.ts` | `npx vitest run` |
| Jest | `jest.config.js` | `npx jest` |
| Playwright | `playwright.config.ts` | `npx playwright test` |

## Coverage Reports

When `--coverage` is used:

| Report | Format | Location |
|--------|--------|----------|
| Text | Terminal output | stdout |
| JSON | Machine-readable | `coverage/coverage-final.json` |
| HTML | Browser-viewable | `coverage/index.html` |

### Default Thresholds

| Metric | Threshold | Configurable |
|--------|-----------|--------------|
| Statements | 80% | ✅ |
| Branches | 75% | ✅ |
| Functions | 80% | ✅ |
| Lines | 80% | ✅ |

## Test Quality Validation

When `--validate` is used:

| Check | Description | Severity |
|-------|-------------|----------|
| Coverage gaps | Untested code paths | warning |
| Isolation | Tests depend on each other | error |
| Mocking | External deps not mocked | warning |
| Assertions | Too few assertions per test | info |
| Naming | Tests don't describe behavior | info |

## Output Format

### Default

```
## Test Results

### Summary
- Tests: 45 passed, 2 failed
- Suites: 8
- Duration: 3.2s
- Status: ❌ FAIL
```

### JSON (`--reporter json`)

```json
{
  "status": "fail",
  "summary": {
    "tests": 47,
    "passed": 45,
    "failed": 2,
    "duration": 3200
  },
  "failures": [
    {
      "name": "UserAPI > POST /api/users > returns 400 for invalid email",
      "error": "Expected 400, received 500"
    }
  ]
}
```
