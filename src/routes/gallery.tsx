import { Link, createFileRoute } from "@tanstack/react-router";

import { buttonAccent } from "@/components/site/Brand";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { galleryTiles } from "@/content/cafe";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Pesto & Pine, Indore" },
      {
        name: "description",
        content: "Photos of the pine-walled room, the rooftop, and the food at Pesto & Pine.",
      },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  return (
    <SiteShell>
      <PageHeader
        title="Gallery"
        intro="Wood, plants, fairy lights and a lot of basil. A quick look around before you visit."
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8 sm:pb-32">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {galleryTiles.map((tile, i) => (
            <Reveal key={tile.alt} delay={(i % 3) * 80} className={cn(i === 0 && "sm:col-span-2")}>
              <figure className="group overflow-hidden rounded-2xl">
                <img
                  src={tile.image}
                  alt={tile.alt}
                  loading={i < 3 ? "eager" : "lazy"}
                  width={1000}
                  height={1000}
                  className={cn(
                    "w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
                    i === 0 ? "aspect-16/10" : "aspect-4/5",
                  )}
                />
                <figcaption className="sr-only">{tile.alt}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 text-center">
          <p className="display text-4xl">Hungry yet?</p>
          <Link to="/menu" className={`${buttonAccent} mt-6`}>
            See the menu
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
