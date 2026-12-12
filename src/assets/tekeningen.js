// Tekent bij elk project een beeld van code, in dezelfde stijl als de vrachtwagen.
// De tekening bouwt zich op en blijft daarna bewegen zolang ze in beeld is.
// Wie op zijn toestel "minder beweging" heeft ingesteld, ziet een stilstaand beeld.

const TEKENS = "01{}[]()<>;=+*/&|#$%0123456789";
const STAPPEN_PER_SECONDE = 18;
const OPBOUW = 50; // stappen tot de tekening klaar is

// Elke tekening heeft een breedte en hoogte in cellen. "vorm" geeft per cel
// [felheid, soort], of null erbuiten. t loopt van 0 tot 1 tijdens de opbouw.
// De naam is de slug van het project.
const TEKENINGEN = {
  // Planbord: zeven chauffeurs met hun ritten
  planningssysteem: {
    breedte: 27,
    hoogte: 19,
    ritten: [[[6, 11], [14, 22]], [[8, 17]], [[6, 9], [12, 18], [21, 24]], [[10, 21]], [[6, 14], [17, 23]], [[13, 24]], [[7, 12], [15, 20]]],
    vorm(x, y, t, tijd) {
      if (x === 0 || x === 26 || y === 0 || y === 18) return [1, "lijn"];
      if (y === 1) return [0.8, "lijn"];
      const rij = (y - 4) / 2;
      const ritten = this.ritten[rij];
      if (ritten && (x === 2 || x === 3)) return [1, "wit"];
      const bezig = 5 + t * 20;
      const nu = t === 1 && x === 5 + (Math.floor((tijd - OPBOUW) * 0.4) % 21); // de tijd loopt over het bord
      if (ritten?.some(([van, tot]) => x >= van && x <= tot) && x <= bezig) return [1, nu ? "wit" : "lijn"];
      if (nu) return [0.5, "lijn"];
      return [0.22, "vlak"];
    },
  },

  // Pakket met twee pijlen eromheen: opnieuw aanbieden
  heraanbiedingen: {
    breedte: 27,
    hoogte: 27,
    vorm(x, y, t, tijd) {
      const dx = x - 13;
      const dy = y - 13;
      if (Math.abs(dx) <= 5 && Math.abs(dy) <= 4) {
        if (Math.abs(dx) === 5 || Math.abs(dy) === 4) return [1, "lijn"];
        if (dx === 0 && dy <= -1) return [1, "wit"];
        return [0.4, "vlak"];
      }
      const straal = Math.hypot(dx, dy);
      const hoek = ((Math.atan2(dy, dx) * 180) / Math.PI + 720 - ((tijd * 4) % 360)) % 180;
      const einde = 118 * t;
      if (hoek <= einde && Math.abs(straal - 10) <= 0.95) return [1, "lijn"];
      const punt = (hoek - einde) / 32;
      if (punt > 0 && punt < 1 && Math.abs(straal - 10) <= 3.4 * (1 - punt)) return [1, "wit"];
      return null;
    },
  },

  // Lichte vrachtwagen met een bobijn en acht pallets
  volumeberekening: {
    breedte: 33,
    hoogte: 20,
    vorm(x, y, t, tijd) {
      for (const as of [4, 10, 28]) {
        const straal = Math.hypot(x - as, y - 17);
        if (straal > 3.3) continue;
        if (straal > 2.5) return y < 16 ? [0, "vlak"] : null;
        const spaak = Math.abs(Math.sin(Math.atan2(y - 17, x - as) - tijd * 0.35));
        return straal > 1.5 || spaak > 0.7 ? [1, "lijn"] : [0.2, "vlak"];
      }
      if (x <= 24 && y <= 15) {
        if (x === 0 || x === 24 || y === 0 || y === 15) return [1, "lijn"];
        const straal = Math.hypot(x - 6, y - 10);
        if (straal <= 4.6 && t > 0.15) {
          return straal > 3.5 ? [1, "lijn"] : straal < 1.5 ? [1, "wit"] : [0.6, "vlak"];
        }
        const kolom = Math.floor((x - 12) / 3);
        const laag = y >= 11 && y <= 14 ? 0 : y >= 6 && y <= 9 ? 1 : -1;
        const pallet = laag * 4 + kolom;
        if (x >= 12 && (x - 12) % 3 < 2 && laag >= 0 && t > 0.3 + pallet * 0.085) return [0.85, "wit"];
        return [0.2, "vlak"];
      }
      if (x >= 26 && y >= 6 && y <= 15) {
        if (x === 32 && y < 10) return null;
        if (x === 26 || x === 32 || y === 6 || y === 15 || (x === 31 && y <= 10)) return [1, "lijn"];
        return x >= 28 && y >= 8 && y <= 10 ? [0.06, "vlak"] : [0.4, "vlak"];
      }
      return y === 16 && x < 31 ? [0.55, "lijn"] : null;
    },
  },
};
// Een project zonder eigen tekening krijgt alleen vallende code.
const LEEG = { breedte: 27, hoogte: 19, vorm: () => null };

const minderBeweging = window.matchMedia("(prefers-reduced-motion: reduce)");
const willekeurig = (n) => Math.floor(Math.random() * n);

function start(canvas) {
  const ctx = canvas.getContext("2d");
  const tekening = TEKENINGEN[canvas.dataset.tekening] ?? LEEG;
  let cel, kolommen, rijen, tekens, regen;
  let tijd = minderBeweging.matches ? OPBOUW : 0;
  let zichtbaar = false;
  let frame = 0;
  let vorige = 0;

  function meet() {
    const breedte = canvas.clientWidth;
    const hoogte = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(breedte * dpr);
    canvas.height = Math.round(hoogte * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cel = Math.max(4, Math.min(breedte / (tekening.breedte + 5), hoogte / (tekening.hoogte + 4), 11));
    kolommen = Math.ceil(breedte / cel);
    rijen = Math.ceil(hoogte / cel);
    tekens = Array.from({ length: kolommen * rijen }, () => TEKENS[willekeurig(TEKENS.length)]);
    regen = Array.from({ length: kolommen }, () => ({
      y: Math.random() * rijen * 1.5,
      snelheid: 0.35 + Math.random() * 0.65,
      staart: 8 + willekeurig(16),
    }));
  }

  function teken() {
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.font = `600 ${cel * 1.15}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const links = Math.floor((kolommen - tekening.breedte) / 2);
    const boven = Math.floor((rijen - tekening.hoogte) / 2);
    const t = Math.min(1, tijd / OPBOUW);

    for (let k = 0; k < kolommen; k++) {
      for (let r = 0; r < rijen; r++) {
        const afstand = regen[k].y - r;
        const spoor = afstand >= 0 && afstand < regen[k].staart ? 1 - afstand / regen[k].staart : 0;
        const x = k - links;
        const y = r - boven;
        const binnen = x >= 0 && x < tekening.breedte && y >= 0 && y < tekening.hoogte;
        const deel = binnen ? tekening.vorm(x, y, t, tijd) : null;
        const [felheid, soort] = deel ?? [spoor * 0.22, "regen"];
        const alfa = soort === "vlak" ? felheid * (0.65 + spoor * 1.2) : felheid;
        if (alfa < 0.03) continue;

        const kleur = soort === "wit" ? "255, 255, 255" : "77, 255, 136";
        const blok = { lijn: 0.38, vlak: 0.3, wit: 0.92, regen: 0 }[soort] * alfa;
        if (blok) {
          ctx.fillStyle = `rgba(${kleur}, ${blok})`;
          ctx.fillRect(k * cel, r * cel, cel - 1, cel - 1);
        }
        ctx.fillStyle = soort === "wit" ? "rgba(0, 0, 0, 0.4)" : `rgba(${kleur}, ${Math.min(1, alfa)})`;
        ctx.fillText(tekens[r * kolommen + k], (k + 0.5) * cel, (r + 0.5) * cel);
      }
    }
  }

  function lus(nu) {
    frame = requestAnimationFrame(lus);
    if (nu - vorige < 1000 / STAPPEN_PER_SECONDE) return;
    vorige = nu;
    tijd += 1;
    for (const druppel of regen) {
      druppel.y += druppel.snelheid;
      if (druppel.y - druppel.staart > rijen) druppel.y = 0;
    }
    for (let i = 0; i < tekens.length * 0.03; i++) {
      tekens[willekeurig(tekens.length)] = TEKENS[willekeurig(TEKENS.length)];
    }
    teken();
  }
  const bijwerken = () => {
    cancelAnimationFrame(frame);
    if (zichtbaar && !minderBeweging.matches) frame = requestAnimationFrame(lus);
  };

  new ResizeObserver(() => {
    meet();
    teken();
  }).observe(canvas);
  // Alleen bewegen zolang de tekening in beeld is.
  new IntersectionObserver(([item]) => {
    zichtbaar = item.isIntersecting;
    bijwerken();
  }).observe(canvas);

  meet();
  document.fonts.load('600 12px "JetBrains Mono"').then(teken, teken);
}

document.querySelectorAll("canvas[data-tekening]").forEach(start);
