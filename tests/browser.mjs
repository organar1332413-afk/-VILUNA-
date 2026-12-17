// ChromeDriver is provided by the runner. Never follow a booking or mail link.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const driver = spawn('chromedriver', ['--port=9515'], {stdio:'inherit'});
const host = 'http://127.0.0.1:9515';
async function post(path, body) {
  const response = await fetch(host + path, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
  const {value} = await response.json();
  if (!response.ok) throw Error(value.message);
  return value;
}

async function checkPage() {
  const q = selector => document.querySelector(selector);
  const check = (condition, name) => { if (!condition) throw Error(name); };
  await document.fonts.ready;
  check(document.documentElement.scrollWidth <= innerWidth, 'overflow');
  check(document.querySelectorAll('#cenik li').length === 4 && document.querySelectorAll('dl dd').length === 3, 'rows');
  check([...document.querySelectorAll('li svg')].map(svg=>svg.childElementCount).join() === '8,11,16,10', 'lashes');
  const links = [...document.querySelectorAll('.reserve')];
  check(links.length === 2, 'booking buttons');
  for (const link of links) {
    const url = new URL(link.href);
    check(url.origin + url.pathname === 'https://wa.me/' + window.viluna.contact.whatsapp &&
      url.searchParams.get('text') === window.viluna.contact.message, 'booking target');
  }
  const orbit = q('.pupil img').getAnimations()[0];
  const timing = orbit.effect.getTiming();
  check(timing.duration === 60000 && timing.iterations === Infinity, 'orbit');
  const start = orbit.currentTime;
  for (const selector of ['#sluzby','#kontakt']) {
    q(selector).scrollIntoView({behavior:'instant'});
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    check(q('.pupil img').getAnimations()[0] === orbit && orbit.playState === 'running', 'continuity');
  }
  q('.studio').click();
  check(q('dialog').open && ['.write','.email'].every(s=>q(s).href === 'mailto:'+window.viluna.studioEmail), 'studio');
  const box = q('dialog').getBoundingClientRect();
  check(box.top>=0 && box.bottom<=innerHeight && box.left>=0 && box.right<=innerWidth, 'dialog size');
  q('.close').click();
  check(!q('dialog').open, 'close');
  check(orbit.currentTime > start, 'moving');
  await q('.lids img').decode();
  check(q('.lids img').naturalWidth === 2560, 'eyelid sprite');
  return 'PASS · ' + innerWidth + '×' + innerHeight + ' · services, booking links, studio dialog, orbit, eyelids';
}

let path;
try {
  for (let i=0;i<50;i++) {
    if (await fetch(host+'/status').then(r=>r.ok).catch(()=>false)) break;
    await sleep(100);
  }
  const session = await post('/session', {capabilities:{alwaysMatch:{
    browserName:'chrome', 'goog:chromeOptions':{args:['--headless','--disable-dev-shm-usage']}
  }}});
  path = '/session/'+session.sessionId;
  for (const [width,height] of [[360,640],[393,852],[412,915],[1440,900]]) {
    await post(path+'/goog/cdp/execute', {cmd:'Emulation.setDeviceMetricsOverride',
      params:{width,height,deviceScaleFactor:1,mobile:width<600}});
    await post(path+'/url', {url:'https://viluna.pages.dev/'});
    const result = await post(path+'/execute/sync',{script:'return ('+checkPage.toString()+')()',args:[]});
    assert.ok(result.includes(width+'×'+height), result);
    console.log(result);
  }
} finally {
  if (path) await fetch(host+path,{method:'DELETE'}).catch(()=>{});
  driver.kill();
}
