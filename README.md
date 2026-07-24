# DevToolkit

**AI-powered developer toolkit for JavaScript and TypeScript projects**

[![CI](https://github.com/your-username/dev-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/dev-toolkit/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)

DevToolkit is a CLI and AI-agent skill set for scaffolding, reviewing, and testing JavaScript/TypeScript projects. It works with React, Next.js, Express, Fastify, and plain Node.js.

## Features

- **Auto-Detection** — Detects your project stack, UI framework, test runner, and more
- **Scaffold** — Create new projects with `dt-create` or initialize existing ones with `dt-init`
- **Review** — Run automated code quality, security, and best practices checks with `dt-review`
- **Test** — Execute tests, generate coverage reports, and validate test quality with `dt-test`
- **Multi-IDE** — Works with Claude Code, Cursor, and other AI coding assistants

## Quick Start

### Installation

```bash
# Using npm
npx @dev-toolkit/cli install

# Or clone and link locally
git clone https://github.com/your-username/dev-toolkit.git
cd dev-toolkit
npm install
npm link
```

### First Run

```bash
# Detect your project stack
dt detect

# Create a new React project
dt create react my-app

# Initialize DevToolkit in an existing project
dt init

# Run code review
dt review

# Run tests
dt test
```

## Commands

| Command | Description | Example |
|---------|-------------|---------|
| `dt detect [path]` | Detect project stack | `dt detect ./my-project` |
| `dt install` | Install skills into IDEs | `dt install --tools claude,cursor` |
| `dt uninstall` | Remove skills from IDEs | `dt uninstall --yes` |
| `dt status` | Show installation status | `dt status` |

## Skills

### Scaffold Skill

Create new projects or initialize existing ones.

```bash
# Create new React project
dt create react my-app

# Create new Next.js project
dt create next my-app

# Create new Express API
dt create express my-api

# Initialize existing project
dt init

# Install dev dependencies
dt setup
```

**Supported Templates:**

| Template | Stack | Includes |
|----------|-------|----------|
| `react` | React + Vite + TypeScript | Tailwind, Vitest, ESLint, CI |
| `next` | Next.js + TypeScript | App Router, Tailwind, Vitest, CI |
| `express` | Express + TypeScript | Zod, Helmet, Vitest, CI |

### Review Skill

Run automated code quality checks.

```bash
# Run all checks
dt review

# Run with auto-fix
dt review --fix

# Security-focused review
dt review --security

# JSON output for CI
dt review --json
```

**Review Checks:**

| Check | What it does |
|-------|--------------|
| Lint | ESLint analysis |
| TypeScript | Type checking |
| Security | Vulnerability scan |
| Dependencies | Outdated/vulnerable deps |
| Structure | Project conventions |

### Test Skill

Run tests and generate coverage reports.

```bash
# Run all tests
dt test

# Run with coverage
dt test --coverage

# Validate test quality
dt test --validate

# Watch mode
dt test --watch
```

## IDE Integration

### Claude Code

DevToolkit automatically detects Claude Code and installs skills to `~/.claude/skills/dev-toolkit/`. It also injects a routing block into `~/.claude/CLAUDE.md`.

### Cursor

DevToolkit creates rules at `~/.cursor/rules/dev-toolkit.mdc` for Cursor integration.

### Other IDEs

DevToolkit can be used standalone with any IDE. Just run the CLI commands directly.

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
```

## Development

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

```bash
git clone https://github.com/your-username/dev-toolkit.git
cd dev-toolkit
npm install
```

### Running Tests

```bash
npm test
```

### Project Scripts

| Script | Description |
|--------|-------------|
| `npm test` | Run test suite |
| `npm run lint` | Run ESLint |
| `npm run build` | Build for production |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT © [Your Name]
