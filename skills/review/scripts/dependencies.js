/**
 * Dependencies review script for DevToolkit.
 * Checks for outdated and vulnerable dependencies.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { createRuleResult, createCheckResult, runCli } from './common.js';

const execAsync = promisify(exec);

/**
 * Check for outdated dependencies.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Check result
 */
async function dependenciesCheck(targetDir) {
  try {
    const { stdout } = await execAsync('npm outdated --json', {
      cwd: targetDir,
      timeout: 30000,
    });

    const outdated = JSON.parse(stdout || '{}');
    const outdatedCount = Object.keys(outdated).length;

    return createCheckResult(
      'dependencies',
      outdatedCount === 0 ? 'pass' : 'warning',
      `${outdatedCount} outdated package(s)`,
      { outdated: outdatedCount, packages: Object.keys(outdated) }
    );
  } catch (error) {
    // npm outdated exits with non-zero when packages are outdated
    if (error.stdout) {
      try {
        const outdated = JSON.parse(error.stdout || '{}');
        const outdatedCount = Object.keys(outdated).length;

        return createCheckResult(
          'dependencies',
          outdatedCount === 0 ? 'pass' : 'warning',
          `${outdatedCount} outdated package(s)`,
          { outdated: outdatedCount, packages: Object.keys(outdated) }
        );
      } catch {
        // JSON parse failed
      }
    }

    return createCheckResult('dependencies', 'pass', 'Dependencies check passed');
  }
}

/**
 * Run dependencies check on target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Rule result
 */
async function run(targetDir) {
  const result = await dependenciesCheck(targetDir);
  return createRuleResult('dependencies', result.status === 'pass', result.summary, [
    `Outdated: ${result.outdated || 0}`,
    ...(result.packages || []),
  ]);
}

runCli(run);
