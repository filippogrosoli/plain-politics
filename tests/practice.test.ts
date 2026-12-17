import { test } from "node:test";
import assert from "node:assert/strict";
import { sourceKind, provenance, biasPointers, practiceQuestion, buildPractice } from "../src/practice.ts";
import { courseTopics, topicLabel } from "../src/topics.ts";
import { SAMPLES } from "../src/samples.ts";

const sample = (start: string) => SAMPLES.find((s) => s.text.startsWith(start))!.text;

test("source kind from the opening words", () => {
  assert.equal(sourceKind(sample("FOR IMMEDIATE RELEASE")), "press release");
  assert.equal(sourceKind(sample("Speech by candidate")), "speech");
  assert.equal(sourceKind(sample("The Shared Scooters")), "bill");
  assert.equal(sourceKind(sample("Draft letter to my MP")), "letter");
  assert.equal(sourceKind("Our manifesto for the next five years."), "manifesto");
  assert.equal(sourceKind("Some words with no clue."), "text");
});

test("provenance: who and when come from the heading only", () => {
  assert.deepEqual(provenance(sample("Press release: LPC")).from, "Low Pay Commission");
  assert.equal(provenance(sample("Press release: LPC")).date, "28 October 2026");
  assert.equal(provenance(sample("Speech by candidate")).from, "Alex Rowan");
  // A year in the body ("since 2019") is not the source's date; a bracket in a title is not its author.
  assert.equal(provenance(sample("Speech by candidate")).date, null);
  assert.equal(provenance(sample("The Shared Scooters")).from, null);
  assert.equal(provenance(sample("Address to Congress")).date, "8 December 1941");
});

test("bias pointers are questions about clues, never verdicts", () => {
  const b = biasPointers("This reckless plan will never work. It costs £40 million.");
  assert.ok(b.loaded >= 2 && b.examples.includes("reckless") && b.examples.includes("never"), JSON.stringify(b));
  assert.match(b.evidence, /^We found no “according to” or similar: where do its figures come from\?$/);
  assert.match(b.sides, /^We found no words like “however” or “critics”: does it give another view\?$/);
  const c = biasPointers("According to the ONS, 3% more people voted. However, critics say turnout is still low.");
  assert.match(c.evidence, /^We found words like “according to”/);
  assert.match(c.sides, /is the other view put fairly\?$/);
  // A year is a date, not a figure.
  assert.match(biasPointers("Speech at the 2024 conference about schools.").evidence, /no figures/);
  // "Leader of the Opposition" is a job title, not another view.
  assert.match(biasPointers("The Leader of the Opposition visited a school.").sides, /does it give another view/);
});

test("provenance: realistic headings don't name the wrong source", () => {
  const from = (t: string) => provenance(t).from;
  assert.equal(from("Breaking: PM resigns\n\nText."), null);
  assert.equal(from("Opinion: Why the government is wrong\n\nText."), null);
  assert.equal(from("Mr Speaker: I beg to move that the Bill be read a second time\n\nText."), null);
  assert.equal(from("Press release: Brookfield Borough Council (fictional)\n\nText."), "Brookfield Borough Council");
  assert.equal(from("Statement by the Prime Minister on Ukraine, 3 March 2026"), "Prime Minister");
  // A first line that is a whole paragraph is the text, not a heading.
  const para = "We will build 2,000 homes by 2030 and since 2019 we have cut waiting lists, said the council leader. It was a long night.";
  assert.deepEqual([provenance(para).from, provenance(para).date], [null, null]);
  // Amounts are not years.
  assert.equal(provenance("Budget statement: £2024 million for schools").date, null);
  assert.equal(provenance("Speech by Jo Bloggs, 12 May 2025").date, "12 May 2025");
});

test("source kind: a capital Bill is a law; energy bills and people called Bill are not", () => {
  assert.equal(sourceKind("Energy bill rises hit families this winter."), "text");
  assert.equal(sourceKind("Bill Clinton signs the treaty."), "text");
  assert.equal(sourceKind("The Representation of the People Bill: what it does"), "bill");
});

test("practice question uses each board's command wording and the topic's view", () => {
  const t = courseTopics(sample("The Shared Scooters"), 1)[0];
  assert.equal(t.topic, "Parliament");
  assert.match(practiceQuestion(t, "edexcel"), /^Using the source, evaluate the view that Parliament is effective .* \[30\u00a0marks\]$/);
  assert.match(practiceQuestion(t, "aqa"), /^Analyse and evaluate the arguments in the extract for and against the view that Parliament .* \[25\u00a0marks\]$/);
  assert.match(practiceQuestion(null, "edexcel"), /balanced picture/);
  // Edexcel's US paper has no source question: US topics get its essay wording.
  const us = courseTopics(sample("Address to Congress"), 1)[0];
  assert.equal(us.paper, "US Politics");
  assert.match(practiceQuestion(us, "edexcel"), /^Evaluate the extent to which Congress is an effective check on the President\. \[30\u00a0marks\]$/);
  assert.match(practiceQuestion(us, "aqa"), /^Analyse and evaluate the arguments in the extract/);
  assert.deepEqual(topicLabel(t, "aqa"), { name: "The structure and role of Parliament", paper: "AQA Paper 1, UK" });
  assert.deepEqual(topicLabel(t, "edexcel"), { name: "Parliament", paper: "Edexcel UK Government" });
});

test("every built-in sample gets a full practice without errors", () => {
  for (const s of SAMPLES) {
    for (const board of ["edexcel", "aqa"] as const) {
      const p = buildPractice(s.text, board);
      assert.ok(p.purpose && p.question && p.provenance.heading, s.label);
      assert.ok(!/undefined|null/.test(p.question), p.question);
    }
  }
});
