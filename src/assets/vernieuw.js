// GitHub laat browsers een pagina tien minuten bewaren. Daardoor zie je na een update
// soms nog de oude versie. Dit script vraagt na het openen of er een nieuwere is, en
// laadt de pagina dan één keer opnieuw.
const huidige = document.documentElement.dataset.bouw;
const sleutel = `bouw ${location.pathname}`;

try {
  const antwoord = await fetch(location.pathname, { cache: "no-cache" });
  const nieuwste = antwoord.ok && (await antwoord.text()).match(/data-bouw="([^"]+)"/)?.[1];
  if (nieuwste && nieuwste !== huidige && sessionStorage.getItem(sleutel) !== nieuwste) {
    sessionStorage.setItem(sleutel, nieuwste); // per pagina nooit twee keer voor dezelfde versie
    location.reload();
  }
} catch {
  // Geen verbinding of geen opslag: de bewaarde pagina blijft gewoon staan.
}
