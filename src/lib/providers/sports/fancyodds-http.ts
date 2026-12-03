import http from 'node:http';
import https from 'node:https';
import zlib from 'node:zlib';

export interface HttpJsonResult<T = unknown> {
  status: number;
  data: T | null;
  etag?: string;
  retryAfterMs?: number;
  notModified: boolean;
  errorBody?: string;
}

export interface SseFrame {
  id?: string;
  event: string;
  data: string;
}

export interface SseConnectionHandle {
  close: () => void;
}

/**
 * Simple queue pacer so upstream REST calls respect Fancy Odds `ratePerSec` limits.
 */
export class RequestPacer {
  private chain: Promise<void> = Promise.resolve();
  private lastStart = 0;

  constructor(private minSpacingMs = 550) {}

  setMinSpacing(ms: number) {
    if (Number.isFinite(ms) && ms > 0) {
      this.minSpacingMs = ms;
    }
  }

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    const task = this.chain.then(async () => {
      const waitMs = this.minSpacingMs - (Date.now() - this.lastStart);
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      this.lastStart = Date.now();
      return fn();
    });
    // Keep the queue alive even if one request rejects
    this.chain = task.then(
      () => undefined,
      () => undefined
    );
    return task;
  }
}

function decodeBody(buf: Buffer, encoding?: string): Buffer {
  const enc = (encoding || '').toLowerCase();
  try {
    if (enc === 'gzip') return zlib.gunzipSync(buf);
    if (enc === 'deflate') return zlib.inflateSync(buf);
    if (enc === 'br') return zlib.brotliDecompressSync(buf);
  } catch {
    return buf;
  }
  return buf;
}

function parseRetryAfter(headerVal: string | string[] | undefined): number | undefined {
  if (!headerVal) return undefined;
  const raw = Array.isArray(headerVal) ? headerVal[0] : headerVal;
  const secs = Number(raw);
  if (Number.isFinite(secs) && secs >= 0) return secs * 1000;
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs)) return Math.max(0, dateMs - Date.now());
  return undefined;
}

/**
 * Perform an IPv4-pinned (`family: 4`) HTTPS/HTTP GET request to Fancy Odds API.
 * Windows dual-stack Node `fetch()` defaults to IPv6, which fails allowlist checks when only IPv4 is whitelisted.
 */
export function fetchJsonIPv4<T = unknown>(
  baseUrl: string,
  pathAndQuery: string,
  apiKey: string,
  options?: { etag?: string; timeoutMs?: number }
): Promise<HttpJsonResult<T>> {
  const url = new URL(pathAndQuery, baseUrl);
  const transport = url.protocol === 'http:' ? http : https;
  const timeoutMs = options?.timeoutMs ?? 12_000;

  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'X-API-Key': apiKey,
    };
    if (options?.etag) {
      headers['If-None-Match'] = options.etag;
    }

    const req = transport.request(
      url,
      {
        method: 'GET',
        family: 4,
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const status = res.statusCode ?? 0;
          const etagHeader = res.headers.etag;
          const etag = Array.isArray(etagHeader) ? etagHeader[0] : etagHeader;
          const retryAfterMs = parseRetryAfter(res.headers['retry-after']);

          if (status === 304) {
            resolve({ status, data: null, etag, retryAfterMs, notModified: true });
            return;
          }

          const rawBuf = Buffer.concat(chunks);
          const decoded = decodeBody(rawBuf, res.headers['content-encoding'] as string | undefined);
          const text = decoded.toString('utf8');

          if (status >= 200 && status < 300) {
            try {
              const data = text ? (JSON.parse(text) as T) : null;
              resolve({ status, data, etag, retryAfterMs, notModified: false });
            } catch (parseErr) {
              reject(new Error(`Invalid JSON from ${pathAndQuery}: ${(parseErr as Error).message}`));
            }
            return;
          }

          resolve({
            status,
            data: null,
            etag,
            retryAfterMs,
            notModified: false,
            errorBody: text.slice(0, 300),
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`Timeout after ${timeoutMs}ms for ${pathAndQuery}`));
    });
    req.on('error', (err) => reject(err));
    req.end();
  });
}

export interface OpenSseOptions {
  baseUrl: string;
  pathAndQuery: string;
  apiKey: string;
  lastEventId?: string;
  onOpen?: () => void;
  onFrame: (frame: SseFrame) => void;
  onHeartbeat?: () => void;
  onHttpError?: (status: number, body: string, retryAfterMs?: number) => void;
  onError?: (err: Error) => void;
  onClose?: () => void;
}

/**
 * Open an IPv4-pinned Server-Sent Events (SSE) stream using native `node:https`/`node:http`.
 */
export function openFancyOddsSseStream(opts: OpenSseOptions): SseConnectionHandle {
  const url = new URL(opts.pathAndQuery, opts.baseUrl);
  const transport = url.protocol === 'http:' ? http : https;
  let closed = false;
  let activeRes: http.IncomingMessage | null = null;

  const headers: Record<string, string> = {
    Accept: 'text/event-stream',
    'Cache-Control': 'no-cache',
    'X-API-Key': opts.apiKey,
  };
  if (opts.lastEventId) {
    headers['Last-Event-ID'] = opts.lastEventId;
  }

  const req = transport.request(
    url,
    {
      method: 'GET',
      family: 4,
      headers,
    },
    (res) => {
      activeRes = res;
      const status = res.statusCode ?? 0;
      const retryAfterMs = parseRetryAfter(res.headers['retry-after']);

      if (status !== 200) {
        const errChunks: Buffer[] = [];
        res.on('data', (c: Buffer) => errChunks.push(c));
        res.on('end', () => {
          if (closed) return;
          const errText = Buffer.concat(errChunks).toString('utf8').slice(0, 400);
          opts.onHttpError?.(status, errText, retryAfterMs);
        });
        return;
      }

      opts.onOpen?.();

      let buffer = '';
      let currentId: string | undefined;
      let currentEvent = 'message';
      let currentData: string[] = [];

      const flushFrame = () => {
        if (currentData.length === 0) {
          currentEvent = 'message';
          return;
        }
        const frame: SseFrame = {
          id: currentId,
          event: currentEvent,
          data: currentData.join('\n'),
        };
        currentEvent = 'message';
        currentData = [];
        opts.onFrame(frame);
      };

      res.on('data', (chunk: Buffer) => {
        if (closed) return;
        buffer += chunk.toString('utf8');
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line === '') {
            flushFrame();
            continue;
          }
          if (line.startsWith(':')) {
            opts.onHeartbeat?.();
            continue;
          }
          const colonIdx = line.indexOf(':');
          const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
          let value = colonIdx === -1 ? '' : line.slice(colonIdx + 1);
          if (value.startsWith(' ')) value = value.slice(1);

          if (field === 'id') {
            currentId = value;
          } else if (field === 'event') {
            currentEvent = value || 'message';
          } else if (field === 'data') {
            currentData.push(value);
          }
        }
      });

      res.on('end', () => {
        if (!closed) {
          flushFrame();
          opts.onClose?.();
        }
      });
    }
  );

  req.on('error', (err) => {
    if (!closed) {
      opts.onError?.(err);
    }
  });

  req.end();

  return {
    close() {
      if (closed) return;
      closed = true;
      try {
        activeRes?.destroy();
      } catch {}
      try {
        req.destroy();
      } catch {}
    },
  };
}
