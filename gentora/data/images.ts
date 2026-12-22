/**
 * Central image registry.
 * Remote photography is sourced from Unsplash (free to use under the Unsplash License:
 * https://unsplash.com/license). Swap any URL here and it updates everywhere.
 */
const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  hero: u("photo-1617137968427-85924c800a22", 2400),
  heroAlt: u("photo-1507679799987-c73779587ccf", 2000),
  intro: u("photo-1593030761757-71fae45fa0e7", 1600),
  introDetail: u("photo-1516826957135-700dedea698c", 1000),
  lookbook: u("photo-1519085360753-af0119f7cbe7", 1600),
  meeting: u("photo-1556761175-5973dc0f32e7", 2000),
  offers: u("photo-1490578474895-699cd4e2cf59", 2000),
  about: u("photo-1488161628813-04466f872be2", 1600),

  shirtWhite: u("photo-1602810318383-e386cc2a3ccf"),
  shirtWhiteAlt: u("photo-1596755094514-f87e34085b2c"),
  shirtNavy: u("photo-1603252109303-2751441dd157"),
  shirtBlack: u("photo-1598033129183-c4f50c736f10"),
  shirtBlue: u("photo-1621072156002-e2fccdc0b176"),
  shirtStack: u("photo-1620012253295-c15cc3e65df4"),

  pants1: u("photo-1473966968600-fa801b869a1a"),
  pants2: u("photo-1624378439575-d8705ad7ae80"),
  pants3: u("photo-1594633312681-425c7b97ccd1"),
  pants4: u("photo-1506629082955-511b1aa562c8"),

  watch1: u("photo-1523170335258-f5ed11844a49"),
  watch2: u("photo-1524592094714-0f0654e20314"),
  watch3: u("photo-1522312346375-d1a52e2b99b3"),

  bag1: u("photo-1548036328-c9fa89d128fa"),
  bag2: u("photo-1590874103328-eac38a683ce7"),

  belt1: u("photo-1664286074176-5206ee5dc878"),
  belt2: u("photo-1624222247344-550fb60583dc"),
  belt3: u("photo-1711443982852-b3df5c563448"),
  belt4: u("photo-1664286074240-d7059e004dff"),
  belt5: u("photo-1637868796504-32f45a96d5a0"),
  watch4: u("photo-1542496658-e33a6d0d50f6"),
  watch5: u("photo-1596574556890-40f0563f2bbe"),
  watch6: u("photo-1602752975366-5520991f958d"),
  watch7: u("photo-1573261821759-fdd1b36d9ca5"),
  watch8: u("photo-1618215649872-6e3143a716ec"),
  watch9: u("photo-1633869699811-cd4f63049b36"),
  bag3: u("photo-1517612228538-cefdbc2c01e7"),
  bag4: u("photo-1603219527847-24c87f552a77"),
  bag5: u("photo-1787675315614-dbec146cbb9a"),
  bag6: u("photo-1763034179057-acad3a072568"),
  bag7: u("photo-1473188588951-666fce8e7c68"),
} as const;
