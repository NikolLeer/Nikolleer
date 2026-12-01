/*
  ============================================================
  PROJEKTE – hier pflegst du dein Portfolio
  ============================================================
  So fügst du ein neues Projekt hinzu:
  1. Zwei Bilder direkt ins Repo hochladen (Hauptordner, kein Unterordner):
       - großes Bild     z. B. mein-projekt.webp            (ca. 1800 px breit)
       - Vorschaubild    z. B. mein-projekt-vorschau.webp   (ca. 900 px breit)
     (JPG oder PNG funktionieren auch – dann einfach die Endung unten anpassen.
      Hast du nur ein Bild, trag bei "bild" und "vorschau" dasselbe ein.)
  2. Unten einen Block { ... }, kopieren, einfügen und ausfüllen.
     Die Reihenfolge hier = Reihenfolge auf der Website.
  3. Felder, die du nicht brauchst, einfach weglassen.
     Optional: badge: "Fiktive Marke" oder ["Fiktive Marke", "Packaging"] – zusätzliche grüne Etiketten.
  Wichtig: Texte in "Anführungszeichen", nach jedem Block ein Komma.

  Mögliche Kategorien (für die Filter-Buttons):
  "Branding", "Packaging", "Social & Event", "Kampagne", "Print", "Konzept"
  ============================================================
*/
window.PROJEKTE = [
  {
    titel: "REPLAB",
    kategorie: "Kampagne",
    badge: "Fiktive Marke",       // zweites grünes Etikett auf der Karte
    seite: "replab.html",         // eigene Projektseite
    kurz: "Neukunden-Kampagne für ein Protein-Probierset – Story-Ads, Motion & Webshop-Banner",
    bild: "replab.webp",
    vorschau: "replab-vorschau.webp"
  },
  {
    titel: "LIMO⁺",
    kategorie: "Kampagne",
    badge: ["Fiktive Marke", "Packaging"],
    seite: "limo-plus.html",
    kurz: "Launch-Kampagne für eine fiktive Limo – Dose, Plakat, Story-Ads, Motion & A/B/C-Tests",
    bild: "limo-plus.webp",
    vorschau: "limo-plus-vorschau.webp"
  },
  {
    titel: "happy rami",
    kategorie: "Packaging",
    seite: "happy-rami.html",   // eigene Case-Study-Seite statt Großansicht
    badge: ["Fiktive Marke", "Marketingkonzept"],
    kurz: "Packaging, Social Ad mit A/B/C-Test & Marketingkonzept für Hundesnacks",
    bild: "hr-neu.webp",
    vorschau: "hr-neu-vorschau.webp"
  },
  {
    titel: "Buchcover · Jürgen Höller Academy",
    kategorie: "Print",
    badge: "Kundenauftrag",
    seite: "buecher.html",
    kurz: "Zwei Buchumschläge vom Speaker-Foto bis zur druckfertigen Datei",
    bild: "buecher.webp",
    vorschau: "buecher-vorschau.webp"
  },
  {
    titel: "knetä",
    kategorie: "Packaging",
    badge: "Kundenauftrag",
    seite: "knetae.html",
    kurz: "Packaging für eine vegane Spielknete – plus Vorschlag für eine neue Markenrichtung",
    bild: "knetae-neu.webp",
    vorschau: "knetae-neu-vorschau.webp"
  },
  {
    titel: "Club-Events",
    kategorie: "Social & Event",
    badge: "Kundenauftrag",
    kurz: "Club- und Eventwerbung für alle Social-Media-Formate – Story auch animiert",
    text: "Bei CK Lizenz & Marketing betreue ich 15–20 Clubs parallel. Für jedes Event entsteht ein komplettes Paket: Feed-Post, Story, animierte Story, Banner und Plakat. Zum Durchblättern: zwei Beispiele.",
    bilder: [
      { bild: "cool-down.webp", titel: "Cool Down", kurz: "Club-Event mit Cold Drinks und 100 % Abkühlung" },
      { bild: "tropical-night.webp", titel: "Tropical Night", kurz: "Sommer-Event im tropischen Look" }
    ],
    bild: "cool-down.webp",
    vorschau: "cool-down-vorschau.webp"
  },
  {
    titel: "Marcel Vogt Immobilien",
    kategorie: "Kampagne",
    badge: "Kundenauftrag",
    seite: "mvogt.html",
    kurz: "Plakate, Bauzaunbanner & Gutschein-Flyer für ein Maklerbüro",
    bild: "mvogt-neu.webp",
    vorschau: "mvogt-neu-vorschau.webp"
  }
];
