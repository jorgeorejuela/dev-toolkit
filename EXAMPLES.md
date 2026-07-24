# Examples & Use Cases

Real-world examples and use cases for DevToolkit.

## Table of Contents

- [React Projects](#react-projects)
- [Next.js Projects](#nextjs-projects)
- [Express API Projects](#express-api-projects)
- [Existing Projects](#existing-projects)
- [CI/CD Pipelines](#cicd-pipelines)
- [Team Workflows](#team-workflows)

---

## React Projects

### Create a New React App

```bash
# Create a new React project with TypeScript and Tailwind
dt create react my-dashboard

cd my-dashboard

# Start development
npm run dev

# Run tests
dt test

# Review code
dt review
```

**Generated Structure:**

```
my-dashboard/
├── src/
│   ├── components/
│   │   └── App.tsx
│   ├── hooks/
│   ├── utils/
│   ├── main.tsx
│   └── index.css
├── tests/
│   └── App.test.tsx
├── public/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── .eslintrc.json
├── .gitignore
└── README.md
```

### Add a Component

```bash
# Create a new component
mkdir src/components/Button

cat > src/components/Button/index.tsx << 'EOF'
import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export function Button({ variant = 'primary', children, ...props }: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant}`}
      {...props}
    >
      {children}
    </button>
  );
}
EOF

# Run tests to verify
dt test

# Review the new component
dt review src/components/Button
```

### Set Up Testing

```bash
# Check current test coverage
dt test --coverage

# Add a new test
cat > src/components/Button/Button.test.tsx << 'EOF'
import { render, screen } from '@testing-library/react';
import { Button } from './index';

describe('Button', () => {
  it('renders with primary variant', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-primary');
  });

  it('renders with secondary variant', () => {
    render(<Button variant="secondary">Click me</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-secondary');
  });
});
EOF

# Run tests
dt test

# Check coverage improved
dt test --coverage
```

---

## Next.js Projects

### Create a New Next.js App

```bash
# Create a new Next.js project with App Router
dt create next my-blog

cd my-blog

# Start development
npm run dev

# Open http://localhost:3000
```

**Generated Structure:**

```
my-blog/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   └── lib/
├── tests/
│   └── page.test.tsx
├── public/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── package.json
└── README.md
```

### Add a Page

```bash
# Create a new page
mkdir src/app/blog

cat > src/app/blog/page.tsx << 'EOF'
export default function BlogPage() {
  return (
    <main>
      <h1>Blog</h1>
      <p>Welcome to my blog</p>
    </main>
  );
}
EOF

# Run tests
dt test

# Review the new page
dt review src/app/blog
```

### Add API Routes

```bash
# Create an API route
mkdir src/app/api/posts

cat > src/app/api/posts/route.ts << 'EOF'
import { NextResponse } from 'next/server';

export async function GET() {
  const posts = [
    { id: 1, title: 'First Post' },
    { id: 2, title: 'Second Post' },
  ];

  return NextResponse.json({ posts });
}
EOF

# Run tests
dt test

# Review the API
dt review src/app/api
```

---

## Express API Projects

### Create a New Express API

```bash
# Create a new Express API with TypeScript
dt create express my-api

cd my-api

# Start development
npm run dev

# Open http://localhost:3001/health
```

**Generated Structure:**

```
my-api/
├── src/
│   ├── routes/
│   │   ├── health.ts
│   │   └── users.ts
│   ├── middleware/
│   │   └── errorHandler.ts
│   ├── types/
│   └── index.ts
├── tests/
│   └── api.test.ts
├── tsconfig.json
├── .eslintrc.json
├── package.json
└── README.md
```

### Add a New Route

```bash
# Create a new route
cat > src/routes/posts.ts << 'EOF'
import { Router } from 'express';
import { z } from 'zod';

export const postsRouter = Router();

const PostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
});

const posts: Array<{ id: string; title: string; content: string }> = [];

postsRouter.get('/', (_req, res) => {
  res.json({ posts });
});

postsRouter.post('/', (req, res) => {
  const result = PostSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues });
  }

  const post = {
    id: crypto.randomUUID(),
    ...result.data,
  };
  posts.push(post);
  res.status(201).json({ post });
});
EOF

# Add route to index.ts
cat >> src/index.ts << 'EOF'

import { postsRouter } from './routes/posts.js';
app.use('/api/posts', postsRouter);
EOF

# Run tests
dt test

# Review the new route
dt review src/routes/posts.ts
```

### Add Authentication

```bash
# Create auth middleware
cat > src/middleware/auth.ts << 'EOF'
import { Request, Response, NextFunction } from 'express';

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  // Verify token (simplified)
  if (token !== 'valid-token') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  next();
}
EOF

# Protect a route
cat >> src/routes/posts.ts << 'EOF'

postsRouter.delete('/:id', authMiddleware, (req, res) => {
  const index = posts.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Post not found' });
  }
  posts.splice(index, 1);
  res.status(204).send();
});
EOF

# Run tests
dt test

# Review security
dt review --security
```

---

## Existing Projects

### Initialize in Existing Project

```bash
# Navigate to your project
cd my-existing-project

# Initialize DevToolkit
dt init

# Check what was detected
dt detect

# Install recommended dependencies
dt setup
```

### Review Existing Code

```bash
# Run full review
dt review

# Fix auto-fixable issues
dt review --fix

# Security audit
dt review --security

# Generate report for PR
dt review --json > review-report.json
```

### Add Tests to Existing Code

```bash
# Check current coverage
dt test --coverage

# Find untested code
dt test --validate

# Add tests for specific files
dt test src/utils/helpers.ts

# Watch while developing
dt test --watch
```

---

## CI/CD Pipelines

### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run code review
        run: npx @dev-toolkit/cli review --json
      
      - name: Run tests
        run: npx @dev-toolkit/cli test --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/coverage-final.json
```

### Pre-commit Hook

```bash
# .husky/pre-commit
#!/bin/sh
npx @dev-toolkit/cli review --skip structure
npx @dev-toolkit/cli test --passWithNoTests
```

### PR Template

```markdown
## PR Checklist

- [ ] `dt review` passes
- [ ] `dt test --coverage` meets thresholds
- [ ] Security review clean (`dt review --security`)
- [ ] Documentation updated
```

---

## Team Workflows

### New Team Member Onboarding

```bash
# 1. Clone the repo
git clone https://github.com/team/project.git
cd project

# 2. Install dependencies
npm install

# 3. Initialize DevToolkit
dt init

# 4. Check project status
dt detect
dt status

# 5. Run tests to verify setup
dt test
```

### Code Review Process

```bash
# 1. Create feature branch
git checkout -b feature/my-feature

# 2. Make changes
# ... edit files ...

# 3. Run local review
dt review
dt test

# 4. Fix any issues
dt review --fix

# 5. Commit and push
git add .
git commit -m "feat: add my feature"
git push origin feature/my-feature

# 6. Create PR (CI will run review automatically)
```

### Release Process

```bash
# 1. Ensure main is clean
git checkout main
git pull

# 2. Run full review
dt review --security
dt test --coverage

# 3. Update version
npm version minor

# 4. Push with tags
git push --tags

# 5. CI will build and deploy
```

---

## Tips & Tricks

### Customize Review Rules

Edit `skills/review/rules/` to add project-specific rules:

```markdown
# skills/rejects/custom-rules.mdc

---
description: "Custom project rules"
---

# Custom Rules

## Naming
- Use `camelCase` for functions
- Use `PascalCase` for components
- Use `SCREAMING_SNAKE_CASE` for constants

## File Organization
- One component per file
- Tests next to source files
```

### Create Custom Templates

Add your own templates to `skills/scaffold/assets/templates/`:

```bash
# Create a template
mkdir -p skills/scaffold/assets/templates/my-template

# Add files
cat > skills/scaffold/assets/templates/my-template/package.json << 'EOF'
{
  "name": "{{PROJECT_NAME}}",
  "version": "1.0.0"
}
EOF

# Use it
dt create my-template my-project
```

### Speed Up Reviews

```bash
# Skip slow checks
dt review --skip dependencies

# Only run security
dt review --security

# Quick lint check
dt review --skip typescript,security,dependencies,structure
```

### Parallel Testing

```bash
# Run tests in parallel (if supported by runner)
dt test -- --reporter=verbose --pool=forks

# Split tests across CI jobs
dt test -- --shard=1/4
```
