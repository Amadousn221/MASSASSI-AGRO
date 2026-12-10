import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { check, mark, fingerprint } from './install-state.mjs';

test('install stamp depends on manifest, lock, runtime and actual package versions', () => {
  const dir = mkdtempSync(join(tmpdir(), 'massassi-install-'));
  try {
    const names = ['next','react','react-dom','@supabase/ssr','@supabase/supabase-js'];
    writeFileSync(join(dir,'package.json'),'{}');
    const lock = {packages:Object.fromEntries(names.map(n=>['node_modules/'+n,{version:'1.0.0'}]))};
    writeFileSync(join(dir,'package-lock.json'),JSON.stringify(lock));
    const before = fingerprint(dir);
    for (const n of names) {
      mkdirSync(join(dir,'node_modules',n),{recursive:true});
      writeFileSync(join(dir,'node_modules',n,'package.json'),'{"version":"1.0.0"}');
    }
    mkdirSync(join(dir,'node_modules','.bin'),{recursive:true});
    const bin = join(dir,'node_modules','.bin',process.platform==='win32'?'next.cmd':'next');
    writeFileSync(bin,'');
    assert.throws(()=>check(dir));
    mark(dir);
    assert.equal(check(dir),true);
    writeFileSync(join(dir,'package.json'),'{"private":true}');
    assert.notEqual(fingerprint(dir),before);
    assert.equal(check(dir),false);
    mark(dir);
    assert.equal(check(dir),true);
    writeFileSync(join(dir,'node_modules','next','package.json'),'{"version":"2.0.0"}');
    assert.equal(check(dir),false);
    writeFileSync(join(dir,'node_modules','next','package.json'),'{"version":"1.0.0"}');
    rmSync(bin);
    assert.equal(check(dir),false);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
