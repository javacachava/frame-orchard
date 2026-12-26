import { mkdtemp, cp, symlink, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const source=resolve('.'), trial=await mkdtemp(join(tmpdir(),'frame-sitemap-'));
try {
 for(const name of ['src','public','astro.config.mjs','tsconfig.json','package.json']) await cp(join(source,name),join(trial,name),{recursive:true});
 await symlink(join(source,'node_modules'),join(trial,'node_modules'),'dir');
 const result=spawnSync('npm',['run','build'],{cwd:trial,encoding:'utf8',timeout:60000,env:{...process.env,FRAME_ORCHARD_SITE:'https://frame-orchard.example'}});
 assert.equal(result.status,0,result.stdout+result.stderr);
 const index=await readFile(join(trial,'dist/sitemap-index.xml'),'utf8');
 const sitemap=await readFile(join(trial,'dist/sitemap-0.xml'),'utf8');
 assert.match(index,/https:\/\/frame-orchard\.example\/sitemap-0\.xml/);
 for(const path of ['/','/work/','/studio/','/contact/','/en/','/en/work/still-moving/','/work/soft-geometry/']) assert(sitemap.includes(`<loc>https://frame-orchard.example${path}</loc>`),path);
 assert.equal((sitemap.match(/<loc>/g)||[]).length,20);assert(!sitemap.includes('/404'));
 console.log('Sitemap generation works for a synthetic origin; no real domain was configured');
} finally { await rm(trial,{recursive:true,force:true}); }
