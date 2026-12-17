import { defineConfig } from "vite";
import { resolve } from "node:path";

// Several pages: the app, the teacher pack, the teachers' guide, plans (no payments) and the privacy page.
const page = (name: string) => resolve(import.meta.dirname, name);
export default defineConfig({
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
