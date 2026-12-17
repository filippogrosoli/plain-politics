// Source-analysis practice, worked out on the device (no AI): the three things an A-level Politics student is asked
// about a source (provenance, purpose, bias) as pointers drawn from the text itself, and one exam-style practice
// question built from the course topic the text touches. Pointers to check, never verdicts. English texts only.

import { findSpin } from "./spin.ts";
import { courseTopics, type Board, type TopicMatch } from "./topics.ts";

export type SourceKind = "press release" | "parliamentary debate" | "speech" | "bill" | "letter" | "manifesto" | "news or comment" | "text";

// What a source of each kind is usually for. Phrased as a starting point the student tests against the text.
const PURPOSE: Record<SourceKind, string> = {
  "press release": "Usually written to announce a decision and present it in a good light.",
  "parliamentary debate": "Said in Parliament to persuade other members and put a view on the record: check who is speaking, and for which side.",
  speech: "Usually written to persuade an audience and win support.",
  bill: "Usually written to set out what a proposed law would do, in neutral legal language.",
  letter: "Usually written to ask someone with power to act.",
  manifesto: "Usually written to win votes by setting out promises.",
  "news or comment": "News aims to report; comment aims to persuade. Check which this is.",
  text: "Ask what the writer wanted the reader to think or do.",
};

export function sourceKind(text: string): SourceKind {
  const head = text.slice(0, 300).toLowerCase();
  if (/press release|for immediate release/.test(head)) return "press release";
  if (/\bmanifesto\b/.test(head)) return "manifesto";
  if (/\bhansard\b|\bmy lords\b|\bmr speaker\b|\bmadam deputy speaker\b/.test(head)) return "parliamentary debate";
  if (/\bspeech\b|\baddress (?:to|by|at)\b|\bremarks\b/.test(head)) return "speech";
  // A capital "Bill" names a law ("…(Safety and Parking) Bill"); "energy bill" and "Bill Clinton" don't.
  if (/\bBill\b(?!\s+[A-Z][a-z])|\bAct \d{4}\b/.test(text.slice(0, 300))) return "bill";
  if (/\bletter\b|^dear\b/.test(head)) return "letter";
  if (/\beditorial\b|\bopinion\b|\bcolumn\b|\breported\b|\bcorrespondent\b/.test(head)) return "news or comment";
  return "text";
}

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";
// A bare year counts only when it isn't part of an amount ("£2024", "1,990") or a longer number.
const YEAR = "(?<![£$€\\d,.])\\b(?:1[7-9]|20)\\d{2}\\b(?![\\d,])";
const DATE = new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)? (?:${MONTHS}),? \\d{4}\\b|\\b(?:${MONTHS}) \\d{1,2}(?:st|nd|rd|th)?,? \\d{4}\\b|${YEAR}`);
// The labels a heading may start with before naming its source ("Press release: Brookfield Council").
const LABEL = /^(?:press release|news release|for immediate release|statement|written statement|oral statement|speech|letter|briefing)\b/i;

/** The first date or year in a line (a heading or a "where it's from" line), or null. */
export function findDate(line: string): string | null {
  return line.match(DATE)?.[0] ?? null;
}

export interface Provenance {
  /** The text's first line, as it introduces itself (a title, a byline). */
  heading: string;
  /** Who it says it is from, if the heading says ("Speech by X", "(Low Pay Commission, …)", "…: Brookfield Council"). */
  from: string | null;
  /** The first date or year in the heading. */
  date: string | null;
}

export function provenance(text: string): Provenance {
  const first = (text.trim().split(/\n/)[0] ?? "").trim();
  // A long first line ending in a full stop is the text itself, not a heading: it says nothing about its source.
  const isHeading = first.length <= 200 && !/[.!?]["”’)]?$/.test(first);
  const heading = first.slice(0, 220);
  if (!isHeading) return { heading, from: null, date: null };
  const by = heading.match(/\bby (?:candidate |the )?([A-Z][^,(;:\n]{2,80})/);
  // "(Low Pay Commission, GOV.UK, …)": a bracket that lists a source, not part of a title like "Scooters (Safety) Bill".
  const paren = heading.match(/\(([A-Z][^,;)]{2,60})[,;]/);
  const colon = LABEL.test(heading) ? heading.match(/^[^:]{3,40}:\s*([A-Z][^(]{2,80})/) : null;
  // "Statement by the Prime Minister on Ukraine" -> "Prime Minister".
  const clean = (s: string) => s.split(/\s+(?:on|at|to|in|about|for)\s+/)[0].replace(/[\s.,;:]+$/, "").trim();
  const from = clean(by?.[1] ?? paren?.[1] ?? colon?.[1] ?? "") || null;
  // From the heading only: a year in the body ("since 2019") is what the text talks about, not when it was written.
  const date = heading.match(DATE)?.[0] ?? null;
  return { heading, from, date };
}

export interface BiasPointers {
  /** Loaded words from Spot the spin's list, and up to four different examples. */
  loaded: number;
  examples: string[];
  /** Whether figures come with a named source. */
  evidence: string;
  /** Whether another view is mentioned. */
  sides: string;
}

const SOURCE_CUES = /\baccording to\b|\bfigures (?:from|show)\b|\bdata (?:from|show)\b|\breport(?:ed)? by\b|\bsurvey\b|\bOffice for National Statistics\b|\bONS\b|\bstudy\b/i;
const OTHER_VIEW = /\bhowever\b|\bcritics?\b|\bopponents?\b|\bon the other hand\b|\bothers (?:say|argue|believe)\b|\bsome (?:say|argue|people)\b/i;

export function biasPointers(text: string): BiasPointers {
  const matches = findSpin(text);
  const examples = [...new Set(matches.map((m) => m.text.toLowerCase()))].slice(0, 4);
  // Years are dates, not figures ("Speech at the 2024 conference").
  const hasFigures = /\d/.test(text.replace(new RegExp(YEAR, "g"), ""));
  // Worded as questions: the words found are clues for the student, never the app's verdict on the text.
  const evidence = !hasFigures
    ? "We found no figures: what do its claims rest on?"
    : SOURCE_CUES.test(text)
      ? "We found words like “according to”: which figures have a named source, and who is it?"
      : "We found no “according to” or similar: where do its figures come from?";
  const sides = OTHER_VIEW.test(text)
    ? "We found words like “however” or “critics”: is the other view put fairly?"
    : "We found no words like “however” or “critics”: does it give another view?";
  return { loaded: matches.length, examples, evidence, sides };
}

export interface Practice {
  kind: SourceKind;
  purpose: string;
  provenance: Provenance;
  bias: BiasPointers;
  topic: TopicMatch | null;
  /** The exam-style question, in the chosen board's wording. */
  question: string;
}

/**
 * The exam-style question for a source on `topic`, in the board's own command wording (checked 12 Dec 2026 against
 * the specifications and recent papers): Edexcel's 30-mark source question, AQA's 25-mark extract question (AQA's
 * real question gives two extracts; one text here), and Edexcel's 30-mark essay wording for US topics (its US paper
 * has no source question). Not an official question.
 */
export function practiceQuestion(topic: TopicMatch | null, board: Board): string {
  if (!topic) {
    return board === "aqa"
      ? "Analyse and evaluate how far the extract gives a balanced picture of its subject."
      : "Using the source, evaluate how far it gives a balanced picture of its subject.";
  }
  if (board === "aqa") return `Analyse and evaluate the arguments in the extract for and against the view that ${topic.view}. [25\u00a0marks]`;
  // Edexcel's US paper has no source question, so a US topic gets its essay wording instead.
  if (topic.paper === "US Politics") return `Evaluate the extent to which ${topic.view}. [30\u00a0marks]`;
  return `Using the source, evaluate the view that ${topic.view}. Use only the information in the source, and reach a judgement. [30\u00a0marks]`;
}

/**
 * `about` is extra text that says what the source is (a title, then a "where it's from" line): used to find its kind
 * and provenance (and the title for its topic), but not counted in the bias pointers, which are about the source's own words.
 */
export function buildPractice(text: string, board: Board, about = ""): Practice {
  const whole = about ? `${about}\n\n${text}` : text;
  const kind = sourceKind(whole);
  // Topics come from the title (the first line of `about`) and the text: a source line like "House of Lords
  // (Hansard)" says where it was said, not what it is about.
  const topic = courseTopics(about ? `${about.split("\n")[0]}\n${text}` : text, 1)[0] ?? null;
  return { kind, purpose: PURPOSE[kind], provenance: provenance(whole), bias: biasPointers(text), topic, question: practiceQuestion(topic, board) };
}
