const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

test('music starts at 3%, reports actual playback, and adjusts from the slider', () => {
  class Node extends EventTarget {
    attributes = new Map();
    setAttribute(k, v){ this.attributes.set(k, v); }
    toggleAttribute(k, on){ if(on) this.attributes.set(k, ''); else this.attributes.delete(k); }
    fire(name){ this.dispatchEvent(new Event(name)); }
  }
  const [audio, control, toggle, slider, status, level] = Array.from({length:6}, () => new Node());
  Object.assign(slider, {value:'3'});
  audio.paused = true;
  audio.play = () => { audio.paused = false; audio.fire('play'); return Promise.resolve(); };
  audio.pause = () => { audio.paused = true; audio.fire('pause'); };
  const ids = ['entry-music','music-control','music-toggle','music-volume','music-status','music-level'];
  const nodes = Object.fromEntries(ids.map((id,i) => ['#'+id,[audio,control,toggle,slider,status,level][i]]));
  const source = readFileSync(join(__dirname,'../assets/site.js'),'utf8');
  vm.runInNewContext(source.slice(source.indexOf('function initMusic'),source.indexOf('// Enable the modal'))+'\ninitMusic()();',{document:{querySelector:id=>nodes[id]}});
  assert.equal(audio.volume, .03);
  assert.equal(level.value, '3%');
  assert.equal(status.textContent, 'Loading');
  audio.fire('playing');
  assert.equal(status.textContent, 'Playing');
  slider.value = '42'; slider.fire('input');
  assert.equal(audio.volume, .42);
  assert.equal(level.value, '42%');
  toggle.fire('click');
  assert.equal(status.textContent, 'Paused');
});
