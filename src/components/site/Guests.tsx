import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { galleryTiles, reviews } from "@/content/cafe";

import { buttonOutline } from "./Brand";
import { Reveal } from "./Reveal";

export function Guests() {
  const [lead, ...rest] = reviews;
  const tiles = [...galleryTiles, ...galleryTiles];

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <h2 className="display text-[clamp(2.75rem,8vw,7rem)]">What guests say</h2>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
          <Reveal>
            <figure className="flex h-full flex-col justify-between gap-12 rounded-2xl bg-accent p-7 text-accent-foreground sm:p-12">
              <blockquote className="display text-[clamp(1.9rem,3.8vw,3.6rem)] leading-[1] text-balance">
                “{lead.quote}”
              </blockquote>
              <figcaption className="font-medium">{lead.name}</figcaption>
            </figure>
          </Reveal>

          <ul className="flex flex-col justify-center gap-9">
            {rest.map((r, i) => (
              <li key={r.name}>
                <Reveal delay={i * 70}>
                  <figure>
                    <blockquote className="text-xl leading-snug font-medium text-pretty sm:text-2xl">
                      “{r.quote}”
                    </blockquote>
                    <figcaption className="mt-3 text-muted-foreground">{r.name}</figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="mt-24 flex flex-wrap items-end justify-between gap-6 sm:mt-32">
          <h2 className="display text-[clamp(2.25rem,6vw,5rem)]">From the gallery</h2>
          <Link to="/gallery" className={buttonOutline}>
            See all photos
            <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>

      <div className="marquee mt-10" aria-hidden="true">
        <div className="marquee-track">
          {tiles.map((t, i) => (
            <img
              key={i}
              src={t.image}
              alt=""
              loading="lazy"
              width={600}
              height={750}
              className="mr-4 aspect-4/5 w-52 rounded-2xl object-cover sm:mr-5 sm:w-72"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
