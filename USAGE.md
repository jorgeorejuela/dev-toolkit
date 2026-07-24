# Usage Guide

Complete guide to using DevToolkit for your JavaScript/TypeScript projects.

## Table of Contents

- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Scaffold Workflow](#scaffold-workflow)
- [Review Workflow](#review-workflow)
- [Test Workflow](#test-workflow)
- [Advanced Usage](#advanced-usage)
- [Troubleshooting](#troubleshooting)

---

## Installation

### Global Installation

```bash
# Using npm
npx @dev-toolkit/cli install

# Using yarn
yarn dlx @dev-toolkit/cli install

# Using pnpm
pnpm dlx @dev-toolkit/cli install
```

### Local Installation

```bash
# Clone the repository
git clone https://github.com/your-username/dev-toolkit.git
cd dev-toolkit

# Install dependencies
npm install

# Link globally
npm link
```

### IDE-Specific Installation

#### Claude Code

DevToolkit automatically detects Claude Code and installs to `~/.claude/skills/dev-toolkit/`.

```bash
# Install for Claude only
dt install --tools claude
```

#### Cursor

DevToolkit creates rules at `~/.cursor/rules/dev-toolkit.mdc`.

```bash
# Install for Cursor only
dt install --tools cursor
```

#### Multiple IDEs

```bash
# Install for all detected IDEs
dt install

# Install for specific IDEs
dt install --tools claude,cursor
```

---

## Basic Usage

### Detect Project Stack

```bash
# Detect current directory
dt detect

# Detect specific path
dt detect ./my-project
```

**Example Output:**

```json
{
  "stack": "react",
  "framework": "react",
  "language": "typescript",
  "ui": "tailwind",
  "testing": "vitest",
  "linting": "eslint",
  "packageManager": "npm",
  "hasCI": true,
  "hasDocker": false,
  "confidence": 0.85
}
```

### Check Installation Status

```bash
dt status
```

**Example Output:**

```
📊 DevToolkit Status

✅ claude
   Path: ~/.claude/skills/dev-toolkit
   Skills: scaffold, review, test

✅ cursor
   Path: ~/.cursor/skills/dev-toolkit
   Skills: scaffold, review, test

─────────────────────────────────────────
Total: 2 client(s) installed, 3 skill(s)
```

---

## Scaffold Workflow

### Create New Project

```bash
# Create React project
dt create react my-app

# Create Next.js project
dt create next my-dashboard

# Create Express API
dt create express my-api
```

**What happens:**

1. Creates project directory
2. Copies template files
3. Installs dependencies
4. Initializes git repository
5. Sets up CI/CD workflow

### Initialize Existing Project

```bash
# Navigate to your project
cd my-existing-project

# Initialize DevToolkit
dt init
```

**What happens:**

1. Detects project stack
2. Installs appropriate skills
3. Configures IDE integration
4. Validates project structure

### Install Dev Dependencies

```bash
# Install all recommended dependencies
dt setup

# Install specific categories
dt setup --testing
dt setup --linting
dt setup --all
```

---

## Review Workflow

### Basic Review

```bash
# Run all checks
dt review
```

**Example Output:**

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

### Auto-Fix Issues

```bash
# Fix safe issues automatically
dt review --fix
```

**What gets fixed:**

- ESLint errors (auto-fixable)
- Formatting issues
- Import organization

### Security Audit

```bash
# Run security-focused review
dt review --security
```

**Checks:**

- npm audit vulnerabilities
- Dependency tree analysis
- Known CVE detection

### Skip Specific Checks

```bash
# Skip linting
dt review --skip lint

# Skip multiple checks
dt review --skip lint,typescript
```

### JSON Output for CI

```bash
# Generate JSON report
dt review --json
```

**Example Output:**

```json
{
  "overall": "pass",
  "checks": [
    { "name": "lint", "status": "pass", "errors": 0, "warnings": 3 },
    { "name": "typescript", "status": "pass", "errors": 0 },
    { "name": "security", "status": "pass", "critical": 0, "high": 0 },
    { "name": "dependencies", "status": "warning", "outdated": 5 },
    { "name": "structure", "status": "pass", "files": 45 }
  ],
  "summary": { "passed": 4, "failed": 0, "warnings": 1 }
}
```

---

## Test Workflow

### Run Tests

```bash
# Run all tests
dt test

# Run specific test file
dt test tests/api.test.ts

# Run tests matching pattern
dt test --grep "UserAPI"
```

### Generate Coverage Report

```bash
# Run with coverage
dt test --coverage
```

**Example Output:**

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

### Validate Test Quality

```bash
# Check test quality
dt test --validate
```

**Checks:**

- Assertion density
- Test naming conventions
- Mock usage
- Test isolation

### Watch Mode

```bash
# Watch all tests
dt test --watch

# Watch specific directory
dt test --watch src/

# Watch with coverage
dt test --watch --coverage
```

### Verbose Output

```bash
# Show detailed output
dt test --verbose
```

---

## Advanced Usage

### Custom Configuration

Create a `dev-toolkit.config.js` in your project root:

```javascript
export default {
  // Review thresholds
  review: {
    lint: { maxErrors: 0, maxWarnings: 10 },
    security: { maxCritical: 0, maxHigh: 0 },
  },

  // Coverage thresholds
  coverage: {
    statements: 80,
    branches: 75,
    functions: 80,
    lines: 80,
  },

  // Exclude patterns
  exclude: ['node_modules', 'dist', 'coverage'],
};
```

### CI/CD Integration

#### GitHub Actions

```yaml
name: CI

on: [push, pull_request]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx @dev-toolkit/cli review --json
```

#### GitLab CI

```yaml
review:
  script:
    - npm ci
    - npx @dev-toolkit/cli review --json
```

### Programmatic Usage

```javascript
import { detect } from '@dev-toolkit/cli/detect';
import { install } from '@dev-toolkit/cli/install';

// Detect project
const result = await detect('./my-project');
console.log(result.framework); // 'react'

// Install skills
await install({ tools: 'claude', yes: true });
```

### Custom Templates

Create custom templates in `skills/scaffold/assets/templates/`:

```
skills/scaffold/assets/templates/
├── my-template/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── index.ts
```

Then use it:

```bash
dt create my-template my-project
```

---

## Troubleshooting

### Common Issues

#### "No supported IDE clients detected"

```bash
# Install Claude Code or Cursor first
# Then re-run:
dt install
```

#### "TypeScript errors"

```bash
# Check TypeScript configuration
dt review --skip lint

# Fix type errors manually
# Then re-run:
dt review
```

#### "Tests not found"

```bash
# Ensure test files follow naming conventions:
# - *.test.ts
# - *.spec.ts
# - __tests__/*.ts

# Or specify test runner in package.json:
npm pkg set scripts.test="vitest run"
```

### Debug Mode

```bash
# Run with verbose output
DEBUG=* dt review

# Check installation
dt status --verbose
```

### Reset Installation

```bash
# Uninstall completely
dt uninstall --yes

# Remove backups
rm -rf ~/.claude/skills/dev-toolkit.backup.*

# Reinstall
dt install
```

---

## Getting Help

- **Documentation**: [README.md](README.md)
- **Examples**: [EXAMPLES.md](EXAMPLES.md)
- **Contributing**: [CONTRIBUTING.md](CONTRIBUTING.md)
- **Issues**: [GitHub Issues](https://github.com/your-username/dev-toolkit/issues)
