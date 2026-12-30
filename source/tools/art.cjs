// Draws the article, About and Careers graphics in assets/work/art-*.webp.
// Run from source: node tools/art.cjs
const { chromium } = require("playwright");
const { readFileSync, writeFileSync } = require("fs");
const { join } = require("path");
const assets = join(__dirname, "../assets");
const ink = "#191916", paper = "#fcfbf7", hot = "#ff602a", pine = "#184636",
  green = "#b2d0c5", blue = "#b3cbed", cobalt = "#264ab9", amber = "#ecb662",
  lilac = "#c5c1d8", clay = "#d7aca0";

const rect = (x, y, w, h, fill, r = 0, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const text = (x, y, size, fill, value, more = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${value}</text>`;
// The dashed path and open arrowhead come from the Projectory wordmark.
const path = (d, tip, angle = 0, colour = ink, w = 15) =>
  `<g fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">
  <path d="${d}" stroke-dasharray="${w * 2.3} ${w * 2.1}"/>
  <path d="M-36 40 0 0 36 40" transform="translate(${tip}) rotate(${angle})"/></g>`;
const at = (x, y, body, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">${body}</g>`;
const check = (x, y, colour) =>
  `<path d="M${x - 32} ${y + 2}l22 24 42-50" fill="none" stroke="${colour}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`;
const handset = (x, y, s, colour) =>
  `<path transform="translate(${x} ${y}) scale(${s}) translate(-12 -12)" fill="${colour}" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.57 1 1 0 0 1-.25 1z"/>`;

function calendar() {
  let out = "";
  for (let i = 0; i < 15; i++) {
    const x = 360 + (i % 5) * 190, y = 215 + Math.floor(i / 5) * 190;
    if (i < 7) out += rect(x, y, 170, 170, pine, 22) + check(x + 85, y + 85, green);
    else if (i === 7) out += rect(x, y, 170, 170, hot, 22) + rect(x + 54, y + 48, 22, 74, ink, 5) + rect(x + 94, y + 48, 22, 74, ink, 5);
    else out += rect(x + 4, y + 4, 162, 162, "none", 20, `stroke="${pine}" stroke-width="6" stroke-dasharray="20 17"`);
  }
  return out;
}
function sheet() {
  let out = rect(350, 235, 800, 560, paper, 18);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++)
    out += rect(385 + c * 195, 279 + r * 112, [120, 88, 134, 70][(r * 3 + c) % 4], 22, r ? "#c9c8c0" : ink, 11);
  for (let r = 1; r < 5; r++) out += rect(350, 235 + r * 112, 800, 4, "#dddcd3");
  for (let c = 1; c < 4; c++) out += rect(350 + c * 195, 235, 4, 560, "#dddcd3");
  return out + at(800, 430, rect(0, 0, 470, 330, hot, 26) + rect(48, 54, 190, 28, ink, 14) +
    rect(48, 112, 290, 20, "#191916aa", 10) + rect(48, 226, 160, 56, ink, 28) + rect(226, 226, 90, 56, "none", 28, `stroke="${ink}" stroke-width="6"`), -9);
}
function local() {
  return [330, 235, 140].map((r) => `<circle cx="590" cy="560" r="${r}" fill="#fcfbf7" fill-opacity=".28"/>`).join("") +
    path("M640 420C730 210 860 200 945 330", "962 358", 151) +
    `<path d="M590 690C500 570 465 520 465 460a125 125 0 0 1 250 0c0 60-35 110-125 230Z" fill="${ink}"/><circle cx="590" cy="460" r="48" fill="${amber}"/>` +
    rect(985, 200, 310, 610, ink, 48) + rect(1007, 222, 266, 566, paper, 30) +
    rect(1045, 290, 150, 24, ink, 12) + rect(1045, 334, 190, 18, "#c9c8c0", 9) + rect(1045, 366, 130, 18, "#c9c8c0", 9) +
    `<circle cx="1140" cy="595" r="100" fill="${hot}"/>` + handset(1140, 595, 4.4, ink);
}
function policy() {
  const doc = (fill, date, label, bar) => rect(0, 0, 400, 500, fill, 24) + text(44, 108, 74, ink, date) +
    text(44, 162, 36, ink, label, 'opacity=".72"') + [260, 312, 250, 190].map((w, i) => rect(44, 232 + i * 48, w, 18, bar, 9)).join("");
  return at(395, 285, doc(hot, "1 March", "In force", "#19191666"), -5) + at(850, 275, doc(paper, "10 March", "Newest email", "#c9c8c0"), 6) +
    path("M1010 238C940 130 770 120 680 200", "656 228", -139);
}
function submit() {
  return rect(350, 235, 400, 150, paper, 75) + text(550, 332, 76, ink, "Submit", 'text-anchor="middle"') +
    path("M550 440C560 700 760 770 860 610S1080 330 1120 480", "1127 525", 172, hot, 17) +
    rect(960, 590, 330, 190, green, 22) + `<path d="M960 650h95l28 48h84l28-48h95" fill="none" stroke="#202d28" stroke-width="13"/>`;
}
function listing() {
  return text(825, 440, 178, ink, "Waterproof", 'text-anchor="middle"') + rect(370, 372, 910, 20, hot, 10, 'transform="rotate(-2 825 382)"') +
    rect(345, 540, 960, 220, ink, 110) + text(825, 690, 122, paper, "Water-resistant", 'text-anchor="middle"');
}
// Same three moments, laid out for wide and narrow crops.
function enquiry([sx, sy], [px, py], [rx, ry], arcs) {
  return arcs + at(sx, sy, rect(0, 0, 690, 132, paper, 66) + `<circle cx="72" cy="61" r="21" fill="none" stroke="${ink}" stroke-width="9"/><path d="m88 77 17 18" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>` + text(134, 83, 48, ink, "Generator repair in Agra")) +
    at(px, py, `<circle cx="125" cy="125" r="125" fill="${hot}"/>` + handset(125, 125, 5.6, ink)) +
    at(rx, ry, rect(0, 0, 560, 270, green, 30) + text(46, 92, 46, ink, "Call back at 10:00") + text(46, 146, 34, ink, "Ravi · Workshop", 'opacity=".72"') + rect(46, 184, 170, 46, ink, 23) + text(131, 217, 28, paper, "Assigned", 'text-anchor="middle"'));
}
const seat = (x, y) => `<circle cx="${x}" cy="${y}" r="180" fill="none" stroke="${ink}" stroke-width="13" stroke-dasharray="30 27"/>` +
  `<path d="M${x - 58} ${y}h116M${x} ${y - 58}v116" stroke="${ink}" stroke-width="15" stroke-linecap="round"/>`;
const circle = (x, y, fill) => `<circle cx="${x}" cy="${y}" r="190" fill="${fill}"/>`;
const arch = (x, y, fill) => `<path d="M${x - 190} ${y + 190}V${y}a190 190 0 0 1 380 0v190Z" fill="${fill}"/>`;
const quarter = (x, y, fill) => `<path d="M${x - 190} ${y + 190}V${y - 190}a380 380 0 0 1 380 380Z" fill="${fill}"/>`;

const art = {
  "brand-voice": [1650, green, calendar()],
  "custom-or-off-the-shelf": [1650, blue, sheet()],
  "local-search": [1650, amber, local()],
  "recall-policy": [1650, lilac, policy()],
  "crm-handoff": [1650, "#202d28", submit()],
  "listing-review": [1650, clay, listing()],
  about: [2650, pine, enquiry([190, 330], [1220, 420], [1880, 330],
    path("M560 500C660 820 1010 830 1150 640", "1180 602", 38, paper) + path("M1500 480C1600 300 1720 290 1810 400", "1838 436", 142, paper))],
  "about-small": [1600, pine, enquiry([100, 130], [250, 560], [920, 560],
    path("M850 215C1010 260 930 420 700 470S560 560 545 610", "530 652", 196, paper) + path("M560 780C660 860 760 850 850 760", "876 732", 45, paper))],
  careers: [2650, lilac, circle(420, 500, pine) + arch(875, 500, hot) + quarter(1330, 500, cobalt) + rect(1595, 310, 380, 380, amber) + seat(2240, 500)],
  "careers-small": [1600, lilac, circle(400, 290, pine) + arch(800, 290, hot) + quarter(400, 710, cobalt) + rect(610, 520, 380, 380, amber) + seat(1220, 500)],
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const font = readFileSync(join(assets, "instrument-sans.woff2")).toString("base64");
  for (const [name, [width, colour, body]] of Object.entries(art)) {
    await page.setViewportSize({ width, height: 1000 });
    await page.setContent(`<style>@font-face{font-family:I;src:url(data:font/woff2;base64,${font});font-weight:400 700}
      body{margin:0}svg{display:block}text{font-family:I;font-weight:580;letter-spacing:-.032em;word-spacing:.04em}</style>
      <svg width="${width}" height="1000">${rect(0, 0, width, 1000, colour)}${body}</svg>`);
    await page.evaluate(() => document.fonts.ready);
    const png = (await page.screenshot()).toString("base64");
    const webp = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d").drawImage(img, 0, 0);
      return canvas.toDataURL("image/webp", 0.92).split(",")[1];
    }, png);
    writeFileSync(join(assets, "work", `art-${name}.webp`), Buffer.from(webp, "base64"));
  }
  await browser.close();
})();
