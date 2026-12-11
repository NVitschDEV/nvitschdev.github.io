// Edit everything here — the whole site reads from this file.

export const profile = {
  name: "Omar Hozdic",
  handle: "omar",
  role: "Student · video editor · developer",
  location: "St. Gallen, CH",
  intro:
    "15-year-old student from St. Gallen. I edit videos, write code, model in 3D, and I'm building a game with friends.",
  github: "NVitschDEV",
  email: "omar.hozdic@tutamail.com",
  socials: [{ label: "GitHub", href: "https://github.com/NVitschDEV" }],
  // Use the phone model bundled with the portfolio so it also works without Lovable hosting.
  model: "/models/lightning.glb",
};

export const home = {
  eyebrow: "A PORTFOLIO BY\n\n",
  aboutLabel: "A bit about me",
  directoryLabel: "Different things. Same curiosity.",
  directoryTitle: "THIS IS\nMY THING.",
  modelLabel: "LIGHTNING / A 3D PHONE",
  links: [
    {
      to: "/github",
      n: "01",
      title: "GitHub",
      description: "Code, experiments and real projects I push.",
    },
    {
      to: "/journal",
      n: "02",
      title: "Journal",
      description: "Notes on learning, making and using fewer tools.",
    },
    {
      to: "/tools",
      n: "03",
      title: "Tools",
      description: "The software and stack behind my work.",
    },
    {
      to: "/experience",
      n: "04",
      title: "Experience",
      description: "School, achievements and work in one timeline.",
    },
    {
      to: "/skills",
      n: "05",
      title: "Skills",
      description: "Diplomas, languages and technical skills.",
    },
    {
      to: "/contact",
      n: "06",
      title: "Contact",
      description: "Start a conversation about a project or just say hi.",
    },
  ],
} as const;

export const experience = [
  {
    from: "2023",
    to: "now",
    role: "Video Editor",
    org: "Freelance",
    text: "Three years editing videos in Premiere Pro, DaVinci Resolve and After Effects.",
  },
  {
    from: "2025",
    to: "now",
    role: "Game Developer",
    org: "Indie team with friends",
    text: "Building a video game together in Godot. Teamwork and tight deadlines.",
  },
  {
    from: "2024",
    to: "now",
    role: "Writer",
    org: "Ultimatum (student paper)",
    text: "Writing articles for the school's student organisation.",
  },
  {
    from: "2024",
    to: "now",
    role: "Event Organiser",
    org: "SO (student organisation)",
    text: "Planning and running school events.",
  },
];

export const diplomas = [
  {
    year: "2025 – now",
    title: "Matura, focus Maths & Physics",
    school: "Kantonsschule am Burggraben",
    inProgress: true,
  },
  { year: "2025", title: "SAFS Fitness Coach diploma", school: "SAFS", inProgress: false },
  {
    year: "2023 – 2025",
    title: "Untergymnasium",
    school: "Kantonsschule am Burggraben",
    inProgress: false,
  },
  {
    year: "2019 – 2023",
    title: "Gifted programme",
    school: "Pädagogische Hochschule St. Gallen",
    inProgress: false,
  },
  {
    year: "2017 – 2023",
    title: "Primary school",
    school: "Schulhaus Pestalozzi",
    inProgress: false,
  },
];

export const diplomaProgressLabel = "Work in progress";

export const githubContributions = {
  title: "Contributions",
  period: "Past year",
  imageUrl: `https://ghchart.rshah.org/192BC2/${encodeURIComponent(profile.github)}`,
  alt: `${profile.github}'s live GitHub contribution graph for the past year`,
  unavailable: "The contribution graph is temporarily unavailable.",
  profileLink: "View on GitHub",
};

export const languages = [
  { name: "Bosnian", level: "Native", value: 100 },
  { name: "Arabic", level: "Native", value: 100 },
  { name: "German", level: "Native", value: 100 },
  { name: "English", level: "Fluent", value: 90 },
  { name: "French", level: "Basic", value: 35 },
];

export const skills = [
  "Python",
  "Godot / GDScript",
  "Linux",
  "Blender",
  "Video editing",
  "3D animation",
  "C++",
];

export const tools = [
  { group: "Video", items: ["\n", "DaVinci Resolve", "Cutwire Studio", "Kdenlive"], size: "lg" },
  { group: "Code", items: ["Python", "C++", "Godot", "Bash"], size: "md" },
  { group: "3D & Design", items: ["Blender", "Inkscape"], size: "md" },
  { group: "Music", items: ["FL Studio", "MuseScore", "Guitar"], size: "sm" },
  { group: "Office", items: ["Microsoft 365 "], size: "sm" },
] as const;

export const journal = [
  {
    slug: "hello-world",
    date: "2026-11-16",
    title: "Hello, world (again)",
    excerpt: "Why I rebuilt my site from scratch.",
    body: [
      "Every few years I rebuild my portfolio. This time the rule was simple: no templates, no gradients, nothing that looks generated.",
      "This journal is where I'll write down what I learn.",
    ],
  },
  {
    slug: "notes-on-tools",
    date: "2026-10-02",
    title: "Notes on tools",
    excerpt: "Fewer tools, used deeply.",
    body: [
      "I keep cutting my toolset down. Fewer tools, used deeply, beats a dozen half-learned apps.",
    ],
  },
];
