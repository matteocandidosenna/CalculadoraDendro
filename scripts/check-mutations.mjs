import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Narrow checks of two scientifically material faults. Always restore the source.
const file = 'src/domain/individual.ts';
const original = readFileSync(file, 'utf8');
const cases = [
  ['conversão cm/m incorreta', 'input.value / 100', 'input.value / 10'],
  ['arredondamento intermediário da área', '(Math.PI / 4) * dapM * dapM', 'Math.round((Math.PI / 4) * dapM * dapM * 1e4) / 1e4'],
];
function run() {
  return spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', 'src/domain/individual.test.ts'],
    { encoding: 'utf8', timeout: 60000 });
}
const baseline = run();
if (baseline.status !== 0) throw new Error('Os testes originais precisam passar antes das mutações. ' + baseline.stdout + baseline.stderr);
for (const [name, target, replacement] of cases) {
  if (!original.includes(target)) throw new Error('Ponto de mutação não encontrado.');
  try {
    writeFileSync(file, original.replace(target, replacement));
    const result = run();
    if (result.error || result.status !== 1 || !/AssertionError/.test(result.stdout + result.stderr)) {
      throw new Error('Mutação sem falha de asserção comprovada — ' + name + '\n' + result.stdout + result.stderr);
    }
    console.log('Detectada pelos testes — ' + name);
  } finally {
    writeFileSync(file, original);
  }
}
