// Reserve als versturen mislukt: een mailto:-link met het bericht al ingevuld.
// Regeleinden moeten daarin als CRLF (%0D%0A) staan.
export function maakMailto({ naar, naam, onderwerp, bericht }) {
  const tekst = `${bericht.trim()}\n\n${naam.trim()}`.replace(/\r?\n/g, "\r\n");
  return `mailto:${naar}?subject=${encodeURIComponent(onderwerp.trim())}&body=${encodeURIComponent(tekst)}`;
}
