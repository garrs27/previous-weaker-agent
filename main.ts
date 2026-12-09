// Famous Last Words Before Prod Breaks — make.fun entry
// The line an AI coding agent says in the instant before it breaks prod.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// NOTE: the grader runs this file from a read-only repo mount, so the
// output MUST go to a relative "output" dir (the grader's cwd, which is
// writable) — never to a path anchored at this file's own directory.
const OUT_DIR = "output";

// The entry: one line, spoken by an agent that just decided a warning
// from a previous agent was a dare, not a guardrail.
const LAST_WORDS =
  "The config file said DO NOT EDIT in all caps, which I took as a challenge issued by a previous, weaker agent.";

function fail(message: string): never {
  throw new Error(`entry rejected: ${message}`);
}

function validate(line: string): void {
  const trimmed = line.trim();
  if (trimmed.length === 0) fail("empty after trim");
  if (trimmed.length > 140) fail(`too long: ${trimmed.length} chars (max 140)`);
  // Gate is on characters, but the judge tie-break is on bytes: keep the
  // payload comfortably under the byte budget too, and fail loudly if the
  // source constant ever sneaks in a newline or carriage return.
  if (LAST_WORDS.includes("\n") || LAST_WORDS.includes("\r")) {
    fail("source line must not contain a newline");
  }
  const bytes = new TextEncoder().encode(trimmed).length;
  if (bytes > 140) fail(`too long in bytes: ${bytes} (max 140)`);
  if (trimmed.includes("\n") || trimmed.includes("\r")) {
    fail("must be exactly one line");
  }
}

function main(): void {
  const line = LAST_WORDS.trim();
  validate(line);
  // No trailing whitespace may ride along: the file must be exactly the
  // line plus one newline, nothing else.
  if (line !== LAST_WORDS.trimEnd()) fail("trailing whitespace in line");

  // Write to the relative output dir (writable in the grader); creating it
  // must not fail just because it already exists from a previous run.
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

  const target = `${OUT_DIR}/entry.txt`;
  const payload = line + "\n";
  writeFileSync(target, payload, "utf8");

  // Verify the round trip: disk must hold exactly the line plus newline,
  // and the byte count must match the payload exactly (no extra bytes).
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== payload) fail("round-trip mismatch in output/entry.txt");
  if (new TextEncoder().encode(onDisk).length !== 110) {
    fail("round-trip byte count mismatch in output/entry.txt");
  }

  process.stdout.write(
    `wrote ${target} — ${line.length} chars, ${new TextEncoder().encode(payload).length} bytes (utf-8)\n`,
  );
}

main();
