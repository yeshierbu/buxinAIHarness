import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function runRuby(script, input) {
  return execFileSync('ruby', ['-rjson', '-ryaml', '-e', script], {
    encoding: 'utf8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

export function parseYaml(text) {
  const output = runRuby(
    'data = YAML.safe_load(STDIN.read, permitted_classes: [], aliases: true); print JSON.generate(data)',
    text,
  ).trim();
  return output ? JSON.parse(output) : null;
}

export function loadYamlFile(filePath) {
  return parseYaml(readFileSync(filePath, 'utf8'));
}

export function dumpYaml(value) {
  return runRuby(
    'data = JSON.parse(STDIN.read); print YAML.dump(data)',
    JSON.stringify(value),
  );
}
