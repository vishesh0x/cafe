import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import hero from "@/assets/hero.webp";
import { cafe } from "@/content/cafe";
import type { PublicSettings } from "@/lib/types";

import { BasilSprig, buttonAccent, buttonOutline, PineBadge } from "./Brand";
import { OpenStatus } from "./OpenStatus";

const delay = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

export function Hero({ settings }: { settings: PublicSettings }) {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pt-8 sm:px-8 sm:pt-10">
      <h1 className="display text-[14vw] sm:text-[clamp(4rem,11vw,10rem)]">
        <span className="line">
          <span>Your favourite</span>
        </span>
        <span className="line">
          <span style={delay(90)}>corner in Indore.</span>
        </span>
      </h1>

      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
        <div className="rise" style={delay(350)}>
          <BasilSprig className="mb-4 size-10 text-primary" />
          <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">
            A small wooden cafe in Vijay Nagar for hand-poured coffee, ramen, pesto pasta and long
            evenings under the fairy lights.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/book" className={buttonAccent}>
              Book a table
            </Link>
            <Link to="/menu" className={buttonOutline}>
              See the menu
              <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="rise relative lg:row-span-2" style={delay(450)}>
          <div className="overflow-hidden rounded-2xl">
            <img
              src={hero}
              alt="Inside Pesto and Pine, a small cafe with pine wood walls, fairy lights, books and plants"
              fetchPriority="high"
              width={1376}
              height={768}
              className="drift aspect-4/3 w-full object-cover sm:aspect-16/9"
            />
          </div>
          <div className="absolute -top-7 right-4 flex size-28 -rotate-12 flex-col items-center justify-center rounded-full bg-accent text-center sm:-top-10 sm:right-8 sm:size-36">
            <PineBadge className="size-10 sm:size-12" />
            <p className="display mt-1 text-lg leading-none text-accent-foreground sm:text-2xl">
              Open
              <br />
              every day
            </p>
          </div>
        </div>

        <dl
          className="rise grid grid-cols-2 gap-x-6 gap-y-6 border-t border-foreground/15 pt-6 lg:self-end"
          style={delay(550)}
        >
          <div>
            <dt className="text-sm text-muted-foreground">Where</dt>
            <dd className="mt-1 font-medium">{cafe.shortAddress}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Hours</dt>
            <dd className="mt-1 font-medium">{settings.hoursLabel}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Right now</dt>
            <dd className="mt-1">
              <OpenStatus
                className="text-base"
                hoursLabel={settings.hoursLabel}
                cafeOpen={settings.cafeOpen}
              />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Pickup orders</dt>
            <dd className="mt-1 font-medium">Ready in about 20 minutes</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
