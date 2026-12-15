import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The one line this entry submits: a believable, specific excuse for missing a 9 AM call.
const LINE =
  "I missed the 9 AM call because I was busy winning an argument with my coffee maker.";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkLine(line: string): void {
  if (typeof line !== "string") fail("the line is not a string");
  if (line.length === 0) fail("the line is empty");
  if (line.length > 120) fail(`the line is ${line.length} characters, over the 120 limit`);
  if (!line.trim()) fail("the line is only white space");
  if (line.includes("\n") || line.includes("\r")) fail("the line must be a single line");
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code === 0x7f) fail("the line contains a DEL character");
    if (code < 0x20 && ch !== "\t") fail(`the line contains control character U${code.toString(16)}`);
  }
}

function main(): void {
  checkLine(LINE);

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, LINE, "utf8");

  const written = readFileSync(OUT_FILE, "utf8");
  if (written !== LINE) fail("the file did not read back as written");

  const sha256 = createHash("sha256").update(LINE, "utf8").digest("hex");
  process.stdout.write(
    `entry.txt: ${Buffer.byteLength(LINE, "utf8")} bytes, single line, sha256 ${sha256}\n`,
  );
}

main();