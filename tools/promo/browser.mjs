// A small driver for the Edge or Chrome that is already installed.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const program = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Everything visible is loaded, decoded and has come to rest.
const settled = `(async () => {
  const docs = () => [document, ...[...document.querySelectorAll('iframe')].map((f) => f.contentDocument)];
  const until = Date.now() + 15000;
  const visible = (i) => { const r = i.getBoundingClientRect(), w = i.ownerDocument.defaultView; return r.width && r.bottom > 0 && r.top < w.innerHeight && r.right > 0 && r.left < w.innerWidth; };
  const ready = () => docs().every((d) => d?.readyState === 'complete' && d.body && [...d.images].filter(visible).every((i) => i.complete && i.naturalWidth) && !d.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime !== Infinity));
  let calm = 0;
  while (Date.now() < until && calm < 5) { calm = ready() ? calm + 1 : 0; await new Promise((r) => setTimeout(r, 150)); }
  for (const d of docs()) { await d.fonts.ready; await Promise.all([...d.images].filter(visible).map((i) => i.decode().catch(() => {}))); }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return calm >= 5;
})()`;

export async function openBrowser() {
  if (!program) throw new Error('No Edge or Chrome found');
  const dir = mkdtempSync(join(tmpdir(), 'promo-'));
  const child = spawn(program, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 60 && !port; i++) {
    await pause(200);
    const file = join(dir, 'DevToolsActivePort');
    if (existsSync(file)) port = readFileSync(file, 'utf8').split('\n')[0];
  }
  if (!port) throw new Error('The browser did not start');
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
  let id = 0;
  const waiting = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, no) => {
      waiting.set(++id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });

  return {
    /** A PNG of the address, taken once nothing moves or loads any more. */
    async shot(url, width, height) {
      const { browserContextId } = await send('Target.createBrowserContext');
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, width, height });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
      await send('Page.navigate', { url }, sessionId);
      await pause(2200);
      const { result } = await send('Runtime.evaluate', { expression: settled, awaitPromise: true, returnByValue: true }, sessionId);
      if (result.value !== true) throw new Error(`Never came to rest: ${url}`);
      const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
      await send('Target.disposeBrowserContext', { browserContextId });
      return Buffer.from(data, 'base64');
    },
    async close() {
      await send('Browser.close').catch(() => {});
      ws.close();
      if (child.exitCode === null) await Promise.race([new Promise((r) => child.once('exit', r)), pause(4000)]);
      try {
        rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      } catch {
        // The browser may still hold a file in its temporary profile.
      }
    },
  };
}
