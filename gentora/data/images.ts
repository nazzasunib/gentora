/**
 * Central image registry.
 * Remote photography is sourced from Unsplash (free to use under the Unsplash License:
 * https://unsplash.com/license). Swap any URL here and it updates everywhere.
 */
const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Same photo, cropped to a 3:4 card around the product: x / y = where it sits (0–1), z = zoom. */
const f = (id: string, x = 0.5, y = 0.5, z = 1) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&ar=3:4&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}&w=1600&q=80`;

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
} as const;

const ld = (name: string) => `https://leatherdotbd.com/wp-content/themes/leatherdot-noir/assets/img/${name}.webp`;

/** LeatherDot lifestyle photos (used with the brand's permission). */
export const LD = {
  messenger: ld("m-messenger"),
  brief: ld("mb-model-hold"),
  nubuck: ld("hero-nubuck"),
  miniGreen: ld("lb-carryall-mini-green"),
  walk: ld("gift-messenger"),
  business: ld("t-business"),
  backpack: ld("t-backpack"),
  tote: ld("t-tote"),
  handbag: ld("t-handbag"),
  sling: ld("t-sling"),
  travel: ld("t-travel"),
  smallgoods: ld("t-accessories"),
} as const;

export const WEAR = {
  whiteShirt: f("photo-1618001789159-ffffe6f96ef2", 0.5, 0.5, 1.2),
  navyShirt: f("photo-1729774886377-ff19f59bdf09", 0.3, 0.35, 1.5),
  blackShirt: f("photo-1714228860111-0028d0060b95", 0.5, 0.55),
  blackShirtFull: f("photo-1627976238251-a0191b91145b", 0.5, 0.45, 1.3),
  blueShirt: f("photo-1624835567150-0c530a20d8cc", 0.5, 0.42, 1.3),
  charcoalClose: f("photo-1760433468572-44d1cf0b8641", 0.45, 0.6),
  charcoalTrouser: f("photo-1598857462544-6e70317da2f2", 0.55, 0.65, 1.3),
  navyTrouser: f("photo-1611937669166-be4e0503b115", 0.5, 0.45),
} as const;
