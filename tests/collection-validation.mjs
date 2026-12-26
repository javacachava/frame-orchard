import { mkdtemp, cp, symlink, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const source=resolve('.'), trial=await mkdtemp(join(tmpdir(),'frame-collection-'));
try {
 for(const name of ['src','public','astro.config.mjs','tsconfig.json','package.json']) await cp(join(source,name),join(trial,name),{recursive:true});
 await symlink(join(source,'node_modules'),join(trial,'node_modules'),'dir');
 const file=join(trial,'src/content/studies/en/soft-geometry.md'), original=await readFile(file,'utf8');
 const run=()=>spawnSync('npm',['run','build'],{cwd:trial,encoding:'utf8',timeout:60000,env:{...process.env,FRAME_ORCHARD_SITE:''}});
 await writeFile(file,original.replace('order: 1','order: 9'));
 let result=run();assert.notEqual(result.status,0);assert.match(result.stdout+result.stderr,/studies|schema|order/i);
 await writeFile(file,original.replace('projectSlug: "soft-geometry"','projectSlug: "different-study"'));
 result=run();assert.notEqual(result.status,0);assert.match(result.stdout+result.stderr,/routes must match between languages/);
 console.log('Invalid study schema and mismatched language routes fail the build');
} finally { await rm(trial,{recursive:true,force:true}); }
