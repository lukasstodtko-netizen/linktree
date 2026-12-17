# mdnss · The Cycling Madness – Website

Die Website liegt unter `/web/` neben der Linktree-Seite und wird mit
demselben Netlify-Projekt veröffentlicht (`…/web/`).

## Was die Seite kann

- **Rides:** nächstes Erlebnis groß mit Countdown, alle kommenden Rides als
  Karten, Anmeldung über GroupRides (Link pro Ride in `data.js` unter `signup`) und Termin für den eigenen Kalender (.ics)
- **Carreras:** die Rennen 2027, bei denen mdnss startet
- **Quiz „¿Qué locura es la tuya?“:** 4 Fragen, Ergebnis (Salida, Evento, Reto, Carrera) mit passendem nächsten Plan und Story-Bild zum Teilen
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
kommen aus Printful, Shop „Tienda de thecyclingmdnss“ (ID 19150492):

| Produkt | Printful-Produkt | Preis | Varianten |
|---|---|---|---|
| MDNSS heavyweight t-shirt (Comfort Colors 1717, True Navy) | 500556282 | 25,90 € | S 15181 · M 15182 · L 15183 · XL 15184 |
| MDNSS garment-dyed sweatshirt (Comfort Colors 1566, True Navy) | 500556291 | 44,90 € (vorläufig) | S 21992 · M 21993 · L 21994 · XL 21995 · XXL 21996 |
| MDNSS Cap (Yupoong 7005, Navy, bestickt) | 500550661 | 25 € | 4626 |

T-Shirt und Sweatshirt nutzen dieselben Druckdateien: vorne klein
„THE CYCLING MADNESS“, hinten groß „mdnss“.

Bestellungen kommen als `pedido` an. In der Produktzeile steht die
Printful-Varianten-ID, damit die Bestellung in Printful direkt mit der richtigen
Größe angelegt werden kann. Printful verschickt dann direkt an die Kundschaft.

Für vollautomatischen Ablauf: pro Produkt einen **Stripe Payment Link**
in `data.js` unter `stripe` eintragen. Dann führt „Comprar ahora“ direkt zur
Zahlung. Stripe lässt sich mit Printful oder Gelato verbinden, damit bezahlte
Bestellungen automatisch an den Druck gehen.

## Rechtliches (`legal.html`)

Aviso legal (LSSI-CE), Datenschutz (DSGVO/LOPDGDD), Cookies, Verkaufsbedingungen
mit Widerrufsrecht und Musterformular sowie Teilnahmebedingungen für Rides.
Die Formulare zeigen die Kurzinfo zum Datenschutz und verlangen die Zustimmung.
YouTube und Instagram laden erst nach Klick.

Offene Angaben sind auf der Seite lachsfarben markiert (`[DATO: …]`):
Registernummer des Clubs, IVA ja/nein, Zahlungsmethode, Versicherung bei Events.
Bitte ausfüllen und von einer Gestoría oder Anwältin prüfen lassen.
