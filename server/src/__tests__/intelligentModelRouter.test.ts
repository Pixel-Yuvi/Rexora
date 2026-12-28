import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(__dirname, '../../..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'config', 'ai', 'model-registry.json');
const ROUTER_SCRIPT = path.join(REPO_ROOT, 'scripts', 'intelligent-model-router.mjs');

function runRouterEval(expression: string): any {
  const url = `file:///${ROUTER_SCRIPT.replace(/\\/g, '/')}`;
  const script = `import * as mod from ${JSON.stringify(url)}; const out = await (${expression}); console.log(JSON.stringify(out));`;
  const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  return JSON.parse(stdout.trim());
}

describe('Intelligent 4-Tier Model Registry & Router', () => {
  it('validates config/ai/model-registry.json integrity, 4 tiers, OpenCode records, and offline FreeLLMAPI exclusion', () => {
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
    const registry = JSON.parse(raw);

    expect(Object.keys(registry.tiers)).toEqual([
      'tier_1_fast',
      'tier_2_coding_tools',
      'tier_3_reasoning',
      'tier_4_heavy_architecture_audit',
    ]);

    const freellmapi = registry.models.filter((m: any) => m.provider === 'byom_freellmapi');
    expect(freellmapi).toHaveLength(85);
    expect(freellmapi.every((m: any) => m.available === false)).toBe(true);

    const antigravity = registry.models.filter((m: any) => m.provider === 'antigravity');
    expect(antigravity).toHaveLength(9);
    expect(antigravity.every((m: any) => m.available === true)).toBe(true);

    const opencodeIds = registry.models
      .filter((m: any) => m.provider === 'opencode')
      .map((m: any) => m.id);
    expect(opencodeIds).toEqual(
      expect.arrayContaining([
        'opencode/big-pickle',
        'nvidia/nvidia/nemotron-3.5-lightning-30b-a3b',
        'nvidia/z-ai/glm-5.3-flash',
        'opencode/deepseek-v4.1-flash-free',
      ]),
    );
    expect(
      registry.models
        .filter((m: any) => m.provider === 'opencode')
        .every((m: any) => m.available === false),
    ).toBe(true);

    const audit = runRouterEval('mod.auditRegistry()');
    expect(audit.ok).toBe(true);
    expect(audit.errors).toEqual([]);
    expect(audit.totalModels).toBeGreaterThanOrEqual(115);
  });

  it('routes all 4 tiers accurately and applies cross-family reviewer split on tier_4_heavy_architecture_audit', () => {
    const t1 = runRouterEval(`mod.selectRoute('docs_lookup', { confidentiality: 'confidential' })`);
    expect(t1.tier).toBe('tier_1_fast');
    expect(t1.turnTimeoutMs).toBe(25000);
    expect(t1.primary.id).toBe('gemini-4-hydrogen-low');

    const t2 = runRouterEval(`mod.selectRoute('coding', { confidentiality: 'confidential' })`);
    expect(t2.tier).toBe('tier_2_coding_tools');
    expect(t2.primary.id).toBe('gemini-4-hydrogen-high');
    expect(t2.fallbacks.length).toBeLessThanOrEqual(2);

    const t3 = runRouterEval(`mod.selectRoute('security_audit', { confidentiality: 'confidential' })`);
    expect(t3.tier).toBe('tier_3_reasoning');
    expect(t3.turnTimeoutMs).toBe(45000);
    expect(t3.primary.id).toBe('gemini-4-hydrogen-xhigh');

    const t4ForHydrogen = runRouterEval(
      `mod.selectRoute('heavy_audit', { confidentiality: 'confidential', authorFamily: 'hydrogen' })`,
    );
    expect(t4ForHydrogen.tier).toBe('tier_4_heavy_architecture_audit');
    expect(t4ForHydrogen.primary.id).toBe('gemini-helium-xhigh');

    const t4ForHelium = runRouterEval(
      `mod.selectRoute('heavy_audit', { confidentiality: 'confidential', authorFamily: 'helium' })`,
    );
    expect(t4ForHelium.primary.id).toBe('gemini-4-hydrogen-xhigh');
  });

  it('enforces Privacy Firewall by blocking byom/*, opencode/*, ofm/*, and aihorde on confidential/internal tasks', () => {
    const confidentialBlocked = runRouterEval(`
      (() => {
        const results = [];
        for (const target of [
          'byom/cheaperinference-glyph-cluster',
          'byom/auto',
          'opencode/big-pickle',
          'ofm/kilo-auto/free',
          'aihorde/demo'
        ]) {
          try {
            mod.selectRoute('coding', { confidentiality: 'confidential', preferredModel: target });
            results.push({ target, blocked: false });
          } catch (err) {
            results.push({ target, blocked: true, code: err.code });
          }
        }
        return results;
      })()
    `);

    for (const item of confidentialBlocked) {
      expect(item.blocked).toBe(true);
      expect(item.code).toBe('PRIVACY_FIREWALL_BLOCKED');
    }

    const internalBlocked = runRouterEval(`
      (() => {
        try {
          mod.selectRoute('docs_lookup', { confidentiality: 'internal', preferredModel: 'byom/auto-chat:free' });
          return { blocked: false };
        } catch (err) {
          return { blocked: true, code: err.code };
        }
      })()
    `);
    expect(internalBlocked).toEqual({ blocked: true, code: 'PRIVACY_FIREWALL_BLOCKED' });

    const publicGlyph = runRouterEval(
      `mod.selectRoute('coding', { confidentiality: 'public', preferredModel: 'byom/cheaperinference-glyph-cluster' })`,
    );
    expect(publicGlyph.primary.id).toBe('byom/cheaperinference-glyph-cluster');

    // Unhealthy FreeAI models & offline FreeLLMAPI remain excluded even in public mode
    const brokenRejected = runRouterEval(`
      (() => {
        const out = {};
        for (const bad of ['byom/cheaperinference-beam-contributor', 'byom/cheaperinference-toolcall', 'byom/auto']) {
          try {
            mod.selectRoute('coding', { confidentiality: 'public', preferredModel: bad });
            out[bad] = 'allowed';
          } catch {
            out[bad] = 'rejected';
          }
        }
        return out;
      })()
    `);
    expect(brokenRejected).toEqual({
      'byom/cheaperinference-beam-contributor': 'rejected',
      'byom/cheaperinference-toolcall': 'rejected',
      'byom/auto': 'rejected',
    });
  });

  it('performs bounded failover (max 2 fallbacks) on simulated 429/timeout and aborts loudly on exhaustion or rate-limit storm', () => {
    const recovered429 = runRouterEval(
      `mod.simulateFailover('implementation', { confidentiality: 'confidential', mode: '429' })`,
    );
    expect(recovered429.ok).toBe(true);
    expect(recovered429.fallbackUsed).toBe(true);
    expect(recovered429.attempts).toHaveLength(2);
    expect(recovered429.attempts[0].status).toBe('rate_limited_429');
    expect(recovered429.attempts[1].status).toBe('success');

    const recoveredTimeout = runRouterEval(
      `mod.simulateFailover('implementation', { confidentiality: 'confidential', mode: 'timeout' })`,
    );
    expect(recoveredTimeout.ok).toBe(true);
    expect(recoveredTimeout.attempts[0].status).toBe('timeout');
    expect(recoveredTimeout.attempts[1].status).toBe('success');

    const stormAborted = runRouterEval(
      `mod.simulateFailover('implementation', { confidentiality: 'confidential', mode: 'storm' })`,
    );
    expect(stormAborted.ok).toBe(false);
    expect(stormAborted.code).toBe('RATE_LIMIT_STORM');
    expect(stormAborted.attempts).toHaveLength(2);

    const exhausted = runRouterEval(`
      (async () => {
        try {
          await mod.runBoundedFailover('implementation', async (c) => {
            throw new Error('Upstream unavailable on ' + c.id);
          }, { confidentiality: 'confidential', turnTimeoutMs: 500 });
          return { aborted: false };
        } catch (err) {
          return { aborted: true, code: err.code, count: err.attempts.length };
        }
      })()
    `);
    expect(exhausted).toEqual({ aborted: true, code: 'FAILOVER_EXHAUSTED', count: 3 });
  });

  it('runs CLI audit and route subcommands cleanly', () => {
    const auditOut = execFileSync(process.execPath, [ROUTER_SCRIPT, 'audit'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    expect(JSON.parse(auditOut).ok).toBe(true);

    const routeOut = execFileSync(
      process.execPath,
      [ROUTER_SCRIPT, 'route', 'security_audit', '--confidentiality', 'confidential'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const plan = JSON.parse(routeOut);
    expect(plan.tier).toBe('tier_3_reasoning');
    expect(plan.primary.provider).toBe('antigravity');
  });
});
