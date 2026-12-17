// Numbers check, worked out on the device (no AI). The prompt tells the model to copy every number exactly as the
// text writes it, so a number in the explainer that the original never wrote is worth a second look. This is the
// same rule tools/accuracy.mjs measures offline, now shown to the reader after every explainer.

// A number with its separators: "1,200", "1.200" (Italian/German), "1 200" with a no-break space (French), "2.5",
// "2,5". A plain space never joins two numbers ("In 2028, 40 homes" stays two numbers).
export const NUM = /\d+(?:[.,  ]\d+)*/g;

// Numbers are compared on their digits only, so "1,200" = "1.200" = "1 200" and "2.5" = "2,5": the explainer may be
// in another language than the original. "£40 million" -> "40", "35%" -> "35". A trailing full stop is not part of a
// number ("in 2028." -> "2028").
export function numberKey(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function numbersIn(text: string): string[] {
  return (text.match(NUM) ?? []).map(numberKey);
}

export interface NumberCheck {
  /** Different numbers found in the explainer. */
  checked: number;
  /** Those the original never writes, in the order they first appear (as the explainer writes them). */
  missing: string[];
}

export function checkNumbers(original: string, explainer: string): NumberCheck {
  const inOriginal = new Set(numbersIn(original));
  const seen = new Map<string, string>();
  for (const raw of explainer.match(NUM) ?? []) if (!seen.has(numberKey(raw))) seen.set(numberKey(raw), raw);
  return { checked: seen.size, missing: [...seen].filter(([key]) => !inOriginal.has(key)).map(([, raw]) => raw) };
}

/** The line shown under the explainer, or "" when there is nothing to check. */
export function numberCheckLine(c: NumberCheck): string {
  if (c.checked === 0) return "";
  if (c.missing.length === 0) {
    return c.checked === 1
      ? "The one number in this explainer appears in the original."
      : `All ${c.checked} numbers in this explainer appear in the original.`;
  }
  const list = c.missing.join("; ");
  const verb = c.missing.length === 1 ? "isn't" : "aren't";
  return `${c.checked - c.missing.length} of ${c.checked} numbers appear in the original. ${list} ${verb} in it as written: check against the original.`;
}
