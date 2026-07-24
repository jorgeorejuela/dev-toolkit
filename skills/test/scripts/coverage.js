/**
 * Coverage script for DevToolkit.
 * Generates and validates coverage reports.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runCli } from './common.js';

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
 * Default coverage thresholds.
 */
const DEFAULT_THRESHOLDS = {
  statements: 80,
  branches: 75,
  functions: 80,
  lines: 80,
};

/**
 * Run tests with coverage.
 *
 * @param {string} targetDir - Directory to test
 * @returns {Object} Coverage report
 */
async function run(targetDir) {
  const thresholds = { ...DEFAULT_THRESHOLDS };

  // Check for vitest config with coverage settings
  const vitestConfig = join(targetDir, 'vitest.config.ts');
  if (await fileExists(vitestConfig)) {
    try {
      const config = await readFile(vitestConfig, 'utf8');
      // Simple threshold extraction (would need proper parsing in production)
      const thresholdMatch = config.match(/thresholds:\s*{([^}]+)}/);
      if (thresholdMatch) {
        // Parse thresholds from config
        const thresholdStr = thresholdMatch[1];
        const statementsMatch = thresholdStr.match(/statements:\s*(\d+)/);
        const branchesMatch = thresholdStr.match(/branches:\s*(\d+)/);
        const functionsMatch = thresholdStr.match(/functions:\s*(\d+)/);
        const linesMatch = thresholdStr.match(/lines:\s*(\d+)/);

        if (statementsMatch) thresholds.statements = parseInt(statementsMatch[1]);
        if (branchesMatch) thresholds.branches = parseInt(branchesMatch[1]);
        if (functionsMatch) thresholds.functions = parseInt(functionsMatch[1]);
        if (linesMatch) thresholds.lines = parseInt(linesMatch[1]);
      }
    } catch {
      // Use defaults
    }
  }

  try {
    // Run vitest with coverage
    await execAsync('npx vitest run --coverage', {
      cwd: targetDir,
      timeout: 120000,
    });
  } catch (error) {
    // Coverage might still be generated even if tests fail
  }

  // Try to read coverage report
  const coveragePath = join(targetDir, 'coverage', 'coverage-summary.json');

  if (await fileExists(coveragePath)) {
    try {
      const coverage = JSON.parse(await readFile(coveragePath, 'utf8'));
      const total = coverage.total || {};

      const metrics = {
        statements: {
          pct: total.statements?.pct || 0,
          total: total.statements?.total || 0,
          covered: total.statements?.covered || 0,
          threshold: thresholds.statements,
          passed: (total.statements?.pct || 0) >= thresholds.statements,
        },
        branches: {
          pct: total.branches?.pct || 0,
          total: total.branches?.total || 0,
          covered: total.branches?.covered || 0,
          threshold: thresholds.branches,
          passed: (total.branches?.pct || 0) >= thresholds.branches,
        },
        functions: {
          pct: total.functions?.pct || 0,
          total: total.functions?.total || 0,
          covered: total.functions?.covered || 0,
          threshold: thresholds.functions,
          passed: (total.functions?.pct || 0) >= thresholds.functions,
        },
        lines: {
          pct: total.lines?.pct || 0,
          total: total.lines?.total || 0,
          covered: total.lines?.covered || 0,
          threshold: thresholds.lines,
          passed: (total.lines?.pct || 0) >= thresholds.lines,
        },
      };

      const allPassed = Object.values(metrics).every((m) => m.passed);

      return {
        status: allPassed ? 'pass' : 'fail',
        metrics,
        summary: {
          statements: `${metrics.statements.pct}% (${metrics.statements.covered}/${metrics.statements.total})`,
          branches: `${metrics.branches.pct}% (${metrics.branches.covered}/${metrics.branches.total})`,
          functions: `${metrics.functions.pct}% (${metrics.functions.covered}/${metrics.functions.total})`,
          lines: `${metrics.lines.pct}% (${metrics.lines.covered}/${metrics.lines.total})`,
        },
        thresholds: Object.entries(metrics).map(([metric, data]) => ({
          metric,
          threshold: data.threshold,
          actual: data.pct,
          passed: data.passed,
        })),
      };
    } catch (error) {
      return {
        status: 'error',
        error: `Failed to parse coverage report: ${error.message}`,
      };
    }
  }

  // No coverage report found
  return {
    status: 'error',
    error: 'No coverage report found. Run tests with --coverage first.',
    hint: 'Ensure your test runner generates coverage reports (e.g., vitest --coverage)',
  };
}

runCli(run);
