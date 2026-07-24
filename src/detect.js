/**
 * Stack auto-detection engine for DevToolkit
 *
 * Scans a project directory and returns a confidence-scored detection result.
 *
 * @module detect
 */

import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * @typedef {Object} DetectionResult
 * @property {string} stack - Detected stack name (react, nextjs, express, etc.)
 * @property {string} runtime - Runtime (node, browser, edge)
 * @property {string} language - Language (typescript, javascript)
 * @property {string} framework - Framework name
 * @property {string|null} ui - UI library (tailwind, material, shadcn, etc.)
 * @property {string|null} testing - Testing framework (vitest, jest, playwright, cypress)
 * @property {string|null} linting - Linter (eslint, biome)
 * @property {string} packageManager - Package manager (npm, yarn, pnpm, bun)
 * @property {boolean} hasCI - Has CI/CD configuration
 * @property {boolean} hasDocker - Has Docker configuration
 * @property {number} confidence - Detection confidence (0-1)
 * @property {string[]} signals - Detection signals used
 */

/**
 * Detect the project stack at the given path.
 *
 * @param {string} projectPath - Path to project root
 * @returns {Promise<DetectionResult>}
 */
export async function detect(projectPath) {
  const signals = [];
  const result = {
    stack: 'unknown',
    runtime: 'node',
    language: 'javascript',
    framework: 'none',
    ui: null,
    testing: null,
    linting: null,
    packageManager: 'npm',
    hasCI: false,
    hasDocker: false,
    confidence: 0,
    signals,
  };

  // Read package.json
  const pkg = await readJson(projectPath, 'package.json');
  if (!pkg) {
    result.confidence = 0;
    signals.push('no-package-json');
    return result;
  }

  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  // ── Language ───────────────────────────────────────────────────────────────

  const hasTsConfig = await fileExists(projectPath, 'tsconfig.json');
  if (hasTsConfig) {
    result.language = 'typescript';
    signals.push('tsconfig.json');
  }

  // ── Framework detection ────────────────────────────────────────────────────

  if (deps.next || await fileExists(projectPath, 'next.config.js') || await fileExists(projectPath, 'next.config.ts') || await fileExists(projectPath, 'next.config.mjs')) {
    result.framework = 'next';
    result.stack = 'nextjs';
    result.runtime = 'node';
    signals.push('nextjs');
  } else if (deps.react || deps['react-dom']) {
    result.framework = 'react';
    result.stack = 'react';
    result.runtime = 'browser';
    signals.push('react');
  } else if (deps.express) {
    result.framework = 'express';
    result.stack = 'express';
    result.runtime = 'node';
    signals.push('express');
  } else if (deps.fastify) {
    result.framework = 'fastify';
    result.stack = 'fastify';
    result.runtime = 'node';
    signals.push('fastify');
  } else if (deps.hono) {
    result.framework = 'hono';
    result.stack = 'hono';
    result.runtime = 'edge';
    signals.push('hono');
  } else if (pkg.type === 'module' || pkg.scripts?.start) {
    result.framework = 'node';
    result.stack = 'node';
    result.runtime = 'node';
    signals.push('node-basic');
  }

  // ── UI detection ───────────────────────────────────────────────────────────

  if (deps.tailwindcss || await fileExists(projectPath, 'tailwind.config.js') || await fileExists(projectPath, 'tailwind.config.ts')) {
    result.ui = 'tailwind';
    signals.push('tailwind');
  } else if (deps['@mui/material'] || deps['@emotion/react']) {
    result.ui = 'material';
    signals.push('material');
  } else if (deps['@chakra-ui/react']) {
    result.ui = 'chakra';
    signals.push('chakra');
  } else if (deps.shadcn || deps['@radix-ui/react-slot']) {
    result.ui = 'shadcn';
    signals.push('shadcn');
  }

  // ── Testing detection ──────────────────────────────────────────────────────

  if (deps.vitest || await fileExists(projectPath, 'vitest.config.ts') || await fileExists(projectPath, 'vitest.config.js')) {
    result.testing = 'vitest';
    signals.push('vitest');
  } else if (deps.jest || await fileExists(projectPath, 'jest.config.js') || await fileExists(projectPath, 'jest.config.ts')) {
    result.testing = 'jest';
    signals.push('jest');
  } else if (deps.playwright || await fileExists(projectPath, 'playwright.config.ts')) {
    result.testing = 'playwright';
    signals.push('playwright');
  } else if (deps.cypress || await fileExists(projectPath, 'cypress.config.ts')) {
    result.testing = 'cypress';
    signals.push('cypress');
  }

  // ── Linting detection ──────────────────────────────────────────────────────

  if (deps.eslint || await fileExists(projectPath, '.eslintrc.json') || await fileExists(projectPath, '.eslintrc.js') || await fileExists(projectPath, 'eslint.config.js')) {
    result.linting = 'eslint';
    signals.push('eslint');
  } else if (deps['@biomejs/biome']) {
    result.linting = 'biome';
    signals.push('biome');
  }

  // ── Package manager detection ──────────────────────────────────────────────

  if (await fileExists(projectPath, 'pnpm-lock.yaml')) {
    result.packageManager = 'pnpm';
    signals.push('pnpm');
  } else if (await fileExists(projectPath, 'yarn.lock')) {
    result.packageManager = 'yarn';
    signals.push('yarn');
  } else if (await fileExists(projectPath, 'bun.lockb')) {
    result.packageManager = 'bun';
    signals.push('bun');
  } else {
    result.packageManager = 'npm';
    signals.push('npm');
  }

  // ── CI/CD detection ────────────────────────────────────────────────────────

  if (await fileExists(projectPath, '.github/workflows')) {
    result.hasCI = true;
    signals.push('github-actions');
  } else if (await fileExists(projectPath, '.gitlab-ci.yml')) {
    result.hasCI = true;
    signals.push('gitlab-ci');
  }

  // ── Docker detection ───────────────────────────────────────────────────────

  if (await fileExists(projectPath, 'Dockerfile') || await fileExists(projectPath, 'docker-compose.yml') || await fileExists(projectPath, 'docker-compose.yaml')) {
    result.hasDocker = true;
    signals.push('docker');
  }

  // ── Confidence scoring ─────────────────────────────────────────────────────

  result.confidence = calculateConfidence(result, signals);

  return result;
}

/**
 * Calculate detection confidence based on signals.
 *
 * @param {DetectionResult} result
 * @param {string[]} signals
 * @returns {number} Confidence score 0-1
 */
function calculateConfidence(result, signals) {
  let score = 0;

  // Framework detection is highest confidence
  if (result.framework !== 'none' && result.framework !== 'node') {
    score += 0.4;
  } else if (result.framework === 'node') {
    score += 0.2;
  }

  // Language detection
  if (result.language === 'typescript') {
    score += 0.2;
  }

  // Package manager (always detected)
  score += 0.1;

  // Testing framework
  if (result.testing) {
    score += 0.15;
  }

  // Linting
  if (result.linting) {
    score += 0.1;
  }

  // UI library
  if (result.ui) {
    score += 0.05;
  }

  return Math.min(score, 1);
}

/**
 * Read and parse a JSON file, returning null if not found.
 *
 * @param {string} basePath
 * @param {string} filename
 * @returns {Promise<Object|null>}
 */
async function readJson(basePath, filename) {
  try {
    const content = await readFile(join(basePath, filename), 'utf8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

/**
 * Check if a file or directory exists.
 *
 * @param {string} basePath
 * @param {string} filename
 * @returns {Promise<boolean>}
 */
async function fileExists(basePath, filename) {
  try {
    await access(join(basePath, filename));
    return true;
  } catch {
    return false;
  }
}
