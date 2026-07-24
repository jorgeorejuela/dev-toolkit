/**
 * Test runner script for DevToolkit.
 * Detects test runner and executes tests.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { createTestReport, runCli } from './common.js';

const execAsync = promisify(exec);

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
 * Detect test runner from config files.
 *
 * @param {string} targetDir - Project directory
 * @returns {Promise<Object|null>} Detected runner
 */
async function detectRunner(targetDir) {
  if (await fileExists(join(targetDir, 'vitest.config.ts'))) {
    return { name: 'vitest', command: 'npx vitest run' };
  }

  if (await fileExists(join(targetDir, 'vitest.config.js'))) {
    return { name: 'vitest', command: 'npx vitest run' };
  }

  if (await fileExists(join(targetDir, 'jest.config.js'))) {
    return { name: 'jest', command: 'npx jest' };
  }

  if (await fileExists(join(targetDir, 'jest.config.ts'))) {
    return { name: 'jest', command: 'npx jest' };
  }

  if (await fileExists(join(targetDir, 'playwright.config.ts'))) {
    return { name: 'playwright', command: 'npx playwright test' };
  }

  // Check package.json for test script
  try {
    const { readFile } = await import('node:fs/promises');
    const pkg = JSON.parse(await readFile(join(targetDir, 'package.json'), 'utf8'));

    if (pkg.scripts?.test) {
      return { name: 'npm', command: 'npm test' };
    }
  } catch {
    // No package.json
  }

  return null;
}

/**
 * Run tests on target directory.
 *
 * @param {string} targetDir - Directory to test
 * @returns {Object} Test report
 */
async function run(targetDir) {
  const runner = await detectRunner(targetDir);

  if (!runner) {
    return createTestReport([{
      name: 'detection',
      tests: [{
        name: 'detect runner',
        status: 'fail',
        duration: 0,
        error: 'No test runner detected (vitest, jest, playwright, or npm test)',
      }],
      summary: { total: 1, passed: 0, failed: 1, skipped: 0, duration: 0 },
    }]);
  }

  try {
    const { stdout, stderr } = await execAsync(runner.command, {
      cwd: targetDir,
      timeout: 120000,
    });

    // Parse output based on runner
    const tests = parseTestOutput(stdout + stderr, runner.name);

    return createTestReport([{
      name: runner.name,
      tests,
      summary: {
        total: tests.length,
        passed: tests.filter((t) => t.status === 'pass').length,
        failed: tests.filter((t) => t.status === 'fail').length,
        skipped: tests.filter((t) => t.status === 'skip').length,
        duration: tests.reduce((sum, t) => sum + t.duration, 0),
      },
    }]);
  } catch (error) {
    // Test runner exited with non-zero (tests failed)
    const output = error.stdout || error.stderr || '';
    const tests = parseTestOutput(output, runner.name);

    if (tests.length > 0) {
      return createTestReport([{
        name: runner.name,
        tests,
        summary: {
          total: tests.length,
          passed: tests.filter((t) => t.status === 'pass').length,
          failed: tests.filter((t) => t.status === 'fail').length,
          skipped: tests.filter((t) => t.status === 'skip').length,
          duration: tests.reduce((sum, t) => sum + t.duration, 0),
        },
      }]);
    }

    return createTestReport([{
      name: runner.name,
      tests: [{
        name: 'test execution',
        status: 'fail',
        duration: 0,
        error: error.message.substring(0, 500),
      }],
      summary: { total: 1, passed: 0, failed: 1, skipped: 0, duration: 0 },
    }]);
  }
}

/**
 * Parse test output from runner.
 *
 * @param {string} output - Runner output
 * @param {string} runner - Runner name
 * @returns {Array} Parsed tests
 */
function parseTestOutput(output, runner) {
  const tests = [];

  // Simple parsing - look for pass/fail indicators
  const lines = output.split('\n');

  for (const line of lines) {
    if (runner === 'vitest') {
      if (line.includes('✓') || line.includes('✔')) {
        tests.push({ name: line.trim(), status: 'pass', duration: 0 });
      } else if (line.includes('×') || line.includes('✖')) {
        tests.push({ name: line.trim(), status: 'fail', duration: 0 });
      }
    } else if (runner === 'jest') {
      if (line.includes('✓') || line.includes('PASS')) {
        tests.push({ name: line.trim(), status: 'pass', duration: 0 });
      } else if (line.includes('×') || line.includes('FAIL')) {
        tests.push({ name: line.trim(), status: 'fail', duration: 0 });
      }
    }
  }

  // If no tests parsed, create a summary entry
  if (tests.length === 0) {
    const passed = output.includes('passed') || output.includes('Tests:');
    tests.push({
      name: 'test execution',
      status: passed ? 'pass' : 'fail',
      duration: 0,
      error: passed ? null : output.substring(0, 500),
    });
  }

  return tests;
}

runCli(run);
