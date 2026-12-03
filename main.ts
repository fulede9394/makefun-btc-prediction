/**
 * Bitcoin Prediction Price Tomorrow — entry writer.
 *
 * Writes the forecast for the December 6, 2026 close to /output/entry.txt.
 * The competition gate requires UTF-8 text of 1 to 280 characters that is
 * not only white space; validate() enforces that plus the presence of a
 * dollar price before anything is written.
 */

import * as fs from "node:fs";
import * as path from "node:path";

interface ForecastSpec {
  /** The full forecast text, exactly as it must appear in entry.txt. */
  readonly text: string;
  /** Maximum characters allowed by the competition gate. */
  readonly maxChars: number;
  /** File name written under the output directory. */
  readonly fileName: string;
}

const FORECAST: ForecastSpec = {
  text: "Bitcoin closes December 6, 2026 at $54,800. Today's 11% plunge to $53,000 was panic, not a broken thesis; oversold bounces typically reclaim a third of the drop. ETF outflows and the December 9 Fed decision cap the recovery — if $50,000 breaks, this call is wrong.",
  maxChars: 280,
  fileName: "entry.txt",
};

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return "/output";
}

function validate(spec: ForecastSpec): void {
  if (spec.text.trim().length === 0) {
    throw new Error("forecast text must not be only white space");
  }
  if (spec.text.length < 1 || spec.text.length > spec.maxChars) {
    throw new Error(
      `forecast must be 1 to ${spec.maxChars} characters, got ${spec.text.length}`,
    );
  }
  if (!/\$\d[\d,]*/.test(spec.text)) {
    throw new Error("forecast must state a specific dollar price");
  }
  if (spec.text.includes("\n")) {
    throw new Error("forecast must be a single passage without line breaks");
  }
}

function writeEntry(spec: ForecastSpec): string {
  validate(spec);
  const dir = resolveOutputDir();
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, spec.fileName);
  fs.writeFileSync(target, spec.text, "utf8");
  return target;
}

function main(): void {
  const written = writeEntry(FORECAST);
  console.log(`wrote ${FORECAST.text.length} characters to ${written}`);
}

main();
