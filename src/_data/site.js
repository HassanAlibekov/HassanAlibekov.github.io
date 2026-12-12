export default {
  naam: "Khasan Alibekov",
  // Waar FormSubmit de berichten van het contactformulier naartoe stuurt.
  // Na de bevestiging krijg je een code die je hier in plaats van je adres kunt zetten.
  formulier: "alibekovkhasan@gmail.com",
  // Deze projecten openen nog niet: een klik toont alleen "Loading…" en er wordt
  // geen pagina voor gemaakt. Haal een naam weg om dat project weer te openen.
  ladend: ["heraanbiedingen", "volumeberekening"],
  // Het nummer van de online versie, ingevuld door GitHub; lokaal leeg. Zie vernieuw.js.
  bouw: (process.env.GITHUB_SHA ?? "").slice(0, 8),
  // Het volledige webadres. De GitHub-workflow vult dit automatisch in.
  url: (process.env.SITE_URL ?? "").replace(/\/$/, ""),
};
