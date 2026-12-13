#!/usr/bin/env node
// Builds the local search index of this repository.
// All logic lives in rag-core.mjs, so the builder and the searcher stay in sync.
//
//   npm run rag:index     full report
//   npm run rag:refresh   same thing, quiet output
//
// search() in rag-core.mjs also rebuilds by itself when it sees a changed file.

import { buildIndex } from './rag-core.mjs';

const quiet = process.argv.includes('--quiet');
buildIndex({ quiet });
