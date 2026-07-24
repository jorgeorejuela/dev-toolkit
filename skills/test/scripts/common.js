/**
 * Common utilities for DevToolkit test scripts.
 */

import { resolve } from 'node:path';

/**
 * Create a structured test result.
 *
 * @param {string} name - Test name
 * @param {'pass'|'fail'|'skip'} status - Test status
 * @param {number} duration - Duration in ms
 * @param {string} error - Error message if failed
 * @returns {Object} Test result
 */
export function createTestResult(name, status, duration, error = null) {
  return {
    name,
    status,
    duration,
    error,
  };
}

/**
 * Create a test suite result.
 *
 * @param {string} name - Suite name
 * @param {Object} results - Test results
 * @returns {Object} Suite result
 */
export function createSuiteResult(name, results) {
  const tests = results.tests || [];
  const passed = tests.filter((t) => t.status === 'pass').length;
  const failed = tests.filter((t) => t.status === 'fail').length;
  const skipped = tests.filter((t) => t.status === 'skip').length;

  return {
    name,
    tests,
    summary: {
      total: tests.length,
      passed,
      failed,
      skipped,
      duration: tests.reduce((sum, t) => sum + t.duration, 0),
    },
  };
}

/**
 * Create a test report.
 *
 * @param {Object} suites - Suite results
 * @returns {Object} Test report
 */
export function createTestReport(suites) {
  const allTests = suites.flatMap((s) => s.tests);
  const passed = allTests.filter((t) => t.status === 'pass').length;
  const failed = allTests.filter((t) => t.status === 'fail').length;
  const skipped = allTests.filter((t) => t.status === 'skip').length;

  return {
    status: failed === 0 ? 'pass' : 'fail',
    suites,
    summary: {
      tests: allTests.length,
      passed,
      failed,
      skipped,
      duration: allTests.reduce((sum, t) => sum + t.duration, 0),
    },
  };
}

/**
 * Run a test script as CLI.
 *
 * @param {Function} run - Async function that receives targetDir and returns result
 */
export async function runCli(run) {
  const targetDir = resolve(process.argv[2] || process.cwd());
  try {
    const result = await run(targetDir);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    process.exitCode = result.status === 'pass' ? 0 : 1;
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exitCode = 2;
  }
}
