/**
 * Security review script for DevToolkit.
 * Runs npm audit and checks for security vulnerabilities.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { createRuleResult, createCheckResult, runCli } from './common.js';

const execAsync = promisify(exec);

/**
 * Run npm audit to check for vulnerabilities.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Check result
 */
async function securityCheck(targetDir) {
  try {
    const { stdout } = await execAsync('npm audit --json', {
      cwd: targetDir,
      timeout: 60000,
    });

    const audit = JSON.parse(stdout);
    const vulnerabilities = audit.metadata?.vulnerabilities || {};
    const critical = vulnerabilities.critical || 0;
    const high = vulnerabilities.high || 0;
    const moderate = vulnerabilities.moderate || 0;

    const hasCritical = critical > 0;
    const hasHigh = high > 0;

    return createCheckResult(
      'security',
      !hasCritical && !hasHigh ? 'pass' : 'fail',
      `${critical} critical, ${high} high, ${moderate} moderate vulnerabilities`,
      { critical, high, moderate }
    );
  } catch (error) {
    // npm audit exits with non-zero when vulnerabilities found
    if (error.stdout) {
      try {
        const audit = JSON.parse(error.stdout);
        const vulnerabilities = audit.metadata?.vulnerabilities || {};
        const critical = vulnerabilities.critical || 0;
        const high = vulnerabilities.high || 0;
        const moderate = vulnerabilities.moderate || 0;

        return createCheckResult(
          'security',
          critical === 0 && high === 0 ? 'pass' : 'fail',
          `${critical} critical, ${high} high, ${moderate} moderate vulnerabilities`,
          { critical, high, moderate }
        );
      } catch {
        // JSON parse failed
      }
    }

    return createCheckResult('security', 'error', `Security check failed: ${error.message}`);
  }
}

/**
 * Run security check on target directory.
 *
 * @param {string} targetDir - Directory to check
 * @returns {Object} Rule result
 */
async function run(targetDir) {
  const result = await securityCheck(targetDir);
  return createRuleResult('security', result.status === 'pass', result.summary, [
    `Critical: ${result.critical || 0}`,
    `High: ${result.high || 0}`,
    `Moderate: ${result.moderate || 0}`,
  ]);
}

runCli(run);
