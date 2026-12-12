#!/usr/bin/env node
// Search the local RAG index from the terminal.
// Usage: npm run rag:search -- "rbac guard" [k]

import { search } from './rag-core.mjs';

const [query, kArg] = process.argv.slice(2);
if (!query) {
  console.error('Usage: npm run rag:search -- "words to find" [k]');
  process.exit(1);
}

const rows = search(query, Number(kArg) || 8);
if (rows.length === 0) {
  console.log('No match. Try other words, or run: npm run rag:index');
  process.exit(0);
}

for (const row of rows) {
  console.log(`\n${row.path}:${row.lines}  score ${row.score}`);
  console.log(row.text.split('\n').slice(0, 12).join('\n'));
}
