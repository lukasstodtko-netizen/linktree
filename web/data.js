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

  /*
   * Comunidad
   * stravaWidget: optional der Embed-Link aus Strava (Club → Teilen → Widget),
   *               z. B. "https://www.strava.com/clubs/1192662/latest-rides/abc123?show_rides=true"
   * video.id:     YouTube-Video-ID (der Teil nach „watch?v=“). Leer = Bereich ausgeblendet.
   * instagramPosts: Links zu einzelnen Posts, die als Instagram-Einbettung erscheinen.
   */
  club: {
    name: "The Cycling Madness",
    id: 1192662,
    members: 999,
    events: "https://www.strava.com/clubs/1192662/group_events",
    stravaWidget: ""
  },
  video: {
    id: "-adYzxWiJhs",
    title: "BCN–VLC: de Barcelona a Valencia en menos de 12 horas"
  },
  photos: [
    { src: "assets/photos/circuit-grupo.webp", alt: "Grupeta mdnss rodando en el Circuit de Barcelona-Catalunya" },
    { src: "assets/photos/sonrisas.webp", alt: "Tres ciclistas mdnss sonriendo al frente del grupo" },
    { src: "assets/photos/torre.webp", alt: "Pelotón mdnss en fila bajo la torre Welcome del circuito" }
  ],
  instagramHandle: "thecyclingmadness",
  instagramPosts: [],

  partners: [
    { name: "La Lonja", role: "Patrocinador principal", main: true, url: "", logo: "assets/sponsors/lalonja.svg" },
    { name: "Gobik", role: "Equipación y eventos", url: "https://gobik.com", logo: "assets/sponsors/gobik.svg" },
    { name: "Julbo", role: "Cascos, gafas y eventos", url: "https://www.julbo.com", logo: "assets/sponsors/julbo.png" },
    { name: "MØDE Coffee", role: "Café", url: "https://www.instagram.com/the.mode.coffee/", logo: "assets/sponsors/mode.png" }
  ],

  /*
   * Nuestras locuras: Signature-Erlebnisse (aus dem Brand Book).
   * tag: salida | evento | reto | carrera · photo: optional ein Bild aus assets/photos
   */
  locuras: [
    { name: "Chasing Toblerone", tag: "reto" },
    { name: "BCN–VLC en menos de 12 h", tag: "reto", photo: "assets/photos/circuit-grupo.webp" },
    { name: "Volta a Mallorca", tag: "reto" },
    { name: "Mussara 24 h", tag: "reto" },
    { name: "Etapa de la Volta a Catalunya", tag: "evento" },
    { name: "Capsule Rides", tag: "salida", photo: "assets/photos/sonrisas.webp" },
    { name: "Social Rides", tag: "salida", photo: "assets/photos/torre.webp" },
    { name: "Racing", tag: "carrera" }
  ],

  /*
   * Rides und eigene Erlebnisse.
   * signup: Link zur Anmeldung (z. B. GroupRides). Leer = Formular auf der Seite.
   * external: optional ein zusätzlicher Info-Link.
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
      signup: "https://www.grouprides.cc/rides/capsule-ride-barcelona-girona-barcelona-2026-12-19",
      signupLabel: "Apúntate en GroupRides",
      external: "",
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
      signup: "https://mallorcasurvival.netlify.app",
      signupLabel: "Info e inscripción",
      external: "",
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
      /*
       * Print on Demand über Printful, Shop „Tienda de thecyclingmdnss“ (ID 19150492).
       * printful.sync: Produkt in diesem Shop · variants: Katalog-Varianten-ID je
       * Größe, damit Bestellungen eindeutig beim Druck aufgegeben werden können.
       */
      {
        id: "tee-heavyweight",
        kind: "pod",
        name: "Camiseta heavyweight MDNSS",
        tagline: "Comfort Colors 1717, algodón grueso teñido en prenda",
        price: 25.9,
        sizes: ["S", "M", "L", "XL"],
        colors: [["True Navy", "#1e2c4a", "assets/merch/tee.webp"], ["Pepper · gris oscuro", "#514f4c", "assets/merch/tee-pepper.webp"]],
        printful: {
          sync: 500556282, product: 586,
          variants: {
            "True Navy": { S: 15181, M: 15182, L: 15183, XL: 15184 },
            "Pepper · gris oscuro": { S: 17693, M: 17694, L: 17695, XL: 17696 }
          }
        },
        stripe: ""
      },
      {
        id: "sweatshirt",
        kind: "pod",
        name: "Sudadera MDNSS",
        tagline: "Comfort Colors 1566, teñida en prenda",
        price: 44.9,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [["True Navy", "#202845", "assets/merch/sweatshirt.webp"], ["Pepper · gris oscuro", "#514f4c", "assets/merch/sweatshirt-pepper.webp"]],
        printful: {
          sync: 500556291, product: 839,
          variants: {
            "True Navy": { S: 21992, M: 21993, L: 21994, XL: 21995, XXL: 21996 },
            "Pepper · gris oscuro": { S: 21980, M: 21981, L: 21982, XL: 21983, XXL: 21984 }
          }
        },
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
