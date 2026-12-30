import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

async function walk(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isDirectory()) files.push(...await walk(join(directory, entry.name), relative + '/'));
    else if (relative !== 'sw.js') files.push('./' + relative);
  }
  return files.sort();
}
const files = await walk('dist');
const template = await readFile('scripts/sw-template.js', 'utf8');
const hash = createHash('sha256').update(template);
for (const file of files) hash.update(file).update(await readFile(join('dist', file)));
const version = hash.digest('hex').slice(0, 16);
await writeFile('dist/sw.js', template
  .replace('__VERSION__', JSON.stringify(version))
  .replace('__FILES__', JSON.stringify(files)));
console.log('Offline build ' + version + ' · ' + files.length + ' recursos locais.');
