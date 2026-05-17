import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';

function httpJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (err) { reject(err); }
      });
    }).on('error', reject);
  });
}

function wsFrame(text) {
  const payload = Buffer.from(text);
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[1] = 0x80 | len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  header[0] = 0x81;
  const mask = crypto.randomBytes(4);
  const masked = Buffer.alloc(payload.length);
  for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i % 4];
  return Buffer.concat([header, mask, masked]);
}

function parseFrames(buffer) {
  const messages = [];
  let offset = 0;
  while (buffer.length - offset >= 2) {
    const first = buffer[offset];
    const second = buffer[offset + 1];
    let len = second & 0x7f;
    let pos = offset + 2;
    if (len === 126) {
      if (buffer.length - pos < 2) break;
      len = buffer.readUInt16BE(pos);
      pos += 2;
    } else if (len === 127) {
      if (buffer.length - pos < 8) break;
      len = Number(buffer.readBigUInt64BE(pos));
      pos += 8;
    }
    const masked = Boolean(second & 0x80);
    let mask;
    if (masked) {
      if (buffer.length - pos < 4) break;
      mask = buffer.subarray(pos, pos + 4);
      pos += 4;
    }
    if (buffer.length - pos < len) break;
    const payload = Buffer.from(buffer.subarray(pos, pos + len));
    if (masked) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % 4];
    if ((first & 0x0f) === 1) messages.push(payload.toString('utf8'));
    offset = pos + len;
  }
  return { messages, rest: buffer.subarray(offset) };
}

class Cdp {
  constructor(wsUrl) {
    const u = new URL(wsUrl);
    this.host = u.hostname;
    this.port = Number(u.port);
    this.path = u.pathname + u.search;
    this.id = 0;
    this.pending = new Map();
    this.buffer = Buffer.alloc(0);
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.socket = net.connect(this.port, this.host, () => {
        const key = crypto.randomBytes(16).toString('base64');
        this.socket.write([
          `GET ${this.path} HTTP/1.1`,
          `Host: ${this.host}:${this.port}`,
          'Upgrade: websocket',
          'Connection: Upgrade',
          `Sec-WebSocket-Key: ${key}`,
          'Sec-WebSocket-Version: 13',
          '',
          ''
        ].join('\r\n'));
      });
      let handshake = Buffer.alloc(0);
      const onHandshake = chunk => {
        handshake = Buffer.concat([handshake, chunk]);
        const marker = handshake.indexOf('\r\n\r\n');
        if (marker === -1) return;
        const head = handshake.subarray(0, marker).toString('utf8');
        if (!head.includes(' 101 ')) {
          reject(new Error(`WebSocket handshake failed: ${head}`));
          return;
        }
        this.socket.off('data', onHandshake);
        const rest = handshake.subarray(marker + 4);
        this.socket.on('data', c => this.onData(c));
        if (rest.length) this.onData(rest);
        resolve();
      };
      this.socket.on('data', onHandshake);
      this.socket.on('error', reject);
    });
  }

  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    const parsed = parseFrames(this.buffer);
    this.buffer = parsed.rest;
    for (const msg of parsed.messages) {
      const data = JSON.parse(msg);
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    }
  }

  send(method, params = {}, timeoutMs = 30000) {
    const id = ++this.id;
    const msg = JSON.stringify({ id, method, params });
    this.socket.write(wsFrame(msg));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`Timeout waiting for ${method}`));
        }
      }, timeoutMs);
    });
  }

  close() {
    this.socket.end();
  }
}

async function cdpForFirstPage() {
  const tabs = await httpJson('http://127.0.0.1:9222/json');
  const target = tabs.find(t => t.type === 'page' && t.url.startsWith('http')) || tabs.find(t => t.type === 'page') || tabs[0];
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  return cdp;
}

async function waitFor(cdp, expression, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const result = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (result.result?.value) return true;
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

async function main() {
  const cmd = process.argv[2] || 'status';
  if (cmd === 'status') {
    const version = await httpJson('http://127.0.0.1:9222/json/version');
    const tabs = await httpJson('http://127.0.0.1:9222/json');
    console.log(JSON.stringify({ version, tabs: tabs.map(t => ({ id: t.id, title: t.title, url: t.url, type: t.type })) }, null, 2));
    return;
  }

  if (cmd === 'eval') {
    const expression = process.argv.slice(3).join(' ');
    const tabs = await httpJson('http://127.0.0.1:9222/json');
    const target = tabs.find(t => t.type === 'page') || tabs[0];
    const cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Runtime.enable');
    const result = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    cdp.close();
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (cmd === 'eval-file') {
    const file = process.argv[3];
    const out = process.argv[4];
    const expression = await fs.readFile(file, 'utf8');
    const tabs = await httpJson('http://127.0.0.1:9222/json');
    const target = tabs.find(t => t.type === 'page' && t.url.startsWith('http')) || tabs.find(t => t.type === 'page') || tabs[0];
    const cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Runtime.enable');
    const result = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    cdp.close();
    const value = result.result?.value ?? JSON.stringify(result, null, 2);
    if (out) await fs.writeFile(out, String(value), 'utf8');
    else console.log(value);
    return;
  }

  if (cmd === 'goto') {
    const url = process.argv[3];
    const tabs = await httpJson('http://127.0.0.1:9222/json');
    const target = tabs.find(t => t.type === 'page') || tabs[0];
    const cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 5000));
    const result = await cdp.send('Runtime.evaluate', {
      expression: 'JSON.stringify({url: location.href, title: document.title, text: document.body?.innerText?.slice(0,2000)})',
      returnByValue: true
    });
    cdp.close();
    console.log(result.result.value);
    return;
  }

  if (cmd === 'recent-videos') {
    const channelsFile = process.argv[3];
    const out = process.argv[4];
    const channels = JSON.parse(await fs.readFile(channelsFile, 'utf8'));
    const cdp = await cdpForFirstPage();
    const results = [];
    for (const channel of channels) {
      const url = `${channel.href.replace(/\/$/, '')}/videos`;
      await cdp.send('Page.navigate', { url });
      await waitFor(cdp, 'document.querySelectorAll("a#video-title-link, a#video-title, ytd-rich-grid-media a[href*=watch]").length > 0 || document.body.innerText.includes("Sign in")', 25000);
      await cdp.send('Runtime.evaluate', {
        expression: '(async()=>{for(let i=0;i<4;i++){window.scrollBy(0,900); await new Promise(r=>setTimeout(r,500));}})()',
        awaitPromise: true,
        returnByValue: true
      });
      const extraction = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify((() => {
          const videos = [];
          const nodes = [...document.querySelectorAll('ytd-rich-grid-media, ytd-grid-video-renderer, ytd-video-renderer')];
          for (const node of nodes.slice(0, 24)) {
            const a = node.querySelector('a#video-title-link, a#video-title, a[href*="/watch"]');
            if (!a) continue;
            const title = (a.getAttribute('title') || a.textContent || '').replace(/\\s+/g,' ').trim();
            const href = a.href ? a.href.split('&list=')[0] : '';
            const meta = [...node.querySelectorAll('#metadata-line span, .inline-metadata-item, span')].map(x => (x.textContent || '').replace(/\\s+/g,' ').trim()).filter(Boolean);
            const text = (node.innerText || '').replace(/\\s+/g,' ').trim();
            const published = meta.find(x => /ago|Streamed|Premiered|minutes?|hours?|days?|weeks?|months?|years?|秒前|分钟前|小时前|天前|周前|个月前|年前|昨天|今日|今天/i.test(x)) || '';
            if (title && href && href.includes('/watch')) videos.push({ title, href, published, meta, text });
          }
          return { pageUrl: location.href, pageTitle: document.title, videos };
        })())`,
        returnByValue: true
      });
      const parsed = JSON.parse(extraction.result.value);
      results.push({ channel, ...parsed });
      await new Promise(r => setTimeout(r, 700));
    }
    cdp.close();
    const json = JSON.stringify(results, null, 2);
    if (out) await fs.writeFile(out, json, 'utf8');
    else console.log(json);
    return;
  }

  if (cmd === 'gemini-prompt') {
    const promptFile = process.argv[3];
    const out = process.argv[4];
    const prompt = await fs.readFile(promptFile, 'utf8');
    const cdp = await cdpForFirstPage();
    await cdp.send('Page.navigate', { url: `https://gemini.google.com/app?run=${Date.now()}` });
    await waitFor(cdp, 'document.querySelector("[contenteditable=true], textarea") && document.body.innerText.length > 10', 60000);
    await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const editable = document.querySelector('[contenteditable="true"], rich-textarea [contenteditable="true"], textarea');
        if (!editable) return JSON.stringify({ ok: false, reason: 'no editable', text: document.body.innerText.slice(0,1000) });
        editable.focus();
        if (editable.tagName === 'TEXTAREA') {
          editable.value = '';
          editable.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        } else {
          editable.textContent = '';
          editable.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        }
        return JSON.stringify({ ok: true });
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    await cdp.send('Input.insertText', { text: prompt }, 60000);
    await new Promise(r => setTimeout(r, 1000));
    let clicked;
    for (let attempt = 0; attempt < 5; attempt++) {
      clicked = await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const buttons = [...document.querySelectorAll('button, [role="button"]')];
        const send = buttons.find(b => {
          const label = b.getAttribute('aria-label') || b.getAttribute('data-test-id') || b.textContent || '';
          return /send|submit|发送|提交/i.test(label);
        }) || document.querySelector('button[aria-label*="Send"], button[aria-label*="send"]');
        if (!send || send.disabled || send.getAttribute('aria-disabled') === 'true') {
          return JSON.stringify({ ok: false, reason: 'no enabled send button', text: document.body.innerText.slice(0,1000), buttons: buttons.slice(-12).map(b => ({ label: b.getAttribute('aria-label'), text: b.textContent, disabled: b.disabled })) });
        }
        send.click();
        await wait(500);
        return JSON.stringify({ ok: true });
      })()`,
      awaitPromise: true,
      returnByValue: true
      });
      if (JSON.parse(clicked.result.value).ok) break;
      await new Promise(r => setTimeout(r, 1500));
    }
    if (!JSON.parse(clicked.result.value).ok) {
      if (out) await fs.writeFile(out + '.failed.json', clicked.result.value, 'utf8');
      throw new Error(clicked.result.value);
    }
    let finalText = '';
    let stable = 0;
    for (let i = 0; i < 240; i++) {
      await new Promise(r => setTimeout(r, 1000));
      const poll = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify((() => {
          const busy = Boolean([...document.querySelectorAll('button, [role="button"]')]
            .find(x => /Stop generating|停止生成/i.test(x.textContent || x.getAttribute('aria-label') || '')));
          const candidates = [
            ...document.querySelectorAll('message-content, model-response, response-content, .markdown, [data-response-index], [class*="response"]')
          ];
          const texts = candidates
            .map(x => (x.innerText || x.textContent || '').trim())
            .filter(t => t.length > 300 && !t.includes('You said'));
          const text = texts.at(-1) || document.body.innerText.slice(-12000);
          return { text, busy };
        })())`,
        returnByValue: true
      });
      const parsed = JSON.parse(poll.result.value);
      if (parsed.text === finalText) stable++;
      else stable = 0;
      finalText = parsed.text;
      if (stable >= 10 && !parsed.busy && finalText.length > prompt.length + 500) break;
    }
    cdp.close();
    const value = JSON.stringify({ ok: true, text: finalText }, null, 2);
    if (out) await fs.writeFile(out, String(value), 'utf8');
    else console.log(value);
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main().catch(err => {
  console.error(err.stack || err.message);
  process.exit(1);
});
