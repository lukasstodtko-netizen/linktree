/*
 * ============================================================
 *  mdnss · The Cycling Madness – Inhalte der Website
 *  Rides, Shop und Einstellungen. Rennkalender: races.js
 *  Sprache laut Brand Book: Spanisch. Nie „TCM“ schreiben.
 * ============================================================
 */
window.SITE = {
  name: "The Cycling Madness",
  email: "thecyclingmdnss@gmail.com",
  instagram: "https://www.instagram.com/thecyclingmadness/",
  strava: "https://www.strava.com/clubs/mdnss",
  links: "../index.html",
  // Maillot im 3D-Hero (Dateien in assets/kits/)
  heroKit: "gobik2027",

  stats: [
    { value: "3", label: "años rodando" },
    { value: "999", label: "ciclistas en Strava" },
    { value: "4", label: "grandes eventos en 2027" }
  ],

  partners: [
    { name: "La Lonja", role: "Patrocinador principal", main: true, url: "", logo: "assets/sponsors/lalonja.svg" },
    { name: "Gobik", role: "Equipación y eventos", url: "https://gobik.com", logo: "assets/sponsors/gobik.svg" },
    { name: "Julbo", role: "Cascos, gafas y eventos", url: "https://www.julbo.com", logo: "assets/sponsors/julbo.png" },
    { name: "MØDE Coffee", role: "Café", url: "https://www.instagram.com/the.mode.coffee/", logo: "assets/sponsors/mode.png" }
  ],

  /*
   * Rides und eigene Erlebnisse. Die Anmeldung läuft über das Formular
   * auf der Seite (Netlify Forms). `external`: zusätzlich ein Link nach außen.
   * type: "salida" | "evento" | "reto" | "carrera"
   */
  rides: [
    {
      id: "capsule-bcn-gir-bcn-2026",
      type: "salida",
      title: "Capsule Ride BCN–GIR–BCN",
      date: "2026-12-19",
      time: "07:30",
      place: "Salida desde MØDE Coffee",
      km: 185,
      elevation: 1300,
      price: "10 € + un alimento",
      spots: null,
      description: "Barcelona – Girona – Barcelona en grupeta. 10 € y un alimento no perecedero para el Banc dels Aliments. Coffee + cookie antes de salir y avituallamientos en ruta.",
      external: "https://www.grouprides.cc/rides/capsule-ride-barcelona-girona-barcelona-2026-12-19",
      route: ""
    },
    {
      id: "mallorca-survival-2027",
      type: "reto",
      title: "Mallorca Survival",
      date: "2027-04-10",
      time: "06:30",
      place: "Palma → Palma · ferry nocturno desde Barcelona el viernes 9",
      km: 301.6,
      elevation: 3832,
      price: "Precio por confirmar",
      spots: "20 a 30 plazas",
      description: "La vuelta a la isla en un día. Incluye ferry de ida, desayuno, avituallamientos, furgoneta de apoyo y maillot del evento de Gobik.",
      external: "https://mallorcasurvival.netlify.app",
      route: "assets/mallorca-survival.svg"
    }
  ],

  /*
   * Shop
   * stock: Maillots, die ihr auf Lager habt (Versand durch euch)
   * pod:   Print on Demand – wird erst nach der Bestellung gedruckt
   *        und direkt vom Druckpartner verschickt
   * price: in Euro. PROVISIONAL – bitte prüfen, bevor die Seite live geht.
   * stripe: optional ein Stripe Payment Link. Ist er gesetzt, wird direkt
   *         bezahlt; sonst geht eine Bestellanfrage per Formular an euch.
   */
  shop: {
    currency: "EUR",
    shipping: { stock: 6, pod: 6, freeFrom: 100 },
    products: [
      {
        id: "maillot-gobik-2027",
        kind: "stock",
        badge: "Nuevo 2027",
        name: "Maillot mdnss × Gobik 2027",
        tagline: "El nuevo maillot del equipo, con el patrón M",
        note: "Maillot CX SCA de Gobik · se presenta en diciembre de 2026. Te confirmamos fecha de entrega con el pedido.",
        price: 85,
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        jersey: "gobik2027",
        stripe: ""
      },
      {
        id: "maillot-mussara-2026",
        kind: "stock",
        name: "Maillot 24H Mussara 2026",
        tagline: "El maillot del equipo en el 24h del Circuit",
        price: 85,
        sizes: ["XS", "S", "M", "L", "XL"],
        jersey: "tactic_limpio",
        stripe: ""
      },
      {
        id: "maillot-1",
        kind: "stock",
        name: "Maillot #1",
        tagline: "El primero. Cuadrantes salmon y light blue",
        price: 85,
        sizes: ["XS", "S", "M", "L", "XL"],
        jersey: "original",
        stripe: ""
      },
      {
        id: "maillot-v3",
        kind: "stock",
        name: "Maillot v3 · Muestrario",
        tagline: "Edición limitada con los patrones de la temporada",
        price: 85,
        sizes: ["S", "M", "L"],
        jersey: "v3",
        stripe: ""
      },
      /*
       * Print on Demand über Printful, Shop „Tienda de thecyclingmdnss“ (ID 19150492).
       * printful.sync: Produkt in diesem Shop · variants: Katalog-Varianten-ID je
       * Größe, damit Bestellungen eindeutig beim Druck aufgegeben werden können.
       */
      {
        id: "tee-heavyweight",
        kind: "pod",
        name: "Camiseta heavyweight MDNSS",
        tagline: "Comfort Colors 1717, algodón grueso teñido en prenda · True Navy",
        price: 25.9,
        sizes: ["S", "M", "L", "XL"],
        image: "assets/merch/tee.webp",
        printful: { sync: 500556282, product: 586, variants: { S: 15181, M: 15182, L: 15183, XL: 15184 } },
        stripe: ""
      },
      {
        id: "sweatshirt",
        kind: "pod",
        name: "Sudadera MDNSS",
        tagline: "Comfort Colors 1566, teñida en prenda · True Navy",
        price: 44.9,
        sizes: ["S", "M", "L", "XL", "XXL"],
        image: "assets/merch/sweatshirt.webp",
        printful: { sync: 500556291, product: 839, variants: { S: 21992, M: 21993, L: 21994, XL: 21995, XXL: 21996 } },
        stripe: ""
      },
      {
        id: "cap-mdnss",
        kind: "pod",
        name: "MDNSS Cap",
        tagline: "Cinco paneles Yupoong 7005, bordada · Navy",
        price: 25,
        sizes: ["Única"],
        image: "assets/merch/cap.webp",
        note: "Se borda al pedirlo · envío en 5–8 días.",
        printful: { sync: 500550661, product: 92, variants: { "Única": 4626 } },
        stripe: ""
      }
    ]
  }
};
