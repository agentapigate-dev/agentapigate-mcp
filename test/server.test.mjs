import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

function walkFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === 'build' || name === 'assets' || name === 'test') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

test('stdio MCP server initializes and exposes 4 annotated read-only tools', async () => {
  const child = spawn(process.execPath, [join(ROOT, 'build/index.js')], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const responses = [];
  let buf = '';
  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) responses.push(JSON.parse(line));
    }
  });

  const send = (msg) => child.stdin.write(`${JSON.stringify(msg)}\n`);

  send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'unit-test', version: '1.0.0' },
    },
  });

  await new Promise((r) => setTimeout(r, 150));
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });

  await new Promise((r) => setTimeout(r, 200));
  child.kill();

  const initRes = responses.find((r) => r.id === 1);
  assert.ok(initRes?.result?.serverInfo?.name, 'initialize must succeed');

  const listRes = responses.find((r) => r.id === 2);
  const tools = listRes?.result?.tools;
  assert.equal(tools?.length, 4, 'must expose exactly 4 progressive discovery tools');

  for (const t of tools) {
    assert.equal(typeof t.title, 'string');
    assert.ok(t.title.length > 5, `tool ${t.name} must have explicit title`);
    assert.equal(t.annotations?.readOnlyHint, true, `tool ${t.name} must set readOnlyHint=true`);
    assert.equal(t.annotations?.destructiveHint, false, `tool ${t.name} must set destructiveHint=false`);
  }
});

test('brand isolation & mainstream store policy scan (zero x402/crypto/cross-brand strings)', () => {
  const forbidden = /\b(x402|usdc|crypto|wallet|solana|twitterapi|cheapxapi|agentapihub\.ai)\b/i;
  for (const file of walkFiles(ROOT)) {
    const content = readFileSync(file, 'utf8');
    const match = content.match(forbidden);
    assert.equal(match, null, `Forbidden string "${match?.[0]}" found in ${file}`);
  }
});
