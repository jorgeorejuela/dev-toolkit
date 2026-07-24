/**
 * Tests for DevToolkit scaffold skill
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const TEMPLATES_DIR = join(import.meta.dirname, '..', 'skills', 'scaffold', 'assets', 'templates');

/**
 * Check if a file exists.
 *
 * @param {string} path
 * @returns {Promise<boolean>}
 */
async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read and parse JSON file.
 *
 * @param {string} path
 * @returns {Promise<Object>}
 */
async function readJson(path) {
  const content = await readFile(path, 'utf8');
  return JSON.parse(content);
}

describe('Template Structure', () => {
  it('React template exists with required files', async () => {
    const templateDir = join(TEMPLATES_DIR, 'react-app');

    assert.ok(await fileExists(join(templateDir, 'package.json')), 'package.json missing');
    assert.ok(await fileExists(join(templateDir, 'tsconfig.json')), 'tsconfig.json missing');
    assert.ok(await fileExists(join(templateDir, 'vite.config.ts')), 'vite.config.ts missing');
    assert.ok(await fileExists(join(templateDir, '.eslintrc.json')), '.eslintrc.json missing');
    assert.ok(await fileExists(join(templateDir, '.gitignore')), '.gitignore missing');
    assert.ok(await fileExists(join(templateDir, 'README.md')), 'README.md missing');
  });

  it('Next.js template exists with required files', async () => {
    const templateDir = join(TEMPLATES_DIR, 'next-app');

    assert.ok(await fileExists(join(templateDir, 'package.json')), 'package.json missing');
    assert.ok(await fileExists(join(templateDir, 'tsconfig.json')), 'tsconfig.json missing');
    assert.ok(await fileExists(join(templateDir, 'next.config.ts')), 'next.config.ts missing');
    assert.ok(await fileExists(join(templateDir, 'tailwind.config.ts')), 'tailwind.config.ts missing');
    assert.ok(await fileExists(join(templateDir, '.eslintrc.json')), '.eslintrc.json missing');
    assert.ok(await fileExists(join(templateDir, '.gitignore')), '.gitignore missing');
    assert.ok(await fileExists(join(templateDir, 'README.md')), 'README.md missing');
  });

  it('Express template exists with required files', async () => {
    const templateDir = join(TEMPLATES_DIR, 'express-api');

    assert.ok(await fileExists(join(templateDir, 'package.json')), 'package.json missing');
    assert.ok(await fileExists(join(templateDir, 'tsconfig.json')), 'tsconfig.json missing');
    assert.ok(await fileExists(join(templateDir, '.eslintrc.json')), '.eslintrc.json missing');
    assert.ok(await fileExists(join(templateDir, '.gitignore')), '.gitignore missing');
    assert.ok(await fileExists(join(templateDir, 'README.md')), 'README.md missing');
  });
});

describe('Template package.json', () => {
  it('React template has correct dependencies', async () => {
    const pkg = await readJson(join(TEMPLATES_DIR, 'react-app', 'package.json'));

    assert.equal(pkg.name, '{{PROJECT_NAME}}', 'name should be placeholder');
    assert.ok(pkg.dependencies.react, 'should have react dependency');
    assert.ok(pkg.dependencies['react-dom'], 'should have react-dom dependency');
    assert.ok(pkg.devDependencies.vitest, 'should have vitest');
    assert.ok(pkg.devDependencies.typescript, 'should have typescript');
    assert.ok(pkg.devDependencies.eslint, 'should have eslint');
  });

  it('Next.js template has correct dependencies', async () => {
    const pkg = await readJson(join(TEMPLATES_DIR, 'next-app', 'package.json'));

    assert.equal(pkg.name, '{{PROJECT_NAME}}', 'name should be placeholder');
    assert.ok(pkg.dependencies.next, 'should have next dependency');
    assert.ok(pkg.dependencies.react, 'should have react dependency');
    assert.ok(pkg.devDependencies.tailwindcss, 'should have tailwindcss');
    assert.ok(pkg.devDependencies.vitest, 'should have vitest');
  });

  it('Express template has correct dependencies', async () => {
    const pkg = await readJson(join(TEMPLATES_DIR, 'express-api', 'package.json'));

    assert.equal(pkg.name, '{{PROJECT_NAME}}', 'name should be placeholder');
    assert.ok(pkg.dependencies.express, 'should have express dependency');
    assert.ok(pkg.dependencies.zod, 'should have zod for validation');
    assert.ok(pkg.devDependencies.vitest, 'should have vitest');
    assert.ok(pkg.devDependencies.typescript, 'should have typescript');
  });
});

describe('Template Source Files', () => {
  it('React template has main.tsx and App.tsx', async () => {
    const srcDir = join(TEMPLATES_DIR, 'react-app', 'src');

    assert.ok(await fileExists(join(srcDir, 'main.tsx')), 'main.tsx missing');
    assert.ok(await fileExists(join(srcDir, 'App.tsx')), 'App.tsx missing');
    assert.ok(await fileExists(join(srcDir, 'index.css')), 'index.css missing');
  });

  it('Next.js template has layout.tsx and page.tsx', async () => {
    const appDir = join(TEMPLATES_DIR, 'next-app', 'src', 'app');

    assert.ok(await fileExists(join(appDir, 'layout.tsx')), 'layout.tsx missing');
    assert.ok(await fileExists(join(appDir, 'page.tsx')), 'page.tsx missing');
    assert.ok(await fileExists(join(appDir, 'globals.css')), 'globals.css missing');
  });

  it('Express template has index.ts and routes', async () => {
    const srcDir = join(TEMPLATES_DIR, 'express-api', 'src');

    assert.ok(await fileExists(join(srcDir, 'index.ts')), 'index.ts missing');
    assert.ok(await fileExists(join(srcDir, 'routes', 'health.ts')), 'health.ts missing');
    assert.ok(await fileExists(join(srcDir, 'routes', 'users.ts')), 'users.ts missing');
    assert.ok(await fileExists(join(srcDir, 'middleware', 'errorHandler.ts')), 'errorHandler.ts missing');
  });
});
