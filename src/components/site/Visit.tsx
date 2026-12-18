import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { cafe } from "@/content/cafe";
import type { PublicSettings } from "@/lib/types";

import { buttonDark, buttonOutline, PineBadge } from "./Brand";
import { OpenStatus } from "./OpenStatus";
import { Reveal } from "./Reveal";

export function Visit({ settings }: { settings: PublicSettings }) {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32">
      <Reveal>
        <h2 className="display text-[clamp(3.5rem,11vw,9rem)]">Come over</h2>
      </Reveal>

      <div className="mt-10 grid gap-5 lg:mt-14 lg:grid-cols-2">
        <Reveal>
          <div className="flex h-full flex-col rounded-2xl bg-accent p-6 text-accent-foreground sm:p-10">
            <PineBadge className="size-16" />
            <h3 className="display mt-6 text-4xl sm:text-5xl">Book a table</h3>
            <p className="mt-4 max-w-sm text-accent-foreground/80">
              Pick a day, a time and your corner: indoor, rooftop or the window seat. You get a
              confirmation code right away.
            </p>
            <Link to="/book" className={`${buttonDark} mt-8 w-full py-4 text-base sm:w-auto`}>
              Book a table
              <ArrowRight className="size-4" />
            </Link>
            <p className="mt-4 text-sm text-accent-foreground/80">
              Prefer pickup?{" "}
              <Link to="/order" className="font-semibold underline underline-offset-4">
                Order ahead
              </Link>{" "}
              and skip the wait.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100} className="flex flex-col gap-5">
          <iframe
            title="Map of Vijay Nagar, Indore"
            src={cafe.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="min-h-80 w-full flex-1 rounded-2xl border-0 bg-secondary grayscale"
          />
          <div className="rounded-2xl bg-secondary p-6 sm:p-8">
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Address</dt>
                <dd className="mt-1 leading-relaxed font-medium">
                  {cafe.addressLines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Hours</dt>
                <dd className="mt-1 font-medium">Every day, {settings.hoursLabel}</dd>
                <dd className="mt-2">
                  <OpenStatus hoursLabel={settings.hoursLabel} cafeOpen={settings.cafeOpen} />
                </dd>
              </div>
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={cafe.mapsUrl} target="_blank" rel="noreferrer" className={buttonOutline}>
                Get directions
                <ArrowUpRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <Link to="/visit" className={buttonOutline}>
                Plan your visit
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
