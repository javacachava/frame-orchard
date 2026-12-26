import { chromium, firefox, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const origin = process.env.FRAME_ORCHARD_URL || 'http://127.0.0.1:4322';
const slugs = ['soft-geometry', 'chroma-field', 'everyday-form', 'after-hours', 'common-space', 'still-moving'];
const titles = ['Soft geometry', 'Chroma field', 'Everyday form', 'After hours', 'Common space', 'Still / moving'];
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(SNAP|GTK_|GDK_|GIO_|LD_)/.test(key)));
const noOverflow = async page => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
const axe = async page => assert.deepEqual((await new AxeBuilder({page}).analyze()).violations.map(item => item.id), []);
const launch = {executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined), args: ['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']};
const browser = await chromium.launch(launch);
try {
  for (const width of [320, 360, 390, 430, 768, 1440, 1920]) {
    const context = await browser.newContext({viewport:{width,height:900}, reducedMotion:'reduce'});
    const page = await context.newPage(), errors = [], requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    page.on('response', response => { if(response.url().startsWith(origin) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(origin + '/');
    assert.equal(await page.locator('.work-card').count(), 6);
    assert.equal(requests.some(url => /scene-engine|three\.module|three\.core/.test(url)), false, '3D is deferred until activation');
    await noOverflow(page);
    if(width < 768) {
      await page.locator('.mobile-menu summary').focus(); await page.keyboard.press('Enter');
      assert.equal(await page.locator('.mobile-menu').getAttribute('open'), '');
      await page.getByRole('link', {name:'Trabajo', exact:true}).click();
    } else await page.getByRole('link', {name:'Trabajo', exact:true}).click();
    assert.equal(page.url(), origin+'/work/');
    assert.equal(await page.locator('.work-card').count(), 6);
    for (let i=0;i<slugs.length;i++) {
      await page.goto(`${origin}/work/${slugs[i]}/`);
      assert.equal(await page.locator('h1').innerText(), titles[i]+'.');
      assert.match(await page.locator('.split p').last().innerText(), /no representa un cliente/i);
      assert.equal(await page.locator('.case-grid figure').count(), 2);
      await noOverflow(page);
      assert.equal(await page.locator('.case-next a').getAttribute('href'), `/work/${slugs[(i+1)%6]}/`);
      if(i===0 && (width===390 || width===1440)) {
        await page.locator('.case-grid').scrollIntoViewIfNeeded();
        const open = page.getByRole('button',{name:/^Ampliar/}).first(); await open.click();
        assert.equal(await page.locator('dialog').evaluate(el=>el.open),true);
        await axe(page); await page.keyboard.press('Escape');
        assert.equal(await page.locator('dialog').count(),0);
        assert.equal(await open.evaluate(el=>el===document.activeElement),true);
      }
    }
    await page.goto(origin+'/work/still-moving/');
    await page.locator('.project-visual').scrollIntoViewIfNeeded();
    const change = page.getByRole('button',{name:'Cambiar composición'}); await change.click();
    assert.equal(await change.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#gesture-art').evaluate(el=>el.classList.contains('is-shifted')),true);
    await page.goto(origin+'/contact/');
    await page.locator('#name').fill('Demo'); await page.locator('#email').fill('demo@example.test'); await page.locator('#idea').fill('Concept test');
    await page.getByRole('button',{name:'Simular consulta'}).click();
    assert.match(await page.locator('#form-status').innerText(),/no se ha enviado ni guardado/);
    if(width===390 || width===1440) await axe(page);
    assert.deepEqual(errors,[]);
    await context.close(); console.log(`Chromium ${width}: navigation, six studies, gallery and simulated contact`);
  }
  const bilingual = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}), bp = await bilingual.newPage();
  for(const slug of slugs){
    await bp.goto(`${origin}/en/work/${slug}/`);
    assert.equal(await bp.locator('html').getAttribute('lang'),'en');
    assert.match(await bp.locator('.split p').last().innerText(),/does not represent a client/i);
    await bp.locator('.mobile-menu summary').click(); await bp.getByRole('link',{name:'ES: Leer en español'}).click();
    assert.equal(bp.url(),`${origin}/work/${slug}/`);
  }
  await bilingual.close(); console.log('Six bilingual study routes and equivalent language links');
  const nojs = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}), np = await nojs.newPage();
  await np.goto(origin+'/'); assert.equal(await np.locator('.scene-poster').isVisible(),true);assert.match(await np.locator('noscript').innerText(),/vista estática/i);
  await np.locator('.mobile-menu summary').click(); await np.getByRole('link',{name:'Trabajo',exact:true}).click(); assert.equal(await np.locator('.work-card').count(),6);
  await np.goto(origin+'/work/still-moving/'); assert.equal(await np.locator('#gesture-art').isVisible(),true); assert.equal(await np.locator('.case-grid figure').count(),2);
  await np.goto(origin+'/contact/');assert.equal(await np.getByRole('button',{name:'Simular consulta'}).isDisabled(),true);assert.match(await np.locator('noscript').innerText(),/JavaScript/);await np.locator('#name').fill('Demo');await np.locator('#email').fill('demo@example.test');await np.locator('#idea').fill('Concept test');await np.locator('#email').press('Enter');await np.waitForTimeout(100);assert.equal(np.url(),origin+'/contact/');
  await nojs.close(); console.log('No-JavaScript navigation, static art and safe form');
  const scene = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}), sp=await scene.newPage(), errors=[];sp.on('pageerror',e=>errors.push(e.message));
  await sp.goto(origin+'/'); await sp.getByRole('button',{name:'Explorar 3D'}).click(); await sp.waitForSelector('.scene canvas',{timeout:30000});
  assert.equal(await sp.getByRole('button',{name:'Cerrar 3D'}).getAttribute('aria-pressed'),'true');
  await sp.getByRole('button',{name:'Cerrar 3D'}).click(); assert.equal(await sp.locator('.scene canvas').count(),0);
  await sp.getByRole('button',{name:'Explorar 3D'}).click(); await sp.waitForSelector('.scene canvas');
  await sp.evaluate(()=>{dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
  await sp.waitForFunction(()=>!document.querySelector('.scene canvas'));assert.equal(await sp.locator('.scene-poster').isVisible(),true);
  assert.deepEqual(errors,[]); await scene.close(); console.log('3D activates on request, disposes and returns to poster on history');
  const fail = await browser.newContext({viewport:{width:1440,height:900}}), fp=await fail.newPage();
  await fp.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){if(kind==='webgl2'||kind==='webgl'||kind==='experimental-webgl')return null;return original.call(this,kind,...args)}});
  await fp.goto(origin+'/');await fp.getByRole('button',{name:'Explorar 3D'}).click();await fp.waitForFunction(()=>document.querySelector('.scene-status').textContent.includes('No se pudo activar'));
  assert.equal(await fp.locator('.scene-poster').isVisible(),true);await fail.close();console.log('WebGL failure retains static view');
} finally { await browser.close(); }
for(const [name, engine, options] of [['Firefox',firefox,{}],['WebKit',webkit,process.env.WEBKIT_EXECUTABLE_PATH?{executablePath:process.env.WEBKIT_EXECUTABLE_PATH,env}:{}]]) {
  const b=await engine.launch(options);
  try {
    const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();
    await p.goto(origin+'/en/work/still-moving/');
    await p.locator('.project-visual').scrollIntoViewIfNeeded();
    await p.getByRole('button',{name:'Change composition'}).click();
    assert.equal(await p.getByRole('button',{name:'Change composition'}).getAttribute('aria-pressed'),'true');
    await p.locator('.case-grid').scrollIntoViewIfNeeded();
    await p.getByRole('button',{name:/^Enlarge/}).first().click();assert.equal(await p.locator('dialog').evaluate(el=>el.open),true);await p.keyboard.press('Escape');
    await p.locator('.mobile-menu summary').click();await p.getByRole('link',{name:'ES: Leer en español'}).click();assert.equal(p.url(),origin+'/work/still-moving/');
    await noOverflow(p);await c.close();console.log(`${name}: mobile menu, gallery, composition and language`);
  } finally { await b.close(); }
}
