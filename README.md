# Persoonlijke site

Gemaakt met [Eleventy](https://www.11ty.dev/).

## Lokaal bekijken

Eén keer, na het binnenhalen van het project:

```bash
npm install
```

Daarna, telkens als je wilt werken:

```bash
npm start
```

Open http://localhost:8080. Wijzigingen verschijnen meteen. Stoppen doe je met Ctrl+C.

## Teksten aanpassen

Alle teksten staan in `src/_data/teksten/`, met één bestand per taal: `nl.js`, `en.js`, `fr.js`, `ru.js` en `ce.js` (Tsjetsjeens). Ze hebben allemaal dezelfde opbouw. Pas je iets aan in het Nederlands, doe dat dan ook in de andere vier.

Een project toevoegen: kopieer in elk taalbestand een blok onder `projecten` → `lijst` en geef het overal dezelfde `slug`. De pagina's ontstaan vanzelf. De tekening in het vak staat onder die slug in `src/assets/tekeningen.js`; zonder tekening zie je alleen vallende code.

Staat een project bij `ladend` in `src/_data/site.js`, dan opent het niet: een klik toont alleen "Loading…". Haal de naam daar weg om het project te openen.

| Wat | Waar |
|---|---|
| Naam en e-mailadres | `src/_data/site.js` |
| Talen en webadressen | `src/_data/talen.js` |
| Kleuren (donker ontwerp) | bovenaan `src/assets/style.css` |
| Woord op de vrachtwagen | `woord` in elk taalbestand; nieuwe letters teken je in `src/assets/vrachtwagen.js` |

## Contactformulier

Berichten gaan via [FormSubmit](https://formsubmit.co) naar het adres bij `formulier` in `src/_data/site.js`. Bij het allereerste bericht stuurt FormSubmit een bevestigingsmail: klik daarin op de link, anders komen er geen berichten aan. Test het formulier opnieuw zodra de site online staat, want het kan zijn dat je dan nog eens moet bevestigen.

De bezoeker krijgt automatisch een kopie. Dat werkt alleen als de browser het formulier gewoon verstuurt, met de robotcontrole van FormSubmit erbij; daarna komt de bezoeker op de bedankpagina (`src/bedankt.njk`).

In de bevestigingsmail staat ook een code. Zet je die bij `formulier`, dan staat je e-mailadres niet meer in het formulier zelf.

## Online zetten

De site staat op https://hassanalibekov.github.io. Elke push naar `main` publiceert ze opnieuw; dat duurt ongeveer een minuut.

Alles wat je pusht is openbaar. Pdf's staan in `.gitignore`, omdat het cv een adres en telefoonnummer bevat.
