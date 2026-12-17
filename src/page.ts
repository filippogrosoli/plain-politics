// Shared by the plain pages (teacher pack, teachers' guide, plans, privacy): the app's fonts and look.
import "@fontsource/unifrakturmaguntia/latin-400.css";
import "@fontsource-variable/literata/opsz.css";
import "@fontsource-variable/literata/opsz-italic.css";
import "@fontsource-variable/libre-franklin/wght.css";
import "./style.css";
import "./pages.css";

const today = document.getElementById("today");
if (today) today.textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
