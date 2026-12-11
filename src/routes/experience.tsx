import { createFileRoute } from "@tanstack/react-router";
import { Page, PageTitle, meta } from "@/components/Shell";
import { diplomas, experience, profile } from "@/content/site";

export const Route = createFileRoute("/experience")({
  head: () =>
    meta(
      `Experience — ${profile.name}`,
      `Academic timeline, achievements and work experience of ${profile.name}.`,
    ),
  component: E,
});

type Entry = {
  from: string;
  to: string;
  title: string;
  org: string;
  text: string;
  kind: "work" | "school" | "achievement";
};

const work: Entry[] = experience.map((x) => ({
  from: x.from,
  to: x.to,
  title: x.role,
  org: x.org,
  text: x.text,
  kind: "work",
}));

const school: Entry[] = diplomas.map((d) => {
  const parts = d.year.split("–").map((p) => p.trim());
  return {
    from: parts[0] ?? "—",
    to: parts.length > 1 ? (parts[1] ?? "—") : "—",
    title: d.title,
    org: d.school,
    text: "",
    kind: d.title.toLowerCase().includes("coach") ? "achievement" : "school",
  };
});

const timeline = [...work, ...school].sort((a, b) => {
  const ya = parseInt(a.from, 10);
  const yb = parseInt(b.from, 10);
  return (isNaN(yb) ? 0 : yb) - (isNaN(ya) ? 0 : ya);
});

const kindColor = { work: "bg-ultra", school: "bg-azure", achievement: "bg-sky" } as const;

function E() {
  return (
    <Page>
      <PageTitle
        index="04"
        title="timeline"
        kicker="My academic path, achievements and practical experience — ordered by where they began."
      />
      <div className="mb-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
        {(["work", "school", "achievement"] as const).map((kind) => (
          <span key={kind} className="flex items-center gap-2">
            <span className={`h-2 w-2 ${kindColor[kind]}`} aria-hidden="true" />
            {kind}
          </span>
        ))}
      </div>
      <ol className="border-t border-ink/20">
        {timeline.map((x, i) => (
          <li
            key={`${x.from}-${x.title}`}
            className="grid gap-4 border-b border-ink/20 py-8 md:grid-cols-[150px_32px_1fr] md:gap-6 md:py-10"
          >
            <div className="font-mono text-sm font-bold text-ultra">
              {x.from}{" "}
              {x.to !== "—" && <span className="font-normal text-muted-foreground">→ {x.to}</span>}
            </div>
            <div className="relative hidden md:block" aria-hidden="true">
              <span className="absolute left-1/2 top-[-2.5rem] h-[calc(100%+5rem)] w-px bg-ink/15" />
              <span
                className={`absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 border-2 border-paper ${kindColor[x.kind]}`}
              />
            </div>
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                <span className={`h-2 w-2 md:hidden ${kindColor[x.kind]}`} aria-hidden="true" />
                {x.kind} / {String(i + 1).padStart(2, "0")}
              </div>
              <h2 className="mt-3 text-2xl font-bold leading-tight md:text-3xl">{x.title}</h2>
              <div className="mt-2 font-mono text-sm text-muted-foreground">{x.org}</div>
              {x.text && <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">{x.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Page>
  );
}
