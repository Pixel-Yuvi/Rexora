#!/usr/bin/env node
/**
 * Rexora Parallel AI Council CLI
 *
 * Queries Our Free Model (127.0.0.1:18900/v1) models and optionally OpenCode CLI
 * in parallel for multi-perspective code, architecture, and security counselling.
 *
 * Usage:
 *   npm run council -- "What should we prioritize in Rexora Phase C?"
 *   node scripts/ai-council.mjs --opencode "Audit server/src/routes/mediaRoutes.ts"
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const args = process.argv.slice(2);
const includeOpencode = args.includes('--opencode');
const includeBeichen = args.includes('--beichen');
const promptParts = args.filter((a) => a !== '--opencode' && a !== '--beichen');
const prompt =
  promptParts.join(' ').trim() ||
  'Briefly review Rexora current Phase B->C transition priorities across persistence, security, and realtime collaboration.';

const OFM_BASE_URL = (process.env.OFM_BASE_URL || 'http://127.0.0.1:18900/v1').replace(/\/+$/, '');
const OPENCODE_CLI =
  process.env.OPENCODE_CLI_PATH ||
  path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
    'Programs',
    'ai.opencode.desktop',
    'resources',
    'opencode-cli.exe',
  );

function resolveBeichenKey() {
  if (process.env.BEICHEN_API_KEY?.trim()) return process.env.BEICHEN_API_KEY.trim();
  if (process.platform === 'win32') {
    try {
      const out = execFileSync('reg', ['query', 'HKCU\\Environment', '/v', 'BEICHEN_API_KEY'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        windowsHide: true,
      });
      const match = out.match(/BEICHEN_API_KEY\s+REG_\w+\s+(.+)/);
      if (match?.[1]?.trim()) return match[1].trim();
    } catch {
      // Ignore if absent
    }
  }
  return '';
}

async function queryBeichen(model, rolePrompt) {
  const key = resolveBeichenKey();
  if (!key) {
    throw new Error('BEICHEN_API_KEY not found in environment');
  }
  const rawModel = model.replace(/^beichen\//, '');
  const started = Date.now();
  const res = await fetch('https://api.beichenapi.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: rawModel,
      messages: [
        { role: 'system', content: rolePrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1500,
      temperature: 0.2,
      stream: false,
    }),
    signal: AbortSignal.timeout(65000),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Beichen HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = JSON.parse(text);
  const msg = data?.choices?.[0]?.message;
  const reply = String(msg?.content || msg?.reasoning_content || msg?.reasoning || '').trim();
  if (!reply) {
    throw new Error(`Empty completion reply from Beichen ${rawModel}`);
  }
  return {
    panelist: `beichen/${rawModel}`,
    via: 'https://api.beichenapi.com/v1 (explicit opt-in)',
    ms: Date.now() - started,
    reply,
  };
}

function resolveOfmKey() {
  if (process.env.OFM_API_KEY?.trim()) return process.env.OFM_API_KEY.trim();
  try {
    const raw = fs.readFileSync(
      path.join(os.homedir(), '.our-free-model', 'settings.json'),
      'utf8',
    );
    const parsed = JSON.parse(raw);
    if (typeof parsed?.forwardKey === 'string' && parsed.forwardKey.trim()) {
      return parsed.forwardKey.trim();
    }
  } catch {
    // Fall back to Kilo public gateway when OFM desktop key is absent
  }
  return '';
}

async function queryModel(model, rolePrompt) {
  const key = resolveOfmKey();
  const attempts = [];
  if (key) {
    attempts.push({
      url: `${OFM_BASE_URL}/chat/completions`,
      targetModel: model,
      via: OFM_BASE_URL,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      withDisableReasoning: false,
    });
    if (model !== 'kilo-auto/free') {
      attempts.push({
        url: `${OFM_BASE_URL}/chat/completions`,
        targetModel: 'kilo-auto/free',
        via: OFM_BASE_URL,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        withDisableReasoning: false,
      });
    }
  }
  attempts.push({
    url: 'https://api.kilo.ai/api/gateway/chat/completions',
    targetModel: model.includes('/') ? model : 'kilo-auto/free',
    via: 'api.kilo.ai',
    headers: { 'Content-Type': 'application/json' },
    withDisableReasoning: true,
  });

  let lastErr;
  for (const attempt of attempts) {
    const started = Date.now();
    try {
      const res = await fetch(attempt.url, {
        method: 'POST',
        headers: attempt.headers,
        body: JSON.stringify({
          model: attempt.targetModel,
          messages: [
            { role: 'system', content: rolePrompt },
            { role: 'user', content: prompt },
          ],
          max_tokens: 1500,
          temperature: 0.2,
          ...(attempt.withDisableReasoning
            ? { reasoning: { enabled: false, effort: 'none' } }
            : {}),
          stream: false,
        }),
        signal: AbortSignal.timeout(65000),
      });
      const text = await res.text();
      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
        continue;
      }
      const data = JSON.parse(text);
      const msg = data?.choices?.[0]?.message;
      const reply = String(msg?.content || msg?.reasoning_content || msg?.reasoning || '').trim();
      if (!reply) {
        lastErr = new Error(
          `Empty completion reply from ${attempt.targetModel} via ${attempt.via}`,
        );
        continue;
      }
      return {
        panelist: attempt.targetModel,
        via: attempt.via,
        ms: Date.now() - started,
        reply,
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All endpoints failed');
}

async function queryOpencode() {
  if (!fs.existsSync(OPENCODE_CLI)) {
    throw new Error(`opencode-cli.exe not found at ${OPENCODE_CLI}`);
  }
  const started = Date.now();
  const ocModel = process.env.AI_COUNCIL_OPENCODE_MODEL || 'ofm/kilo-auto/free';
  const out = await new Promise((resolve, reject) => {
    const child = spawn(OPENCODE_CLI, ['run', '--standalone', '--model', ocModel, prompt], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
      reject(new Error('opencode-cli timeout'));
    }, 60000);
    child.stdout.on('data', (d) => (stdout += d.toString('utf8')));
    child.stderr.on('data', (d) => (stderr += d.toString('utf8')));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0 && !stdout.trim()) reject(new Error(stderr.trim() || `exit ${code}`));
      else resolve(stdout || stderr);
    });
  });
  return {
    panelist: ocModel,
    via: 'opencode-cli',
    ms: Date.now() - started,
    reply: String(out).trim(),
  };
}

const panelists = [
  [
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'Architect Counsel (Rexora Next.js 15 + Express + Supabase): crisp, concrete, no fluff.',
  ],
  [
    'nvidia/nemotron-3.5-lightning:free',
    'Security & Tenant Isolation Counsel: focus on RLS, auth, and edge cases.',
  ],
  ['kilo-auto/free', 'Pragmatic Delivery Counsel: focus on minimal verified scope and testing.'],
];

const tasks = panelists.map(([m, role]) => queryModel(m, role));
if (includeBeichen) {
  tasks.push(
    queryBeichen(
      process.env.AI_COUNCIL_BEICHEN_MODEL || 'beichen/deepseek-v4.1-flash',
      'Beichen Explicit Opt-In Counsel: concise, deep verification & architecture review.',
    ),
  );
}
if (includeOpencode) tasks.push(queryOpencode());

const settled = await Promise.allSettled(tasks);
console.log(`\n=== REXORA AI COUNCIL (${settled.length} panelists) ===`);
console.log(`Prompt: ${prompt}\n`);

settled.forEach((item, idx) => {
  const fallbackName = idx < panelists.length ? panelists[idx][0] : 'opencode-cli';
  if (item.status === 'fulfilled') {
    const r = item.value;
    console.log(`[${idx + 1}] ${r.panelist} (${r.via}, ${r.ms}ms)\n${r.reply}\n`);
  } else {
    console.log(`[${idx + 1}] ${fallbackName} (ERROR)\n${item.reason?.message || item.reason}\n`);
  }
});
