export default {
  naam: "Khasan Alibekov",
  email: "alibekovkhasan@gmail.com",
  // Waar FormSubmit de berichten van het contactformulier naartoe stuurt.
  // Na de bevestiging krijg je een code die je hier in plaats van je adres kunt zetten.
  formulier: "alibekovkhasan@gmail.com",
  // Deze projecten openen nog niet: een klik toont alleen "Loading…" en er wordt
  // geen pagina voor gemaakt. Haal een naam weg om dat project weer te openen.
  ladend: ["heraanbiedingen", "volumeberekening"],
  // Het volledige webadres. De GitHub-workflow vult dit automatisch in.
  url: (process.env.SITE_URL ?? "").replace(/\/$/, ""),
};
