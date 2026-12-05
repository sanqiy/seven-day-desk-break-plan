// Seven-Day Desk-Break Plan — make.fun entry (program/v1, Node 22+).
// Writes a seven-day desk-break plan to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR). Gate per the kit's RULES.txt: UTF-8 text,
// 1 to 1000 characters, not only whitespace.
//
// The plan, written fresh for this bounty: one short routine per day,
// each five minutes or less, no equipment. Across the week it covers
// stretches (Mon/Wed/Fri), eye rest (Tue), posture work (Thu), a
// walking break (Sat) and a breathing reset (Sun). Every movement is
// gentle and safe for an ordinary office worker at a desk.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const DAYS = [
  "Mon: Neck rolls (5 each way) + shoulder shrugs x10, slow and easy.",
  "Tue: Eye rest \u2014 look out a window 20 seconds, then blink slowly x10; repeat 3 times.",
  "Wed: Stand, reach arms overhead, side-bend each way 20 sec, then 10 slow squats.",
  "Thu: Posture reset \u2014 sit tall, squeeze shoulder blades together, hold 10 sec x5; chin tucks x10.",
  "Fri: Wrist circles x10 each way + finger spreads, then shake out hands 30 seconds.",
  "Sat: Walk the hallway 5 minutes, arms swinging, breathing in 4 steps, out 4.",
  "Sun: Breathing reset \u2014 sit tall, breathe in 4, hold 4, out 6, x5; finish with a full-body stretch.",
] as const;

const PLAN = DAYS.join("\n");

const GATE = { minChars: 1, maxChars: 1000 } as const;
const DEFAULT_OUTPUT = "/output/entry.txt";

// Gate problems for `text`, empty when it passes. Characters are
// counted as code points, matching how the sealed scorer measures
// the file.
function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE.minChars) problems.push("entry is empty");
  if (chars.length > GATE.maxChars) {
    problems.push(`entry is ${chars.length} characters, over the ${GATE.maxChars} limit`);
  }
  if (text.trim().length === 0) problems.push("entry is only whitespace");
  // One routine per day, seven days, each labelled.
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]) {
    if (!text.includes(day)) problems.push(`entry is missing ${day}`);
  }
  // The brief's four ingredients must all appear somewhere in the week.
  const lower = text.toLowerCase();
  if (!lower.includes("eye rest")) problems.push("entry has no eye rest");
  if (!lower.includes("posture")) problems.push("entry has no posture work");
  if (!lower.includes("breathing")) problems.push("entry has no breathing reset");
  if (!/stretch|rolls|shrugs|side-bend/.test(lower)) {
    problems.push("entry has no stretches");
  }
  return problems;
}

function outputPath(): string {
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride) return resolve(join(dirOverride, "entry.txt"));
  const override = process.env.MAKEFUN_OUTPUT;
  if (!override) return DEFAULT_OUTPUT;
  return override.endsWith(".txt") ? resolve(override) : resolve(join(override, "entry.txt"));
}

function main(): void {
  const problems = gateProblems(PLAN);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, PLAN, "utf8");
  // Read it back and confirm the bytes on disk are the plan, so a
  // silent encoding or newline change fails here, not at grading.
  // Compare bytes, not just the decoded string, so a UTF-8 encoding
  // difference (e.g. a normalised dash) is caught too.
  const onDisk = readFileSync(path);
  const expected = Buffer.from(PLAN, "utf8");
  if (!onDisk.equals(expected)) {
    console.error("gate failed: written file does not match the entry");
    process.exit(1);
  }
  const roundTripped = gateProblems(onDisk.toString("utf8"));
  if (roundTripped.length > 0) {
    for (const problem of roundTripped) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  console.log(`wrote ${path} (${[...PLAN].length} chars)`);
}

main();
