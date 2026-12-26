import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const origin=process.env.FRAME_ORCHARD_URL||'http://127.0.0.1:4322';
const engine=/\/(?:scene-engine(?:\.[\w-]+)?\.(?:js|ts))(?:\?.*)?$/;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
try {
 const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}), p=await c.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin+'/');await p.getByRole('button',{name:'Explorar 3D'}).click();await p.waitForSelector('.scene canvas');
 await p.locator('.scene canvas').evaluate(canvas=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
 await p.waitForFunction(()=>document.querySelector('.scene-status').textContent.includes('No se pudo activar'));
 assert.equal(await p.locator('.scene canvas').count(),0);assert.equal(await p.locator('.scene-poster').isVisible(),true);
 await p.getByRole('button',{name:'Explorar 3D'}).click();await p.waitForSelector('.scene canvas');await p.getByRole('button',{name:'Cerrar 3D'}).click();
 assert.deepEqual(errors,[]);await c.close();console.log('Context loss disposes the scene, shows the poster and allows retry');
 const slow=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}), q=await slow.newPage();
 let started,release;const observed=new Promise(resolve=>started=resolve),hold=new Promise(resolve=>release=resolve);
 await q.route(engine,async route=>{started();await hold;try{await route.continue()}catch{}});
 await q.goto(origin+'/');await q.getByRole('button',{name:'Explorar 3D'}).click();await Promise.race([observed,new Promise((_,reject)=>setTimeout(()=>reject(Error('scene request not seen')),10000))]);
 await q.evaluate(()=>{dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))});release();await q.waitForTimeout(500);
 assert.equal(await q.locator('.scene canvas').count(),0);assert.equal(await q.getByRole('button',{name:'Explorar 3D'}).isEnabled(),true);
 await q.getByRole('button',{name:'Explorar 3D'}).click();await q.waitForSelector('.scene canvas',{timeout:30000});await slow.close();console.log('Interrupted engine import cannot mount late and can be retried');
}finally{await browser.close()}
