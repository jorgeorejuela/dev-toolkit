import { Router } from 'express';
import { z } from 'zod';

export const usersRouter = Router();

// ── Validation schemas ───────────────────────────────────────────────────────

const UserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

// ── In-memory store (replace with database) ──────────────────────────────────

const users: Array<{ id: string; name: string; email: string }> = [];

// ── Routes ───────────────────────────────────────────────────────────────────

usersRouter.get('/', (_req, res) => {
  res.json({ users });
});

usersRouter.get('/:id', (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user });
});

usersRouter.post('/', (req, res) => {
  const result = UserSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues });
  }

  const user = {
    id: crypto.randomUUID(),
    ...result.data,
  };
  users.push(user);
  res.status(201).json({ user });
});

usersRouter.delete('/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  users.splice(index, 1);
  res.status(204).send();
});
