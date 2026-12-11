import { createFileRoute, Link } from "@tanstack/react-router";
import { Page, PageTitle, meta } from "@/components/Shell";
import { journal, profile } from "@/content/site";

export const Route = createFileRoute("/journal/")({
  head: () =>
    meta(`Journal — ${profile.name}`, "Notes, thoughts and things learned along the way."),
  component: J,
});

function J() {
  return (
    <Page>
      <PageTitle
        index="02"
        title="journal"
        kicker="Things I learned, written down so I don't forget. Short notes rather than polished essays."
      />
      <ol className="border-t border-ink/20">
        {journal.map((e, i) => (
          <li key={e.slug} className="border-b border-ink/20">
            <Link
              to="/journal/$slug"
              params={{ slug: e.slug }}
              className="group grid gap-5 py-8 transition-colors hover:bg-sky/15 md:grid-cols-12 md:items-start md:px-4 md:py-10"
            >
              <span className="font-mono text-xs text-muted-foreground md:col-span-2">
                {String(journal.length - i).padStart(3, "0")} / {e.date}
              </span>
              <span className="font-mono text-3xl font-bold leading-tight group-hover:text-ultra md:col-span-6">
                {e.title}
              </span>
              <span className="max-w-md text-sm leading-6 text-muted-foreground md:col-span-3">
                {e.excerpt}
              </span>
              <span
                className="font-mono text-xl text-ultra md:col-span-1 md:text-right"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Page>
  );
}
