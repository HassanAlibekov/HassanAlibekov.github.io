// Sluit de taalkeuze bij een klik ernaast of met Escape.
const keuze = document.querySelector(".taal");
document.addEventListener("click", (event) => {
  if (!keuze.contains(event.target)) keuze.open = false;
});
keuze.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !keuze.open) return;
  keuze.open = false;
  keuze.querySelector("summary").focus();
});
