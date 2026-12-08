/**
 * gitHygiene.test.mjs
 *
 * Smoke test ensuring build/cache artifacts (`dist/` and `node_modules/.vite/`)
 * are listed in `.gitignore` and not tracked in the git index.
 */

import { describe, it, expect } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

describe('repository git hygiene', () => {
  it('lists dist/ and node_modules/ in .gitignore', () => {
    const gitignore = fs.readFileSync(path.join(REPO_ROOT, '.gitignore'), 'utf-8');
    const lines = gitignore.split(/\r?\n/).map((line) => line.trim());
    expect(lines).toContain('dist/');
    expect(lines).toContain('node_modules/');
  });

  it('does not track dist/ or node_modules/.vite/ in git', () => {
    if (!fs.existsSync(path.join(REPO_ROOT, '.git'))) {
      return;
    }

    const res = spawnSync('git', ['ls-files', 'dist', 'node_modules/.vite'], {
      cwd: REPO_ROOT,
      encoding: 'utf-8',
      timeout: 5000,
    });

    expect(res.status).toBe(0);
    expect(res.stdout.trim()).toBe('');
  });
});
