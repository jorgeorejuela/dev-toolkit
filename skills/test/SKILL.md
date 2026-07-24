---
name: test
description: "Run tests, generate coverage reports, and validate test quality. Triggers: /dt-test, run tests, test coverage"
---

# Test Skill

Run tests, generate coverage reports, and validate test quality for JS/TS projects.

## When to Use

- `/dt-test` — Run test suite
- "run tests" — Execute test runner
- "test coverage" — Generate coverage report
- "validate tests" — Check test quality

## Workflows

### 1. Run Tests (`dt-test`)

**Orchestrator:**
- Greet user and confirm target directory
- Detect test runner (vitest, jest, playwright)
- Execute tests with appropriate flags
- Report results with pass/fail counts
- Offer to run coverage if not included

**Test Runner Detection:**

| Runner | Config File | Command |
|--------|-------------|---------|
| Vitest | `vitest.config.ts` | `npx vitest run` |
| Jest | `jest.config.js` | `npx jest` |
| Playwright | `playwright.config.ts` | `npx playwright test` |

**Report Format:**

```
## Test Results

### Summary
- Tests: 45 passed, 2 failed
- Suites: 8
- Duration: 3.2s
- Status: ❌ FAIL

### Failed Tests
1. UserAPI > POST /api/users > returns 400 for invalid email
   - Expected: 400
   - Received: 500

2. UserService > createUser > throws on duplicate email
   - Expected: Error
   - Received: Promise resolved
```

### 2. Coverage Report (`dt-test --coverage`)

Generate coverage report with configurable thresholds:

| Metric | Default Threshold | Configurable |
|--------|-------------------|--------------|
| Statements | 80% | ✅ |
| Branches | 75% | ✅ |
| Functions | 80% | ✅ |
| Lines | 80% | ✅ |

**Coverage Output:**

```
## Coverage Report

### Summary
- Statements: 85% (340/400)
- Branches: 78% (156/200)
- Functions: 82% (41/50)
- Lines: 85% (340/400)

### Thresholds
✅ Statements: 85% >= 80%
✅ Branches: 78% >= 75%
✅ Functions: 82% >= 80%
✅ Lines: 85% >= 80%

Status: ✅ PASS
```

### 3. Test Quality (`dt-test --validate`)

Check test quality beyond pass/fail:

| Check | Description |
|-------|-------------|
| Coverage gaps | Identify untested code paths |
| Test isolation | Tests don't depend on each other |
| Mock usage | External deps are mocked |
| Assertion density | Each test has meaningful assertions |
| Test naming | Tests describe behavior, not implementation |

### 4. Watch Mode (`dt-test --watch`)

Run tests in watch mode for development:

```bash
dt-test --watch          # Watch all tests
dt-test --watch src/     # Watch specific directory
dt-test --watch --coverage  # Watch with coverage
```

## Integration

- **Scaffold**: Run `dt-test` after `dt-init` to verify setup
- **Review**: Coverage report feeds into review results
- **CI/CD**: Can be run as GitHub Action step
- **IDE**: Compatible with test explorer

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

# Verbose output
dt-test --verbose
```

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | All tests passed |
| 1 | One or more tests failed |
| 2 | Test runner error |
| 3 | Coverage threshold not met |
