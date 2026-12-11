import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/site";
import { LilyBloom } from "@/components/LilyBloom";

const nav = [
  ["/github", "github", "01"],
  ["/journal", "journal", "02"],
  ["/tools", "tools", "03"],
  ["/experience", "experience", "04"],
  ["/skills", "skills", "05"],
  ["/contact", "contact", "06"],
] as const;

function Brand() {
  return (
    <Link to="/" className="studio-brand" aria-label="Omar Hozdic, home">
      OMAR
      <LilyBloom className="brand-spark" />
      HOZDIC
    </Link>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <header className="studio-header">
      <div className="studio-header-inner">
        <Button
          variant="ghost"
          size="icon"
          className="menu-toggle header-left"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="portfolio-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
        <Brand />
        <div className="header-right">
          <Button asChild className="talk-pill hidden sm:inline-flex">
            <Link to="/contact">
              Let’s talk{" "}
              <span className="arrow-disc">
                <ArrowUpRight />
              </span>
            </Link>
          </Button>
        </div>
      </div>
      <div
        id="portfolio-navigation"
        className={`studio-menu ${open ? "is-open" : ""}`}
        inert={!open}
      >
        <nav aria-label="Main navigation">
          {nav.map(([to, label, n]) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={pathname.startsWith(to) ? "current" : ""}
            >
              <span>{n}</span>
              {label}
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="studio-footer mt-auto">
      <div className="footer-content">
        <div className="footer-top">
          <span className="font-mono text-xs">HAVE SOMETHING IN MIND?</span>
          <span className="font-mono text-xs">{profile.location}</span>
        </div>
        <Link to="/contact" className="footer-call">
          LET’S TALK<span aria-hidden="true">↗</span>
        </Link>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </div>
      </div>
    </footer>
  );
}

export function PageTitle({
  index,
  title,
  kicker,
}: {
  index: string;
  title: string;
  kicker?: string;
}) {
  return (
    <header className="page-heading">
      <div className="page-heading-meta">
        <span>
          {index} / {profile.name}
        </span>
        <LilyBloom className="heading-bloom" />
      </div>
      <h1 className={title.length > 7 ? "long-title" : ""}>{title}</h1>
      <div className="page-heading-bottom">
        <span className="heading-sticker">Always learning. Always making.</span>
        {kicker && <p>{kicker}</p>}
      </div>
    </header>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const section = pathname.split("/")[1] || "home";
  return <main className={`portfolio-page page-${section}`}>{children}</main>;
}

export function meta(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
