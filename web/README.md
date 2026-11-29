# mdnss · The Cycling Madness – Website

Die Website liegt unter `/web/` neben der Linktree-Seite und wird mit
demselben Netlify-Projekt veröffentlicht (`…/web/`).

## Was die Seite kann

- **Rides:** nächstes Erlebnis groß mit Countdown, alle kommenden Rides als
  Karten, Anmeldung direkt auf der Seite und Termin für den eigenen Kalender (.ics)
- **Carreras:** die Rennen 2027, bei denen mdnss startet
- **Calendario:** Monats- und Listenansicht, „Nuestro plan“ oder der ganze
  Rennkalender 2027, Feiertage in Barcelona, Export als .ics
- **Tienda:** Maillots auf Lager und Merch auf Bestellung (Print on Demand),
  Warenkorb und Bestellformular
- **3D und Animation:** drehbares Maillot (CSS 3D, ohne externe Bibliothek),
  Tilt-Karten, Einblenden beim Scrollen, laufendes M-Muster. Alles respektiert
  „Bewegung reduzieren“.

## Inhalte bearbeiten

| Datei | Inhalt |
|---|---|
| `data.js` | Rides, Shop-Produkte und Preise, Partner, Zahlen |
| `races.js` | Rennkalender 2027 (aus dem Artifact „Calendario MDNSS 2027“) und `PLAN` = Rennen, bei denen ihr startet |
| `assets/kits/` | Maillot-Designs (Vorder- und Rückseite als SVG) |

**Preise prüfen:** Die Preise in `data.js` sind provisorisch.

## Anmeldungen und Bestellungen

Beide Formulare laufen über **Netlify Forms**. Einträge erscheinen in Netlify
unter *Forms* (`inscripcion` und `pedido`). Dort lässt sich auch eine
E-Mail-Benachrichtigung einstellen.

Eine Bestellung ist eine **Bestellanfrage**: Es wird nichts sofort bezahlt.
Ihr schickt den Zahlungslink und bestätigt die Größen.

## Print on Demand

Merch mit `kind: "pod"` wird erst nach der Bestellung gedruckt. Die Produkte
kommen aus Printful (Shop „The Cycling Madness“, ID 17955208):

| Produkt | Printful-Vorlage | Varianten |
|---|---|---|
| Camiseta heavyweight MDNSS (Comfort Colors 1717, True Navy) | 111182991 | S 15181 · M 15182 · L 15183 · XL 15184 |
| MDNSS Cap (Yupoong 7005, Navy, bestickt) | 111182899 | 4626 |

Bestellungen kommen als `pedido` an. In der Produktzeile steht die
Printful-Varianten-ID, damit die Bestellung in Printful direkt mit der richtigen
Größe angelegt werden kann. Printful verschickt dann direkt an die Kundschaft.

Für vollautomatischen Ablauf: pro Produkt einen **Stripe Payment Link**
in `data.js` unter `stripe` eintragen. Dann führt „Comprar ahora“ direkt zur
Zahlung. Stripe lässt sich mit Printful oder Gelato verbinden, damit bezahlte
Bestellungen automatisch an den Druck gehen.
