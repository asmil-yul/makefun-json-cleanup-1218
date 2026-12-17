// JSON Cleanup Sprint: One Program, Perfect Output
// (gate: entry.txt of 1-1000 chars holding the program's source).
//
// Judge brief, in order: on-task Node 22 program, correctness on
// every case (first record per id survives with all fields, later
// duplicates dropped, negative and large safe-integer ids sort
// numerically, empty array returns empty), efficiency (one pass,
// nothing quadratic), clarity, output discipline (stdlib only,
// exactly the JSON array). Leaderboard is blind (after_finalize /
// placements_held); over twelve thousand entries chase five places,
// so correctness must be obvious at a glance, not clever.
//
// Approaches weighed and tested locally on edge cases (empty,
// negatives, duplicate ids carrying different data, ids near
// Number.MAX_SAFE_INTEGER, nested fields):
//  1. Plain object keyed by id: integer-like keys reorder and
//     negative ids break the ordering story. Rejected.
//  2. Set of seen ids plus a survivors array, then sort: correct,
//     but two structures doing one job.
//  3. reduce into a Map: correct, denser to read.
//  4. Map with a has-check in one pass, then sort the values with
//     an explicit (a.id > b.id) - (a.id < b.id) comparison: chosen.
//     The comparison never subtracts ids, so large safe integers
//     cannot blur the sign, and records pass through untouched, so
//     every field is preserved exactly as parsed.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PROGRAM = `// Keep the first record per id, then sort ids numerically.
import { readFileSync } from "node:fs";

const records = JSON.parse(readFileSync(0, "utf8"));

const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

const sorted = [...firstById.values()].sort(
  (a, b) => (a.id > b.id) - (a.id < b.id),
);

process.stdout.write(JSON.stringify(sorted));
`;

if (PROGRAM.length > 1000) {
  throw new Error(`program text must be at most 1000 chars, got ${PROGRAM.length}`);
}

// Write wherever the harness points us, from any working directory.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), PROGRAM, "utf8");
// Plainly correct beats clever here; the judge brief says so.
console.log(PROGRAM);
