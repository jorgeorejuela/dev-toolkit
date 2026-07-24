#!/usr/bin/env node

/**
 * DevToolkit CLI — AI-powered developer toolkit for JS/TS projects
 *
 * Usage:
 *   dt install [--tools <clients>] [--yes] [--force]
 *   dt uninstall [--tools <clients>] [--yes] [--keep-backups]
 *   dt status
 *   dt detect [path]
 */

import { Command } from 'commander';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PKG = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

const program = new Command();

program
  .name('dt')
  .description('AI-powered developer toolkit for JS/TS projects')
  .version(PKG.version);

// ── install ──────────────────────────────────────────────────────────────────

program
  .command('install')
  .description('Install DevToolkit skills into detected IDEs')
  .option('-t, --tools <clients>', 'Comma-separated list of clients: claude,cursor')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('-f, --force', 'Overwrite without creating backups')
  .option('--cwd <path>', 'Working directory (default: cwd)')
  .action(async (opts) => {
    const { install } = await import('../src/install.js');
    await install(opts);
  });

// ── uninstall ────────────────────────────────────────────────────────────────

program
  .command('uninstall')
  .description('Remove DevToolkit skills from detected IDEs')
  .option('-t, --tools <clients>', 'Comma-separated list of clients: claude,cursor')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('--keep-backups', 'Keep backup files after uninstall')
  .option('--cwd <path>', 'Working directory (default: cwd)')
  .action(async (opts) => {
    const { uninstall } = await import('../src/install.js');
    await uninstall(opts);
  });

// ── status ───────────────────────────────────────────────────────────────────

program
  .command('status')
  .description('Show DevToolkit installation status')
  .option('--cwd <path>', 'Working directory (default: cwd)')
  .action(async (opts) => {
    const { status } = await import('../src/install.js');
    await status(opts);
  });

// ── detect ───────────────────────────────────────────────────────────────────

program
  .command('detect [path]')
  .description('Detect project stack at given path')
  .action(async (path) => {
    const { detect } = await import('../src/detect.js');
    const result = await detect(path || process.cwd());
    console.log(JSON.stringify(result, null, 2));
  });

// ── parse ────────────────────────────────────────────────────────────────────

program.parse();
