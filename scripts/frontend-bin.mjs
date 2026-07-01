#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const frontendDir = join(rootDir, 'frontend');
const packageName = process.argv[2];
const args = process.argv.slice(3);

if (!packageName) {
  console.error('usage: node scripts/frontend-bin.mjs <package-name> [...args]');
  process.exit(2);
}

function resolvePackageDir(name) {
  const candidates = [
    join(frontendDir, 'node_modules', name),
    join(frontendDir, 'node_modules', '.ignored', name),
  ];
  return candidates.find((candidate) => existsSync(candidate)) || '';
}

function resolveBinEntry(packageDir) {
  const pkg = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'));
  if (typeof pkg.bin === 'string') return pkg.bin;
  if (pkg.bin && typeof pkg.bin === 'object') {
    const first = Object.values(pkg.bin)[0];
    if (typeof first === 'string') return first;
  }
  throw new Error(`package ${packageName} has no bin entry`);
}

const packageDir = resolvePackageDir(packageName);
if (!packageDir) {
  console.error(`unable to locate frontend package: ${packageName}`);
  process.exit(1);
}

const binEntry = resolveBinEntry(packageDir);
const binPath = join(packageDir, binEntry);
const child = spawn(process.execPath, [binPath, ...args], {
  cwd: frontendDir,
  stdio: 'inherit',
});

child.on('exit', (code) => process.exit(code ?? 0));
