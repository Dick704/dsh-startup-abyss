// Offline contract test, using only built-in Node APIs. No live DSH profile,
// server, browser, package manager or external service is needed.
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'abyss-smoke-'));
const oldHome = process.env.DSH_HOME;
const base = '/api/dsh-abyss';
const asset = base + '/assets/abyss.html';
const home = path.join(tmp, 'settings');
const read = file => fs.readFileSync(path.join(tmp, file), 'utf8');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

async function until(test, message) {
  const end = Date.now() + 5000;
  while (!test()) {
    assert(Date.now() < end, message);
    await delay(10);
  }
}

function register(plugin) {
  const routes = new Map();
  let inject, tap, dispose;
  const server = {
    register(row) {
      routes.set(row.path, row);
      return () => routes.delete(row.path);
    },
    tapIndex(fn) { tap = fn; }
  };
  plugin.apply({
    get: k => k === 'webServer' ? server : undefined,
    on(k, fn) { if (k === 'webserver/index-inject') inject = fn; },
    effect(fn) { dispose = fn(); }
  });
  assert.equal(routes.get(base)?.kind, 'prefix');
  assert.equal(routes.get(base+'/config')?.kind, 'exact');
  const request = (url, method = 'GET') => routes.get(base).resource(
    new Request(new URL(url, 'http://fixture.invalid'), { method }));
  async function config(method = 'GET', body = '', headers = {}) {
    const req = Readable.from([typeof body === 'string' ? body : JSON.stringify(body)]);
    req.method = method;
    req.headers = { 'content-type': 'application/json; charset=utf-8', ...headers };
    const res = {};
    await routes.get(base+'/config').handler(req, {
      writeHead(status, fields) { res.status = status; res.headers = fields; },
      end(value) { if (value) res.data = JSON.parse(value); }
    });
    return res;
  }
  return {
    inject, tap, request, config,
    close() { dispose(); assert.equal(routes.size, 0); }
  };
}

async function checkConfig(config) {
  const initial = (await config()).data;
  assert.deepEqual(initial.config, {
    enabled: true, duration: 'cinematic', mode: 'session',
    sound: true, volume: 65, allowSkip: true, reducedMotion: false
  });
  assert.deepEqual(initial.defaults, initial.config);
  assert.equal((await config('HEAD')).data, undefined);
  assert.equal((await config('PUT')).status, 405);
  assert.equal((await config('POST', {}, {'content-type':'text/plain'})).status, 415);
  assert.equal((await config('POST', {}, {'sec-fetch-site':'cross-site'})).status, 403);
  assert.equal((await config('POST', {x:'x'.repeat(8193)})).status, 413);
  for (const raw of ['{', 'null', '[]']) assert.equal((await config('POST', raw)).status, 400);
  assert(!fs.existsSync(home), 'Reads or rejected requests wrote preferences');
  const patch = {mode:'daily', duration:'standard', sound:false, volume:140, enabled:false};
  await config('POST', patch);
  await config('POST', {mode:'bad', duration:'other', enabled:'yes', ignored:'field'});
  assert.deepEqual((await config()).data.config, {...initial.defaults, ...patch, volume:100});
  assert.deepEqual(fs.readdirSync(home), ['dsh-startup-abyss.json']);
  assert.deepEqual((await config('POST', {action:'reset'})).data.config, initial.defaults);
}

async function checkScene(host) {
  const {request} = host;
  for (const suffix of ['/config.bak','/assets/other.html','/assets/../index.js','/assets/%2e%2e%2fclient.js']) {
    assert.equal((await request(base+suffix)).status, 404);
  }
  assert.equal((await request(asset, 'POST')).status, 405);
  const head = await request(asset, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(head.body, null);
  const res = await request(asset+'?v=test');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/html/);
  assert.match(res.headers.get('content-security-policy'), /sandbox allow-scripts/);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const bytes = Buffer.from(await res.arrayBuffer());
  assert.equal(bytes.length, Number(head.headers.get('content-length')));
  assert.equal(bytes.toString().split('/*__ABYSS_OPTIONS__*/null').length, 2);
  const embedded = read('lib/splash.js').match(/const digest\s*=\s*['"]([a-f0-9]{64})['"]/);
  assert.equal(embedded?.[1], digest(bytes), 'Regenerate the HTML and splash script together');
  const table = [];
  host.inject(table); host.inject(table);
  assert.equal(table.length, 1);
  assert.equal(table[0].placement, 'body');
  assert.equal(table[0].kind, 'script');
  const html = host.tap('<html><body>Test</body></html>');
  assert.equal(host.tap(html), html);
  assert(html.includes(table[0].text));
  return table[0].text;
}

// Exercise the generated host, including its real digest check and message
// guards. The guest document itself is rendered in the Playwright tests.
function renderer(script, host) {
  let frame, tamper = false;
  const events = {};
  const el = () => ({
    style: {}, classList: {add(){},remove(){}}, firstElementChild:{style:{}},
    append(){}, prepend(){}, remove(){}, addEventListener(){}, setAttribute(){},
    contains:()=>false, focus(){}, attachShadow:el, getElementById:el, querySelectorAll:()=>[]
  });
  const app = el();
  const document = {
    head: el(), body: el(), documentElement: el(), querySelector:()=>null,
    getElementById:id=>id==='root'?app:null,
    createElement(tag) {
      if (tag === 'iframe') return frame = {...el(),contentWindow:el()};
      return el();
    }
  };
  const window = {addEventListener:(type,fn)=>{events[type]=fn;}};
  const requests = [];
  vm.runInNewContext(script, {
    window, document, crypto:webcrypto, TextDecoder, AbortController,
    setTimeout:(fn,ms)=>setTimeout(fn,ms).unref(), clearTimeout,
    sessionStorage:{getItem:()=>null,setItem(){}},
    fetch(url) {
      requests.push(url);
      return tamper ? new Response('modified') : host.request(url);
    }
  });
  const api = window.__DSH_ABYSS_API__;
  async function ready() {
    await until(()=>frame?.srcdoc, 'Host did not attach the verified guest');
    assert.equal(app.inert, true);
    const options = JSON.parse(frame.srcdoc.match(/const nativeBoot=(\{[^\n]+\});/)[1]);
    const send = data=>events.message({source:frame.contentWindow,data:{id:options.id,...data}});
    send({event:'ready',id:'stale'});
    assert.equal(api.state().playing,false);
    send({event:'ready'});
    assert.equal(api.state().playing,true);
    return {options,send};
  }
  return {api, requests, ready, app, corrupt(){tamper=true;}};
}

// Minimal hooks and slot adapter for the settings panel. All submissions use
// the same exact route that desktop DSH registers.
async function settings(host, api) {
  let i, Panel, effect, factory;
  const values = [];
  const React = {
    useState(initial) {
      const n = i++;
      if (n === values.length) values.push(initial);
      return [values[n], f=>{values[n]=typeof f==='function'?f(values[n]):f;}];
    },
    useEffect(fn) { if (!effect) effect=fn(); },
    createElement(tag,props,...children) {
      return typeof tag==='function'?tag(props):{tag,...props,children:children.flat()};
    }
  };
  vm.runInNewContext(read('lib/client.js'), {
    AbortController,
    window:{__DSH_ABYSS_API__:api,__ModuleLoader__:{load(m){
      assert.equal(m.id,'dsh-startup-abyss');factory=m.factory;
    }}},
    async fetch(url,options) {
      assert.equal(url,base+'/config');
      const r=await host.config(options.method,options.body,options.headers);
      return {ok:r.status===200,json:async()=>r.data};
    }
  });
  factory(k=>{assert.equal(k,'react');return React;}).apply({
    effect:fn=>fn(),
    slots:{inject:(name,fn)=>fn(),register(row,component){
      assert.equal(row.name,'settings.section');assert.equal(row.id,'abyss');Panel=component;
    }}
  });
  function find(key,value) {
    const nodes=[];
    function collect(n) { if(n?.tag){nodes.push(n);n.children.forEach(collect);} }
    i=0;collect(Panel());
    return nodes.find(n=>n[key]===value);
  }
  const action=id=>find('data-abyss-action',id);
  await until(()=>action('save'),'Settings did not load');
  assert(action('save').disabled);
  find('data-value','daily').onClick();
  find('data-value','standard').onClick();
  find('type','range').onChange({target:{value:'17'}});
  assert(action('replay').disabled);
  await action('save').onClick();
  assert.equal(api.state().volume,.17);
  assert.equal((await host.config()).data.config.mode,'daily');
  action('defaults').onClick(); action('discard').onClick();
  assert.equal(find('type','range').value,17);
  action('replay').onClick();
  return {action,find,effect};
}

async function checkPlayback(host, script) {
  const page = renderer(script,host);
  const {api,app} = page;
  const first = await page.ready();
  assert.equal(first.options.duration,'cinematic');
  assert.equal(api.replay(),false);
  assert(api.skip());assert.equal(app.inert,false);
  const {action,find,effect} = await settings(host,api);
  const standard = await page.ready();
  assert.equal(standard.options.duration,'standard');
  standard.send({event:'state',phase:'console',saved:{part:5,passed:[true,false,true]}});
  assert(api.skip());
  action('review').onClick();
  const review = await page.ready();
  assert(review.options.review);
  assert.equal(review.options.saved.part,5);
  assert.deepEqual(review.options.saved.passed,[true,false,true]);
  assert(api.skip());
  find('data-value','instant').onClick();
  assert(find('type','range').disabled);
  await action('save').onClick();
  const count=page.requests.length;
  assert(api.replay({reducedMotion:true}));
  assert.equal(api.state().phase,'instant');
  assert.equal(page.requests.length,count,'Instant mode loaded the WebGL guest');
  assert(api.skip());
  action('defaults').onClick();await action('save').onClick();
  effect();
  page.corrupt();
  assert(api.replay());
  await until(()=>api.state().finished,'Digest mismatch left the workspace blocked');
  assert.equal(api.state().error,'digest');
  assert.equal(app.inert,false);
  assert.equal(api.state().hasRoot,false);
}

try {
  process.env.DSH_HOME=home;
  fs.copyFileSync(path.join(root,'package.json'),path.join(tmp,'package.json'));
  fs.cpSync(path.join(root,'lib'),path.join(tmp,'lib'),{recursive:true});
  const plugin=await import(pathToFileURL(path.join(tmp,'lib/index.js')).href);
  assert.equal(plugin.name,'dsh-startup-abyss');
  assert.doesNotThrow(()=>plugin.apply({get(){}}));
  const host=register(plugin);
  await checkConfig(host.config);
  const script=await checkScene(host);
  await checkPlayback(host,script);
  fs.unlinkSync(path.join(tmp,'lib/assets/abyss.html'));
  assert.equal((await host.request(asset)).status,404);
  fs.unlinkSync(path.join(tmp,'lib/splash.js'));
  const empty=[];
  host.inject(empty);
  assert.equal(empty.length,0);
  assert.equal(host.tap('<body>ok</body>'),'<body>ok</body>');
  host.close();
  console.log('PASS Abyss · routes, config, injection, digest, settings, replay, review and fallback');
} finally {
  if (oldHome===undefined) delete process.env.DSH_HOME;
  else process.env.DSH_HOME=oldHome;
  fs.rmSync(tmp,{recursive:true,force:true});
}
