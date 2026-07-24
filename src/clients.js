/**
 * IDE client detection for DevToolkit
 *
 * Detects installed IDE clients and returns their configuration paths.
 *
 * @module clients
 */

import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir } from 'node:os';

/**
 * @typedef {Object} ClientInfo
 * @property {string} name - Client name (claude, cursor)
 * @property {string} skillsDir - Path to skills directory
 * @property {string} rulesPath - Path to rules/config file
 * @property {boolean} installed - Whether the client is detected
 */

/**
 * Detect all installed IDE clients.
 *
 * @returns {Promise<ClientInfo[]>}
 */
export async function detectClients() {
  const home = homedir();
  const clients = [];

  // ── Claude Code ────────────────────────────────────────────────────────────

  const claudeDir = join(home, '.claude');
  const claudeSkillsDir = join(claudeDir, 'skills');
  const claudeMdPath = join(claudeDir, 'CLAUDE.md');

  clients.push({
    name: 'claude',
    skillsDir: claudeSkillsDir,
    rulesPath: claudeMdPath,
    installed: await dirExists(claudeDir),
  });

  // ── Cursor ─────────────────────────────────────────────────────────────────

  const cursorDir = join(home, '.cursor');
  const cursorSkillsDir = join(cursorDir, 'skills');
  const cursorRulesDir = join(cursorDir, 'rules');

  clients.push({
    name: 'cursor',
    skillsDir: cursorSkillsDir,
    rulesPath: cursorRulesDir,
    installed: await dirExists(cursorDir),
  });

  return clients;
}

/**
 * Get a specific client by name.
 *
 * @param {string} name - Client name (claude, cursor)
 * @returns {Promise<ClientInfo|null>}
 */
export async function getClient(name) {
  const clients = await detectClients();
  return clients.find(c => c.name === name) || null;
}

/**
 * Get list of installed client names.
 *
 * @returns {Promise<string[]>}
 */
export async function getInstalledClientNames() {
  const clients = await detectClients();
  return clients.filter(c => c.installed).map(c => c.name);
}

/**
 * Check if a directory exists.
 *
 * @param {string} dirPath
 * @returns {Promise<boolean>}
 */
async function dirExists(dirPath) {
  try {
    await access(dirPath);
    return true;
  } catch {
    return false;
  }
}
