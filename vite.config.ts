import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// One header and footer for every page: written into <!--site:/page.html--> and <!--foot:page--> when the page is served
// or built, so the pages can never drift apart and nothing moves when the scripts load. The same step adds the small
// script that picks the theme before the page is drawn, and (in a build) preloads the one font file.
const LINKS: [string, string][] = [["/", "Explain"], ["/pack.html", "Teacher pack"], ["/teachers.html", "For teachers"], ["/plans.html", "Plans"]];
const ic = (name: string) => `<i class="ic ic-${name}" aria-hidden="true"></i>`;
// The mark: a speech bubble holding two lines of text.
const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><path class="mark-b" d="M11 3h10a9 9 0 0 1 9 9v2a9 9 0 0 1-9 9h-9l-5.300 4.500A1 1 0 0 1 5 26.800v-6.100A9 9 0 0 1 2 14v-2a9 9 0 0 1 9-9z"/><path class="mark-l" d="M10 10.500h12M10 15.500h7"/></svg>`;
function header(current: string): string {
  const app = current === "/";
  const links = LINKS.map(([href, label]) => `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<header class="site"><div class="wrap site-in">
    <a class="brand" href="/" aria-label="Plain Politics, home">${MARK}<span>Plain Politics</span></a>
    <nav id="site-nav" aria-label="Pages">${links}<a class="nav-lib" href="${app ? "" : "/"}#lib-title">My library</a></nav>
    <a class="icon-btn lib-btn" href="${app ? "" : "/"}#lib-title" aria-label="My library" title="My library">${ic("bookmark")}</a>
    <button id="theme-toggle" class="icon-btn" type="button" aria-label="Switch theme">${ic("theme")}</button>
    <button id="menu-toggle" class="icon-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">${ic("menu")}</button>
  </div></header>`;
}
function footer(page: string): string {
  const install = page === "app" ? `<button id="install" class="link-btn" type="button" hidden>Install the app</button>` : "";
  const note = page === "pack"
    ? "<p>The prompts are worked out from each text's own words, not by AI: pointers to check, not answers. The practice questions are not official questions. Only print texts you may share (GOV.UK: Open Government Licence; Parliament: Open Parliament Licence).</p>"
    : "<p>On your device, your text never leaves your computer. In the cloud, it is sent to Google's Gemini API through Firebase AI Logic.</p>";
  return `<footer class="foot"><div class="wrap foot-in">
    <div class="foot-brand"><span class="brand">${MARK}<span>Plain Politics</span></span>
      <p>Plain Politics explains; it doesn't take sides.${page === "pack" ? "" : " AI can make mistakes, so check important claims against the original source."}</p>${note}</div>
    <nav aria-label="More">${LINKS.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}<a href="/privacy.html">Privacy</a><a href="https://github.com/filippogrosoli/plain-politics">Source on GitHub</a>${install}</nav>
  </div></footer>`;
}
const HEAD = readFileSync(resolve(import.meta.dirname, "src/head.js"), "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\n\s*/g, "\n").trim();
const chrome: Plugin[] = [
  {
    name: "site-header-footer",
    transformIndexHtml: {
      order: "pre",
      handler: (html, ctx) => {
        // The script goes straight after the charset, which must come first. A page without that tag would silently
        // lose its theme and menu, so the build stops instead.
        if (!html.includes('<meta charset="utf-8" />')) throw new Error(`${ctx.filename}: no <meta charset="utf-8" /> to put the theme script after`);
        return html
          .replace('<meta charset="utf-8" />', () => `<meta charset="utf-8" />\n  <script>${HEAD}</script>`)
          .replace(/<!--site:(\S+?)-->/, (_, p) => header(p))
          .replace(/<!--foot:(\S+?)-->/, (_, p) => footer(p));
      },
    },
  },
  {
    name: "preload-font",
    transformIndexHtml: {
      order: "post",
      handler: (_html, ctx) => {
        const font = Object.keys(ctx.bundle ?? {}).find((f) => /inter-latin-wght-normal.*\.woff2$/.test(f));
        return font ? [{ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${font}`, crossorigin: "" }, injectTo: "head" }] : [];
      },
    },
  },
];

const page = (name: string) => resolve(import.meta.dirname, name);
export default defineConfig({
  plugins: chrome,
  build: {
    rolldownOptions: {
      input: {
        main: page("index.html"),
        pack: page("pack.html"),
        teachers: page("teachers.html"),
        plans: page("plans.html"),
        privacy: page("privacy.html"),
      },
    },
  },
});
