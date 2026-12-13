#!/usr/bin/env node
// Verify every AI agent on this machine can use the local RAG, and that the
// agents agree with each other.
//
//   npm run rag:verify              refresh the index, audit configs, probe MCP
//   npm run rag:verify -- --no-rebuild
//
// Checks: (1) index freshness via rag-core, (2) each project/machine agent
// config resolves its `rag` server to scripts/rag-mcp.mjs (no BOM, right
// container key for that tool), (3) a fresh MCP process answers
// tools/list + repo_overview + search_codebase, (4) the CLI search path and
// the MCP path return the same top hit. Exit code 1 if anything FAILs.

import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, dirname, isAbsolute } from 'node:path';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { ROOT, ensureFresh, search } from './rag-core.mjs';

const CANONICAL = join(ROOT, 'scripts', 'rag-mcp.mjs');
const INDEX_FILE = join(ROOT, '.rag', 'index.json');
const HOME = homedir();
const noRebuild = process.argv.includes('--no-rebuild');

const AGENTS = [
  { name: 'Claude Code / generic (project .mcp.json)', path: join(ROOT, '.mcp.json'), scope: 'project', container: 'mcpServers', style: 'stdio' },
  { name: 'Cursor (project)', path: join(ROOT, '.cursor', 'mcp.json'), scope: 'project', container: 'mcpServers', style: 'stdio' },
  { name: 'VS Code Copilot (project)', path: join(ROOT, '.vscode', 'mcp.json'), scope: 'project', container: 'servers', style: 'stdio' },
  { name: 'Kiro (project)', path: join(ROOT, '.kiro', 'settings', 'mcp.json'), scope: 'project', container: 'mcpServers', style: 'stdio' },
  { name: 'Kilo (project .kilo/kilo.json)', path: join(ROOT, '.kilo', 'kilo.json'), scope: 'project', container: 'mcp', style: 'local' },
  { name: 'Copilot (machine)', path: join(HOME, '.copilot', 'mcp-config.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
  { name: 'Kilo (machine)', path: join(HOME, '.config', 'kilo', 'kilo.json'), scope: 'machine', container: 'mcp', style: 'local' },
  { name: 'OpenCode (machine)', path: join(HOME, '.config', 'opencode', 'opencode.json'), scope: 'machine', container: 'mcp', style: 'local' },
  { name: 'agents home (machine)', path: join(HOME, '.agents', 'mcp.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
  { name: 'Freebuff (machine)', path: join(HOME, '.freebuff', 'mcp.json'), scope: 'machine', container: 'servers', style: 'stdio' },
  { name: 'Gemini (machine)', path: join(HOME, '.gemini', 'config', 'mcp_config.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
  { name: 'Cursor (machine global)', path: join(HOME, '.cursor', 'mcp.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
  { name: 'Claude Code (machine ~/.claude.json)', path: join(HOME, '.claude.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
  { name: 'Codex (machine ~/.codex/config.toml)', path: join(HOME, '.codex', 'config.toml'), scope: 'machine', container: 'toml', style: 'stdio' },
  { name: 'Windsurf (machine)', path: join(HOME, '.codeium', 'windsurf', 'mcp_config.json'), scope: 'machine', container: 'mcpServers', style: 'stdio' },
];

const rows = [];
function report(status, name, detail) {
  rows.push({ status });
  console.log(`${status.padEnd(4)} ${name}${detail ? ` — ${detail}` : ''}`);
}

function stripJsonc(text) {
  return text
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/,\s*([}\]])/g, '$1');
}

function parseJson(text) {
  const clean = text.replace(/^\uFEFF/, '');
  try {
    return JSON.parse(clean);
  } catch {
    return JSON.parse(stripJsonc(clean));
  }
}

function scriptArgFromEntry(entry, style) {
  if (!entry || typeof entry !== 'object') return null;
  if (style === 'local') {
    if (!Array.isArray(entry.command)) return null;
    return entry.command.find((a) => typeof a === 'string' && a.endsWith('rag-mcp.mjs')) || null;
  }
  if (typeof entry.command !== 'string' || !Array.isArray(entry.args)) return null;
  return entry.args.find((a) => typeof a === 'string' && a.endsWith('rag-mcp.mjs')) || null;
}

function scriptArgFromToml(text) {
  const block = text.match(/\[mcp_servers\.rag\]([\s\S]*?)(?:\n\[|$)/);
  if (!block) return null;
  const args = block[1].match(/args\s*=\s*\[([^\]]*)\]/);
  if (!args) return null;
  const strings = [...args[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  return strings.find((a) => a.endsWith('rag-mcp.mjs')) || null;
}

function resolveScript(arg, configPath) {
  const sub = arg
    .replaceAll('${workspaceFolder}', ROOT)
    .replace(/^~\//, HOME + '/');
  if (isAbsolute(sub)) return resolve(sub);
  const fromRoot = resolve(ROOT, sub);
  if (existsSync(fromRoot)) return fromRoot;
  const fromConfig = resolve(dirname(configPath), sub);
  return existsSync(fromConfig) ? fromConfig : fromRoot;
}

function auditConfigs() {
  for (const agent of AGENTS) {
    if (!existsSync(agent.path)) {
      report(agent.scope === 'project' ? 'FAIL' : 'SKIP', agent.name, `missing ${agent.path}`);
      continue;
    }
    const raw = readFileSync(agent.path, 'utf8');
    const bom = raw.charCodeAt(0) === 0xfeff;
    let arg = null;
    let parseError = null;
    try {
      if (agent.container === 'toml') {
        arg = scriptArgFromToml(raw);
      } else {
        const data = parseJson(raw);
        arg = scriptArgFromEntry(data?.[agent.container]?.rag, agent.style);
      }
    } catch (error) {
      parseError = error.message;
    }
    if (parseError) {
      report('FAIL', agent.name, `unparseable config: ${parseError.slice(0, 100)}`);
      continue;
    }
    if (!arg) {
      report('FAIL', agent.name, `no rag server under ${agent.container} in ${agent.path}`);
      continue;
    }
    const resolved = resolveScript(arg, agent.path);
    const problems = [];
    if (bom) problems.push('UTF-8 BOM present');
    if (resolved.toLowerCase() !== CANONICAL.toLowerCase()) problems.push(`points at ${resolved}`);
    if (!existsSync(resolved)) problems.push('target missing');
    if (problems.length > 0) {
      report('FAIL', agent.name, problems.join('; '));
    } else {
      report('PASS', agent.name, CANONICAL);
    }
  }
}

function probeMcp(scriptPath) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [scriptPath], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] });
    const pending = new Map();
    let nextId = 0;
    const rl = createInterface({ input: child.stdout });
    const timer = setTimeout(() => {
      child.kill();
      rejectPromise(new Error('MCP probe timed out after 30s'));
    }, 30000);

    rl.on('line', (line) => {
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        return;
      }
      const waiter = pending.get(msg.id);
      if (waiter) {
        pending.delete(msg.id);
        waiter(msg);
      }
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      rejectPromise(error);
    });
    child.on('close', () => clearTimeout(timer));

    function call(method, params) {
      const id = ++nextId;
      return new Promise((res) => {
        pending.set(id, res);
        child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
      });
    }
    function callTool(name, args) {
      return call('tools/call', { name, arguments: args });
    }
    function textOf(msg) {
      return msg?.result?.content?.[0]?.text || '';
    }

    (async () => {
      await call('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'rag-verify', version: '1.0.0' },
      });
      const list = await call('tools/list', {});
      const toolNames = (list?.result?.tools || []).map((t) => t.name);
      const extra = {};
      if (toolNames.includes('factory_status')) {
        extra.factoryStatus = textOf(await callTool('factory_status', {}));
      }
      const overview = textOf(await callTool('repo_overview', {}));
      const searchText = textOf(await callTool('search_codebase', { query: 'search_codebase rag index', k: 3 }));
      clearTimeout(timer);
      child.stdin.end();
      child.kill();
      resolvePromise({ toolNames, overview, searchText, extra });
    })().catch((error) => {
      clearTimeout(timer);
      child.kill();
      rejectPromise(error);
    });
  });
}

async function probeAndCrossCheck(index) {
  const name = 'MCP live probe (fresh rag-mcp process)';
  let probe;
  try {
    probe = await probeMcp(CANONICAL);
  } catch (error) {
    report('FAIL', name, error.message);
    return;
  }
  const problems = [];
  for (const required of ['search_codebase', 'repo_overview']) {
    if (!probe.toolNames.includes(required)) problems.push(`missing tool ${required}`);
  }
  const filesMatch = probe.overview.match(/files:\s*(\d+)/);
  const chunksMatch = probe.overview.match(/chunks:\s*(\d+)/);
  if (!filesMatch || Number(filesMatch[1]) !== index.files) problems.push(`overview files mismatch (${probe.overview.split('\n')[1] || '?'})`);
  if (!chunksMatch || Number(chunksMatch[1]) !== index.chunks) problems.push('overview chunks mismatch');

  const mcpTop = probe.searchText.match(/^([^\s:]+\.[a-z]+):\d+-\d+/m)?.[1] || null;
  if (!mcpTop) problems.push('search_codebase returned no path:line hit');

  const cliRows = search('search_codebase rag index', 3);
  const cliTop = cliRows[0]?.path || null;
  const crossName = 'Cross-check CLI vs MCP top hit';
  if (problems.length > 0) {
    report('FAIL', name, problems.join('; '));
  } else {
    report('PASS', name, `tools: ${probe.toolNames.join(', ')}`);
  }
  if (probe.toolNames.includes('factory_status')) {
    const firstLine = (probe.extra.factoryStatus || '').split('\n')[0] || 'answered';
    report('PASS', 'MCP factory tools present', firstLine.slice(0, 120));
  }
  if (mcpTop && cliTop && mcpTop === cliTop) {
    report('PASS', crossName, `both top hit ${mcpTop}`);
  } else {
    report('FAIL', crossName, `MCP top=${mcpTop} CLI top=${cliTop}`);
  }
}

const fresh = noRebuild ? ensureFresh({ maxAgeMs: 0 }) : ensureFresh({ force: true });
console.log(
  `[rag:verify] index ${fresh.rebuilt ? `rebuilt (${fresh.ms}ms)` : 'fresh'}: ${fresh.files} files`,
  `${fresh.chunks ?? ''} chunks`.trim(),
);
const index = parseJson(readFileSync(INDEX_FILE, 'utf8'));
console.log(`[rag:verify] index.json builtAt ${index.builtAt}, ${index.files} files, ${index.chunks} chunks`);

auditConfigs();
await probeAndCrossCheck(index);

const counts = rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
console.log(`[rag:verify] ${counts.PASS || 0} pass, ${counts.FAIL || 0} fail, ${counts.SKIP || 0} skip`);
process.exit(counts.FAIL ? 1 : 0);
