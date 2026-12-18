import { Link, createFileRoute } from "@tanstack/react-router";

import brew from "@/assets/brew.webp";
import corner from "@/assets/corner.webp";
import hero from "@/assets/hero.webp";
import rooftop from "@/assets/rooftop.webp";
import { BasilSprig, buttonAccent, buttonOutline, PineBadge } from "@/components/site/Brand";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { goodToKnow } from "@/content/cafe";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our story | Pesto & Pine, Indore" },
      {
        name: "description",
        content:
          "How a pine-walled corner in Vijay Nagar became Indore's slow cafe for coffee, pesto and books.",
      },
    ],
  }),
  component: StoryPage,
});

function StoryPage() {
  return (
    <SiteShell>
      <PageHeader
        title="Our story"
        intro="Pesto & Pine started with a simple wish: a cafe that feels like a friend's living room, where nobody is in a hurry and the coffee is taken seriously."
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8 sm:pb-32">
        <Reveal className="overflow-hidden rounded-2xl">
          <img
            src={hero}
            alt="Pine wood walls, fairy lights, bookshelves and plants inside the cafe"
            width={1376}
            height={768}
            className="drift aspect-4/3 w-full object-cover sm:aspect-16/9"
          />
        </Reveal>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <BasilSprig className="size-12 text-primary" />
            <h2 className="display mt-5 text-5xl">Pine walls, basil everything</h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>
                The name says it plainly. Pine, for the warm wooden room, the bookshelves and the
                rooftop pergola. Pesto, for the basil we pound fresh every morning and spoon over
                pasta, pizza and open toast.
              </p>
              <p>
                Our kitchen leans Italian and Japanese at the same time, which sounds odd until you
                try a bowl of ramen after a pesto pizza. Both are comfort food. Both reward sitting
                down properly.
              </p>
              <p>
                This page is part of a fictional sample built by Virek Studio, so the cafe does not
                exist yet. The website, though, is fully real: menu, ordering, booking and admin all
                work.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="rounded-2xl bg-accent p-8 text-accent-foreground sm:p-10">
            <PineBadge className="size-16" />
            <h2 className="display mt-6 text-4xl">Good to know</h2>
            <ul className="mt-8 space-y-3 text-lg font-medium">
              {goodToKnow.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-transform duration-150 active:scale-[0.97]"
              >
                Book a table
              </Link>
              <Link to="/gallery" className={buttonOutline}>
                See the space
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {[
            {
              image: corner,
              alt: "Window seat with books and a board game",
              caption: "The window corner, best seat for slow work.",
            },
            {
              image: brew,
              alt: "Hand-poured coffee through a dripper",
              caption: "Manual brews, poured one cup at a time.",
            },
            {
              image: rooftop,
              alt: "Rooftop seating under fairy lights at dusk",
              caption: "The roof, for evenings that stretch.",
            },
          ].map((tile, i) => (
            <Reveal key={tile.caption} delay={i * 80}>
              <figure>
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={tile.image}
                    alt={tile.alt}
                    loading="lazy"
                    width={800}
                    height={1000}
                    className="aspect-4/5 w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-muted-foreground">{tile.caption}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20 rounded-2xl bg-primary p-8 text-center text-primary-foreground sm:p-14">
          <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">Come find your corner</h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-muted">
            Book the rooftop for dusk, or order pickup and take the corner home with you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/book" className={buttonAccent}>
              Book a table
            </Link>
            <Link
              to="/order"
              className={`${buttonOutline} border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground hover:text-primary`}
            >
              Order pickup
            </Link>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}
