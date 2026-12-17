import { test } from "node:test";
import assert from "node:assert/strict";
import { usableTexts, parseWeekly, savePack, loadPack, makeSheet, MAX_TEXTS } from "../src/packcore.ts";

const long = "The Government has today announced new rules for how Parliament scrutinises the Bill at second reading.";

test("usable texts: trimmed, too-short dropped, five boxes at most, untitled ones keep their box's number", () => {
  const many = Array.from({ length: 7 }, (_, i) => ({ title: i === 1 ? "  " : `T${i}`, source: " s ", text: `  ${long} ${i}  ` }));
  const out = usableTexts([{ title: "short", source: "", text: "Too short." }, ...many]);
  // Boxes 1-5 only: box 1 is too short, box 3 has no title.
  assert.deepEqual(out.map((t) => t.title), ["T0", "Text 3", "T2", "T3"]);
  assert.equal(out[0].source, "s");
  assert.equal(usableTexts(many).length, MAX_TEXTS);
});

test("weekly set: well-formed entries kept with a one-line source; malformed ones dropped", () => {
  const w = parseWeekly({ week: "7-12 Dec", texts: [
    { title: "A", from: "GOV.UK", date: "3 December 2026", url: "https://www.gov.uk/x", licence: "Open Government Licence v3.0", excerpt: long },
    { title: "", excerpt: long }, { title: "No text", excerpt: "short" }, null, 7,
  ] });
  assert.ok(w);
  assert.equal(w.texts.length, 1);
  assert.equal(w.texts[0].source, "GOV.UK · 3 December 2026 · https://www.gov.uk/x · Open Government Licence v3.0");
  for (const bad of [null, "x", {}, { week: 1, texts: [] }, { week: "w", texts: "no" }, { week: "w", texts: [] }]) assert.equal(parseWeekly(bad), null);
});

test("a DRAFT weekly set is refused unless drafts are allowed (dev server); an empty set shows nothing", () => {
  const draft = { status: "DRAFT: not checked yet", week: "7-12 Dec", texts: [{ title: "A", from: "GOV.UK", excerpt: long }] };
  assert.equal(parseWeekly(draft), null);
  assert.equal(parseWeekly(draft, true)?.texts.length, 1);
  assert.equal(parseWeekly({ week: "", texts: [] }), null);
});

test("saved pack: round trip, and broken storage reads as an empty pack", () => {
  const texts = [{ title: "A", source: "B", text: long }];
  assert.deepEqual(loadPack(savePack(texts)), texts);
  for (const bad of [null, "", "{", "42", '{"a":1}', "[null, 3]"]) assert.deepEqual(loadPack(bad), []);
});

test("sheet: the teacher's source line is the provenance; topics come from title and text, not the source line", () => {
  const s = makeSheet({ title: "Fiscal Devolution", source: "House of Commons (Hansard): questions · 8 December 2026", text: "The Minister said a share of income tax will go to mayors from 2028 under the new model for local areas. Members asked how the money would be shared between regions, and whether poorer places would lose out over the next few years." }, "aqa");
  assert.equal(s.practice.provenance.from, "House of Commons (Hansard): questions");
  assert.equal(s.practice.provenance.date, "8 December 2026");
  assert.equal(s.practice.kind, "parliamentary debate");
  assert.deepEqual(s.topics.map((t) => t.name), ["Devolution"]);
  assert.equal(typeof s.readingAge, "number");
});
