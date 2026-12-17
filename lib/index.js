// DSH startup integration adapted from QIFANAI under MIT. See LICENSE.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

export const name = 'dsh-startup-abyss';
export const inject = ['webServer'];

const BASE = '/api/dsh-abyss';
const VERSION = '1.0.0';
const HTML = fileURLToPath(new URL('./assets/abyss.html', import.meta.url));
const BOOT = fileURLToPath(new URL('./splash.js', import.meta.url));
const DEFAULTS = Object.freeze({
  enabled: true, duration: 'cinematic', mode: 'session',
  sound: true, volume: 65, allowSkip: true, reducedMotion: false
});

function normalize(input, current = DEFAULTS) {
  const config = { ...current };
  for (const key of ['enabled', 'sound', 'allowSkip', 'reducedMotion']) {
    if (typeof input?.[key] === 'boolean') config[key] = input[key];
  }
  if (['cinematic', 'standard', 'instant'].includes(input?.duration)) config.duration = input.duration;
  if (['session', 'daily', 'always'].includes(input?.mode)) config.mode = input.mode;
  if (Number.isFinite(input?.volume)) config.volume = Math.max(0, Math.min(100, Math.round(input.volume)));
  return config;
}

function preferences() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  const file = path.join(home, name + '.json');
  function read() {
    try {
      return normalize(JSON.parse(fs.readFileSync(file, 'utf8')));
    } catch {
      return { ...DEFAULTS };
    }
  }
  function write(config) {
    fs.mkdirSync(home, { recursive: true, mode: 0o700 });
    const tmp = file + '.' + randomUUID() + '.tmp';
    try {
      fs.writeFileSync(tmp, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
      fs.renameSync(tmp, file);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }
  return { read, write };
}

// The exact route uses Node request/response objects. Only JSON POST can
// change preferences. Never forward paths, user data or host diagnostics.
function configHandler(store) {
  return async function handle(req, res) {
    const method = req.method || 'GET';
    function send(status, data, extra = {}) {
      const body = JSON.stringify(data);
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'content-length': String(Buffer.byteLength(body)),
        'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra
      });
      res.end(method === 'HEAD' ? undefined : body);
    }
    const ok = config => send(200, { ok: true, version: VERSION, config, defaults: DEFAULTS });
    const fail = (code, error, headers) => send(code, { ok: false, error }, headers);
    if (method === 'GET' || method === 'HEAD') return ok(store.read());
    if (method !== 'POST') return fail(405, 'Method not allowed', { allow: 'GET, HEAD, POST' });
    if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403, 'Cross-site write denied');
    const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return fail(415, 'Expected application/json');
    const chunks = [];
    let length = 0;
    let patch;
    try {
      for await (const chunk of req) {
        const bytes = Buffer.from(chunk);
        length += bytes.length;
        if (length > 8192) return fail(413, 'Request too large');
        chunks.push(bytes);
      }
      patch = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return fail(400, 'Expected an object');
    } catch {
      return fail(400, 'Invalid JSON');
    }
    const next = patch.action === 'reset' ? DEFAULTS : normalize(patch, store.read());
    try {
      store.write(next);
    } catch {
      return fail(500, 'Could not save preferences');
    }
    return ok(next);
  };
}

// Prefix resources instead use the Fetch contract. Serve just the generated
// document. Query strings can carry its digest, never a filesystem path.
function resource(request) {
  const method = request.method || 'GET';
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname !== BASE + '/assets/abyss.html') return new Response(null, { status: 404 });
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  try {
    const info = fs.statSync(HTML);
    if (!info.isFile() || !info.size) return new Response(null, { status: 404 });
    const body = method === 'HEAD' ? null : Readable.toWeb(fs.createReadStream(HTML));
    return new Response(body, { headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-length': String(info.size),
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "sandbox allow-scripts; default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob:; base-uri 'none'; form-action 'none'"
    } });
  } catch {
    return new Response(null, { status: 404 });
  }
}

export function apply(ctx) {
  const server = ctx.get('webServer');
  if (!server?.register) return;
  const store = preferences();
  const disposers = [];
  function script() {
    let js;
    try {
      js = fs.readFileSync(BOOT, 'utf8');
    } catch {
      return '';
    }
    if (!js.trim()) return '';
    const config = { ...store.read(), base: BASE, version: VERSION };
    return 'window.__DSH_ABYSS_CONFIG__=' + JSON.stringify(config).replace(/</g, '\\u003c') +
      ';\n' + js.replace(/<\/script/gi, '<\\/script') + '\n';
  }
  function dispose() {
    for (const remove of disposers.splice(0).reverse()) {
      try { if (typeof remove === 'function') remove(); } catch { /* Host already disposed. */ }
    }
  }
  try {
    disposers.push(server.register({ kind: 'exact', path: BASE + '/config', handler: configHandler(store) }));
    disposers.push(server.register({ kind: 'prefix', path: BASE, resource }));
    // Desktop boot payload and server-rendered HTML use separate hooks.
    if (typeof ctx.on === 'function') {
      disposers.push(ctx.on('webserver/index-inject', table => {
        const text = script();
        if (text && Array.isArray(table) && !table.some(row => row?.text?.startsWith('window.__DSH_ABYSS_CONFIG__='))) {
          table.push({ kind: 'script', placement: 'body', text });
        }
      }));
    }
    if (typeof server.tapIndex === 'function') {
      disposers.push(server.tapIndex(html => {
        if (typeof html !== 'string' || html.includes('window.__DSH_ABYSS_CONFIG__=')) return html;
        const text = script();
        if (!text) return html;
        const tag = '<script id="dsh-abyss-inline">' + text + '</script>';
        return /<\/body\s*>/i.test(html) ? html.replace(/<\/body\s*>/i, end => tag + end) : html + tag;
      }));
    }
    ctx.effect?.(() => dispose);
  } catch {
    dispose();
    ctx.logger?.warn?.('Abyss startup unavailable. Continuing without animation.');
  }
}
