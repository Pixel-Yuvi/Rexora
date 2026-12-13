#!/usr/bin/env node
// Measure the local RAG against a fixed question set.
//
//   npm run rag:eval            print the scores, write ai/rag-eval-results.json
//   npm run rag:eval -- --gate  also exit 1 when a threshold is not met
//   npm run rag:eval -- --verbose  print the top path for every question
//
// What is measured, and nothing more:
//   hit@k        the correct file appears in the top k chunks
//   coverage     share of question terms present in the returned text
//   abstain      the system said "too little evidence" on an unanswerable question
//   falseAnswer  the system returned confident text for a question with no answer in the repo
//
// It does not measure truth, completeness or whether a model used the text well.
// A hit is a file-level match, so a chunk of the right file can still be the wrong part.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchProjectKnowledge, RETRIEVAL_THRESHOLDS, headCommit } from './rag-core.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SET_FILE = join(ROOT, 'ai', 'rag-eval.json');
const OUT_FILE = join(ROOT, 'ai', 'rag-eval-results.json');

const args = new Set(process.argv.slice(2));
const gate = args.has('--gate');
const verbose = args.has('--verbose');

const set = JSON.parse(readFileSync(SET_FILE, 'utf8'));
const questions = set.questions || [];
if (questions.length === 0) {
  console.error('rag-eval: no questions');
  process.exit(1);
}

function prefixMatch(path, prefixes) {
  return prefixes.some((prefix) => path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}`));
}

const rows = [];
for (const question of questions) {
  const { results, assessment } = searchProjectKnowledge(question.question, 5);
  const answerable = question.kind !== 'unanswerable';
  const ranks = question.expect.map((_, index) => index);
  const hitRank = results.findIndex((row) => prefixMatch(row.path, question.expect));
  const top = results[0];
  rows.push({
    id: question.id,
    kind: question.kind,
    topic: question.topic,
    question: question.question,
    topPath: top ? top.path : null,
    topLines: top ? top.lines : null,
    topScore: top ? top.score : 0,
    hitRank: hitRank >= 0 ? hitRank + 1 : null,
    coverage: assessment.coverage,
    abstain: assessment.abstain,
    weak: assessment.weak,
    verdict: assessment.verdict,
    expected: question.expect,
    ranks,
  });
  if (verbose) {
    console.log(
      `${question.id}  coverage ${String(assessment.coverage).padEnd(4)}  ` +
        `${hitRank >= 0 ? `hit@${hitRank + 1}` : 'MISS'}  ${top ? `${top.path}:${top.lines}` : '(no result)'}`,
    );
  }
}

const answerable = rows.filter((row) => row.kind === 'answerable');
const unanswerable = rows.filter((row) => row.kind === 'unanswerable');
const hitAt = (k) => answerable.filter((row) => row.hitRank !== null && row.hitRank <= k).length;
const mean = (list) => (list.length === 0 ? 0 : list.reduce((a, b) => a + b, 0) / list.length);
const pct = (value) => `${(value * 100).toFixed(1)}%`;

const misses = answerable.filter((row) => row.hitRank === null);
const abstainedOnAnswerable = answerable.filter((row) => row.abstain);
const falseAnswers = unanswerable.filter((row) => !row.abstain);

const summary = {
  commit: headCommit(),
  measuredAt: new Date().toISOString(),
  thresholds: RETRIEVAL_THRESHOLDS,
  questions: questions.length,
  answerable: answerable.length,
  unanswerable: unanswerable.length,
  hitAt1: hitAt(1),
  hitAt3: hitAt(3),
  hitAt5: hitAt(5),
  recallAt5: Number((hitAt(5) / Math.max(answerable.length, 1)).toFixed(3)),
  meanCoverageAnswerable: Number(mean(answerable.map((row) => row.coverage)).toFixed(3)),
  meanTopScoreAnswerable: Number(mean(answerable.map((row) => row.topScore)).toFixed(3)),
  meanTopScoreUnanswerable: Number(mean(unanswerable.map((row) => row.topScore)).toFixed(3)),
  abstainOnUnanswerable: unanswerable.filter((row) => row.abstain).length,
  correctAbstainRate: Number((unanswerable.filter((row) => row.abstain).length / Math.max(unanswerable.length, 1)).toFixed(3)),
  falseAnswerRate: Number((falseAnswers.length / Math.max(unanswerable.length, 1)).toFixed(3)),
  abstainOnAnswerable: abstainedOnAnswerable.length,
  misses: misses.map((row) => ({ id: row.id, question: row.question, topPath: row.topPath })),
  falseAnswers: falseAnswers.map((row) => ({ id: row.id, question: row.question, topPath: row.topPath, coverage: row.coverage })),
  rows,
};

writeFileSync(OUT_FILE, `${JSON.stringify(summary, null, 2)}\n`);

console.log(`RAG evaluation — commit ${summary.commit}, ${summary.questions} questions`);
console.log('');
console.log(`answerable questions   : ${summary.answerable}`);
console.log(`hit@1 / hit@3 / hit@5  : ${summary.hitAt1} / ${summary.hitAt3} / ${summary.hitAt5}  (recall@5 ${pct(summary.recallAt5)})`);
console.log(`mean term coverage     : ${pct(summary.meanCoverageAnswerable)}`);
console.log(`mean top score         : ${summary.meanTopScoreAnswerable} answerable, ${summary.meanTopScoreUnanswerable} unanswerable`);
console.log(`correct abstain rate   : ${pct(summary.correctAbstainRate)} on ${summary.unanswerable} unanswerable questions`);
console.log(`false answer rate      : ${pct(summary.falseAnswerRate)}`);
console.log(`abstained on answerable: ${summary.abstainOnAnswerable}`);
console.log('');
if (misses.length > 0) {
  console.log('misses (wrong or missing file in the top 5):');
  for (const row of misses) console.log(`  ${row.id}  ${row.question}\n      top: ${row.topPath || '(none)'}`);
}
if (falseAnswers.length > 0) {
  console.log('false answers (confident text for a question with no answer):');
  for (const row of falseAnswers) console.log(`  ${row.id}  ${row.question}\n      top: ${row.topPath} (coverage ${row.coverage})`);
}
console.log(`\nwritten: ai/rag-eval-results.json`);

if (gate) {
  const checks = [
    [summary.recallAt5 >= 0.8, `recall@5 ${pct(summary.recallAt5)} < 80%`],
    [summary.correctAbstainRate >= 0.8, `abstain rate ${pct(summary.correctAbstainRate)} < 80%`],
  ];
  const failed = checks.filter(([ok]) => !ok).map(([, message]) => message);
  if (failed.length > 0) {
    console.log(`\nFAIL ${failed.join('; ')}`);
    process.exit(1);
  }
  console.log('\nPASS evaluation thresholds');
}
