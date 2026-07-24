/**
 * Tests for DevToolkit test skill
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const TEST_DIR = join(import.meta.dirname, '..', 'skills', 'test');

/**
 * Convert a file path to a file:// URL for ESM imports.
 *
 * @param {string} filePath
 * @returns {string}
 */
function toFileUrl(filePath) {
  return pathToFileURL(filePath).href;
}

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

describe('Test Skill Structure', () => {
  it('has SKILL.md', async () => {
    assert.ok(await fileExists(join(TEST_DIR, 'SKILL.md')), 'SKILL.md missing');
  });

  it('has commands directory with dt-test.md', async () => {
    assert.ok(
      await fileExists(join(TEST_DIR, 'commands', 'dt-test.md')),
      'dt-test.md missing'
    );
  });

  it('has scripts directory with test scripts', async () => {
    const scriptsDir = join(TEST_DIR, 'scripts');

    assert.ok(await fileExists(join(scriptsDir, 'common.js')), 'common.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'runner.js')), 'runner.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'coverage.js')), 'coverage.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'quality.js')), 'quality.js missing');
  });
});

describe('Test Scripts', () => {
  it('common.js exports required functions', async () => {
    const common = await import(toFileUrl(join(TEST_DIR, 'scripts', 'common.js')));

    assert.equal(typeof common.createTestResult, 'function', 'createTestResult not exported');
    assert.equal(typeof common.createSuiteResult, 'function', 'createSuiteResult not exported');
    assert.equal(typeof common.createTestReport, 'function', 'createTestReport not exported');
    assert.equal(typeof common.runCli, 'function', 'runCli not exported');
  });

  it('createTestResult returns correct structure', async () => {
    const { createTestResult } = await import(toFileUrl(join(TEST_DIR, 'scripts', 'common.js')));

    const result = createTestResult('test name', 'pass', 100);

    assert.equal(result.name, 'test name');
    assert.equal(result.status, 'pass');
    assert.equal(result.duration, 100);
    assert.equal(result.error, null);
  });

  it('createSuiteResult calculates summary correctly', async () => {
    const { createSuiteResult } = await import(toFileUrl(join(TEST_DIR, 'scripts', 'common.js')));

    const result = createSuiteResult('suite', {
      tests: [
        { name: 'test1', status: 'pass', duration: 50 },
        { name: 'test2', status: 'fail', duration: 30 },
        { name: 'test3', status: 'pass', duration: 20 },
      ],
    });

    assert.equal(result.name, 'suite');
    assert.equal(result.summary.total, 3);
    assert.equal(result.summary.passed, 2);
    assert.equal(result.summary.failed, 1);
    assert.equal(result.summary.duration, 100);
  });

  it('createTestReport calculates overall status', async () => {
    const { createTestReport } = await import(toFileUrl(join(TEST_DIR, 'scripts', 'common.js')));

    const report = createTestReport([
      {
        tests: [
          { name: 'test1', status: 'pass', duration: 50 },
          { name: 'test2', status: 'pass', duration: 30 },
        ],
      },
    ]);

    assert.equal(report.status, 'pass');
    assert.equal(report.summary.passed, 2);
    assert.equal(report.summary.failed, 0);
  });

  it('createTestReport marks fail when any test fails', async () => {
    const { createTestReport } = await import(toFileUrl(join(TEST_DIR, 'scripts', 'common.js')));

    const report = createTestReport([
      {
        tests: [
          { name: 'test1', status: 'pass', duration: 50 },
          { name: 'test2', status: 'fail', duration: 30 },
        ],
      },
    ]);

    assert.equal(report.status, 'fail');
    assert.equal(report.summary.failed, 1);
  });
});

describe('Test Skill Content', () => {
  it('SKILL.md describes test workflows', async () => {
    const content = await readFile(join(TEST_DIR, 'SKILL.md'), 'utf8');

    assert.ok(content.includes('dt-test'), 'should mention dt-test');
    assert.ok(content.includes('--coverage'), 'should mention coverage');
    assert.ok(content.includes('--validate'), 'should mention validate');
    assert.ok(content.includes('--watch'), 'should mention watch mode');
  });

  it('dt-test.md describes command options', async () => {
    const content = await readFile(join(TEST_DIR, 'commands', 'dt-test.md'), 'utf8');

    assert.ok(content.includes('--coverage'), 'should document --coverage');
    assert.ok(content.includes('--validate'), 'should document --validate');
    assert.ok(content.includes('--watch'), 'should document --watch');
    assert.ok(content.includes('--grep'), 'should document --grep');
  });
});
