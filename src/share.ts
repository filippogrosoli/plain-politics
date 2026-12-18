// "Share picture": draws the explainer as a picture on a canvas (1080 x 1350, the
// portrait size Instagram and WhatsApp show best), all in the browser. Only the explainer goes on the
// picture, never the original text.

export interface FrontPage {
  headline: string;
  first: { title: string; items: string[] };
  second: { title: string; items: string[] };
  third?: { title: string; items: string[] };
  ranOn: "on_device" | "in_cloud";
  seconds: string;
  date: string;
}

const W = 1080;
const H = 1350;
const M = 72; // side margin
const C = { paper: "#ffffff", ink: "#0f1437", ink2: "#3b4163", muted: "#5c6383", line: "#e0e2ef", accent: "#3f35e5" };
const FONT = '"Inter Variable", system-ui, sans-serif';
// The mark: a speech bubble holding two lines of text (the same shape as in the page header).
const BUBBLE = "M11 3h10a9 9 0 0 1 9 9v2a9 9 0 0 1-9 9h-9l-5.3 4.5A1 1 0 0 1 5 26.8v-6.1A9 9 0 0 1 2 14v-2a9 9 0 0 1 9-9z";

// Breaks text into lines that fit the width; the last allowed line ends with "…" if text is left over.
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= width || !line) {
      line = test;
      continue;
    }
    lines.push(line);
    line = words[i];
    if (lines.length === maxLines) {
      let last = lines[maxLines - 1];
      while (ctx.measureText(`${last}…`).width > width && last.includes(" ")) last = last.slice(0, last.lastIndexOf(" "));
      lines[maxLines - 1] = `${last.replace(/[,.;:]$/, "")}…`;
      return lines;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function rule(ctx: CanvasRenderingContext2D, y: number, h: number, color = C.ink): void {
  ctx.fillStyle = color;
  ctx.fillRect(M, y, W - 2 * M, h);
}

export async function drawFrontPage(p: FrontPage): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`800 56px ${FONT}`),
    document.fonts.load(`400 28px ${FONT}`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  // Brand and date
  ctx.textAlign = "left";
  ctx.save();
  ctx.translate(M, 66);
  ctx.scale(2, 2);
  ctx.fillStyle = C.accent;
  ctx.fill(new Path2D(BUBBLE));
  ctx.strokeStyle = C.paper;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M10 10.5h12M10 15.5h7"));
  ctx.restore();
  ctx.fillStyle = C.ink;
  ctx.font = `800 46px ${FONT}`;
  ctx.letterSpacing = "-1.4px";
  ctx.fillText("Plain Politics", M + 82, 112);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = C.muted;
  ctx.font = `500 25px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(p.date, W - M, 116);
  ctx.textAlign = "left";

  // Headline
  let y = 252;
  ctx.fillStyle = C.ink;
  ctx.font = `800 62px ${FONT}`;
  ctx.letterSpacing = "-1.8px";
  for (const line of wrap(ctx, p.headline, W - 2 * M, 5)) {
    ctx.textAlign = "left";
    ctx.fillText(line, M, y);
    y += 70;
  }
  ctx.letterSpacing = "0px";

  // Two sections, one under the other
  const sections = [
    { ...p.first, color: C.ink },
    { ...p.second, color: C.accent },
    ...(p.third ? [{ ...p.third, color: C.ink }] : []),
  ];
  y += 6;
  for (const [i, s] of sections.entries()) {
    // A section only starts if its title and at least one line fit above the foot.
    if (!s.items.length || y + 110 > H - 170) continue;
    rule(ctx, y, 2, C.line);
    y += 50;
    ctx.fillStyle = s.color;
    ctx.font = `700 29px ${FONT}`;
    ctx.fillText(s.title, M, y);
    y += 14;
    ctx.font = `400 30px ${FONT}`;
    for (const item of s.items.slice(0, 3)) {
      const lines = wrap(ctx, item, W - 2 * M - 34, 2);
      if (y + 42 + 40 * (lines.length - 1) > H - 175) break;
      y += 42;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(M + 6, y - 10, 5, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = C.ink;
      for (const [j, line] of lines.entries()) {
        ctx.textAlign = "left";
        ctx.fillText(line, M + 34, y + j * 40);
      }
      y += 40 * (lines.length - 1);
    }
    y += 34;
  }

  // Foot: where it ran, and the address
  rule(ctx, H - 150, 2, C.line);
  const device = p.ranOn === "on_device";
  ctx.fillStyle = C.ink;
  ctx.font = `700 27px ${FONT}`;
  ctx.fillText(device ? "Ran on your device" : "Ran in the cloud", M, H - 96);
  ctx.fillStyle = C.muted;
  ctx.font = `500 23px ${FONT}`;
  ctx.fillText(device ? `Nothing sent · ${p.seconds} s` : `Google Gemini · ${p.seconds} s`, M, H - 62);
  ctx.textAlign = "right";
  ctx.fillText("plain-politics-app.web.app", W - M, H - 62);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not draw the picture."))), "image/png"));
}
