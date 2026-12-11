import type { KoppenGuideGroup } from "./koppen-guide";

export const KOPPEN_GUIDE_GROUPS_EN: KoppenGuideGroup[] = [
  {
    family: "A",
    title: "Tropical climates",
    summary:
      "Hot and usually humid year-round: even the coolest month's mean temperature is at least 18 °C in the classic classification.",
    letters: [
      { symbol: "f", meaning: "Humid year-round, with no distinct dry season." },
      { symbol: "m", meaning: "Monsoon climate: a heavy rainy season and a short dry season." },
      { symbol: "w", meaning: "Dry season in winter." },
      { symbol: "s", meaning: "Dry season in summer." },
    ],
    zones: [
      {
        code: "Af",
        name: "Tropical rainforest climate",
        meaning: "Warm and rainy year-round, with no distinct dry season.",
      },
      {
        code: "Am",
        name: "Tropical monsoon climate",
        meaning: "A very rainy monsoon season contrasts with a short dry season.",
      },
      {
        code: "Aw",
        name: "Tropical savanna climate with a dry winter",
        meaning: "Warm year-round; the more pronounced dry season falls in winter.",
      },
      {
        code: "As",
        name: "Tropical savanna climate with a dry summer",
        meaning: "Warm year-round; the more pronounced dry season falls in summer.",
      },
    ],
  },
  {
    family: "B",
    title: "Dry climates",
    summary:
      "In arid climates, precipitation is limited relative to warmth and potential evaporation. Deserts are drier than steppes.",
    letters: [
      { symbol: "W", meaning: "Desert—the drier of the two main B types." },
      { symbol: "S", meaning: "Steppe—dry, but less arid than a desert." },
      { symbol: "h", meaning: "Hot dry climate: mean annual temperature of at least 18 °C." },
      { symbol: "k", meaning: "Cool dry climate: mean annual temperature below 18 °C." },
    ],
    zones: [
      {
        code: "BWh",
        name: "Hot desert climate",
        meaning: "Very dry desert climate with a hot temperature regime.",
      },
      {
        code: "BWk",
        name: "Cold desert climate",
        meaning: "Very dry desert climate with a cool to cold temperature regime.",
      },
      {
        code: "BSh",
        name: "Hot steppe climate",
        meaning: "Hot and dry, but somewhat wetter than a desert.",
      },
      {
        code: "BSk",
        name: "Cold steppe climate",
        meaning: "Cool to cold and dry, but somewhat wetter than a desert.",
      },
    ],
  },
  {
    family: "C",
    title: "Temperate climates",
    summary:
      "Mild to warm climates of the middle latitudes. The following letters describe seasonal precipitation patterns and summer warmth.",
    letters: [
      { symbol: "f", meaning: "No distinct dry season; precipitation occurs year-round." },
      { symbol: "s", meaning: "Dry season in summer." },
      { symbol: "w", meaning: "Dry season in winter." },
      { symbol: "a", meaning: "Hot summer." },
      { symbol: "b", meaning: "Warm summer." },
      { symbol: "c", meaning: "Cool, short summer." },
    ],
    zones: [
      {
        code: "Csa",
        name: "Mediterranean climate with hot summers",
        meaning: "Dry summers and a hot warm season; typical of many Mediterranean regions.",
      },
      {
        code: "Csb",
        name: "Mediterranean climate with warm summers",
        meaning: "A dry summer, but less hot than in Csa.",
      },
      {
        code: "Csc",
        name: "Mediterranean climate with cool, short summers",
        meaning: "A dry summer and a cool, short warm season.",
      },
      {
        code: "Cwa",
        name: "Subtropical climate with dry winters and hot summers",
        meaning: "Dry winters, rainy summers, and hot summer months.",
      },
      {
        code: "Cwb",
        name: "Subtropical climate with dry winters and warm summers",
        meaning: "Dry winters and warm, but not hot, summers.",
      },
      {
        code: "Cwc",
        name: "Subtropical climate with dry winters and cool summers",
        meaning: "Dry winters and a cool, short summer.",
      },
      {
        code: "Cfa",
        name: "Humid subtropical climate with hot summers",
        meaning: "No distinct dry season and a hot summer.",
      },
      {
        code: "Cfb",
        name: "Oceanic climate with warm summers",
        meaning: "Precipitation is spread throughout the year, with a moderately warm summer.",
      },
      {
        code: "Cfc",
        name: "Subpolar oceanic climate",
        meaning: "Humid year-round, with a cool climate and only a short, cool summer.",
      },
    ],
  },
  {
    family: "D",
    title: "Continental and boreal climates",
    summary:
      "Climates with a marked change of seasons and usually cold winters. Summers are hot, warm, or short and cool, depending on the subtype.",
    letters: [
      { symbol: "f", meaning: "No distinct dry season; precipitation occurs year-round." },
      { symbol: "s", meaning: "Dry season in summer." },
      { symbol: "w", meaning: "Dry season in winter." },
      { symbol: "a", meaning: "Hot summer." },
      { symbol: "b", meaning: "Warm summer." },
      { symbol: "c", meaning: "Cool, short summer." },
      { symbol: "d", meaning: "Especially severe, extremely cold winter." },
    ],
    zones: [
      {
        code: "Dsa",
        name: "Dry-summer continental climate with hot summers",
        meaning:
          "A dry summer, a hot summer season, and usually more precipitation in the cooler season.",
      },
      {
        code: "Dsb",
        name: "Dry-summer continental climate with warm summers",
        meaning: "A dry summer, cold winters, and warm but not hot summers.",
      },
      {
        code: "Dsc",
        name: "Dry-summer subarctic climate",
        meaning: "A dry summer, a long cold winter, and a short, cool summer.",
      },
      {
        code: "Dsd",
        name: "Dry-summer subarctic climate with extremely cold winters",
        meaning: "A dry summer, an extremely cold winter, and a very short, cool summer.",
      },
      {
        code: "Dwa",
        name: "Continental climate with dry winters and hot summers",
        meaning: "Dry winters, summer rainfall, and hot summers.",
      },
      {
        code: "Dwb",
        name: "Continental climate with dry winters and warm summers",
        meaning: "Dry winters, rainy summers, and cold winters.",
      },
      {
        code: "Dwc",
        name: "Dry-winter subarctic climate",
        meaning: "Dry winters and a short, cool summer in an otherwise cold climate.",
      },
      {
        code: "Dwd",
        name: "Dry-winter subarctic climate with extremely cold winters",
        meaning: "Very dry winters, extremely low winter temperatures, and a short, cool summer.",
      },
      {
        code: "Dfa",
        name: "Humid continental climate with hot summers",
        meaning: "Precipitation is spread throughout the year; winters are cold and summers hot.",
      },
      {
        code: "Dfb",
        name: "Humid continental climate with warm summers",
        meaning:
          "Year-round precipitation, cold winters, and warm summers that are not excessively hot.",
      },
      {
        code: "Dfc",
        name: "Humid boreal climate with cool summers",
        meaning: "Humid year-round, with cold winters and a short, cool summer.",
      },
      {
        code: "Dfd",
        name: "Humid boreal climate with extremely cold winters",
        meaning: "Year-round precipitation, extremely cold winters, and short, cool summers.",
      },
    ],
  },
  {
    family: "E",
    title: "Polar climates",
    summary:
      "The warmest month's mean temperature stays below 10 °C, too cold for trees. The two types are tundra and ice-cap climates.",
    letters: [
      {
        symbol: "T",
        meaning: "Tundra: a short, cool summer, with the warmest month above freezing.",
      },
      {
        symbol: "F",
        meaning: "Ice-cap climate: even the warmest month's mean temperature stays below 0 °C.",
      },
    ],
    zones: [
      {
        code: "ET",
        name: "Tundra climate",
        meaning: "The warmest month stays below 10 °C; no summer is warm enough to support trees.",
      },
      {
        code: "EF",
        name: "Ice-cap climate",
        meaning:
          "Even the warmest month's mean temperature stays below 0 °C; ice and snow dominate.",
      },
    ],
  },
];
