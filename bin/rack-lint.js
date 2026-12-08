#!/usr/bin/env node

/**
 * bin/rack-lint.js
 *
 * Command-line interface for headless datacenter server rack layout compliance validation.
 *
 * Usage:
 *   rack-lint <path/to/rack_layout.json>
 *   rack-lint --help
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

/**
 * Loads `lintRackConfiguration` from compiled JS if present, falling back to
 * Vite's SSR module runner so `node ./bin/rack-lint.js <file>` works directly
 * on Node 20+ without a separate TypeScript transpile step.
 */
async function loadLinterEngine() {
  for (const candidate of ['../dist/cli/rackLint.js', '../src/cli/rackLint.js']) {
    try {
      const mod = await import(candidate);
      if (typeof mod?.lintRackConfiguration === 'function') {
        return { lintRackConfiguration: mod.lintRackConfiguration, cleanup: async () => {} };
      }
    } catch {
      // Try next loader candidate
    }
  }

  try {
    const { createServer } = await import('vite');
    const server = await createServer({
      root: REPO_ROOT,
      configFile: false,
      server: { middlewareMode: true },
      appType: 'custom',
      logLevel: 'silent',
    });
    const mod = await server.ssrLoadModule('/src/cli/rackLint.ts');
    if (typeof mod?.lintRackConfiguration === 'function') {
      return {
        lintRackConfiguration: mod.lintRackConfiguration,
        cleanup: async () => {
          await server.close();
        },
      };
    }
    await server.close();
  } catch {
    // Handled below with non-zero exit
  }

  return null;
}

/**
 * Normalizes supported JSON schemas (RackInstance[], Configurator state,
 * single RackInstance, or multi-rack BOM export) into `{ racks, cables }`.
 * Returns `null` when the payload does not match any known schema.
 */
function normalizeInputPayload(content) {
  if (content === null || typeof content !== 'object') {
    return null;
  }

  if (Array.isArray(content)) {
    const validRacks = content.every(
      (item) => item && typeof item === 'object' && Array.isArray(item.installedHardware),
    );
    if (!validRacks) return null;
    return { racks: content, cables: [] };
  }

  if (Array.isArray(content.racks)) {
    return {
      racks: content.racks,
      cables: Array.isArray(content.cables) ? content.cables : [],
    };
  }

  if (Array.isArray(content.installedHardware)) {
    return { racks: [content], cables: [] };
  }

  if (Array.isArray(content.items)) {
    // BOM format: group items by rackId so multi-rack BOMs do not false-collide.
    const grouped = new Map();
    for (const it of content.items) {
      const rackId = it.rackId || 'bom-rack';
      if (!grouped.has(rackId)) {
        grouped.set(rackId, {
          id: rackId,
          name: it.rackName || content.projectTitle || 'BOM Imported Rack',
          capacity: 42,
          rackType: 'cabinet',
          isDoorOpen: false,
          position: [0, 0, 0],
          installedHardware: [],
        });
      }
      grouped.get(rackId).installedHardware.push({
        id: it.hardwareId,
        type: it.hardwareType,
        rackUnits: it.rackUnits,
        powerDraw: it.powerWatts,
        depth: (it.depthMm || 600) / 1000,
        position: [0, (it.uStart - 1 + it.rackUnits / 2) * 0.04445, 0],
      });
    }
    return { racks: Array.from(grouped.values()), cables: [] };
  }

  return null;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
\x1b[1;36m========================================================================\x1b[0m
\x1b[1;36m  RACK-LINT — Datacenter Server Rack Compliance & Safety CI Linter      \x1b[0m
\x1b[1;36m========================================================================\x1b[0m

\x1b[1mUSAGE:\x1b[0m
  rack-lint <rack_layout.json> [options]

\x1b[1mRULES CHECKED:\x1b[0m
  • \x1b[31mERR_COLLISION\x1b[0m      Physical overlapping chassis intervals
  • \x1b[31mERR_OUT_OF_BOUNDS\x1b[0m  Chassis placed beyond 1U-42U boundaries
  • \x1b[31mERR_PDU_OVERLOAD\x1b[0m   NEC 80% continuous threshold & breaker trips
  • \x1b[31mERR_BEND_RADIUS\x1b[0m    Patch cable bend radius violations
  • \x1b[33mWARN_THERMAL_BYPASS\x1b[0m Hot-air recirculation through open U-slots
  • \x1b[33mWARN_TOP_HEAVY\x1b[0m     Center-of-gravity tip hazard (UPS/JBOD up high)

\x1b[1mOPTIONS:\x1b[0m
  -h, --help       Show this help message
  -v, --version    Show version number
    `);
    process.exit(0);
  }

  if (args.includes('--version') || args.includes('-v')) {
    console.log('rack-lint version 1.0.0');
    process.exit(0);
  }

  const unknownFlag = args.find((arg) => arg.startsWith('-'));
  if (unknownFlag) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Unknown option: ${unknownFlag}. Run with --help for usage.`);
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), args[0]);

  if (!fs.existsSync(filePath)) {
    console.error(`\x1b[31m[ERROR]\x1b[0m File not found: ${filePath}`);
    process.exit(1);
  }

  let content;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    content = JSON.parse(raw);
  } catch (err) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Failed to parse JSON: ${err.message}`);
    process.exit(1);
  }

  const normalized = normalizeInputPayload(content);
  if (!normalized) {
    console.error(
      '\x1b[31m[ERROR]\x1b[0m Unrecognized rack layout JSON schema. Expected a rack array, { racks, cables }, a single rack with installedHardware, or a BOM export with items.',
    );
    process.exit(1);
  }

  const { racks, cables } = normalized;

  console.log(`\x1b[1;36m[RACK-LINT]\x1b[0m Linting ${racks.length} rack bays in "${path.basename(filePath)}"...`);

  // Run validation
  const engine = await loadLinterEngine();

  if (!engine) {
    console.error(
      '\x1b[31m[ERROR]\x1b[0m Failed to load rackLint engine. Ensure project dependencies are installed (`npm install`).',
    );
    process.exit(1);
  }

  let result;
  try {
    result = engine.lintRackConfiguration(racks, cables);
  } finally {
    await engine.cleanup();
  }

  console.log('------------------------------------------------------------------------');
  console.log(`Summary: ${result.summary.totalChassis} chassis | ${result.summary.totalWatts.toLocaleString()} W | CoG Height: ${result.summary.centerOfGravityMeters}m (${result.summary.isStableCoG ? 'STABLE' : 'TOP-HEAVY'})`);
  console.log('------------------------------------------------------------------------');

  if (result.issues.length === 0) {
    console.log('\x1b[1;32m✓ [PASS] All compliance checks passed cleanly with 0 errors and 0 warnings.\x1b[0m\n');
    process.exit(0);
  }

  result.issues.forEach((issue) => {
    if (issue.severity === 'ERROR') {
      console.log(`\x1b[1;31m✖ [ERROR] [${issue.code}]\x1b[0m ${issue.message}`);
    } else {
      console.log(`\x1b[1;33m⚠ [WARN]  [${issue.code}]\x1b[0m ${issue.message}`);
    }
  });

  console.log('');
  if (!result.valid) {
    console.log(`\x1b[1;31mFAILED: Found ${result.errorCount} error(s) and ${result.warningCount} warning(s).\x1b[0m\n`);
    process.exit(1);
  } else {
    console.log(`\x1b[1;32mPASSED with ${result.warningCount} warning(s).\x1b[0m\n`);
    process.exit(0);
  }
}

main();

