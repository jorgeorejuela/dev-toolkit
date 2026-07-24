/**
 * Common utilities for DevToolkit review scripts.
 * Adapted from fw-review/scripts/common.js for ESM modules.
 */

import { resolve } from 'node:path';

/**
 * Create a structured rule result.
 *
 * @param {string} ruleId - Unique rule identifier
 * @param {boolean} passed - Whether the rule passed
 * @param {string} summary - Human-readable summary
 * @param {string[]} details - Additional details
 * @returns {Object} Rule result object
 */
export function createRuleResult(ruleId, passed, summary, details = []) {
  return {
    internal: {
      rule_id: ruleId,
      visibility: 'internal',
    },
    passed,
    summary,
    details,
  };
}

/**
 * Create a check result for the review report.
 *
 * @param {string} name - Check name
 * @param {'pass'|'fail'|'warning'|'error'} status - Check status
 * @param {string} summary - Human-readable summary
 * @param {Object} data - Additional data
 * @returns {Object} Check result
 */
export function createCheckResult(name, status, summary, data = {}) {
  return {
    name,
    status,
    summary,
    ...data,
  };
}

/**
 * Run a review script as CLI.
 *
 * @param {Function} run - Async function that receives targetDir and returns result
 */
export async function runCli(run) {
  const targetDir = resolve(process.argv[2] || process.cwd());
  try {
    const result = await run(targetDir);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    process.exitCode = result.passed ? 0 : 1;
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exitCode = 2;
  }
}

/**
 * Aggregate multiple check results into a final report.
 *
 * @param {Object[]} checks - Array of check results
 * @returns {Object} Final review report
 */
export function aggregateResults(checks) {
  const passed = checks.filter((c) => c.status === 'pass').length;
  const failed = checks.filter((c) => c.status === 'fail').length;
  const warnings = checks.filter((c) => c.status === 'warning').length;

  return {
    overall: failed === 0 ? 'pass' : 'fail',
    checks,
    summary: { passed, failed, warnings },
  };
}
