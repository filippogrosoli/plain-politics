import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";

// One header and footer for every page: written into <!--site:/page.html--> and <!--foot:page--> when the page is served
// or built, so the pages can never drift apart and nothing moves when the scripts load.
const LINKS: [string, string][] = [["/", "Explain"], ["/pack.html", "Teacher pack"], ["/teachers.html", "For teachers"], ["/plans.html", "Plans"]];
function header(current: string): string {
  const app = current === "/";
  const links = [...LINKS, [app ? "#lib-title" : "/#lib-title", "Library"]].map(([href, label]) =>
    `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const pill = app ? `<div id="device-pill" class="pill" role="status">Checking on-device AI…</div>` : "";
  return `<header class="site"><div class="wrap site-in"><a class="brand" href="/" aria-label="Plain Politics, home">Plain Politics<i></i></a><nav aria-label="Pages">${links}</nav>${pill}</div></header>`;
}
function footer(page: string): string {
  const install = page === "app" ? `<button id="install" class="link-btn" type="button" hidden>Install the app</button>` : "";
  const note = page === "pack"
    ? "<p>The prompts are worked out from each text's own words, not by AI: pointers to check, not answers. The practice questions are not official questions. Only print texts you may share (GOV.UK: Open Government Licence; Parliament: Open Parliament Licence).</p>"
    : "<p>On your device, your text never leaves your computer. In the cloud, it is sent to Google's Gemini API through Firebase AI Logic.</p>";
  return `<footer class="foot"><div class="wrap"><nav aria-label="More">${LINKS.slice(1).map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}<a href="/privacy.html">Privacy</a><a href="https://github.com/filippogrosoli/plain-politics">Source on GitHub</a>${install}</nav><p>Plain Politics explains; it doesn't take sides.${page === "pack" ? "" : " AI can make mistakes, so check important claims against the original source."}</p>${note}</div></footer>`;
}
const chrome: Plugin = {
  name: "site-header-footer",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replace(/<!--site:(\S+?)-->/, (_, p) => header(p)).replace(/<!--foot:(\S+?)-->/, (_, p) => footer(p)),
  },
};

const page = (name: string) => resolve(import.meta.dirname, name);
export default defineConfig({
  plugins: [chrome],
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
