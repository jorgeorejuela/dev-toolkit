/**
 * TypeScript review script for DevToolkit.
 * Runs TypeScript compiler check and reports errors.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { createRuleResult, createCheckResult, runCli } from './common.js';

const execAsync = promisify(exec);

/**
 * Run TypeScript check on the target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Check result
 */
async function typescriptCheck(targetDir) {
  try {
    await execAsync('npx tsc --noEmit', {
      cwd: targetDir,
      timeout: 60000,
    });

    return createCheckResult('typescript', 'pass', 'No TypeScript errors');
  } catch (error) {
    // TypeScript exits with non-zero on errors
    const output = error.stdout || error.stderr || '';
    const errorMatch = output.match(/error TS\d+:/g);
    const errorCount = errorMatch ? errorMatch.length : 0;

    return createCheckResult(
      'typescript',
      errorCount === 0 ? 'pass' : 'fail',
      `${errorCount} TypeScript error(s)`,
      { errors: errorCount, output: output.substring(0, 1000) }
    );
  }
}

/**
 * Run TypeScript check on target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Rule result
 */
async function run(targetDir) {
  const result = await typescriptCheck(targetDir);
  return createRuleResult('typescript', result.status === 'pass', result.summary, [
    `Errors: ${result.errors || 0}`,
  ]);
}

runCli(run);
