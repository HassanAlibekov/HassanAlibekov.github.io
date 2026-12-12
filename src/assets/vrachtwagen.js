// Tekent een vrachtwagen die volledig uit vallende code bestaat.
// Het beeld is een raster: elke cel is één teken, en de functie "vorm" bepaalt
// hoe fel een cel oplicht. Zo blijft de vrachtwagen leesbaar tussen de code.

const canvas = document.querySelector("#vrachtwagen");
const knop = document.querySelector("#rit-knop");
const ctx = canvas.getContext("2d");

const TEKENS = "01{}[]()<>;=+*/&|#$%RITROUTEHALTELADINGPLANNING0123456789";
const STAPPEN_PER_SECONDE = 18;

// Pixelletters voor op de oplegger, 7 cellen hoog. Het woord komt uit de
// taalbestanden; gebruik je een nieuwe letter, teken ze dan hier bij.
const LETTERS = {
  A: [".11.", "1..1", "1..1", "1111", "1..1", "1..1", "1..1"],
  C: [".111", "1...", "1...", "1...", "1...", "1...", ".111"],
  D: ["111.", "1..1", "1..1", "1..1", "1..1", "1..1", "111."],
  E: ["1111", "1...", "1...", "111.", "1...", "1...", "1111"],
  G: [".111", "1...", "1...", "1.11", "1..1", "1..1", ".111"],
  H: ["1..1", "1..1", "1..1", "1111", "1..1", "1..1", "1..1"],
  I: ["1", "1", "1", "1", "1", "1", "1"],
  L: ["1...", "1...", "1...", "1...", "1...", "1...", "1111"],
  N: ["1..1", "11.1", "11.1", "1.11", "1.11", "1..1", "1..1"],
  O: [".11.", "1..1", "1..1", "1..1", "1..1", "1..1", ".11."],
  P: ["111.", "1..1", "1..1", "111.", "1...", "1...", "1..."],
  T: ["111", ".1.", ".1.", ".1.", ".1.", ".1.", ".1."],
  U: ["1..1", "1..1", "1..1", "1..1", "1..1", "1..1", ".11."],
  Б: ["1111", "1...", "1...", "111.", "1..1", "1..1", "111."],
  И: ["1..1", "1..1", "1.11", "1.11", "11.1", "11.1", "1..1"],
  П: ["1111", "1..1", "1..1", "1..1", "1..1", "1..1", "1..1"],
};
// Cyrillische letters met dezelfde vorm als een Latijnse.
const ZELFDE = { А: "A", Е: "E", Н: "H", О: "O", Р: "P", С: "C", Т: "T" };
const woord = [...canvas.dataset.woord].map((l) => LETTERS[ZELFDE[l] ?? l]).filter(Boolean);
const opschriftMet = (tussenruimte) =>
  Array.from({ length: 7 }, (_, rij) => woord.map((l) => l[rij]).join(".".repeat(tussenruimte)));

const HOOGTE = 24; // rijen van dak tot wegdek
const CABINE = 16;
let cel, kolommen, rijen, oplegger, opschrift, tekens, regen;
let tijd = 0;

const willekeurig = (n) => Math.floor(Math.random() * n);

function meet() {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  cel = width < 400 ? 6 : width < 640 ? 7 : width < 1000 ? 9 : 11;
  // Past het woord of de hoogte niet, dan worden de cellen kleiner.
  const nodig = opschriftMet(1)[0].length + 4;
  const ruimte = () => Math.ceil(width / cel) - CABINE - 5;
  while (cel > 4 && (ruimte() < nodig || height / cel < HOOGTE + 4)) cel--;
  kolommen = Math.ceil(width / cel);
  oplegger = Math.max(nodig, Math.min(62, ruimte()));
  rijen = Math.ceil(height / cel);
  opschrift = [3, 2, 1].map(opschriftMet).find((o) => o[0].length <= oplegger - 8) ?? opschriftMet(1);
  tekens = Array.from({ length: kolommen * rijen }, () => TEKENS[willekeurig(TEKENS.length)]);
  regen = Array.from({ length: kolommen }, () => ({
    y: Math.random() * rijen * 2 - rijen,
    snelheid: 0.35 + Math.random() * 0.65,
    staart: 8 + willekeurig(16),
  }));
}

// Geeft [felheid, soort] voor een punt in de vrachtwagen, of null erbuiten.
function vorm(x, y) {
  const lengte = oplegger + 1 + CABINE;
  if (x < 0 || x >= lengte + 14 || y < 0 || y >= HOOGTE) return null;

  // Wielen: drie assen onder de oplegger, twee onder de trekker.
  const assen = [5, 14, 23, oplegger - 1, oplegger + 12];
  if (oplegger < 40) assen.splice(2, 1);
  for (const as of assen) {
    const dx = x - as;
    const dy = y - 20;
    const r = Math.hypot(dx, dy);
    if (r > 4.6 || (r > 3.6 && y < 16)) continue;
    if (r > 3.6) return [0, "vlak"]; // wielkast: houdt het wiel los van de rest
    if (r > 2.2) return [1, "lijn"];
    const spaak = Math.abs(Math.sin(Math.atan2(dy, dx) * 1.5 - tijd * 0.35));
    return r < 1 || spaak > 0.75 ? [0.7, "lijn"] : [0, "vlak"];
  }

  // Oplegger
  if (x < oplegger && y <= 15) {
    const lx = x - Math.floor((oplegger - opschrift[0].length) / 2);
    if (opschrift[y - 4]?.[lx] === "1") return [1, "wit"];
    const rand = x === 0 || x === oplegger - 1 || y === 0 || y === 15;
    return rand ? [1, "lijn"] : [0.26, "vlak"];
  }

  // Trekker
  const cx = x - oplegger - 1;
  if (cx >= 0 && cx < CABINE && y >= 2 && y <= 18) {
    const schuin = Math.max(0, 8 - y) * 0.55; // schuine voorruit
    const voorkant = CABINE - 1 - Math.floor(schuin);
    if (cx > voorkant) return null;
    if (y >= 16 && cx >= CABINE - 2) return [1, "wit"]; // koplamp
    if (cx === 0 || cx === voorkant || y === 2 || y === 18) return [1, "lijn"];
    if (y >= 5 && y <= 9 && cx >= 7) {
      const kader = y === 5 || y === 9 || cx === 7 || cx === voorkant - 1;
      return kader ? [0.9, "lijn"] : [0.06, "vlak"];
    }
    if (cx === 6 && y > 4) return [0.7, "lijn"]; // deur
    return [0.38, "vlak"];
  }

  // Chassis
  if (x < lengte - 4 && (y === 17 || y === 18)) return [0.55, "lijn"];

  // Lichtbundel
  const voor = x - lengte;
  if (voor >= 0 && Math.abs(y - 17 - voor * 0.15) <= 1 + voor * 0.22) return [0.5 * (1 - voor / 14), "licht"];
  return null;
}

function teken() {
  const { width, height } = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);
  ctx.font = `600 ${cel * 1.15}px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lengte = oplegger + 1 + CABINE;
  const doel = Math.floor((kolommen - lengte) / 2);
  const t = Math.min(1, tijd / 40);
  const links = Math.round(doel - (1 - t) ** 3 * (doel + lengte + 14)); // komt aangereden
  const boven = Math.max(1, rijen - HOOGTE - 3);
  const weg = boven + HOOGTE;

  for (let k = 0; k < kolommen; k++) {
    const druppel = regen[k];
    for (let r = 0; r < rijen; r++) {
      const afstand = druppel.y - r;
      const spoor = afstand >= 0 && afstand < druppel.staart ? 1 - afstand / druppel.staart : 0;
      const deel = vorm(k - links, r - boven);
      let alfa;
      let kleur = "77, 255, 136";

      if (deel) {
        const [felheid, soort] = deel;
        alfa = soort === "vlak" ? felheid * (0.65 + spoor * 1.9) : felheid;
        if (soort === "wit" || soort === "licht") kleur = "255, 255, 255";
      } else if (r === weg) {
        alfa = 0.6;
      } else if (r === weg + 2) {
        alfa = (k + Math.floor(tijd * 1.5)) % 12 < 6 ? 0.5 : 0; // wegmarkering
        kleur = "255, 255, 255";
      } else {
        alfa = r < weg ? spoor * 0.2 : 0;
      }

      if (alfa < 0.03) continue;
      // Een gekleurd blokje achter het teken maakt de omtrek leesbaar.
      const blok = deel && { lijn: 0.38, vlak: 0.3, wit: 0.92, licht: 0 }[deel[1]] * alfa;
      if (blok) {
        ctx.fillStyle = `rgba(${kleur}, ${blok})`;
        ctx.fillRect(k * cel, r * cel, cel - 1, cel - 1);
      }
      if (deel?.[1] === "wit") {
        kleur = "0, 0, 0";
        alfa = 0.4; // zachte tekens, zodat het opschrift zelf leesbaar blijft
      }
      ctx.fillStyle = `rgba(${kleur}, ${Math.min(1, alfa)})`;
      ctx.fillText(tekens[r * kolommen + k], (k + 0.5) * cel, (r + 0.5) * cel);
    }
  }
}

function stap() {
  tijd += 1;
  for (const druppel of regen) {
    druppel.y += druppel.snelheid;
    if (druppel.y - druppel.staart > rijen) druppel.y = -willekeurig(rijen);
  }
  for (let i = 0; i < tekens.length * 0.03; i++) {
    tekens[willekeurig(tekens.length)] = TEKENS[willekeurig(TEKENS.length)];
  }
}

const minderBeweging = window.matchMedia("(prefers-reduced-motion: reduce)");
let rijdt = !minderBeweging.matches;
let zichtbaar = true;
let vorige = 0;
let frame = 0;

function lus(nu) {
  frame = requestAnimationFrame(lus);
  if (nu - vorige < 1000 / STAPPEN_PER_SECONDE) return;
  vorige = nu;
  stap();
  teken();
}

function bijwerken() {
  cancelAnimationFrame(frame);
  knop.textContent = rijdt ? knop.dataset.pauzeer : knop.dataset.rijden;
  if (rijdt && zichtbaar) frame = requestAnimationFrame(lus);
}

knop.addEventListener("click", () => {
  rijdt = !rijdt;
  bijwerken();
});
new IntersectionObserver(([item]) => {
  zichtbaar = item.isIntersecting;
  bijwerken();
}).observe(canvas);

let formaat = "";
new ResizeObserver(() => {
  const nieuw = `${canvas.clientWidth}x${canvas.clientHeight}`;
  if (nieuw === formaat) return;
  formaat = nieuw;
  meet();
  teken();
}).observe(canvas);

meet();
if (!rijdt) tijd = 40; // zonder beweging staat de vrachtwagen er meteen
for (const druppel of regen) druppel.y = Math.random() * rijen;
document.fonts.load('600 12px "JetBrains Mono"').then(teken, teken);
knop.hidden = false;
bijwerken();
