export type KoppenGuideZone = {
  code: string;
  name: string;
  meaning: string;
};

export type KoppenGuideLetter = {
  symbol: string;
  meaning: string;
};

export type KoppenGuideGroup = {
  family: string;
  title: string;
  summary: string;
  letters: KoppenGuideLetter[];
  zones: KoppenGuideZone[];
};

export const KOPPEN_GUIDE_GROUPS: KoppenGuideGroup[] = [
  {
    family: "A",
    title: "Tropisches Klima",
    summary:
      "Ganzjährig heiß und meist feucht: Auch der kühlste Monatsmittelwert liegt in der klassischen Einteilung bei mindestens 18 °C.",
    letters: [
      { symbol: "f", meaning: "Ganzjährig feucht, ohne ausgeprägte Trockenzeit." },
      { symbol: "m", meaning: "Monsunklima: starke Regenzeit mit einer kurzen Trockenzeit." },
      { symbol: "w", meaning: "Trockenzeit im Winter." },
      { symbol: "s", meaning: "Trockenzeit im Sommer." },
    ],
    zones: [
      {
        code: "Af",
        name: "Tropisches Regenwaldklima",
        meaning: "Ganzjährig warm und niederschlagsreich, ohne ausgeprägte Trockenzeit.",
      },
      {
        code: "Am",
        name: "Tropisches Monsunklima",
        meaning:
          "Eine sehr niederschlagsreiche Monsunzeit steht einer kurzen Trockenzeit gegenüber.",
      },
      {
        code: "Aw",
        name: "Tropisches Savannenklima mit winterlicher Trockenzeit",
        meaning: "Ganzjährig warm; die deutlichere Trockenzeit fällt in den Winter.",
      },
      {
        code: "As",
        name: "Tropisches Savannenklima mit sommerlicher Trockenzeit",
        meaning: "Ganzjährig warm; die deutlichere Trockenzeit fällt in den Sommer.",
      },
    ],
  },
  {
    family: "B",
    title: "Trockenklima",
    summary:
      "In ariden Klimaten reicht der Niederschlag im Verhältnis zu Wärme und möglicher Verdunstung nur begrenzt aus. Wüsten sind trockener als Steppen.",
    letters: [
      { symbol: "W", meaning: "Wüste – der trockenere der beiden B-Haupttypen." },
      { symbol: "S", meaning: "Steppe – trocken, aber weniger arid als eine Wüste." },
      { symbol: "h", meaning: "Heißes Trockenklima: Jahresmitteltemperatur mindestens 18 °C." },
      { symbol: "k", meaning: "Kühles Trockenklima: Jahresmitteltemperatur unter 18 °C." },
    ],
    zones: [
      {
        code: "BWh",
        name: "Heißes Wüstenklima",
        meaning: "Sehr trockenes Wüstenklima mit heißem Temperaturregime.",
      },
      {
        code: "BWk",
        name: "Kaltes Wüstenklima",
        meaning: "Sehr trockenes Wüstenklima mit kühlem bis kaltem Temperaturregime.",
      },
      {
        code: "BSh",
        name: "Heißes Steppenklima",
        meaning: "Heiß und trocken, aber im Vergleich zur Wüste etwas niederschlagsreicher.",
      },
      {
        code: "BSk",
        name: "Kaltes Steppenklima",
        meaning:
          "Kühl bis kalt und trocken, aber im Vergleich zur Wüste etwas niederschlagsreicher.",
      },
    ],
  },
  {
    family: "C",
    title: "Warmgemäßigtes Klima",
    summary:
      "Milde bis warme Klimate der mittleren Breiten. Die Buchstaben dahinter beschreiben die jahreszeitliche Niederschlagsverteilung und die Wärme des Sommers.",
    letters: [
      { symbol: "f", meaning: "Keine ausgeprägte Trockenzeit; Niederschlag fällt ganzjährig." },
      { symbol: "s", meaning: "Trockenzeit im Sommer." },
      { symbol: "w", meaning: "Trockenzeit im Winter." },
      { symbol: "a", meaning: "Heißer Sommer." },
      { symbol: "b", meaning: "Warmer Sommer." },
      { symbol: "c", meaning: "Kühler, kurzer Sommer." },
    ],
    zones: [
      {
        code: "Csa",
        name: "Mittelmeerklima mit heißem Sommer",
        meaning: "Trockener Sommer und heißeste Jahreszeit; typisch für viele Mittelmeerregionen.",
      },
      {
        code: "Csb",
        name: "Mittelmeerklima mit warmem Sommer",
        meaning: "Sommerliche Trockenzeit, aber ein weniger heißer Sommer als bei Csa.",
      },
      {
        code: "Csc",
        name: "Mittelmeerklima mit kühlem, kurzem Sommer",
        meaning: "Sommerliche Trockenzeit und ein kühler, kurzer Sommer.",
      },
      {
        code: "Cwa",
        name: "Wintertrockenes subtropisches Klima mit heißem Sommer",
        meaning: "Trockener Winter, niederschlagsreicher Sommer und heiße Sommermonate.",
      },
      {
        code: "Cwb",
        name: "Wintertrockenes subtropisches Klima mit warmem Sommer",
        meaning: "Trockener Winter und warmer, aber nicht heißer Sommer.",
      },
      {
        code: "Cwc",
        name: "Wintertrockenes subtropisches Klima mit kühlem Sommer",
        meaning: "Trockener Winter sowie ein kühler, kurzer Sommer.",
      },
      {
        code: "Cfa",
        name: "Feuchtsubtropisches Klima mit heißem Sommer",
        meaning: "Keine ausgeprägte Trockenzeit und ein heißer Sommer.",
      },
      {
        code: "Cfb",
        name: "Ozeanisches Klima mit warmem Sommer",
        meaning: "Ganzjährig verteilte Niederschläge und ein mäßig warmer Sommer.",
      },
      {
        code: "Cfc",
        name: "Subpolares ozeanisches Klima",
        meaning: "Ganzjährig feucht, mit kühlem Klima und nur kurzem, kühlem Sommer.",
      },
    ],
  },
  {
    family: "D",
    title: "Kontinentales und boreales Klima",
    summary:
      "Klimate mit deutlichem Jahreszeitenwechsel und meist kalten Wintern. Je nach Untertyp sind die Sommer heiß, warm oder kurz und kühl.",
    letters: [
      { symbol: "f", meaning: "Keine ausgeprägte Trockenzeit; Niederschlag fällt ganzjährig." },
      { symbol: "s", meaning: "Trockenzeit im Sommer." },
      { symbol: "w", meaning: "Trockenzeit im Winter." },
      { symbol: "a", meaning: "Heißer Sommer." },
      { symbol: "b", meaning: "Warmer Sommer." },
      { symbol: "c", meaning: "Kühler, kurzer Sommer." },
      { symbol: "d", meaning: "Besonders strenger, extrem kalter Winter." },
    ],
    zones: [
      {
        code: "Dsa",
        name: "Sommer-trockenes Kontinentalklima mit heißem Sommer",
        meaning:
          "Sommerliche Trockenzeit, ein heißer Sommer und meist mehr Niederschlag in der kühleren Jahreszeit.",
      },
      {
        code: "Dsb",
        name: "Sommer-trockenes Kontinentalklima mit warmem Sommer",
        meaning: "Sommerliche Trockenzeit, kalter Winter und warmer, aber nicht heißer Sommer.",
      },
      {
        code: "Dsc",
        name: "Sommer-trockenes boreales Klima mit kühlem Sommer",
        meaning: "Sommerliche Trockenzeit, langer kalter Winter und kurzer, kühler Sommer.",
      },
      {
        code: "Dsd",
        name: "Sommer-trockenes boreales Klima mit extrem kaltem Winter",
        meaning: "Sommerliche Trockenzeit, extrem kalter Winter und sehr kurzer kühler Sommer.",
      },
      {
        code: "Dwa",
        name: "Wintertrockenes Kontinentalklima mit heißem Sommer",
        meaning: "Trockener Winter, sommerliche Niederschläge und heißer Sommer.",
      },
      {
        code: "Dwb",
        name: "Wintertrockenes Kontinentalklima mit warmem Sommer",
        meaning: "Trockener Winter, niederschlagsreicher Sommer und kalte Winter.",
      },
      {
        code: "Dwc",
        name: "Wintertrockenes boreales Klima mit kühlem Sommer",
        meaning: "Trockener Winter und ein kurzer, kühler Sommer in einem insgesamt kalten Klima.",
      },
      {
        code: "Dwd",
        name: "Wintertrockenes boreales Klima mit extrem kaltem Winter",
        meaning: "Sehr trockener Winter, extrem tiefe Wintertemperaturen und kurzer kühler Sommer.",
      },
      {
        code: "Dfa",
        name: "Ganzjährig feuchtes Kontinentalklima mit heißem Sommer",
        meaning:
          "Niederschlag fällt übers Jahr verteilt; die Winter sind kalt und die Sommer heiß.",
      },
      {
        code: "Dfb",
        name: "Ganzjährig feuchtes Kontinentalklima mit warmem Sommer",
        meaning: "Ganzjährig Niederschlag, kalte Winter und warme, nicht übermäßig heiße Sommer.",
      },
      {
        code: "Dfc",
        name: "Ganzjährig feuchtes boreales Klima mit kühlem Sommer",
        meaning: "Ganzjährig feucht, mit kaltem Winter und kurzem, kühlem Sommer.",
      },
      {
        code: "Dfd",
        name: "Ganzjährig feuchtes boreales Klima mit extrem kaltem Winter",
        meaning: "Ganzjährig Niederschlag sowie extrem kalte Winter und kurze, kühle Sommer.",
      },
    ],
  },
  {
    family: "E",
    title: "Polarklima",
    summary:
      "Der wärmste Monat bleibt im Mittel unter 10 °C; für Bäume ist es zu kalt. Unterschieden werden Tundra- und Eis-/Frostklima.",
    letters: [
      {
        symbol: "T",
        meaning:
          "Tundra: kurzer, kühler Sommer, aber der wärmste Monat liegt über dem Gefrierpunkt.",
      },
      {
        symbol: "F",
        meaning: "Eis-/Frostklima: selbst der wärmste Monat bleibt im Mittel unter 0 °C.",
      },
    ],
    zones: [
      {
        code: "ET",
        name: "Tundrenklima",
        meaning:
          "Der wärmste Monat bleibt unter 10 °C; es gibt keinen ausreichend warmen Sommer für Bäume.",
      },
      {
        code: "EF",
        name: "Eisklima",
        meaning: "Selbst der wärmste Monat bleibt im Mittel unter 0 °C; Eis und Schnee dominieren.",
      },
    ],
  },
];

export const KOPPEN_NAMES: Record<string, string> = Object.fromEntries(
  KOPPEN_GUIDE_GROUPS.flatMap((group) => group.zones.map((zone) => [zone.code, zone.name])),
);

export const KOPPEN_SOURCES = [
  {
    title: "Kottek et al. (2006) · Köppen-Geiger classification",
    url: "https://koeppen-geiger.vu-wien.ac.at/pdf/Paper_2006.pdf",
  },
  {
    title: "Peel et al. (2007) · updated world climate classification",
    url: "https://hess.copernicus.org/articles/11/1633/2007/",
  },
  {
    title: "Beck et al. (2018) · 1-km Köppen-Geiger maps",
    url: "https://www.nature.com/articles/sdata2018214",
  },
  {
    title: "NOAA · Köppen-Geiger climate subdivisions",
    url: "https://www.noaa.gov/jetstream/global/climate-zones/jetstream-max-addition-k-ppen-geiger-climate-subdivisions",
  },
];
