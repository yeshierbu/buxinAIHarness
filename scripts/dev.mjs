#!/usr/bin/env node

import { spawn } from 'node:child_process';

const commands = [
  { name: 'backend', cmd: './mvnw', args: ['spring-boot:run'] },
  { name: 'frontend', cmd: process.execPath, args: ['scripts/frontend-bin.mjs', 'vite'] },
];

const children = [];
let shuttingDown = false;

function stopAll(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 200);
}

for (const command of commands) {
  const child = spawn(command.cmd, command.args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: false,
  });
  child.on('exit', (code) => {
    if (!shuttingDown && code && code !== 0) {
      stopAll(code);
    }
  });
  children.push(child);
}

process.on('SIGINT', () => stopAll(130));
process.on('SIGTERM', () => stopAll(143));
