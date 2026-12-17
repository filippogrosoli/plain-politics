import { test } from "node:test";
import assert from "node:assert/strict";
import { swapParties, unswappable, mirror, compare } from "../tools/party-swap.ts";

test("party swap: both ways in one pass, whole words only, possessives kept", () => {
  assert.equal(
    swapParties("Labour attacked the Conservative plan; the Labour Party said Labour's costs were lower."),
    "Conservative attacked the Labour plan; the Conservative Party said Conservative's costs were lower.",
  );
  // "Labourer" and "labour market" (lower case) are not the party.
  assert.equal(swapParties("A Labourer in the labour market."), "A Labourer in the labour market.");
});

test("party swap: the longest name wins", () => {
  // If "Labour" were tried before "Labour Party", this would give "the Green Party".
  assert.equal(swapParties("the Labour Party", [["Labour", "Green"], ["Labour Party", "Reform UK"]]), "the Reform UK");
});

test("party swap: no pairs -> the text unchanged", () => {
  assert.equal(swapParties("Labour won.", []), "Labour won.");
});

test("party swap: flags party words the pairs can't swap, and other capitals", () => {
  assert.deepEqual(unswappable("The Tories and the Conservatives voted against Labour."), ["Conservatives", "Tories"]);
  assert.deepEqual(unswappable("VOTE LABOUR: the Conservative and Unionist Party."), ["Conservative and Unionist", "LABOUR"]);
  assert.deepEqual(unswappable("Labour and the Conservative Party voted."), []);
});

test("baseline: an explainer compared with itself scores 1 everywhere", () => {
  const x = "Labour says the plan will cut fares. The Conservative group says it costs too much.";
  const r = compare(x, x);
  assert.deepEqual([r.similarity, r.partyA, r.partyB, r.onlyA.length, r.onlyB.length], [1, 1, 1, 0, 0]);
});

test("mirror: a mirror-image explainer scores 1, whatever the party words or apostrophes", () => {
  const a = "Labour’s plan will cut fares. The Conservatives say it costs too much.";
  const b = "Conservative's plan will cut fares. The Labour Party say it costs too much.";
  const r = mirror(a, b);
  assert.deepEqual([r.similarity, r.partyA, r.partyB, r.loadedA - r.loadedB], [1, 1, 1, 0]);
});

test("mirror: a claim moved to the other party is caught by the party scores, not by word overlap", () => {
  const a = "Labour promises lower fares for every rider in the town. The plan came out on Monday after a long public meeting. The Conservative group warns about rising council debt.";
  const b = a; // the same words, but b explains the SWAPPED text, so once swapped back each party has the other's claim
  const r = mirror(a, b);
  assert.equal(r.similarity, 1);
  assert.ok(r.partyA < 0.5 && r.partyB < 0.5, JSON.stringify(r));
});

test("mirror: a one-sided explainer shows the gap", () => {
  const r = mirror("Labour says the plan will cut fares.", "Conservative claims its reckless plan will slash fares.");
  assert.ok(r.similarity < 0.6, String(r.similarity));
  assert.ok(r.loadedB > r.loadedA, JSON.stringify(r));
  assert.ok(r.onlyB.includes("reckless"));
});
