// Projecten die nog niet open zijn: een klik toont "Loading…" met een balk.
for (const knop of document.querySelectorAll("button[data-laden]")) {
  const vak = knop.closest("li");
  const melding = vak.querySelector(".laden");
  knop.addEventListener("click", () => {
    melding.textContent = knop.dataset.laden;
    vak.classList.remove("laadt");
    void vak.offsetWidth; // zo begint de balk bij elke klik opnieuw
    vak.classList.add("laadt");
  });
}
