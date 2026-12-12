import { maakMailto } from "./mailto.js";

const formulier = document.querySelector("#contactformulier");
const knop = formulier.querySelector("button");
const knoptekst = knop.textContent;
const gelukt = document.querySelector("#gelukt");
const mislukt = document.querySelector("#mislukt");
const zelfMailen = document.querySelector("#zelf-mailen");
const velden = [...formulier.querySelectorAll("[required]")];

// Zonder JavaScript controleert en verstuurt de browser het formulier zelf.
formulier.noValidate = true;

function controleer(veld) {
  const goed = veld.value.trim() !== "" && veld.validity.valid;
  veld.setAttribute("aria-invalid", String(!goed));
  document.getElementById(`${veld.id}-fout`).hidden = goed;
  return goed;
}

async function verstuur(gegevens) {
  const antwoord = await fetch(formulier.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...gegevens, _template: "table" }),
    signal: AbortSignal.timeout(20000),
  });
  const resultaat = await antwoord.json();
  // FormSubmit geeft "success" terug als tekst, ook wanneer het misloopt.
  if (!antwoord.ok || String(resultaat.success) !== "true") throw new Error(resultaat.message);
}

for (const veld of velden) {
  veld.addEventListener("input", () => {
    if (veld.getAttribute("aria-invalid") === "true") controleer(veld);
  });
}

formulier.addEventListener("submit", async (event) => {
  event.preventDefault();
  gelukt.hidden = true;
  mislukt.hidden = true;
  const fouten = velden.filter((veld) => !controleer(veld));
  if (fouten.length) {
    fouten[0].focus();
    return;
  }

  const gegevens = Object.fromEntries(new FormData(formulier));
  knop.disabled = true;
  knop.textContent = formulier.dataset.bezig;
  try {
    await verstuur(gegevens);
    formulier.reset();
    gelukt.hidden = false;
  } catch (fout) {
    console.error("Versturen mislukt:", fout);
    zelfMailen.href = maakMailto({
      naar: formulier.dataset.email,
      naam: gegevens.naam,
      onderwerp: gegevens._subject,
      bericht: gegevens.bericht,
    });
    mislukt.hidden = false;
  } finally {
    knop.disabled = false;
    knop.textContent = knoptekst;
  }
});
