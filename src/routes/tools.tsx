import { createFileRoute } from "@tanstack/react-router";
import { Page, PageTitle, meta } from "@/components/Shell";
import { tools, profile } from "@/content/site";

export const Route = createFileRoute("/tools")({
  head: () =>
    meta(`Tools — ${profile.name}`, "The editor, terminal, hardware and apps I use every day."),
  component: T,
});

function T() {
  return (
    <Page>
      <PageTitle
        index="03"
        title="tools"
        kicker="My setup across code, video, 3D and music. Fewer tools, used deeply."
      />
      <div className="border-t border-ink/20">
        {tools.map((g, i) => (
          <section
            key={g.group}
            className="grid gap-6 border-b border-ink/20 py-8 md:grid-cols-12 md:py-10"
          >
            <div className="md:col-span-3">
              <div className="font-mono text-xs text-ultra">{String(i + 1).padStart(2, "0")} /</div>
              <h2 className="mt-2 text-xl font-bold">{g.group}</h2>
            </div>
            <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-4 md:col-span-9">
              {g.items.map((t) => (
                <li key={t} className="font-mono text-2xl font-bold leading-tight md:text-3xl">
                  {t}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-8 max-w-lg text-sm leading-6 text-muted-foreground">
        The tool matters less than what you make with it. This list changes as I learn.
      </p>
    </Page>
  );
}
