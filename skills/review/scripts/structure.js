/**
 * Structure review script for DevToolkit.
 * Checks project structure follows conventions.
 */

import { readdir, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { createRuleResult, createCheckResult, runCli } from './common.js';

const REQUIRED_FILES = {
  react: ['package.json', 'tsconfig.json', 'src/App.tsx', 'src/main.tsx'],
  next: ['package.json', 'tsconfig.json', 'src/app/layout.tsx'],
  express: ['package.json', 'tsconfig.json', 'src/index.ts'],
  default: ['package.json'],
};

const VALID_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx', '.json', '.md', '.yml', '.yaml'];

/**
 * Check if required files exist.
 *
 * @param {string} targetDir - Directory to check
 * @param {string} stack - Detected stack
 * @returns {string[]} Missing files
 */
async function checkRequiredFiles(targetDir, stack = 'default') {
  const required = REQUIRED_FILES[stack] || REQUIRED_FILES.default;
  const missing = [];

  for (const file of required) {
    try {
      await stat(join(targetDir, file));
    } catch {
      missing.push(file);
    }
  }

  return missing;
}

/**
 * Check for unusual file extensions.
 *
 * @param {string} targetDir - Directory to check
 * @returns {string[]} Unusual files
 */
async function checkFileExtensions(targetDir) {
  const unusual = [];

  async function scanDir(dir, prefix = '') {
    try {
      const entries = await readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue;

        const fullPath = join(dir, entry.name);
        const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;

        if (entry.isDirectory()) {
          await scanDir(fullPath, relativePath);
        } else {
          const ext = extname(entry.name).toLowerCase();
          if (ext && !VALID_EXTENSIONS.includes(ext)) {
            unusual.push(relativePath);
          }
        }
      }
    } catch {
      // Ignore read errors
    }
  }

  await scanDir(targetDir);
  return unusual;
}

/**
 * Run structure check on target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Rule result
 */
async function run(targetDir) {
  const missingFiles = await checkRequiredFiles(targetDir);
  const unusualFiles = await checkFileExtensions(targetDir);

  const passed = missingFiles.length === 0 && unusualFiles.length === 0;
  const details = [];

  if (missingFiles.length > 0) {
    details.push(`Missing required files: ${missingFiles.join(', ')}`);
  }

  if (unusualFiles.length > 0) {
    details.push(`Unusual file extensions: ${unusualFiles.join(', ')}`);
  }

  if (passed) {
    details.push('All required files present');
    details.push('No unusual file extensions found');
  }

  return createRuleResult(
    'structure',
    passed,
    passed ? 'Structure follows conventions' : 'Structure issues found',
    details
  );
}

runCli(run);
