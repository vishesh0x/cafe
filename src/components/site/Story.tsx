import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import brew from "@/assets/brew.webp";
import corner from "@/assets/corner.webp";
import rooftop from "@/assets/rooftop.webp";
import { goodToKnow } from "@/content/cafe";

import { buttonOutline } from "./Brand";
import { Reveal } from "./Reveal";

export function Story() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <blockquote className="display max-w-6xl text-[clamp(2rem,5.2vw,5rem)] leading-[0.98] text-balance">
          “We all have our favourite corners where the world feels a little kinder and life a bit
          sweeter.”
        </blockquote>
      </Reveal>

      <Reveal delay={100} className="mt-10 max-w-xl lg:mt-14 lg:ml-[42%]">
        <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Pesto &amp; Pine is a small cafe with a home-like feel. Wood walls, warm light and plants,
          and a table that nobody hurries you away from. Come for a slow cup of coffee. Stay for a
          bowl of pasta, a book, or your work.
        </p>
        <Link to="/story" className={`${buttonOutline} mt-7`}>
          Read our story
          <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
        </Link>
      </Reveal>

      <div className="mt-16 grid gap-4 sm:mt-24 md:grid-cols-3 md:gap-5">
        <Reveal className="overflow-hidden rounded-2xl md:row-span-2">
          <img
            src={corner}
            alt="A window seat with cushions, books, a board game and a cappuccino"
            loading="lazy"
            width={928}
            height={1152}
            className="aspect-4/5 size-full object-cover md:aspect-auto"
          />
        </Reveal>

        <Reveal delay={80} className="rounded-2xl bg-accent p-7 text-accent-foreground sm:p-9">
          <h2 className="display text-4xl">Good to know</h2>
          <ul className="mt-8 space-y-2.5 text-lg font-medium">
            {goodToKnow.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={160} className="overflow-hidden rounded-2xl">
          <img
            src={brew}
            alt="Coffee being hand-poured through a dripper"
            loading="lazy"
            width={1100}
            height={1375}
            className="aspect-square size-full object-cover md:aspect-auto md:max-h-96"
          />
        </Reveal>

        <Reveal delay={80} className="md:col-span-2">
          <figure>
            <div className="overflow-hidden rounded-2xl">
              <img
                src={rooftop}
                alt="Rooftop seating at dusk under strings of warm lights"
                loading="lazy"
                width={1264}
                height={848}
                className="drift aspect-3/2 w-full object-cover md:aspect-2/1"
              />
            </div>
            <figcaption className="mt-3 text-muted-foreground">
              The roof. Take your cup upstairs when the evening cools.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
