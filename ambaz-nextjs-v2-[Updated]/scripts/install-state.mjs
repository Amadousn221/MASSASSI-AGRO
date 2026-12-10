import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function fingerprint(root) {
  const hash = createHash('sha256');
  for (const file of ['package.json', 'package-lock.json']) {
    hash.update(readFileSync(join(root, file)));
    hash.update('\0');
  }
  hash.update(JSON.stringify([process.version, process.platform, process.arch]));
  return hash.digest('hex');
}

export function check(root) {
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  for (const name of ['next', 'react', 'react-dom', '@supabase/ssr', '@supabase/supabase-js']) {
    const expected = lock.packages?.['node_modules/' + name]?.version;
    const actual = JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8')).version;
    if (!expected || actual !== expected) return false;
  }
  const bin = join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'next.cmd' : 'next');
  if (!existsSync(bin)) return false;
  return readFileSync(join(root, 'node_modules', '.massassi-install-state'), 'utf8').trim() === fingerprint(root);
}

export function mark(root) {
  writeFileSync(join(root, 'node_modules', '.massassi-install-state'), fingerprint(root) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv[2] === 'mark') {
      mark(process.cwd());
      if (!check(process.cwd())) throw new Error('Installed packages do not match the lockfile');
    } else if (process.argv[2] === 'check') {
      if (!check(process.cwd())) process.exitCode = 1;
    } else process.exitCode = 2;
  } catch { process.exitCode = 1; }
}
