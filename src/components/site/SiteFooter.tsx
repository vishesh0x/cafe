import { Link } from "@tanstack/react-router";

import { cafe, navLinks, sampleNote } from "@/content/cafe";
import type { PublicSettings } from "@/lib/types";

import { buttonAccent, LogoMark } from "./Brand";
import { OpenStatus } from "./OpenStatus";
import { Reveal } from "./Reveal";

const link =
  "underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 hover:decoration-accent";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 pt-16 sm:grid-cols-2 sm:px-8 sm:pt-24 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <LogoMark className="size-14" />
          <div className="mt-6">
            <OpenStatus
              className="text-base"
              hoursLabel={settings.hoursLabel}
              cafeOpen={settings.cafeOpen}
            />
          </div>
          <p className="mt-3 text-primary-muted">Every day, {settings.hoursLabel}</p>
          <Link to="/book" className={`${buttonAccent} mt-7`}>
            Book a table
          </Link>
        </div>
        <div>
          <h2 className="text-sm text-primary-muted">Explore</h2>
          <ul className="mt-4 space-y-3 font-medium">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link to={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/order" className={link}>
                Order pickup
              </Link>
            </li>
            <li>
              <Link to="/admin" className={link}>
                Demo admin
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm text-primary-muted">Find us</h2>
          <address className="mt-4 leading-relaxed font-medium not-italic">
            {cafe.addressLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </div>
        <div>
          <h2 className="text-sm text-primary-muted">Say hello</h2>
          <ul className="mt-4 space-y-3 font-medium">
            <li>
              <a href={`mailto:${cafe.email}`} className={link}>
                {cafe.email}
              </a>
            </li>
            <li>
              <a href={cafe.mapsUrl} target="_blank" rel="noreferrer" className={link}>
                Google Maps
              </a>
            </li>
            <li>
              <a href="https://virek.in" target="_blank" rel="noreferrer" className={link}>
                Built by Virek Studio
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p className="mx-auto max-w-[1400px] px-5 pt-12 text-sm text-primary-muted sm:px-8">
        {sampleNote}
      </p>

      <Reveal className="mt-8 sm:mt-10">
        <p
          aria-hidden="true"
          className="display pb-[0.06em] text-center text-[13.5vw] leading-[1.02] whitespace-nowrap text-accent select-none"
        >
          Pesto &amp; Pine
        </p>
      </Reveal>
    </footer>
  );
}
