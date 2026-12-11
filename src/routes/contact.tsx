import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Page, PageTitle, meta } from "@/components/Shell";
import { profile } from "@/content/site";

export const Route = createFileRoute("/contact")({
  head: () => meta(`Contact — ${profile.name}`, `Get in touch with ${profile.name}.`),
  component: C,
});

function C() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const resetCopyStatus = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetCopyStatus.current), []);

  async function copyEmail() {
    window.clearTimeout(resetCopyStatus.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
    resetCopyStatus.current = window.setTimeout(() => setCopyStatus("idle"), 2500);
  }

  return (
    <Page>
      <PageTitle
        index="06"
        title="contact"
        kicker="Projects, jobs, collaborations or just a hello. I read everything."
      />
      <section className="bg-ink p-7 text-paper sm:p-10 lg:p-14">
        <div className="font-mono text-xs uppercase tracking-widest text-sky">
          Direct line / email
        </div>
        <a
          href={`mailto:${profile.email}`}
          className="mt-8 block break-all font-mono text-2xl font-bold leading-tight underline decoration-sky underline-offset-8 hover:text-sky sm:text-4xl lg:text-5xl"
        >
          {profile.email}
        </a>
        <div className="mt-10 flex flex-wrap items-center gap-5">
          <Button
            type="button"
            onClick={copyEmail}
            variant="default"
            className="talk-pill h-11 px-5"
          >
            {copyStatus === "copied" ? <Check /> : <Copy />}
            {copyStatus === "copied" ? "Copied to clipboard ✓" : "Copy email address"}
          </Button>
          <span className="font-mono text-xs text-ink/70" aria-live="polite">
            {copyStatus === "copied"
              ? "Email address copied."
              : copyStatus === "failed"
                ? "Copy failed. Select the email address above."
                : "No contact form. Just email."}
          </span>
        </div>
      </section>
      <section className="mt-12 grid gap-8 border-t border-ink/20 pt-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 className="text-2xl font-bold">Elsewhere</h2>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
            Code and works in progress live on GitHub.
          </p>
        </div>
        <ul className="md:col-span-8">
          {profile.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between border-b border-ink/20 py-5 font-mono text-xl font-bold hover:text-ultra"
              >
                {s.label}
                <span
                  className="text-ultra transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
