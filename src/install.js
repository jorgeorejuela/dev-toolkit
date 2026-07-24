/**
 * Skill installation for DevToolkit
 *
 * Copies skills to detected IDE clients and injects routing blocks.
 * Handles conflicts, backups, and safe uninstalls.
 *
 * @module install
 */

import { readFile, writeFile, mkdir, cp, rm, access, readdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectClients } from './clients.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const SKILLS_SRC = join(__dirname, '..', 'skills');

// ── Version ───────────────────────────────────────────────────────────────────

const VERSION = '1.0.0';

// ── Install ───────────────────────────────────────────────────────────────────

/**
 * Install DevToolkit skills into detected IDEs.
 *
 * @param {Object} opts
 * @param {string} [opts.tools] - Comma-separated client names
 * @param {boolean} [opts.yes] - Skip confirmation
 * @param {boolean} [opts.force] - Overwrite without backup
 * @param {string} [opts.cwd] - Working directory
 */
export async function install(opts = {}) {
  const { tools, yes, force } = opts;

  console.log(`🔧 DevToolkit Installer v${VERSION}\n`);

  // Detect clients
  const clients = await detectClients();
  const installed = clients.filter(c => c.installed);

  if (installed.length === 0) {
    console.log('❌ No supported IDE clients detected.');
    console.log('   Detected: Claude Code (~/.claude), Cursor (~/.cursor)');
    console.log('   Install one of these IDEs first, then re-run.');
    process.exit(1);
  }

  // Filter by --tools flag
  let targets = installed;
  if (tools) {
    const requested = tools.split(',').map(t => t.trim());
    targets = installed.filter(c => requested.includes(c.name));
    if (targets.length === 0) {
      console.log(`❌ None of the requested clients found: ${requested.join(', ')}`);
      console.log(`   Available: ${installed.map(c => c.name).join(', ')}`);
      process.exit(1);
    }
  }

  // Check for conflicts
  const conflicts = await checkConflicts(targets);

  if (conflicts.length > 0) {
    console.log('⚠️  Conflicts detected:\n');
    for (const conflict of conflicts) {
      console.log(`  ${conflict.client}: ${conflict.message}`);
    }
    console.log('');

    if (!yes && !force) {
      console.log('Options:');
      console.log('  1. Run with --force to overwrite (backups will be created)');
      console.log('  2. Run with --yes to skip confirmation');
      console.log('  3. Cancel and manually resolve\n');
      process.exit(1);
    }
  }

  // Create backups if not forcing
  if (!force) {
    for (const client of targets) {
      const destDir = join(client.skillsDir, 'dev-toolkit');
      const exists = await pathExists(destDir);
      if (exists) {
        await createBackup(client);
      }
    }
  }

  // Install to each client
  for (const client of targets) {
    console.log(`→ Installing for ${client.name}...`);
    await installForClient(client);
    console.log(`✓ DevToolkit installed for ${client.name}\n`);
  }

  console.log('✅ Installation complete!');
  console.log('   Restart your IDE to activate the skills.');
}

// ── Uninstall ─────────────────────────────────────────────────────────────────

/**
 * Uninstall DevToolkit skills from detected IDEs.
 *
 * @param {Object} opts
 * @param {string} [opts.tools] - Comma-separated client names
 * @param {boolean} [opts.yes] - Skip confirmation
 * @param {boolean} [opts.keepBackups] - Keep backup files
 * @param {string} [opts.cwd] - Working directory
 */
export async function uninstall(opts = {}) {
  const { tools, yes, keepBackups } = opts;

  console.log('🗑️  DevToolkit Uninstaller\n');

  const clients = await detectClients();
  const installed = clients.filter(c => c.installed);

  let targets = installed;
  if (tools) {
    const requested = tools.split(',').map(t => t.trim());
    targets = installed.filter(c => requested.includes(c.name));
  }

  // Check what's installed
  const installedTargets = [];
  for (const client of targets) {
    const destDir = join(client.skillsDir, 'dev-toolkit');
    const exists = await pathExists(destDir);
    if (exists) {
      installedTargets.push(client);
    }
  }

  if (installedTargets.length === 0) {
    console.log('ℹ️  DevToolkit is not installed in any detected IDE.');
    return;
  }

  // Confirm
  if (!yes) {
    console.log(`📦 Uninstalling DevToolkit from: ${installedTargets.map(c => c.name).join(', ')}\n`);
    // In a real implementation, we'd use readline for confirmation
  }

  // Create backup before uninstall
  for (const client of installedTargets) {
    await createBackup(client, 'pre-uninstall');
  }

  // Uninstall from each client
  for (const client of installedTargets) {
    console.log(`→ Removing from ${client.name}...`);
    await uninstallFromClient(client);
    console.log(`✓ Removed from ${client.name}\n`);
  }

  console.log('✅ Uninstallation complete!');
  console.log('   Backups created in case you need to restore.');

  if (!keepBackups) {
    console.log('   Use --keep-backups to preserve backup files.');
  }
}

// ── Status ────────────────────────────────────────────────────────────────────

/**
 * Show installation status with detailed information.
 *
 * @param {Object} opts
 * @param {string} [opts.cwd] - Working directory
 */
export async function status(opts = {}) {
  console.log('📊 DevToolkit Status\n');

  const clients = await detectClients();

  if (clients.length === 0) {
    console.log('❌ No supported IDE clients detected.');
    console.log('   Detected: Claude Code (~/.claude), Cursor (~/.cursor)');
    return;
  }

  let installedCount = 0;
  let skillCount = 0;

  for (const client of clients) {
    const destDir = join(client.skillsDir, 'dev-toolkit');
    const exists = await pathExists(destDir);

    if (exists) {
      installedCount++;
      const skills = await listSkills(destDir);
      skillCount += skills.length;

      console.log(`✅ ${client.name}`);
      console.log(`   Path: ${destDir}`);
      console.log(`   Skills: ${skills.join(', ')}`);

      // Check for backups
      const backups = await listBackups(client);
      if (backups.length > 0) {
        console.log(`   Backups: ${backups.length} available`);
      }
    } else {
      console.log(`❌ ${client.name}`);
      console.log(`   Not installed`);
    }
    console.log('');
  }

  // Summary
  console.log('─────────────────────────────────────────');
  console.log(`Total: ${installedCount} client(s) installed, ${skillCount} skill(s)`);
}

// ── Conflict Detection ────────────────────────────────────────────────────────

/**
 * Check for installation conflicts.
 *
 * @param {import('./clients.js').ClientInfo[]} clients
 * @returns {Promise<Array>} List of conflicts
 */
async function checkConflicts(clients) {
  const conflicts = [];

  for (const client of clients) {
    const destDir = join(client.skillsDir, 'dev-toolkit');
    const exists = await pathExists(destDir);

    if (exists) {
      const existingSkills = await listSkills(destDir);
      conflicts.push({
        client: client.name,
        message: `DevToolkit already installed (${existingSkills.length} skills)`,
        path: destDir,
        skills: existingSkills,
      });
    }
  }

  return conflicts;
}

// ── Backup ────────────────────────────────────────────────────────────────────

/**
 * Create a backup of existing skills.
 *
 * @param {import('./clients.js').ClientInfo} client
 * @param {string} [reason] - Backup reason
 */
async function createBackup(client, reason = 'upgrade') {
  const destDir = join(client.skillsDir, 'dev-toolkit');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = join(client.skillsDir, `dev-toolkit.backup.${timestamp}`);

  try {
    const exists = await pathExists(destDir);
    if (!exists) return;

    await cp(destDir, backupDir, { recursive: true });
    console.log(`  📁 Backup created: ${backupDir}`);
  } catch (err) {
    console.log(`  ⚠️  Could not create backup: ${err.message}`);
  }
}

/**
 * List available backups for a client.
 *
 * @param {import('./clients.js').ClientInfo} client
 * @returns {Promise<string[]>} List of backup names
 */
async function listBackups(client) {
  try {
    const entries = await readdir(client.skillsDir);
    return entries.filter(e => e.startsWith('dev-toolkit.backup.'));
  } catch {
    return [];
  }
}

// ── Internal Helpers ──────────────────────────────────────────────────────────

/**
 * Install skills for a specific client.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function installForClient(client) {
  // Ensure skills directory exists
  await mkdir(client.skillsDir, { recursive: true });

  // Remove existing installation
  const destDir = join(client.skillsDir, 'dev-toolkit');
  try {
    await rm(destDir, { recursive: true, force: true });
  } catch {
    // Ignore if not exists
  }

  // Copy skills
  await cp(SKILLS_SRC, destDir, { recursive: true });

  // Inject routing block for Claude
  if (client.name === 'claude') {
    await injectClaudeRouting(client);
  }

  // Create rules for Cursor
  if (client.name === 'cursor') {
    await createCursorRules(client);
  }
}

/**
 * Remove skills for a specific client.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function uninstallFromClient(client) {
  const destDir = join(client.skillsDir, 'dev-toolkit');

  try {
    await rm(destDir, { recursive: true, force: true });
  } catch {
    // Ignore if not exists
  }

  // Remove routing from Claude
  if (client.name === 'claude') {
    await removeClaudeRouting(client);
  }

  // Remove Cursor rules
  if (client.name === 'cursor') {
    await removeCursorRules(client);
  }
}

/**
 * Check if a path exists.
 *
 * @param {string} path
 * @returns {Promise<boolean>}
 */
async function pathExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * List skills in a directory.
 *
 * @param {string} dir
 * @returns {Promise<string[]>} List of skill names
 */
async function listSkills(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter(e => e.isDirectory() && !e.name.startsWith('.'))
      .map(e => e.name);
  } catch {
    return [];
  }
}

// ── Routing Injection ─────────────────────────────────────────────────────────

/**
 * Inject routing block into CLAUDE.md.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function injectClaudeRouting(client) {
  const routingBlock = `
## DevToolkit Routing
When the user asks about project setup, scaffolding, code review, testing, or quality checks:
1. Check if dev-toolkit skills are installed at \`~/.claude/skills/dev-toolkit/\`
2. Load the appropriate SKILL.md from that directory
3. Follow the skill's workflow

Available skills:
- **scaffold** — Create new projects (dt-create, dt-init, dt-setup)
- **review** — Code quality checks (dt-review, dt-review-pr)
- **test** — Test generation and execution (dt-test-init, dt-test-gen, dt-test-run)
`;

  try {
    let content = '';
    try {
      content = await readFile(client.rulesPath, 'utf8');
    } catch {
      // File doesn't exist yet
    }

    // Check if routing block already exists
    if (content.includes('## DevToolkit Routing')) {
      // Update existing block
      const updated = content.replace(
        /## DevToolkit Routing[\s\S]*?(?=\n## |\n$|$)/,
        routingBlock.trim()
      );
      await writeFile(client.rulesPath, updated, 'utf8');
    } else {
      await writeFile(client.rulesPath, content + routingBlock, 'utf8');
    }
  } catch (err) {
    console.log(`  ⚠️  Could not inject routing into CLAUDE.md: ${err.message}`);
  }
}

/**
 * Remove routing block from CLAUDE.md.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function removeClaudeRouting(client) {
  try {
    const content = await readFile(client.rulesPath, 'utf8');
    const updated = content.replace(
      /\n## DevToolkit Routing[\s\S]*?(?=\n## |\n$|$)/,
      ''
    );
    await writeFile(client.rulesPath, updated, 'utf8');
  } catch {
    // Ignore if file doesn't exist
  }
}

/**
 * Create Cursor rules file.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function createCursorRules(client) {
  const rulesContent = `---
description: DevToolkit routing rules for Cursor
globs: **/*.{js,ts,jsx,tsx,json}
alwaysApply: false
---

## DevToolkit Routing
When the user asks about project setup, scaffolding, code review, testing, or quality checks:
1. Check if dev-toolkit skills are installed at \`~/.cursor/skills/dev-toolkit/\`
2. Load the appropriate SKILL.md from that directory
3. Follow the skill's workflow
`;

  try {
    await mkdir(client.rulesPath, { recursive: true });
    const rulesFile = join(client.rulesPath, 'dev-toolkit.mdc');
    await writeFile(rulesFile, rulesContent, 'utf8');
  } catch (err) {
    console.log(`  ⚠️  Could not create Cursor rules: ${err.message}`);
  }
}

/**
 * Remove Cursor rules file.
 *
 * @param {import('./clients.js').ClientInfo} client
 */
async function removeCursorRules(client) {
  try {
    const rulesFile = join(client.rulesPath, 'dev-toolkit.mdc');
    await rm(rulesFile, { force: true });
  } catch {
    // Ignore if file doesn't exist
  }
}
