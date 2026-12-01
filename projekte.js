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
    kurz: "Markenauftritt & Verpackung für Hundesnacks",
    bild: "happy-rami.webp",
    vorschau: "happy-rami-vorschau.webp"
  },
  {
    titel: "Cool Down",
    kategorie: "Social & Event",
    kurz: "Club-Event-Werbung – alle Social-Media-Formate, Story auch animiert",
    bild: "cool-down.webp",
    vorschau: "cool-down-vorschau.webp"
  },
  {
    titel: "namnam",
    kategorie: "Branding",
    kurz: "Marke für eine Bäckerei",
    ziel: "Eine Marke schaffen, die den Duft von Tradition mit dem Look von Morgen verbindet.",
    werkzeuge: "InDesign, Photoshop, AdobeStock, Illustrator",
    spassfaktor: "100/10",
    facts: ["4 Stunden", "1× Proteinshake"],
    bild: "namnam.webp",
    vorschau: "namnam-vorschau.webp"
  },
  {
    titel: "Tropical Night",
    kategorie: "Social & Event",
    kurz: "Club-Event-Werbung – alle Social-Media-Formate, Story auch animiert",
    bild: "tropical-night.webp",
    vorschau: "tropical-night-vorschau.webp"
  },
  {
    titel: "Vetain Vegan Protein",
    kategorie: "Kampagne",
    kurz: "Werbebanner für ein veganes Proteinpulver",
    ziel: "Lust auf Genuss und Energie vermitteln.",
    werkzeuge: "InDesign, Canva, AdobeStock, Photoshop",
    spassfaktor: "100/10",
    facts: ["2,5 Stunden", "1 L Tee"],
    bild: "vetain.webp",
    vorschau: "vetain-vorschau.webp"
  },
  {
    titel: "knetä",
    kategorie: "Packaging",
    kurz: "Redesign für vegane Spielknete",
    ziel: "Altes Design modernisieren, ansprechende Farben verwenden.",
    werkzeuge: "InDesign, Photoshop, AdobeStock",
    spassfaktor: "10/10",
    facts: ["2 Stunden", "1× Porridge"],
    bild: "knetae.webp",
    vorschau: "knetae-vorschau.webp"
  },
  {
    titel: "Business Secrets",
    kategorie: "Print",
    kurz: "Buchcover für einen Coach",
    ziel: "Ansprechendes Cover für Coaches designen – im Fokus der Referent mit Bild und Titel.",
    werkzeuge: "InDesign, Photoshop",
    spassfaktor: "12/10",
    facts: ["3 Stunden", "1 L Tee"],
    bild: "business-secrets.webp",
    vorschau: "business-secrets-vorschau.webp"
  },
  {
    titel: "altes eichamt",
    kategorie: "Branding",
    kurz: "Geschäftsausstattung für das Alte Eichamt Schweinfurt",
    ziel: "Neuaufbau: Broschüre, Briefpapier und Visitenkarten – in den Wunschfarben des Kunden.",
    werkzeuge: "InDesign, Photoshop",
    spassfaktor: "9/10",
    facts: ["5 Stunden", "1 Dose Red Bull"],
    bild: "altes-eichamt.webp",
    vorschau: "altes-eichamt-vorschau.webp"
  },
  {
    titel: "Marcel Vogt Immobilien",
    kategorie: "Kampagne",
    kurz: "Crossmediale Kampagne für ein Maklerbüro",
    ziel: "Mit einer crossmedialen Kampagne die Sichtbarkeit des Maklerbüros im lokalen Markt erhöhen und Vertrauen bei Verkäufern und Käufern aufbauen.",
    werkzeuge: "InDesign, Adobe Stock, Photoshop",
    spassfaktor: "9/10",
    bild: "mvogt-immobilien.webp",
    vorschau: "mvogt-immobilien-vorschau.webp"
  },
  {
    titel: "your health.",
    kategorie: "Konzept",
    kurz: "Konzept für eine Gesundheits-App",
    ziel: "Konzept für eine Gesundheits-App, die Menschen unterstützt, ihre Gesundheit verständlich und selbstbestimmt zu managen.",
    werkzeuge: "InDesign, Photoshop",
    spassfaktor: "20/10",
    facts: ["3,5 Stunden", "1× Proteinshake"],
    bild: "your-health.webp",
    vorschau: "your-health-vorschau.webp"
  },
  {
    titel: "Shop-IQ",
    kategorie: "Konzept",
    kurz: "Marken- & Marketing-Analyse mit Verbesserungsvorschlägen",
    ziel: "Marketing von Shop IQ hinterfragen, Schwachstellen aufdecken und Lösungen für eine starke Markenpräsenz entwickeln.",
    werkzeuge: "InDesign",
    spassfaktor: "7/10",
    facts: ["4,5 Stunden", "1× Porridge"],
    bild: "shop-iq.webp",
    vorschau: "shop-iq-vorschau.webp"
  }
];
