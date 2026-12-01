import { existsSync } from 'node:fs';
import { spawn, execFile } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';

let url = 'http://localhost:3000';

function getLanAddress() {
  const interfaces = Object.values(networkInterfaces()).flat();
  const address = interfaces.find((item) => item && item.family === 'IPv4' && !item.internal)?.address;
  return address ?? 'localhost';
}
const next = join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
const server = spawn(process.execPath, [next, 'dev', '--hostname', '0.0.0.0'], {
  cwd: process.cwd(),
  stdio: ['inherit', 'pipe', 'pipe'],
});

let opened = false;
function openChrome() {
  if (opened) return;
  opened = true;

  if (process.platform !== 'win32') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    return;
  }

  const chromePaths = [
    join(process.env.PROGRAMFILES ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    join(process.env['PROGRAMFILES(X86)'] ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ];
  const chrome = chromePaths.find(existsSync);
  if (chrome) execFile(chrome, [url]);
  else spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
}

function writeAndWatch(chunk, write) {
  const text = chunk.toString();
  write(text);
  const localUrl = text.match(/Local:\s+(https?:\/\/localhost:\d+)/i)?.[1];
  if (localUrl) url = localUrl;
  const networkPort = text.match(/Network:\s+https?:\/\/[^:\s]+:(\d+)/i)?.[1];
  if (networkPort) url = `http://${getLanAddress()}:${networkPort}`;
  if (/ready in|started server/i.test(text)) openChrome();
}

server.stdout.on('data', (chunk) => writeAndWatch(chunk, (text) => process.stdout.write(text)));
server.stderr.on('data', (chunk) => writeAndWatch(chunk, (text) => process.stderr.write(text)));
server.on('exit', (code) => process.exit(code ?? 0));
