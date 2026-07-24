/**
 * Lint review script for DevToolkit.
 * Runs ESLint analysis and reports errors/warnings.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { createRuleResult, createCheckResult, runCli } from './common.js';

const execAsync = promisify(exec);

/**
 * Run ESLint on the target directory.
 *
 * @param {string} targetDir - Directory to lint
 * @returns {Object} Check result
 */
async function lintCheck(targetDir) {
  try {
    const { stdout } = await execAsync('npx eslint . --format json', {
      cwd: targetDir,
      timeout: 60000,
    });

    const results = JSON.parse(stdout);
    const totalErrors = results.reduce((sum, r) => sum + r.errorCount, 0);
    const totalWarnings = results.reduce((sum, r) => sum + r.warningCount, 0);

    return createCheckResult(
      'lint',
      totalErrors === 0 ? 'pass' : 'fail',
      `${totalErrors} error(s), ${totalWarnings} warning(s)`,
      { errors: totalErrors, warnings: totalWarnings }
    );
  } catch (error) {
    // ESLint exits with non-zero when errors found
    if (error.stdout) {
      try {
        const results = JSON.parse(error.stdout);
        const totalErrors = results.reduce((sum, r) => sum + r.errorCount, 0);
        const totalWarnings = results.reduce((sum, r) => sum + r.warningCount, 0);

        return createCheckResult(
          'lint',
          totalErrors === 0 ? 'pass' : 'fail',
          `${totalErrors} error(s), ${totalWarnings} warning(s)`,
          { errors: totalErrors, warnings: totalWarnings }
        );
      } catch {
        // JSON parse failed
      }
    }

    return createCheckResult('lint', 'error', `Lint failed: ${error.message}`);
  }
}

/**
 * Run lint check on target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Rule result
 */
async function run(targetDir) {
  const result = await lintCheck(targetDir);
  return createRuleResult('lint', result.status === 'pass', result.summary, [
    `Errors: ${result.errors || 0}`,
    `Warnings: ${result.warnings || 0}`,
  ]);
}

runCli(run);
