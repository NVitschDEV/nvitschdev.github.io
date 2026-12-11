import { Link, createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Page, PageTitle, meta } from "@/components/Shell";
import { githubContributions, profile } from "@/content/site";
import { getGithub } from "@/lib/github.functions";

const q = queryOptions({
  queryKey: ["gh", profile.github],
  queryFn: () => getGithub({ data: { user: profile.github } }),
  staleTime: 600_000,
});

export const Route = createFileRoute("/github")({
  head: () =>
    meta(`GitHub — ${profile.name}`, `Repositories and open-source work by ${profile.name}.`),
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: GH,
});

function GH() {
  const { data } = useSuspenseQuery(q);
  const [graphUnavailable, setGraphUnavailable] = useState(false);
  return (
    <Page>
      <PageTitle
        index="01"
        title="github"
        kicker="Real projects and experiments, loaded live from my GitHub profile and ordered by recent activity."
      />
      {data.user && (
        <section className="mb-14 flex flex-col justify-between gap-8 border-y border-ink/20 py-7 md:flex-row md:items-center">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              GitHub profile
            </div>
            <a
              href={`https://github.com/${data.user.login}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block font-mono text-2xl font-bold text-ultra hover:underline"
            >
              @{data.user.login} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <dl className="flex gap-10">
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                Repositories
              </dt>
              <dd className="mt-1 font-mono text-2xl font-bold">{data.user.repos}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                Followers
              </dt>
              <dd className="mt-1 font-mono text-2xl font-bold">{data.user.followers}</dd>
            </div>
          </dl>
        </section>
      )}
      <section
        className="mb-14 border-b border-ink/20 pb-8"
        aria-labelledby="contributions-heading"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="contributions-heading" className="text-2xl font-bold">
            {githubContributions.title}
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {githubContributions.period}
          </span>
        </div>
        {graphUnavailable ? (
          <p role="status" className="py-8 text-sm text-muted-foreground">
            {githubContributions.unavailable}{" "}
            <a
              href={`https://github.com/${profile.github}?tab=overview`}
              target="_blank"
              rel="noreferrer"
              className="text-ultra underline"
            >
              {githubContributions.profileLink} ↗
            </a>
          </p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <a
              href={`https://github.com/${profile.github}?tab=overview`}
              target="_blank"
              rel="noreferrer"
              className="block min-w-[663px]"
              aria-label={githubContributions.profileLink}
            >
              <img
                src={githubContributions.imageUrl}
                alt={githubContributions.alt}
                width={663}
                height={104}
                className="block h-auto w-full"
                ref={(image) => {
                  if (image?.complete && image.naturalWidth === 0) setGraphUnavailable(true);
                }}
                onError={() => setGraphUnavailable(true)}
              />
            </a>
          </div>
        )}
      </section>
      {data.error && <p className="slab mb-8 p-6 font-mono text-sm">{data.error}</p>}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.repos.map((r, i) => {
          const card = (
            <>
              <div className="flex items-center justify-between font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                <span>Project / {String(i + 1).padStart(2, "0")}</span>
                <span
                  className="text-ultra transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </div>
              <h2 className="mt-8 break-words text-2xl font-bold">{r.name}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {r.description ?? "No description yet."}
              </p>
              <div className="mt-auto flex items-center justify-between border-t border-ink/15 pt-5 font-mono text-xs">
                <span className="flex items-center gap-2 text-ultra">
                  <span className="h-2 w-2 bg-azure" aria-hidden="true" />
                  {r.language ?? "—"}
                </span>
                <span aria-label={`${r.stars} stars`}>★ {r.stars}</span>
              </div>
            </>
          );
          const className = "slab lift group flex min-h-64 flex-col p-6";
          return r.name === "klimascope" ? (
            <Link key={r.name} to="/github/klimascope" className={className}>
              {card}
            </Link>
          ) : (
            <a key={r.name} href={r.url} target="_blank" rel="noreferrer" className={className}>
              {card}
            </a>
          );
        })}
      </div>
    </Page>
  );
}
