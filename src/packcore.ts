// The teacher pack, worked out on the device (no AI, nothing sent): up to five source texts, each turned into a
// worksheet with its course topics, reading age, provenance/purpose/bias prompts and an exam-style question.
// Pure functions, so they can be unit-tested; src/pack.ts draws them on the page.

import { buildPractice, findDate, type Practice } from "./practice.ts";
import { courseTopics, topicLabel, type Board } from "./topics.ts";
import { readingAge } from "./readability.ts";

export const MAX_TEXTS = 5;
/** Shorter texts can't carry a source question (the app's own minimum for an explainer is 40 characters). */
export const MIN_CHARS = 40;

export interface PackText {
  title: string;
  /** Where it is from: body, date, link and licence, as one line. */
  source: string;
  text: string;
}

export interface Sheet extends PackText {
  readingAge: number | null;
  topics: { name: string; paper: string }[];
  practice: Practice;
}

export function makeSheet(t: PackText, board: Board): Sheet {
  // The title and "where it's from" line say what the source is: they help find its kind and topics.
  const about = [t.title, t.source].filter(Boolean).join("\n");
  const practice = buildPractice(t.text, board, about);
  // The teacher's own "where it's from" line is the best provenance there is.
  if (t.source) practice.provenance = { ...practice.provenance, from: t.source.split(" · ")[0].trim(), date: findDate(t.source) ?? practice.provenance.date };
  return {
    ...t,
    readingAge: readingAge(t.text)?.age ?? null,
    topics: courseTopics(`${t.title}\n${t.text}`).map((m) => topicLabel(m, board)),
    practice,
  };
}

/** The texts that can go in a pack: trimmed, long enough, at most five. An untitled one keeps its box's number. */
export function usableTexts(texts: PackText[]): PackText[] {
  return texts
    .slice(0, MAX_TEXTS)
    .map((t, i) => ({ title: t.title.trim() || `Text ${i + 1}`, source: t.source.trim(), text: t.text.trim() }))
    .filter((t) => t.text.length >= MIN_CHARS);
}

export interface WeeklySet {
  week: string;
  texts: PackText[];
}

/**
 * A ready-made weekly set (public/weekly/latest.json, made by hand from texts that may be reused, such as GOV.UK
 * under the Open Government Licence). Anything malformed is dropped rather than shown half-filled. A set whose
 * `status` starts with "DRAFT" is not yet checked by a person: refused unless `allowDraft` (the dev server only).
 */
export function parseWeekly(data: unknown, allowDraft = false): WeeklySet | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { week?: unknown; texts?: unknown; status?: unknown };
  if (typeof d.week !== "string" || !Array.isArray(d.texts)) return null;
  if (!allowDraft && typeof d.status === "string" && /^\s*draft/i.test(d.status)) return null;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const texts = d.texts.flatMap((raw): PackText[] => {
    if (!raw || typeof raw !== "object") return [];
    const r = raw as Record<string, unknown>;
    const text = str(r.excerpt) || str(r.text);
    const title = str(r.title);
    if (!title || text.length < MIN_CHARS) return [];
    const source = [str(r.from), str(r.date), str(r.url), str(r.licence)].filter(Boolean).join(" · ");
    return [{ title, source, text }];
  });
  return texts.length ? { week: d.week, texts: texts.slice(0, MAX_TEXTS) } : null;
}

/** The pack as kept in this browser (localStorage), and read back defensively. */
export function savePack(texts: PackText[]): string {
  return JSON.stringify(texts.slice(0, MAX_TEXTS).map(({ title, source, text }) => ({ title, source, text })));
}
export function loadPack(saved: string | null): PackText[] {
  if (!saved) return [];
  try {
    const arr = JSON.parse(saved);
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, MAX_TEXTS).flatMap((r) =>
      r && typeof r === "object" ? [{ title: String(r.title ?? ""), source: String(r.source ?? ""), text: String(r.text ?? "") }] : []);
  } catch {
    return [];
  }
}
