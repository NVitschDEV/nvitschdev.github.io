import { createFileRoute, Link, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Page, meta } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { profile, home } from "@/content/site";
import { LilyBloom } from "@/components/LilyBloom";

const ModelViewer = lazy(() => import("@/components/ModelViewer"));

export const Route = createFileRoute("/")({
  head: () => meta(`${profile.name} — ${profile.role}`, profile.intro),
  component: Index,
});

function Index() {
  const modelSlot = useRef<HTMLDivElement>(null);
  return (
    <Page>
      <section className="home-hero">
        <div className="hero-eyebrow font-mono">{home.eyebrow}</div>
        <h1 className="hero-name">
          <span>{profile.name.split(" ")[0]}</span>
          <span>{profile.name.split(" ").slice(1).join(" ")}</span>
        </h1>
        <span className="hero-sticker sticker-code">Code & curiosity</span>
        <span className="hero-sticker sticker-video">Video & 3D</span>
        <LilyBloom className="hero-spark spark-left" />
        <LilyBloom className="hero-spark spark-right" />
        <div className="hero-model" ref={modelSlot} />
        <div className="hero-model-stage" aria-label="Interactive lightning 3D model">
          <ClientOnly fallback={null}>
            <Suspense fallback={null}>
              <ModelViewer url={profile.model || undefined} slotRef={modelSlot} />
            </Suspense>
          </ClientOnly>
        </div>
        <div className="hero-bottom">
          <span>{profile.role}</span>
          <a href="#about" aria-label="More about Omar">
            <ArrowDown />
          </a>
          <span>{home.modelLabel}</span>
        </div>
      </section>
      <section id="about" className="home-about">
        <div className="about-label">
          <span className="font-mono text-xs uppercase">{home.aboutLabel}</span>
          <LilyBloom className="about-star" />
        </div>
        <div>
          <p className="about-statement">{profile.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="talk-pill">
              <Link to="/github">
                My projects{" "}
                <span className="arrow-disc">
                  <ArrowUpRight />
                </span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="nav-pill">
              <Link to="/experience">
                My story <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="home-directory">
        <div className="directory-heading">
          <span className="font-mono text-xs">{home.directoryLabel}</span>
          <h2>{home.directoryTitle}</h2>
        </div>
        <div className="directory-links">
          {home.links.map((x) => (
            <Link key={x.to} to={x.to} className="directory-link">
              <span className="font-mono text-xs">{x.n}</span>
              <span>
                <strong>{x.title}</strong>
                <span className="directory-description">{x.description}</span>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}
