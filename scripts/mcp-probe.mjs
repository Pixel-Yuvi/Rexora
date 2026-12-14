#!/usr/bin/env node
/**
 * Probe an MCP server without an agent application.
 *
 * Starts a stdio MCP server, performs the handshake, lists its tools and
 * optionally calls one tool. This is the check behind "the MCP server works",
 * and it names the exact failure when it does not.
 *
 * Usage:
 *   node scripts/mcp-probe.mjs rag
 *   node scripts/mcp-probe.mjs gsd
 *   node scripts/mcp-probe.mjs --command "npx -y -p @opengsd/gsd-core gsd-mcp-server --no-prompts"
 *   node scripts/mcp-probe.mjs gsd --call gsd_status --args '{}'
 *   node scripts/mcp-probe.mjs --all
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

const KNOWN = {
  rag: { command: 'node', args: [path.join(projectRoot, 'scripts', 'rag-mcp.mjs')] },
  gsd: {
    command: 'npx',
    args: ['-y', '-p', '@opengsd/gsd-core', 'gsd-mcp-server', '--no-prompts'],
  },
  'agent-browser': { command: 'cmd', args: ['/c', 'agent-browser', 'mcp'] },
  headroom: {
    command: path.join(process.env.USERPROFILE || '', '.local', 'bin', 'headroom.EXE'),
    args: [],
  },
};

function pick(name) {
  if (!KNOWN[name]) {
    console.error(`Unknown server "${name}". Known: ${Object.keys(KNOWN).join(', ')}`);
    process.exit(2);
  }
  return KNOWN[name];
}

function probe(server, { timeoutMs = 60000, call } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(server.command, server.args, {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    });
    let buffer = '';
    let stderr = '';
    const messages = [];
    let nextId = 1;
    const pending = new Map();
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      try {
        child.kill();
      } catch {
        /* ignore */
      }
      resolve({ ...result, stderr: stderr.slice(-2000), ms: Date.now() - started });
    };

    const send = (method, params) => {
      const id = nextId++;
      const message = { jsonrpc: '2.0', id, method, params };
      child.stdin.write(JSON.stringify(message) + '\n');
      return new Promise((res, rej) => {
        pending.set(id, { res, rej });
      });
    };

    const timer = setTimeout(() => finish({ ok: false, error: 'timeout', messages }), timeoutMs);

    child.stdout.on('data', async (chunk) => {
      buffer += chunk.toString();
      let index;
      while ((index = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (!line.startsWith('{')) continue;
        let message;
        try {
          message = JSON.parse(line);
        } catch {
          continue;
        }
        messages.push(message);
        const waiter = message.id !== undefined ? pending.get(message.id) : null;
        if (waiter) {
          pending.delete(message.id);
          if (message.error) waiter.rej(new Error(JSON.stringify(message.error)));
          else waiter.res(message.result);
        }
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (error) => {
      clearTimeout(timer);
      finish({ ok: false, error: String(error), messages });
    });

    child.on('exit', (code) => {
      if (!settled) {
        clearTimeout(timer);
        finish({ ok: false, error: `exited with code ${code}`, messages });
      }
    });

    (async () => {
      try {
        const init = await send('initialize', {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'rexora-mcp-probe', version: '1.0.0' },
        });
        child.stdin.write(
          JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n',
        );
        const tools = await send('tools/list', {});
        const names = (tools.tools || []).map((tool) => tool.name);
        const schemas = (tools.tools || []).map((tool) => ({
          name: tool.name,
          description: (tool.description || '').slice(0, 300),
          input: tool.inputSchema || null,
        }));
        let callResult = null;
        if (call) {
          try {
            callResult = await send('tools/call', { name: call.name, arguments: call.args });
            callResult = { ok: true, text: JSON.stringify(callResult).slice(0, 4000) };
          } catch (error) {
            callResult = { ok: false, error: String(error) };
          }
        }
        clearTimeout(timer);
        finish({ ok: true, serverInfo: init.serverInfo, tools: names, schemas, callResult });
      } catch (error) {
        clearTimeout(timer);
        finish({ ok: false, error: String(error), messages });
      }
    })();
  });
}

function human(result) {
  const lines = [];
  if (result.ok) {
    const name = result.serverInfo?.name || 'server';
    const version = result.serverInfo?.version || '?';
    lines.push(`OK — ${name} ${version}, ${result.tools.length} tools, ${result.ms} ms`);
    lines.push(`tools: ${result.tools.join(', ')}`);
    if (result.wantSchemas) {
      for (const schema of result.schemas) {
        lines.push(`\n${schema.name}: ${schema.description}`);
        lines.push(`  input: ${JSON.stringify(schema.input)}`);
      }
    }
    if (result.callResult) {
      lines.push(
        `call: ${result.callResult.ok ? 'ok' : 'FAILED'} ${result.callResult.text || result.callResult.error}`,
      );
    }
  } else {
    lines.push(`FAILED — ${result.error} (${result.ms} ms)`);
    if (result.stderr)
      lines.push(`stderr: ${result.stderr.trim().split('\n').slice(-4).join(' | ')}`);
  }
  return lines.join('\n');
}

async function main() {
  const callIndex = args.indexOf('--call');
  const call =
    callIndex >= 0
      ? { name: args[callIndex + 1], args: JSON.parse(args[args.indexOf('--args') + 1] || '{}') }
      : undefined;
  const commandIndex = args.indexOf('--command');
  const wantSchemas = args.includes('--schemas');

  if (commandIndex >= 0) {
    const parts = args[commandIndex + 1].split(' ');
    const result = await probe({ command: parts[0], args: parts.slice(1) }, { call });
    result.wantSchemas = wantSchemas;
    console.log(human(result));
    process.exitCode = result.ok ? 0 : 1;
    return;
  }

  const targets = args.includes('--all')
    ? ['rag', 'gsd', 'agent-browser', 'headroom']
    : [args.find((a) => !a.startsWith('--')) || 'rag'];

  let failed = 0;
  for (const name of targets) {
    const server = pick(name);
    if (name === 'headroom') {
      if (!fs.existsSync(server.command)) {
        console.log(`${name}: FAILED — ${server.command} does not exist`);
        failed += 1;
        continue;
      }
      console.log(
        `${name}: binary exists at ${server.command}; a live probe needs the app's key arguments`,
      );
      continue;
    }
    const result = await probe(server, { call });
    result.wantSchemas = wantSchemas;
    console.log(`${name}: ${human(result)}`);
    if (!result.ok) failed += 1;
    console.log('');
  }
  process.exitCode = failed ? 1 : 0;
}

main();
