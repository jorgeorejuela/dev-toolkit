# {{PROJECT_NAME}}

Built with Express + TypeScript + Zod

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot-reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run typecheck` | Run TypeScript compiler |
| `npm test` | Run tests with Vitest |
| `npm run test:coverage` | Run tests with coverage |

## Tech Stack

- **Express** — Web framework
- **TypeScript** — Type safety
- **Zod** — Request validation
- **Helmet** — Security headers
- **CORS** — Cross-origin requests
- **Morgan** — Request logging
- **Vitest** — Testing
- **Supertest** — HTTP testing

## Project Structure

```
src/
├── routes/
│   ├── health.ts      # Health check endpoint
│   └── users.ts       # Example CRUD endpoint
├── middleware/
│   └── errorHandler.ts # Error handling middleware
├── types/             # TypeScript type definitions
└── index.ts           # Entry point
tests/
└── api.test.ts        # API integration tests
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create new user |
| DELETE | `/api/users/:id` | Delete user |

## License

MIT
