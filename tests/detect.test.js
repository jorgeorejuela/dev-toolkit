/**
 * Tests for DevToolkit stack auto-detection engine
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detect } from '../src/detect.js';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

/**
 * Helper: create a temporary project with given files.
 *
 * @param {string} name
 * @param {Object} files
 * @returns {Promise<string>} Path to created project
 */
async function createProject(name, files) {
  const dir = join(tmpdir(), `dt-test-${name}-${Date.now()}`);
  await mkdir(dir, { recursive: true });

  for (const [filename, content] of Object.entries(files)) {
    const filePath = join(dir, filename);
    await mkdir(join(dir, dirname(filename)), { recursive: true });
    await writeFile(filePath, typeof content === 'string' ? content : JSON.stringify(content), 'utf8');
  }

  return dir;
}

describe('Stack Detection', () => {
  it('detects Next.js project', async () => {
    const dir = await createProject('nextjs', {
      'package.json': {
        name: 'my-next-app',
        dependencies: { next: '14.0.0', react: '18.2.0', 'react-dom': '18.2.0' },
        devDependencies: { typescript: '5.3.0' },
      },
      'tsconfig.json': {},
      'next.config.js': '',
    });

    const result = await detect(dir);
    assert.equal(result.framework, 'next');
    assert.equal(result.stack, 'nextjs');
    assert.equal(result.language, 'typescript');
    assert.ok(result.confidence > 0.5);

    await rm(dir, { recursive: true, force: true });
  });

  it('detects React project with Vite', async () => {
    const dir = await createProject('react-vite', {
      'package.json': {
        name: 'my-react-app',
        dependencies: { react: '18.2.0', 'react-dom': '18.2.0' },
        devDependencies: { vitest: '1.0.0', eslint: '8.50.0' },
      },
      'vitest.config.ts': '',
    });

    const result = await detect(dir);
    assert.equal(result.framework, 'react');
    assert.equal(result.stack, 'react');
    assert.equal(result.testing, 'vitest');
    assert.equal(result.linting, 'eslint');

    await rm(dir, { recursive: true, force: true });
  });

  it('detects Express API project', async () => {
    const dir = await createProject('express', {
      'package.json': {
        name: 'my-api',
        dependencies: { express: '4.18.0' },
        devDependencies: { typescript: '5.3.0' },
      },
      'tsconfig.json': {},
    });

    const result = await detect(dir);
    assert.equal(result.framework, 'express');
    assert.equal(result.stack, 'express');
    assert.equal(result.language, 'typescript');

    await rm(dir, { recursive: true, force: true });
  });

  it('detects Fastify project', async () => {
    const dir = await createProject('fastify', {
      'package.json': {
        name: 'my-fastify-api',
        dependencies: { fastify: '4.25.0' },
      },
    });

    const result = await detect(dir);
    assert.equal(result.framework, 'fastify');
    assert.equal(result.stack, 'fastify');

    await rm(dir, { recursive: true, force: true });
  });

  it('detects plain Node.js project', async () => {
    const dir = await createProject('node-basic', {
      'package.json': {
        name: 'my-node-app',
        type: 'module',
        scripts: { start: 'node index.js' },
      },
    });

    const result = await detect(dir);
    assert.equal(result.framework, 'node');
    assert.equal(result.stack, 'node');

    await rm(dir, { recursive: true, force: true });
  });

  it('returns unknown for empty directory', async () => {
    const dir = await createProject('empty', {});

    const result = await detect(dir);
    assert.equal(result.stack, 'unknown');
    assert.equal(result.confidence, 0);

    await rm(dir, { recursive: true, force: true });
  });
});

describe('Package Manager Detection', () => {
  it('detects npm', async () => {
    const dir = await createProject('npm', {
      'package.json': { name: 'test' },
      'package-lock.json': {},
    });

    const result = await detect(dir);
    assert.equal(result.packageManager, 'npm');

    await rm(dir, { recursive: true, force: true });
  });

  it('detects pnpm', async () => {
    const dir = await createProject('pnpm', {
      'package.json': { name: 'test' },
      'pnpm-lock.yaml': '',
    });

    const result = await detect(dir);
    assert.equal(result.packageManager, 'pnpm');

    await rm(dir, { recursive: true, force: true });
  });

  it('detects yarn', async () => {
    const dir = await createProject('yarn', {
      'package.json': { name: 'test' },
      'yarn.lock': '',
    });

    const result = await detect(dir);
    assert.equal(result.packageManager, 'yarn');

    await rm(dir, { recursive: true, force: true });
  });
});

describe('UI Detection', () => {
  it('detects Tailwind CSS', async () => {
    const dir = await createProject('tailwind', {
      'package.json': {
        name: 'test',
        dependencies: { react: '18.2.0' },
        devDependencies: { tailwindcss: '3.3.0' },
      },
      'tailwind.config.js': '',
    });

    const result = await detect(dir);
    assert.equal(result.ui, 'tailwind');

    await rm(dir, { recursive: true, force: true });
  });
});

describe('CI/CD Detection', () => {
  it('detects GitHub Actions', async () => {
    const dir = await createProject('gh-actions', {
      'package.json': { name: 'test' },
      '.github/workflows/ci.yml': 'name: CI',
    });

    const result = await detect(dir);
    assert.equal(result.hasCI, true);

    await rm(dir, { recursive: true, force: true });
  });

  it('detects Docker', async () => {
    const dir = await createProject('docker', {
      'package.json': { name: 'test' },
      'Dockerfile': 'FROM node:22',
    });

    const result = await detect(dir);
    assert.equal(result.hasDocker, true);

    await rm(dir, { recursive: true, force: true });
  });
});
