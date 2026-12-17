// The teacher pack page: edit up to five texts, preview the worksheets, print. No AI, nothing sent anywhere.
import "./page.ts";
import { escapeHtml } from "./markdown.ts";
import { SAMPLES } from "./samples.ts";
import type { Board } from "./topics.ts";
import { MAX_TEXTS, MIN_CHARS, loadPack, makeSheet, parseWeekly, savePack, usableTexts, type PackText, type Sheet, type WeeklySet } from "./packcore.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string): void { try { localStorage.setItem(k, v); } catch { /* private window: fine */ } },
};

let texts: PackText[] = loadPack(store.get("pp-pack"));
let board: Board = store.get("pp-board") === "aqa" ? "aqa" : "edexcel";
let weekly: WeeklySet | null = null;

const slots = $("slots");
const preview = $("pack-preview");
const printBtn = $<HTMLButtonElement>("print-pack");
const addBtn = $<HTMLButtonElement>("add-text");

// Says so if the browser won't keep the pack (storage full or blocked), instead of failing quietly.
function save(): void {
  let kept = true;
  try { localStorage.setItem("pp-pack", savePack(texts)); } catch { kept = false; }
  $("save-note").hidden = kept;
}

// The editing boxes. Redrawn only when texts are added or removed, so typing never loses focus.
function drawSlots(): void {
  slots.innerHTML = texts.map((t, i) => `
    <fieldset class="slot" data-i="${i}">
      <legend>Text ${i + 1}</legend>
      <label>Title <input type="text" data-k="title" value="${escapeHtml(t.title)}" placeholder="e.g. Votes at 16: the government's plan" /></label>
      <label>Where it's from <input type="text" data-k="source" value="${escapeHtml(t.source)}" placeholder="e.g. GOV.UK, 3 December 2026, Open Government Licence v3.0" /></label>
      <label>The text <textarea data-k="text" rows="6" placeholder="Paste the text (a paragraph or more)">${escapeHtml(t.text)}</textarea></label>
      <button type="button" class="btn remove" data-remove="${i}">Remove text ${i + 1}</button>
    </fieldset>`).join("");
  $("empty-note").hidden = texts.length > 0;
  addBtn.disabled = texts.length >= MAX_TEXTS;
}

const lines = (n: number) => `<div class="write-lines" aria-hidden="true">${"<span></span>".repeat(n)}</div>`;

function sheetHtml(s: Sheet, n: number): string {
  const p = s.practice;
  const topics = s.topics.length
    ? s.topics.map((t) => `${escapeHtml(t.name)} <small>(${escapeHtml(t.paper)})</small>`).join(" · ")
    : "No course topic matched by its words: you choose one.";
  return `<article class="sheet">
    <header class="sheet-head"><span class="checks-label">Source ${n}</span><span class="sheet-meta">${s.readingAge ? `Reading age about ${s.readingAge}` : ""}</span></header>
    <h3>${escapeHtml(s.title)}</h3>
    ${s.source ? `<p class="sheet-source">${escapeHtml(s.source)}</p>` : `<p class="sheet-source warn">Add where this text is from before you print.</p>`}
    <p class="sheet-topics"><span class="checks-label">Topics</span> ${topics}</p>
    <div class="sheet-text">${s.text.split(/\n\s*\n/).map((para) => `<p>${escapeHtml(para.trim())}</p>`).join("")}</div>
    <div class="sheet-qs">
      <h4>1. Provenance</h4><p>${p.provenance.from ? `It says it is from ${escapeHtml(p.provenance.from)}${p.provenance.date ? `, ${escapeHtml(p.provenance.date)}` : ""}.` : "It doesn't say who it is from."} Who wrote or said it, when, and for whom?</p>${lines(2)}
      <h4>2. Purpose</h4><p>It looks like a ${escapeHtml(p.kind)}. ${escapeHtml(p.purpose)} What does this one want its audience to think or do?</p>${lines(2)}
      <h4>3. Bias</h4><ul>${[p.bias.loaded ? `${p.bias.loaded} loaded word${p.bias.loaded === 1 ? "" : "s"} found, such as ${p.bias.examples.map((w) => `“${escapeHtml(w)}”`).join(", ")}: how ${p.bias.loaded === 1 ? "does it" : "do they"} shape the message?` : "No loaded words from our list: what does it leave out?", escapeHtml(p.bias.evidence), escapeHtml(p.bias.sides)].map((x) => `<li>${x}</li>`).join("")}</ul>${lines(3)}
      <h4>4. Practice question <small>(not from a real paper)</small></h4><p class="sheet-q">${escapeHtml(p.question)}</p>${lines(8)}
    </div>
  </article>`;
}

function drawPreview(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-board]")) b.setAttribute("aria-pressed", String(b.dataset.board === board));
  const ready = usableTexts(texts);
  const short = texts.filter((t) => t.text.trim() && t.text.trim().length < MIN_CHARS).length;
  printBtn.disabled = ready.length === 0;
  const count = $("pack-count");
  const said = ready.length
    ? `${ready.length} text${ready.length === 1 ? "" : "s"} ready to print${short ? `; ${short} too short to use` : ""}.`
    : texts.length ? "Paste a paragraph or more in a text box to make a sheet." : "";
  // Only when it changes, so screen readers don't hear it after every key press.
  if (count.textContent !== said) count.textContent = said;
  if (!ready.length) { preview.innerHTML = `<p class="note">The worksheets appear here as you add texts.</p>`; return; }
  const sheets = ready.map((t) => makeSheet(t, board));
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  preview.innerHTML = `<article class="sheet cover">
      <p class="cover-brand">Plain Politics</p>
      <h3>Source pack</h3>
      <p class="sheet-meta">${escapeHtml(date)} · ${board === "aqa" ? "AQA" : "Edexcel"} topic names</p>
      <ol>${sheets.map((s) => `<li><b>${escapeHtml(s.title)}</b>${s.topics[0] ? ` · ${escapeHtml(s.topics[0].name)}` : ""}</li>`).join("")}</ol>
      <p class="note">For each source: read it, then answer the four questions. The prompts were made from each text's own words, without AI: they are clues to check, not answers. The practice questions are not from real exam papers.</p>
    </article>` + sheets.map((s, i) => sheetHtml(s, i + 1)).join("");
}

slots.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  const i = Number(el.closest<HTMLElement>(".slot")?.dataset.i);
  const k = el.dataset.k as keyof PackText | undefined;
  if (!k || !texts[i]) return;
  texts[i][k] = el.value;
  save();
  drawPreview();
});
slots.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-remove]");
  if (!b) return;
  const i = Number(b.dataset.remove);
  texts.splice(i, 1);
  save(); drawSlots(); drawPreview();
  // Focus moves to the box that took its place (or the one before it), not to the end of the list.
  const next = slots.querySelectorAll<HTMLElement>(".slot")[Math.min(i, texts.length - 1)];
  (next?.querySelector<HTMLElement>("input") ?? addBtn).focus();
});
addBtn.addEventListener("click", () => {
  if (texts.length >= MAX_TEXTS) return;
  texts.push({ title: "", source: "", text: "" });
  save(); drawSlots(); drawPreview();
  slots.querySelector<HTMLInputElement>(".slot:last-of-type input")?.focus();
});
function replaceAll(next: PackText[]): void {
  if (texts.some((t) => t.text.trim()) && !confirm("Replace the texts in your pack?")) return;
  texts = next.slice(0, MAX_TEXTS);
  save(); drawSlots(); drawPreview();
}
$("load-samples").addEventListener("click", () => {
  // The four "Today" samples (three made up, one real GOV.UK release) and one real historical speech.
  const pick = SAMPLES.filter((s) => !s.history && !/letter to my MP/i.test(s.label)).concat(SAMPLES.filter((s) => s.history).slice(0, 1));
  replaceAll(pick.map((s) => {
    const [first, ...rest] = s.text.split(/\n/);
    return { title: s.label, source: first.trim(), text: rest.join("\n").trim() };
  }));
});
$("load-weekly").addEventListener("click", () => { if (weekly) replaceAll(weekly.texts); });
$("clear-all").addEventListener("click", () => {
  if (!texts.length || !confirm("Clear every text from your pack?")) return;
  texts = [];
  save(); drawSlots(); drawPreview();
});
$("board-seg").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-board]");
  if (!b) return;
  board = b.dataset.board === "aqa" ? "aqa" : "edexcel";
  store.set("pp-board", board);
  drawPreview();
});
printBtn.addEventListener("click", () => window.print());

// This week's ready-made set, if one has been published with the site. An empty set
// keeps the button hidden.
fetch("/weekly/latest.json", { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => {
    weekly = parseWeekly(data, import.meta.env.DEV);
    if (!weekly) return;
    const btn = $("load-weekly");
    btn.textContent = `Load this week's set (${weekly.week})`;
    btn.hidden = false;
    const note = $("weekly-note");
    note.textContent = "This week's set: real texts that may be reused (each sheet says where it is from and under which licence). Chosen to cover different topics, not to favour any side.";
    note.hidden = false;
  })
  .catch(() => { /* offline or no set this week: the button stays hidden */ });

drawSlots();
drawPreview();
