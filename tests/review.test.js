/**
 * Tests for DevToolkit review skill
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const REVIEW_DIR = join(import.meta.dirname, '..', 'skills', 'review');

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

/**
 * Read and parse JSON file.
 *
 * @param {string} path
 * @returns {Promise<Object>}
 */
async function readJson(path) {
  const content = await readFile(path, 'utf8');
  return JSON.parse(content);
}

describe('Review Skill Structure', () => {
  it('has SKILL.md', async () => {
    assert.ok(await fileExists(join(REVIEW_DIR, 'SKILL.md')), 'SKILL.md missing');
  });

  it('has commands directory with dt-review.md', async () => {
    assert.ok(
      await fileExists(join(REVIEW_DIR, 'commands', 'dt-review.md')),
      'dt-review.md missing'
    );
  });

  it('has scripts directory with all review scripts', async () => {
    const scriptsDir = join(REVIEW_DIR, 'scripts');

    assert.ok(await fileExists(join(scriptsDir, 'common.js')), 'common.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'lint.js')), 'lint.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'typescript.js')), 'typescript.js missing');
    assert.ok(await fileExists(join(scriptsDir, 'security.js')), 'security.js missing');
    assert.ok(
      await fileExists(join(scriptsDir, 'dependencies.js')),
      'dependencies.js missing'
    );
    assert.ok(await fileExists(join(scriptsDir, 'structure.js')), 'structure.js missing');
  });

  it('has rules directory with mdc files', async () => {
    const rulesDir = join(REVIEW_DIR, 'rules');

    assert.ok(
      await fileExists(join(rulesDir, 'project-structure.mdc')),
      'project-structure.mdc missing'
    );
    assert.ok(
      await fileExists(join(rulesDir, 'typescript.mdc')),
      'typescript.mdc missing'
    );
    assert.ok(await fileExists(join(rulesDir, 'security.mdc')), 'security.mdc missing');
    assert.ok(await fileExists(join(rulesDir, 'testing.mdc')), 'testing.mdc missing');
    assert.ok(
      await fileExists(join(rulesDir, 'performance.mdc')),
      'performance.mdc missing'
    );
  });
});

describe('Review Scripts', () => {
  it('common.js exports required functions', async () => {
    const common = await import(toFileUrl(join(REVIEW_DIR, 'scripts', 'common.js')));

    assert.equal(typeof common.createRuleResult, 'function', 'createRuleResult not exported');
    assert.equal(typeof common.createCheckResult, 'function', 'createCheckResult not exported');
    assert.equal(typeof common.runCli, 'function', 'runCli not exported');
    assert.equal(typeof common.aggregateResults, 'function', 'aggregateResults not exported');
  });

  it('createRuleResult returns correct structure', async () => {
    const { createRuleResult } = await import(toFileUrl(join(REVIEW_DIR, 'scripts', 'common.js')));

    const result = createRuleResult('test-rule', true, 'Test passed', ['detail1']);

    assert.equal(result.internal.rule_id, 'test-rule');
    assert.equal(result.passed, true);
    assert.equal(result.summary, 'Test passed');
    assert.deepEqual(result.details, ['detail1']);
  });

  it('createCheckResult returns correct structure', async () => {
    const { createCheckResult } = await import(toFileUrl(join(REVIEW_DIR, 'scripts', 'common.js')));

    const result = createCheckResult('lint', 'pass', 'No errors', { errors: 0 });

    assert.equal(result.name, 'lint');
    assert.equal(result.status, 'pass');
    assert.equal(result.summary, 'No errors');
    assert.equal(result.errors, 0);
  });

  it('aggregateResults calculates summary correctly', async () => {
    const { aggregateResults } = await import(toFileUrl(join(REVIEW_DIR, 'scripts', 'common.js')));

    const checks = [
      { name: 'lint', status: 'pass' },
      { name: 'typescript', status: 'fail' },
      { name: 'security', status: 'pass' },
      { name: 'dependencies', status: 'warning' },
    ];

    const result = aggregateResults(checks);

    assert.equal(result.overall, 'fail');
    assert.equal(result.summary.passed, 2);
    assert.equal(result.summary.failed, 1);
    assert.equal(result.summary.warnings, 1);
  });
});

describe('Review Rules', () => {
  it('project-structure.mdc has valid frontmatter', async () => {
    const content = await readFile(
      join(REVIEW_DIR, 'rules', 'project-structure.mdc'),
      'utf8'
    );

    assert.ok(content.startsWith('---'), 'should have frontmatter start');
    assert.ok(content.includes('description:'), 'should have description');
    assert.ok(content.includes('---'), 'should have frontmatter end');
  });

  it('typescript.mdc has valid frontmatter', async () => {
    const content = await readFile(join(REVIEW_DIR, 'rules', 'typescript.mdc'), 'utf8');

    assert.ok(content.startsWith('---'), 'should have frontmatter start');
    assert.ok(content.includes('description:'), 'should have description');
  });

  it('security.mdc has valid frontmatter', async () => {
    const content = await readFile(join(REVIEW_DIR, 'rules', 'security.mdc'), 'utf8');

    assert.ok(content.startsWith('---'), 'should have frontmatter start');
    assert.ok(content.includes('description:'), 'should have description');
  });
});
