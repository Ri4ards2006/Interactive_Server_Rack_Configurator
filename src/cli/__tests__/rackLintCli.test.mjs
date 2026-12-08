/**
 * rackLintCli.test.mjs
 *
 * End-to-end smoke tests for the `bin/rack-lint.js` CLI entrypoint.
 * Verifies real Node execution, exit codes, schema validation, multi-rack BOM grouping,
 * and error handling without leaving temporary files behind.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const CLI_PATH = path.join(REPO_ROOT, 'bin', 'rack-lint.js');

const tempDirs = [];

function createTempJson(filename, payload) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rack-lint-cli-'));
  tempDirs.push(dir);
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, payload, 'utf-8');
  return filePath;
}

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
    timeout: 15000,
  });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('bin/rack-lint.js CLI', () => {
  it('prints help and exits 0 on --help', () => {
    const res = runCli(['--help']);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('RACK-LINT');
    expect(res.stdout).toContain('ERR_COLLISION');
  });

  it('prints version and exits 0 on --version', () => {
    const res = runCli(['--version']);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('rack-lint version 1.0.0');
  });

  it('rejects unknown flags with exit code 1', () => {
    const res = runCli(['--unknown-flag']);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('Unknown option');
  });

  it('fails with exit code 1 on missing file', () => {
    const res = runCli(['nonexistent-rack-file.json']);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('File not found');
  });

  it('fails with exit code 1 on malformed JSON', () => {
    const file = createTempJson('bad.json', '{ invalid json');
    const res = runCli([file]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('Failed to parse JSON');
  });

  it('fails with exit code 1 on unrecognized JSON schema instead of silently passing', () => {
    const file = createTempJson('unrecognized.json', JSON.stringify({ name: 'not-a-rack' }));
    const res = runCli([file]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('Unrecognized rack layout JSON schema');
  });

  it('passes a valid rack layout JSON with exit code 0', () => {
    const file = createTempJson(
      'valid-rack.json',
      JSON.stringify({
        racks: [
          {
            id: 'rack-a',
            name: 'Rack A',
            capacity: 42,
            rackType: 'cabinet',
            isDoorOpen: false,
            position: [0, 0, 0],
            installedHardware: [
              {
                id: 'ups-1',
                type: 'ups',
                rackUnits: 2,
                powerDraw: 100,
                depth: 0.65,
                position: [0, 0.04445, 0],
              },
              {
                id: 'srv-1',
                type: 'server',
                rackUnits: 2,
                powerDraw: 400,
                depth: 0.6,
                position: [0, 0.13335, 0],
              },
            ],
          },
        ],
        cables: [],
      }),
    );

    const res = runCli([file]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('Linting 1 rack bays');
    expect(res.stdout).toContain('Summary: 2 chassis | 500 W');
  });

  it('fails with exit code 1 and reports ERR_COLLISION on overlapping hardware', () => {
    const file = createTempJson(
      'collision.json',
      JSON.stringify([
        {
          id: 'rack-bad',
          name: 'Bad Rack',
          capacity: 42,
          rackType: 'cabinet',
          isDoorOpen: false,
          position: [0, 0, 0],
          installedHardware: [
            {
              id: 'srv-a',
              type: 'server',
              rackUnits: 2,
              powerDraw: 400,
              depth: 0.6,
              position: [0, 0.04445, 0],
            },
            {
              id: 'srv-b',
              type: 'server',
              rackUnits: 2,
              powerDraw: 400,
              depth: 0.6,
              position: [0, 0.04445, 0],
            },
          ],
        },
      ]),
    );

    const res = runCli([file]);
    expect(res.status).toBe(1);
    expect(res.stdout).toContain('ERR_COLLISION');
    expect(res.stdout).toContain('FAILED:');
  });

  it('groups multi-rack BOM JSON by rackId without false cross-rack collisions', () => {
    const file = createTempJson(
      'multi-rack-bom.json',
      JSON.stringify({
        projectTitle: 'Multi-Rack BOM',
        items: [
          {
            rackId: 'rack-a',
            rackName: 'Rack A',
            hardwareId: 'srv-a1',
            hardwareType: 'server',
            rackUnits: 2,
            uStart: 1,
            powerWatts: 400,
            depthMm: 650,
          },
          {
            rackId: 'rack-b',
            rackName: 'Rack B',
            hardwareId: 'srv-b1',
            hardwareType: 'server',
            rackUnits: 2,
            uStart: 1,
            powerWatts: 400,
            depthMm: 650,
          },
        ],
      }),
    );

    const res = runCli([file]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('Linting 2 rack bays');
    expect(res.stdout).not.toContain('ERR_COLLISION');
  });
});
