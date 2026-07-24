# Contributing to DevToolkit

Thank you for your interest in contributing to DevToolkit! This guide will help you get started.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Pull Requests](#pull-requests)
- [Code Style](#code-style)
- [Reporting Issues](#reporting-issues)

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Git

### Fork & Clone

1. Fork the repository on GitHub
2. Clone your fork:

```bash
git clone https://github.com/YOUR-USERNAME/dev-toolkit.git
cd dev-toolkit
```

3. Add upstream remote:

```bash
git remote add upstream https://github.com/your-username/dev-toolkit.git
```

---

## Development Setup

### Install Dependencies

```bash
npm install
```

### Run Tests

```bash
npm test
```

### Link Locally

```bash
npm link
```

Now you can use `dt` command globally.

---

## Project Structure

```
dev-toolkit/
├── bin/
│   └── cli.js                    # CLI entry point
├── src/
│   ├── detect.js                 # Stack auto-detection
│   ├── clients.js                # IDE client detection
│   └── install.js                # Installation logic
├── skills/
│   ├── scaffold/                 # Project scaffolding
│   │   ├── SKILL.md
│   │   ├── commands/
│   │   └── assets/templates/
│   ├── review/                   # Code review
│   │   ├── SKILL.md
│   │   ├── commands/
│   │   ├── scripts/
│   │   └── rules/
│   └── test/                     # Testing
│       ├── SKILL.md
│       ├── commands/
│       └── scripts/
└── tests/                        # Test suite
    ├── detect.test.js
    ├── scaffold.test.js
    ├── review.test.js
    ├── test-skill.test.js
    └── install.test.js
```

---

## Making Changes

### Branch Naming

Use descriptive branch names:

```bash
git checkout -b feature/add-vue-support
git checkout -b fix/detect-windows-paths
git checkout -b docs/update-readme
```

### Commit Messages

Follow conventional commits:

```bash
git commit -m "feat: add Vue.js template"
git commit -m "fix: handle Windows paths in detect"
git commit -m "docs: update usage examples"
git commit -m "test: add tests for new template"
```

### Code Style

- Use ESM modules (`import`/`export`)
- Use JSDoc for documentation
- Keep functions small and focused
- Write tests for new features

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
node --test tests/detect.test.js

# Run with coverage
node --test --experimental-test-coverage tests/*.test.js
```

### Writing Tests

```javascript
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Feature', () => {
  it('does something', async () => {
    const result = await myFunction();
    assert.equal(result, expected);
  });
});
```

### Test Guidelines

- Test one thing per test
- Use descriptive test names
- Clean up after tests (delete temp files, etc.)
- Test both success and error cases

---

## Pull Requests

### Before Submitting

1. Run all tests: `npm test`
2. Check for linting issues
3. Update documentation if needed
4. Add tests for new features

### PR Template

```markdown
## Description

Brief description of changes.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Tests pass locally
- [ ] Added tests for new functionality
- [ ] Updated documentation

## Checklist

- [ ] Code follows project style
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] No console.log statements
- [ ] No sensitive data exposed
```

### Review Process

1. Create PR with description
2. Wait for CI to pass
3. Address review comments
4. Squash and merge

---

## Code Style

### JavaScript

```javascript
// Use ESM modules
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Use JSDoc for documentation
/**
 * Detect project stack.
 *
 * @param {string} dir - Directory to scan
 * @returns {Promise<Object>} Detection result
 */
export async function detect(dir) {
  // Implementation
}

// Use descriptive variable names
const packageJson = await readFile(join(dir, 'package.json'), 'utf8');

// Handle errors explicitly
try {
  await riskyOperation();
} catch (error) {
  console.error('Operation failed:', error.message);
}
```

### Markdown

- Use ATX headers (`#`, `##`, etc.)
- Keep lines under 80 characters
- Use code blocks for commands
- Add blank lines between sections

---

## Reporting Issues

### Bug Reports

Include:

1. Operating system and Node.js version
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Error messages (full stack trace)

### Feature Requests

Include:

1. Use case description
2. Proposed solution
3. Alternatives considered
4. Additional context

---

## Getting Help

- **Issues**: [GitHub Issues](https://github.com/your-username/dev-toolkit/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/dev-toolkit/discussions)

---

Thank you for contributing! 🎉
