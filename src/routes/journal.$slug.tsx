import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Page, meta } from "@/components/Shell";
import { journal, profile } from "@/content/site";

export const Route = createFileRoute("/journal/$slug")({
  loader: ({ params }) => {
    const entry = journal.find((e) => e.slug === params.slug);
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) =>
    loaderData
      ? meta(`${loaderData.title} — ${profile.name}`, loaderData.excerpt)
      : { meta: [{ title: "Not found" }, { name: "robots", content: "noindex" }] },
  component: Entry,
});

function Entry() {
  const e = Route.useLoaderData();
  return (
    <Page>
      <article className="mx-auto mt-12 max-w-3xl md:mt-20">
        <Link
          to="/journal"
          className="font-mono text-xs font-bold uppercase tracking-widest text-ultra hover:underline"
        >
          ← Back to journal
        </Link>
        <header className="mt-10 border-b border-ink/20 pb-10">
          <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Entry / {e.date}
          </div>
          <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">{e.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-7 text-muted-foreground">{e.excerpt}</p>
        </header>
        <div className="space-y-7 py-10 text-lg leading-8 md:text-xl md:leading-9">
          {e.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex items-center gap-4 border-t border-ink/20 pt-6 font-mono text-xs text-muted-foreground">
          <span className="h-2 w-2 bg-ultra" aria-hidden="true" />
          Written by {profile.name}
        </div>
      </article>
    </Page>
  );
}
