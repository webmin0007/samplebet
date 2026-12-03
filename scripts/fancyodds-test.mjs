import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvLocal() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const envPath = path.resolve(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return out;
}

const fileEnv = loadEnvLocal();
const BASE_URL =
  process.env.SPORTS_FEED_WS_URL ||
  fileEnv.SPORTS_FEED_WS_URL ||
  'https://api-sandbox.fancyodds.live';
const API_KEY = process.env.SPORTS_FEED_API_KEY || fileEnv.SPORTS_FEED_API_KEY || '';

if (!API_KEY) {
  console.error('Missing SPORTS_FEED_API_KEY in environment or .env.local');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ipv4Get(reqPath) {
  const url = new URL(reqPath, BASE_URL);
  const transport = url.protocol === 'http:' ? http : https;
  return new Promise((resolve) => {
    const started = Date.now();
    const req = transport.request(
      url,
      {
        method: 'GET',
        family: 4,
        headers: {
          Accept: 'application/json',
          'X-API-Key': API_KEY,
        },
        timeout: 10000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {}
          resolve({ status: res.statusCode ?? 0, ms: Date.now() - started, text, json });
        });
      }
    );
    req.on('error', (err) => resolve({ status: 0, ms: Date.now() - started, error: err.message, text: '' }));
    req.end();
  });
}

function testSse(reqPath, durationMs = 5000) {
  const url = new URL(reqPath, BASE_URL);
  const transport = url.protocol === 'http:' ? http : https;
  return new Promise((resolve) => {
    const events = [];
    let status = 0;
    let body = '';
    const req = transport.request(
      url,
      {
        method: 'GET',
        family: 4,
        headers: {
          Accept: 'text/event-stream',
          'X-API-Key': API_KEY,
        },
      },
      (res) => {
        status = res.statusCode ?? 0;
        if (status !== 200) {
          res.on('data', (c) => (body += c.toString('utf8')));
          res.on('end', () => resolve({ status, events, body }));
          return;
        }
        let buf = '';
        res.on('data', (chunk) => {
          buf += chunk.toString('utf8');
          const frames = buf.split(/\r?\n\r?\n/);
          buf = frames.pop() ?? '';
          for (const frame of frames) {
            const evLine = frame.split(/\r?\n/).find((l) => l.startsWith('event:'));
            if (evLine) events.push(evLine.slice(6).trim());
          }
        });
        setTimeout(() => {
          req.destroy();
          resolve({ status, events, body });
        }, durationMs);
      }
    );
    req.on('error', (err) => resolve({ status, events, error: err.message, body }));
    req.end();
  });
}

async function main() {
  const me = await ipv4Get('/v1/me');
  console.log('/v1/me =>', me.status, me.json || me.text);
  const maxEvents = me.json?.limits?.maxEventsPerStream ?? 5;
  await sleep(600);

  const sports = await ipv4Get('/v1/sports');
  console.log('/v1/sports =>', sports.status, sports.json || sports.text);
  await sleep(600);

  const eventsRes = await ipv4Get('/v1/events');
  const events = eventsRes.json?.events || [];
  console.log('/v1/events =>', eventsRes.status, `count=${events.length}`);
  await sleep(600);

  const inplay = events.filter((e) => e.inplay || e.state === 'inplay');
  const sampleIds = (inplay.length ? inplay : events)
    .slice(0, maxEvents > 0 ? Math.min(2, maxEvents) : 2)
    .map((e) => e.id);

  if (sampleIds.length > 0) {
    const odds = await ipv4Get(`/v1/odds?events=${encodeURIComponent(sampleIds.join(','))}`);
    console.log('/v1/odds =>', odds.status, `events=${odds.json?.events?.length ?? 0}`);
    await sleep(600);

    const detail = await ipv4Get(`/v1/events/${encodeURIComponent(sampleIds[0])}`);
    console.log(`/v1/events/${sampleIds[0]} =>`, detail.status, `markets=${detail.json?.markets?.length ?? 0}`);
    await sleep(600);

    const sseQuery = maxEvents === 0 ? 'all' : sampleIds.join(',');
    const sse = await testSse(`/v1/stream?events=${encodeURIComponent(sseQuery)}`);
    console.log(`/v1/stream?events=${sseQuery} =>`, sse.status, sse.events.length ? sse.events : sse.body);
  }
}

void main();
