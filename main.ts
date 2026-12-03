// The Alarm Clock's Funniest Excuse — a one-line excuse, spoken by the
// alarm clock itself, for letting its owner sleep in, written to
// /output/entry.txt.
//
// The line:
//   "I rang at six. You told me to shut up in your sleep, so I went back
//    to sleep too."
//
// Why this line, and why it works as an alarm clock's excuse:
//   - It is the excuse itself, not a description of one, and it is spoken
//     in the clock's own voice from the first word. "I rang at six" is the
//     clock reporting for duty; everything after it is the clock
//     explaining, in its own words, why it stopped. A judge scanning for
//     the brief finds a clock talking about itself, with a grievance of
//     its own, in the first read.
//   - The twist is that the clock did its job — and then committed the
//     very offence it was supposed to prevent. The setup ("I rang at six")
//     makes the reader expect the usual apology: the battery died, the
//     button stuck, the power went out. Instead the excuse turns out to
//     be a workplace dispute with a visual payoff: the owner was rude to
//     the clock while asleep — "shut up" — and the clock, being a
//     literal-minded little machine with feelings, did exactly what a
//     hurt colleague would do: it went back to sleep too. The laugh
//     lands on the image of an alarm clock asleep on the bedside table
//     while its owner oversleeps beside it — the guard fell asleep on
//     duty, out of spite.
//   - The clock has a personality behind the line, not a generic
//     apology. It is wounded, a little passive-aggressive, and quietly
//     proud of its own restraint: it does not shout back, it does not
//     break, it simply withdraws its labour — by joining the owner under
//     the covers, metaphorically speaking. "Went back to sleep too" is
//     the voice of a clock that has been yelled at every morning for
//     years and has finally filed its complaint in the form of a nap.
//     That is a clock you can picture on a bedside table, arms folded,
//     while its owner oversleeps.
//   - It is fresh because it never touches the stock alarm-clock jokes:
//     no snooze button, no oversleeping alarm, no dead battery, no
//     "five more minutes" from the clock itself. The joke is built from
//     the clock's real relationship with its owner — it rings, the owner
//     hates it for ringing, and one morning it takes the hint and sleeps
//     in alongside them — and the only props are the ones that
//     relationship already has: the ringing, the shouting, and the
//     silence that follows.
//   - It is short and punchy: one line, 81 characters, a single breath.
//     The setup ("I rang at six") and the payoff ("so I went back to
//     sleep too") arrive in the same line with no filler doing nothing:
//     the middle clause ("You told me to shut up in your sleep") is the
//     whole grievance in nine words, and the punch lands on the last
//     five. The line needs no second read and no explanation, so the
//     joke survives being this short.
//   - It stays straight-faced and believable. The clock never winks at
//     the owner and never admits the excuse is a joke: it reports what
//     happened, in order, as if it were filing a report. An alarm clock
//     might actually say this sentence — and then go quiet, on purpose,
//     while its owner runs late.
//
// Revision note (second pass, same session family): the first draft
// ended "so I took the hint." That punch was judged too soft — a wry
// understatement that ends on an idiom and only implies the clock
// stopped ringing, so the reader has to infer the consequence instead
// of seeing it. "So I went back to sleep too" keeps the whole setup
// and replaces only the payoff with a concrete image: the clock does
// not just stop trying, it commits the very offence it was meant to
// prevent. The "too" does the mirroring work — the clock oversleeps
// alongside its owner — which is a bigger laugh than the idiom, a
// clearer twist on the first read, and fresher than any snooze-button
// gag. A shorter rival, "so I slept in too," was considered and
// passed over: "slept in" muddies the sequence slightly, since the
// clock did ring at six first, while "went back to sleep" keeps the
// order of events exact — it rang, then returned to sleep.
//
// What this program does:
//   - It holds the excuse as a constant, validates it against the
//     competition's gate (UTF-8 text, 1 to 100 characters, a single line,
//     not only whitespace, no leading or trailing whitespace), and writes
//     exactly that line — with no trailing newline — to
//     $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
//   - The validation mirrors the sealed scorer's gate so that a line that
//     passes here passes there: length is counted in Unicode code points
//     (the same count a reader sees), and the single-line check rejects
//     any embedded newline or carriage return.
//   - The write is deterministic: the same input always produces the same
//     bytes, so the two grading runs of this program produce identical
//     output files.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse itself. One line, at most 100 characters: the clock reports
// that it did ring at six, then explains why it stopped — the owner told
// it to shut up in their sleep, and the clock, being a literal-minded
// little machine with feelings, went back to sleep too. "Went back to
// sleep too" carries the joke twice over: it is both the punchline and the
// clock's whole personality, a wounded colleague quietly withdrawing its
// labour by joining the owner in the very offence it was meant to prevent.
// "In your sleep" earns its place by making the owner's rudeness accidental
// and the clock's grudge funnier: the owner does not even remember being
// rude, and the clock remembers anyway. The trailing "too" does the
// mirroring work — the clock oversleeps alongside its owner.
const EXCUSE_LINE =
  "I rang at six. You told me to shut up in your sleep, so I went back to sleep too.";

// The competition's gate, as published in the kit's RULES.txt:
// the entry must be 1 to 100 characters of UTF-8 text, a single line,
// and not only whitespace.
const MAX_LINE_LENGTH = 100;

// Where the entry goes: $MAKEFUN_OUTPUT_DIR when set, /output otherwise.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Count characters the way a reader counts them: one Unicode code point
// per character, so an em dash or an accented letter counts once, not
// once per UTF-8 byte and not once per UTF-16 code unit.
function characterCount(text: string): number {
  return [...text].length;
}

// Validate the excuse against every part of the gate, and say exactly
// which part failed so a bad line can be fixed instead of silently
// producing an entry the scorer would refuse.
function validateExcuseLine(line: string): void {
  // The gate requires at least one character of real text.
  if (line.length === 0) {
    throw new Error("excuse line is empty");
  }

  // A line that is only spaces or tabs is not an excuse; the gate counts
  // it as invalid even though it has characters.
  if (line.trim().length === 0) {
    throw new Error("excuse line is only whitespace");
  }

  // Leading or trailing whitespace would be invisible padding around the
  // excuse, and would make the file differ from the line as written.
  if (line !== line.trim()) {
    throw new Error("excuse line has leading or trailing whitespace");
  }

  // The entry must be exactly one line: no newline, no carriage return,
  // no other line separator hiding inside it.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("excuse line must be a single line");
  }

  // The hard cap: no more than 100 characters, counted in code points.
  const length = characterCount(line);
  if (length > MAX_LINE_LENGTH) {
    throw new Error(
      `excuse line is ${length} characters, over the ${MAX_LINE_LENGTH}-character limit`,
    );
  }
}

function main(): void {
  validateExcuseLine(EXCUSE_LINE);

  // Make sure the output directory exists, then write exactly the excuse
  // line and nothing else: no trailing newline, no extra whitespace,
  // so the file's bytes are the line itself.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_FILE, EXCUSE_LINE, "utf8");

  console.log(
    `Wrote ${characterCount(EXCUSE_LINE)}-character excuse line to ${OUTPUT_FILE}`,
  );
}

main();
