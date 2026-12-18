# Writes the icon block of src/style.css (between the ICONS markers) from the outlines below: one set, one stroke.
# Run: python3 tools/build-css-icons.py
import pathlib, re, urllib.parse
ICONS = {
 "shield": '<path d="M12 3l7 3v5.500c0 4.300-2.900 7.900-7 9.500-4.100-1.600-7-5.200-7-9.500V6z"/><path d="M9 12l2.200 2.200 4-4.200"/>',
 "quote": '<path d="M10 6.500C6.800 7.500 5 10 5 13.500V17h5v-5H7.300c.2-1.700 1.100-2.800 2.700-3.500zM19 6.500c-3.200 1-5 3.500-5 7V17h5v-5h-2.700c.2-1.700 1.100-2.800 2.700-3.500z"/>',
 "doc": '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 "people": '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6"/><circle cx="17" cy="9" r="2.500"/><path d="M17.500 14.200c2.100.6 3.500 2.500 3.500 4.800"/>',
 "search": '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
 "book": '<path d="M12 6.500C10.500 5.200 8.300 4.500 5.500 4.500H3V18h2.500c2.800 0 5 .700 6.500 2 1.500-1.300 3.700-2 6.500-2H21V4.500h-2.500c-2.800 0-5 .700-6.500 2zM12 6.500V20"/>',
 "help": '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.700 2.200c-.8.4-1.200 1-1.200 1.800M12 16.800v.010"/>',
 "megaphone": '<path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M18 9.500a3.500 3.500 0 0 1 0 5M8 15v3.500a1.500 1.500 0 0 0 3 0V16.500"/>',
 "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
 "agree": '<circle cx="12" cy="12" r="9"/><path d="M8 12.200l2.800 2.800L16 9.500"/>',
 "differ": '<path d="M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4M20 16H7"/>',
 "chevron": '<path d="M9 5l7 7-7 7"/>',
 "arrow": '<path d="M4 12h15M13 6l6 6-6 6"/>',
 "camera": '<rect x="3" y="6.500" width="18" height="13.500" rx="2.500"/><path d="M8 6.500L9.500 4h5L16 6.500"/><circle cx="12" cy="13" r="3.500"/>',
 "video": '<rect x="3" y="6" width="12.500" height="12" rx="2.500"/><path d="M15.500 10.500L21 7.500v9l-5.500-3"/>',
 "link": '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
 "settings": '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
 "close": '<path d="M6 6l12 12M18 6L6 18"/>',
 "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
 "moon": '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
 "bookmark": '<path d="M7 3.500h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.500a1 1 0 0 1 1-1z"/>',
 "lock": '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
 "play": '<path d="M7 4.500v15l12-7.500z"/>',
 "stop": '<rect x="6" y="6" width="12" height="12" rx="2"/>',
 "copy": '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
 "print": '<path d="M7 8V3.500h10V8M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6.500" rx="1"/>',
 "image": '<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="10" r="1.700"/><path d="M20.500 15L16 10.500l-8 8"/>',
 "check": '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 "alert": '<path d="M12 4l9 15.500H3z"/><path d="M12 10v4.500M12 17.300v.010"/>',
 "eye": '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
 "pencil": '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500z"/><path d="M14.500 6l3 3"/>',
}
# Icons placed in the markup as <i class="ic ic-name">; the rest are used from style.css through var(--i-name).
USED = ["shield", "camera", "video", "link", "settings", "search", "menu", "bookmark"]
def uri(body):
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'>{body.replace(chr(34), chr(39))}</svg>"
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe="/:='() ,.-") + '")'
block = "/* ICONS:START (written by tools/build-css-icons.py) */\n:root {\n" + "".join(f"  --i-{k}: {uri(v)};\n" for k, v in ICONS.items()) + "}\n" + "".join(f".ic-{k} {{ --i: var(--i-{k}); }}\n" for k in USED) + "/* ICONS:END */"
p = pathlib.Path(__file__).resolve().parent.parent / "src/style.css"
s = p.read_text()
s = re.sub(r"/\* ICONS:START.*?ICONS:END \*/", lambda m: block, s, flags=re.S)
p.write_text(s)
print(len(ICONS), "icons,", len(block), "bytes")
