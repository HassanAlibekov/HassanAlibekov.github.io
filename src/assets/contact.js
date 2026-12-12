// Toont duidelijke foutmeldingen onder de velden. Is alles ingevuld, dan verstuurt
// de browser het formulier zelf naar FormSubmit. Dat moet zo: de kopie voor de
// bezoeker werkt niet als het bericht op de achtergrond (met fetch) vertrekt.
const formulier = document.querySelector("#contactformulier");
const velden = [...formulier.querySelectorAll("[required]")];

// Zonder JavaScript controleert de browser de velden zelf.
formulier.noValidate = true;

function controleer(veld) {
  const goed = veld.value.trim() !== "" && veld.validity.valid;
  veld.setAttribute("aria-invalid", String(!goed));
  document.getElementById(`${veld.id}-fout`).hidden = goed;
  return goed;
}

for (const veld of velden) {
  veld.addEventListener("input", () => {
    if (veld.getAttribute("aria-invalid") === "true") controleer(veld);
  });
}

formulier.addEventListener("submit", (event) => {
  const fouten = velden.filter((veld) => !controleer(veld));
  if (fouten.length) {
    event.preventDefault();
    fouten[0].focus();
  }
});
