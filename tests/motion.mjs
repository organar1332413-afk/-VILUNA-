import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const script = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const listeners = {};
const animations = [];
const timers = new Map();
let number = 0;
const lids = {
  hasAttribute() { return !!this.src; },
  dataset: {src:'lids.webp'},
  decode() { return Promise.resolve(); },
  animate(frames, duration) {
    const animation = {frames,duration,cancel() {this.stopped=true;}};
    animations.push(animation);
    return animation;
  }
};
const limited = {matches:false,addEventListener(key,fn) {listeners[key]=fn;}};
const document = {hidden:false,addEventListener(key,fn) {listeners[key]=fn;}};
const env = {document, limited, $:()=>lids, setTimeout(fn,delay) {
  timers.set(++number,{fn,delay});
  return number;
},clearTimeout(n) {timers.delete(n);}};
runInNewContext(script.slice(script.indexOf('const lids =')),env);
await new Promise(resolve=>setImmediate(resolve));
for(let i=0;i<100;i++){
  assert.equal(timers.size,1);
  const [[id,{fn,delay}]] = timers;
  assert.ok(i ? delay>=8000 && delay<=12000 : delay>=5000 && delay<=7000);
  timers.delete(id);
  fn();
}
assert.equal(animations.length,100);
const {frames,duration}=animations[0];
assert.equal(duration,290);
assert.equal(frames[0].opacity,0);
assert.equal(frames.at(-1).opacity,0);
assert.equal(new Set(frames.filter(f=>f.opacity).map(f=>f.transform)).size,12);
assert.equal(frames[12].offset*duration,100);
assert.equal(frames[13].offset*duration,140);
assert.ok(frames.every((f,i)=>!i||f.offset>frames[i-1].offset));
document.hidden=true;
listeners.visibilitychange();
assert.equal(timers.size,0);
assert.ok(animations.at(-1).stopped);
document.hidden=false;
listeners.visibilitychange();
assert.equal(timers.size,1);
limited.matches=true;
listeners.change();
assert.equal(timers.size,0);
console.log('PASS · 100 blink intervals, 12 poses, 100/40/150 ms, visibility, reduced motion');
