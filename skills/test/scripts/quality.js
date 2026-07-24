/**
 * Test quality validation script for DevToolkit.
 * Checks test quality beyond pass/fail.
 */

import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { runCli } from './common.js';

/**
 * Find all test files in directory.
 *
 * @param {string} dir - Directory to search
 * @returns {Promise<string[]>} Test file paths
 */
async function findTestFiles(dir) {
  const testFiles = [];

  async function scan(currentDir) {
    try {
      const entries = await readdir(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue;

        const fullPath = join(currentDir, entry.name);

        if (entry.isDirectory()) {
          await scan(fullPath);
        } else if (isTestFile(entry.name)) {
          testFiles.push(fullPath);
        }
      }
    } catch {
      // Ignore read errors
    }
  }

  await scan(dir);
  return testFiles;
}

/**
 * Check if a file is a test file.
 *
 * @param {string} filename
 * @returns {boolean}
 */
function isTestFile(filename) {
  const testPatterns = [
    /\.test\.[jt]sx?$/,
    /\.spec\.[jt]sx?$/,
    /__tests__\/.*\.[jt]sx?$/,
    /test\/.*\.[jt]sx?$/,
  ];

  return testPatterns.some((pattern) => pattern.test(filename));
}

/**
 * Analyze test file quality.
 *
 * @param {string} filePath - Test file path
 * @returns {Promise<Object>} Quality analysis
 */
async function analyzeTestFile(filePath) {
  const content = await readFile(filePath, 'utf8');
  const issues = [];

  // Check for test isolation (no shared state)
  let describeCount = 0;
  let itCount = 0;
  let expectCount = 0;
  let mockCount = 0;

  // Count describes, its, expects, and mocks
  const describeMatches = content.match(/\bdescribe\s*\(/g);
  const itMatches = content.match(/\bit\s*\(/g) || content.match(/\btest\s*\(/g);
  const expectMatches = content.match(/\bexpect\s*\(/g);
  const mockMatches = content.match(/\bvi\.fn\s*\(/g) || content.match(/\bjest\.fn\s*\(/g);

  describeCount = describeMatches ? describeMatches.length : 0;
  itCount = itMatches ? itMatches.length : 0;
  expectCount = expectMatches ? expectMatches.length : 0;
  mockCount = mockMatches ? mockMatches.length : 0;

  // Check assertion density
  if (itCount > 0 && expectCount / itCount < 1) {
    issues.push({
      type: 'info',
      message: 'Low assertion density - some tests may have no assertions',
    });
  }

  // Check for test naming
  const testNames = [];
  const nameMatches = content.match(/(?:it|test)\s*\(\s*['"`]([^'"`]+)/g);
  if (nameMatches) {
    testNames.push(...nameMatches.map((m) => m.replace(/(?:it|test)\s*\(\s*['"`]/, '')));
  }

  const poorNames = testNames.filter(
    (name) =>
      name === 'test' ||
      name === 'it works' ||
      name === 'works' ||
      name.length < 10
  );

  if (poorNames.length > 0) {
    issues.push({
      type: 'info',
      message: `Some tests have vague names: ${poorNames.slice(0, 3).join(', ')}`,
    });
  }

  // Check for hardcoded values
  const hardcodePatterns = [
    /http:\/\/localhost/g,
    /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/g,
    /password\s*[:=]\s*['"`][^'"`]+['"`]/gi,
  ];

  for (const pattern of hardcodePatterns) {
    if (pattern.test(content)) {
      issues.push({
        type: 'warning',
        message: 'Contains hardcoded URLs or credentials',
      });
    }
  }

  return {
    file: filePath,
    stats: {
      describes: describeCount,
      tests: itCount,
      assertions: expectCount,
      mocks: mockCount,
    },
    issues,
  };
}

/**
 * Run quality validation on target directory.
 *
 * @param {string} targetDir - Directory to validate
 * @returns {Object} Quality report
 */
async function run(targetDir) {
  const testFiles = await findTestFiles(targetDir);

  if (testFiles.length === 0) {
    return {
      status: 'warning',
      message: 'No test files found',
      files: [],
    };
  }

  const analyses = await Promise.all(testFiles.map(analyzeTestFile));

  const allIssues = analyses.flatMap((a) => a.issues);
  const warnings = allIssues.filter((i) => i.type === 'warning');
  const errors = allIssues.filter((i) => i.type === 'error');

  const totalStats = analyses.reduce(
    (acc, a) => ({
      describes: acc.describes + a.stats.describes,
      tests: acc.tests + a.stats.tests,
      assertions: acc.assertions + a.stats.assertions,
      mocks: acc.mocks + a.stats.mocks,
    }),
    { describes: 0, tests: 0, assertions: 0, mocks: 0 }
  );

  return {
    status: errors.length === 0 ? 'pass' : 'fail',
    files: analyses.map((a) => ({
      file: a.file,
      stats: a.stats,
      issueCount: a.issues.length,
    })),
    stats: totalStats,
    issues: allIssues,
    summary: {
      totalFiles: testFiles.length,
      totalTests: totalStats.tests,
      totalAssertions: totalStats.assertions,
      totalMocks: totalStats.mocks,
      warnings: warnings.length,
      errors: errors.length,
    },
  };
}

runCli(run);
