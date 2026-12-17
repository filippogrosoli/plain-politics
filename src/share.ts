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
const C = { paper: "#ffffff", ink: "#14161a", ink2: "#3d434d", muted: "#5b6270", line: "#dde0e6", rust: "#a13f17", stop: "#c4562a", slate: "#3e4a5b" };
const F = {
  serif: '"Literata Variable", Georgia, serif',
  sans: '"Libre Franklin Variable", system-ui, sans-serif',
};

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
    document.fonts.load(`800 56px ${F.sans}`),
    document.fonts.load(`700 56px ${F.serif}`),
    document.fonts.load(`400 28px ${F.serif}`),
    document.fonts.load(`700 20px ${F.sans}`),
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
  ctx.fillStyle = C.ink;
  ctx.font = `800 52px ${F.sans}`;
  ctx.letterSpacing = "-1.6px";
  ctx.fillText("Plain Politics", M, 118);
  const brand = ctx.measureText("Plain Politics").width;
  ctx.letterSpacing = "0px";
  ctx.beginPath();
  ctx.arc(M + brand + 8, 112, 6.5, 0, 2 * Math.PI);
  ctx.fillStyle = C.stop;
  ctx.fill();
  ctx.fillStyle = C.muted;
  ctx.font = `500 25px ${F.sans}`;
  ctx.textAlign = "right";
  ctx.fillText(p.date, W - M, 116);
  ctx.textAlign = "left";

  // Headline
  let y = 252;
  ctx.fillStyle = C.ink;
  ctx.font = `800 62px ${F.sans}`;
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
    { ...p.second, color: C.rust },
    ...(p.third ? [{ ...p.third, color: C.ink }] : []),
  ];
  y += 6;
  for (const [i, s] of sections.entries()) {
    // A section only starts if its title and at least one line fit above the foot.
    if (!s.items.length || y + 110 > H - 170) continue;
    rule(ctx, y, 2, C.line);
    y += 50;
    ctx.fillStyle = s.color;
    ctx.font = `700 29px ${F.sans}`;
    ctx.fillText(s.title, M, y);
    y += 14;
    ctx.font = `400 30px ${F.serif}`;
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
  ctx.fillStyle = device ? C.ink : C.slate;
  ctx.font = `700 27px ${F.sans}`;
  ctx.fillText(device ? "Ran on your device" : "Ran in the cloud", M, H - 96);
  ctx.fillStyle = C.muted;
  ctx.font = `500 23px ${F.sans}`;
  ctx.fillText(device ? `Nothing sent · ${p.seconds} s` : `Google Gemini · ${p.seconds} s`, M, H - 62);
  ctx.textAlign = "right";
  ctx.fillText("plain-politics-app.web.app", W - M, H - 62);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not draw the picture."))), "image/png"));
}
