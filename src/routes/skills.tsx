import { createFileRoute } from "@tanstack/react-router";
import { Page, PageTitle, meta } from "@/components/Shell";
import { diplomas, diplomaProgressLabel, languages, skills, profile } from "@/content/site";

export const Route = createFileRoute("/skills")({
  head: () => meta(`Skills — ${profile.name}`, "Diplomas, spoken languages and technical skills."),
  component: S,
});

function S() {
  return (
    <Page>
      <PageTitle
        index="05"
        title="skills"
        kicker="The qualifications, languages and technical tools I bring to a project."
      />
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-ink/20 pb-4">
            <h2 className="text-2xl font-bold">Languages</h2>
            <span className="font-mono text-xs text-muted-foreground">01 / 03</span>
          </div>
          <div className="divide-y divide-ink/15">
            {languages.map((l) => (
              <div key={l.name} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <div className="font-mono text-xl font-bold">{l.name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{l.level}</div>
                </div>
                <div className="flex items-center gap-3 sm:w-48">
                  <div
                    className="h-2 flex-1 bg-sky/30"
                    role="progressbar"
                    aria-label={`${l.name}: ${l.level}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={l.value}
                  >
                    <div className="h-full bg-ultra" style={{ width: `${l.value}%` }} />
                  </div>
                  <span className="w-9 font-mono text-xs text-muted-foreground">{l.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="bg-ink p-7 text-paper lg:col-span-5 lg:p-9">
          <div className="flex items-baseline justify-between border-b border-paper/20 pb-4">
            <h2 className="text-2xl font-bold">Technical stack</h2>
            <span className="font-mono text-xs text-sky">02 / 03</span>
          </div>
          <ul className="divide-y divide-paper/15">
            {skills.map((s, i) => (
              <li key={s} className="flex items-baseline gap-5 py-4">
                <span className="font-mono text-[0.65rem] text-sky">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-xl font-bold">{s}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="mt-20">
        <div className="flex items-baseline justify-between border-b border-ink/20 pb-4">
          <h2 className="text-2xl font-bold">Diplomas & education</h2>
          <span className="font-mono text-xs text-muted-foreground">03 / 03</span>
        </div>
        <div>
          {diplomas.map((d) => (
            <div
              key={d.title}
              className="grid gap-2 border-b border-ink/15 py-6 md:grid-cols-12 md:gap-6"
            >
              <div className="font-mono text-xs font-bold text-ultra md:col-span-2">{d.year}</div>
              <div className="md:col-span-6">
                <div className="font-mono text-lg font-bold">{d.title}</div>
              </div>
              <div className="flex flex-col items-end gap-3 text-right md:col-span-4">
                <span className="text-sm text-muted-foreground">{d.school}</span>
                {d.inProgress && <span className="heading-sticker">{diplomaProgressLabel}</span>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </Page>
  );
}
