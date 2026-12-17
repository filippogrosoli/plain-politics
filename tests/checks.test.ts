import { test } from "node:test";
import assert from "node:assert/strict";
import { numbersIn, checkNumbers, numberCheckLine } from "../src/numbers.ts";
import { courseTopics } from "../src/topics.ts";
import { SAMPLES } from "../src/samples.ts";

test("numbers: compared on their digits, units and separators dropped", () => {
  assert.deepEqual(numbersIn("£40 million, 1,200 homes, 35% and 2.5 miles in 2027."), ["40", "1200", "35", "25", "2027"]);
});

test("numbers check: every number found -> all clear line", () => {
  const c = checkNumbers("The council will build 1,200 homes with a £40 million loan.", "It builds 1200 homes. The loan is £40 million.");
  assert.deepEqual(c, { checked: 2, missing: [] });
  assert.equal(numberCheckLine(c), "All 2 numbers in this explainer appear in the original.");
});

test("numbers check: a worked-out number is flagged", () => {
  const c = checkNumbers("Bus fares will be cut in half.", "Bus fares fall by 50 percent.");
  assert.deepEqual(c.missing, ["50"]);
  assert.match(numberCheckLine(c), /^0 of 1 numbers appear in the original\. 50 isn't in it as written/);
});

test("numbers check: bullets that end and start with numbers stay separate numbers", () => {
  // The app joins text pieces with a new line, so "…to 2028." + "40 homes…" is never read as 2028.40.
  const c = checkNumbers("The plan runs to 2028 and builds 40 homes.", "The plan runs to 2028.\n40 homes are built.");
  assert.deepEqual(c, { checked: 2, missing: [] });
  assert.deepEqual(numbersIn("In 2028, 40 homes"), ["2028", "40"]);
});

test("numbers check: an explainer in another language matches the original's numbers", () => {
  const original = "It costs £1,200 and rises 2.5% to 1,000,000 people.";
  assert.deepEqual(checkNumbers(original, "Costa 1.200 sterline e sale del 2,5% per 1.000.000 di persone.").missing, []);
  assert.deepEqual(checkNumbers(original, "Il coûte 1\u202f200 livres.").missing, []);
});

test("numbers check: no numbers -> no line; one number -> singular line", () => {
  assert.equal(numberCheckLine(checkNumbers("Words only.", "Still words only.")), "");
  assert.equal(numberCheckLine(checkNumbers("In 1863 he spoke.", "He spoke in 1863.")), "The one number in this explainer appears in the original.");
});

test("course topics: whole words only and two hits needed", () => {
  // "impact" must not count as "MP", "Billion" not as "Bill", one word alone is not enough.
  assert.deepEqual(courseTopics("The impact of a Billion pound plan on parliament."), []);
  const t = courseTopics("MPs in the House of Commons debated the bill at second reading.");
  assert.equal(t[0]?.topic, "Parliament");
});

test("course topics: every built-in sample gets the expected tags (and no wrong ones)", () => {
  const tags = (start: string) => courseTopics(SAMPLES.find((s) => s.text.startsWith(start))!.text).map((t) => t.topic);
  assert.deepEqual(tags("The Shared Scooters"), ["Parliament"]);
  assert.deepEqual(tags("Speech by candidate"), ["Voting behaviour and the media"]);
  assert.deepEqual(tags("Address to Congress"), ["US Congress"]);
  assert.deepEqual(tags("Speech by Emmeline Pankhurst").sort(), ["Democracy and participation", "Voting behaviour and the media"]);
  // No tag is better than a wrong one: these texts don't use two words from any one topic.
  assert.deepEqual(tags("Address by President Abraham Lincoln"), []);
  assert.deepEqual(tags("FOR IMMEDIATE RELEASE"), []);
});

test("course topics: everyday words don't trigger a topic", () => {
  for (const text of [
    "The Senate passed the bill with an amendment, and the legislation now goes to the House.", // US, not UK Parliament
    "Germany's federal government proposed an amendment.",
    "The university president said the administration will cut class sizes.",
    "Energy bills rose after new regulations, the labour market weakened and the opposition complained.",
  ]) assert.deepEqual(courseTopics(text), [], text);
});
