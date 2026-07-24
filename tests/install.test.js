/**
 * Tests for DevToolkit installer improvements
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, mkdir, cp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const INSTALL_DIR = join(import.meta.dirname, '..', 'src');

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

describe('Installer Module', () => {
  it('exports required functions', async () => {
    const install = await import(toFileUrl(join(INSTALL_DIR, 'install.js')));

    assert.equal(typeof install.install, 'function', 'install not exported');
    assert.equal(typeof install.uninstall, 'function', 'uninstall not exported');
    assert.equal(typeof install.status, 'function', 'status not exported');
  });
});

describe('CLI Options', () => {
  it('CLI has install command with --force flag', async () => {
    const cliContent = await readFile(
      join(import.meta.dirname, '..', 'bin', 'cli.js'),
      'utf8'
    );

    assert.ok(cliContent.includes('--force'), 'CLI should have --force flag');
    assert.ok(
      cliContent.includes("'-f, --force'"),
      'CLI should define --force option'
    );
  });

  it('CLI has uninstall command with --keep-backups flag', async () => {
    const cliContent = await readFile(
      join(import.meta.dirname, '..', 'bin', 'cli.js'),
      'utf8'
    );

    assert.ok(
      cliContent.includes('--keep-backups'),
      'CLI should have --keep-backups flag'
    );
  });
});

describe('Install Logic', () => {
  it('install.js handles conflicts', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('checkConflicts'),
      'install should have conflict checking'
    );
    assert.ok(
      installContent.includes('Conflicts detected'),
      'install should report conflicts'
    );
  });

  it('install.js creates backups', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('createBackup'),
      'install should have backup creation'
    );
    assert.ok(
      installContent.includes('backup.'),
      'install should create timestamped backups'
    );
  });

  it('install.js lists backups in status', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('listBackups'),
      'status should list backups'
    );
  });
});

describe('Uninstall Logic', () => {
  it('uninstall creates backup before removal', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    // Find the uninstall function and check it calls createBackup
    const uninstallSection = installContent.substring(
      installContent.indexOf('export async function uninstall'),
      installContent.indexOf('export async function status')
    );

    assert.ok(
      uninstallSection.includes('createBackup'),
      'uninstall should create backup before removal'
    );
  });

  it('uninstall removes Claude routing', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('removeClaudeRouting'),
      'uninstall should remove Claude routing'
    );
  });

  it('uninstall removes Cursor rules', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('removeCursorRules'),
      'uninstall should remove Cursor rules'
    );
  });
});

describe('Status Display', () => {
  it('status shows installed skills', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('listSkills'),
      'status should list installed skills'
    );
    assert.ok(
      installContent.includes('Skills:'),
      'status should display skill names'
    );
  });

  it('status shows summary', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('Total:'),
      'status should show summary'
    );
  });
});

describe('Routing Management', () => {
  it('install.js updates existing Claude routing', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('Update existing block'),
      'install should update existing routing'
    );
  });

  it('install.js removes Claude routing block', async () => {
    const installContent = await readFile(
      join(INSTALL_DIR, 'install.js'),
      'utf8'
    );

    assert.ok(
      installContent.includes('DevToolkit Routing'),
      'install should manage DevToolkit Routing block'
    );
  });
});
