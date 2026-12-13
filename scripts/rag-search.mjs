#!/usr/bin/env node
// Search the local RAG index from the terminal.
// Usage: npm run rag:search -- "rbac guard" [k]

import { searchProjectKnowledge } from './rag-core.mjs';

const [query, kArg] = process.argv.slice(2);
if (!query) {
  console.error('Usage: npm run rag:search -- "words to find" [k]');
  process.exit(1);
}

const { results, assessment } = searchProjectKnowledge(query, Number(kArg) || 8);

console.log(`retrieval: ${assessment.verdict}`);

if (results.length === 0) {
  process.exit(0);
}

const matched = assessment.matchedTerms?.length ?? 0;
const terms = assessment.terms ?? 0;
console.log(`terms ${matched}/${terms} present  coverage ${assessment.coverage}  top score ${assessment.topScore}`);

for (const row of results) {
  console.log(`\n${row.path}:${row.lines}  score ${row.score}`);
  console.log(row.text.split('\n').slice(0, 12).join('\n'));
}
