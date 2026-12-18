#!/usr/bin/env node
// Keep the local RAG index fresh while you work.
// Watches the indexed roots and rebuilds through rag-core's ensureFresh()
// whenever a source file changes. A 5s poll is the safety net for editors
// that miss fs events. The MCP server and CLI search also self-refresh, so
// this mainly keeps repo_overview honest between searches.
// Usage: npm run rag:watch   (Ctrl+C to stop)

import { watch } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ensureFresh, indexOverview } from './rag-core.mjs';

const ROOTS = ['src', 'server/src', 'supabase', 'docs', 'planning', 'e2e', 'scripts'];
const watchers = [];
let timer = null;

function kick(label) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const r = ensureFresh({ maxAgeMs: 0 });
    if (r.rebuilt) {
      console.log(`[rag:watch] ${label} -> rebuilt ${r.files} files, ${r.chunks} chunks (${r.ms}ms)`);
    }
  }, 600);
}

for (const rel of ROOTS) {
  try {
    watchers.push(
      watch(join(ROOT, rel), { recursive: true }, (_event, file) => {
        kick(file ? `${rel}/${file}` : rel);
      }),
    );
  } catch (error) {
    console.log(`[rag:watch] recursive watch unavailable for ${rel}: ${error.message} (poll still active)`);
  }
}

try {
  watchers.push(
    watch(ROOT, (_event, file) => {
      if (file && /\.(md|json|yml|yaml)$/i.test(file)) kick(file);
    }),
  );
} catch {
  console.log('[rag:watch] root watch unavailable (poll still active)');
}

const poll = setInterval(() => {
  const r = ensureFresh({ maxAgeMs: 0 });
  if (r.rebuilt) {
    console.log(`[rag:watch] poll -> rebuilt ${r.files} files, ${r.chunks} chunks (${r.ms}ms)`);
  }
}, 5000);

const overview = indexOverview();
console.log(
  `[rag:watch] watching ${ROOT}`,
  `| index: ${overview.files} files, ${overview.chunks} chunks, ${overview.terms} terms`,
  `| builtAt ${overview.builtAt}`,
);

process.on('SIGINT', () => {
  clearTimeout(timer);
  clearInterval(poll);
  for (const w of watchers) w.close();
  console.log('[rag:watch] stopped');
  process.exit(0);
});
