import { Link, createFileRoute, useLoaderData } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Mail, MapPin } from "lucide-react";

import rooftop from "@/assets/rooftop.webp";
import { buttonAccent, buttonOutline } from "@/components/site/Brand";
import { OpenStatus } from "@/components/site/OpenStatus";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { cafe, goodToKnow } from "@/content/cafe";

export const Route = createFileRoute("/visit")({
  head: () => ({
    meta: [
      { title: "Visit | Pesto & Pine, Vijay Nagar, Indore" },
      {
        name: "description",
        content:
          "Address, hours and directions for Pesto & Pine in Vijay Nagar, Indore. Open every day, 10 AM to 11 PM.",
      },
    ],
  }),
  component: VisitPage,
});

function VisitPage() {
  const { settings } = useLoaderData({ from: "__root__" });
  return (
    <SiteShell>
      <PageHeader
        title="Visit us"
        intro="We are tucked into Vijay Nagar, close enough for a coffee run and quiet enough to forget the road outside."
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8 sm:pb-32">
        <Reveal className="overflow-hidden rounded-2xl">
          <img
            src={rooftop}
            alt="Rooftop seating at dusk under strings of warm lights"
            width={1264}
            height={848}
            className="drift aspect-4/3 w-full object-cover sm:aspect-21/9"
          />
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Reveal className="flex flex-col gap-5">
            <div className="rounded-2xl bg-secondary p-6 sm:p-8">
              <h2 className="display flex items-center gap-3 text-4xl">
                <MapPin className="size-8" /> Address
              </h2>
              <address className="mt-5 text-lg leading-relaxed font-medium not-italic">
                {cafe.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <a
                href={cafe.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className={`${buttonOutline} mt-6`}
              >
                Get directions
                <ArrowUpRight className="size-4" />
              </a>
            </div>
            <div className="rounded-2xl bg-accent p-6 text-accent-foreground sm:p-8">
              <h2 className="display flex items-center gap-3 text-4xl">
                <Clock className="size-8" /> Hours
              </h2>
              <p className="mt-5 text-lg font-medium">Every day, {settings.hoursLabel}</p>
              <div className="mt-3">
                <OpenStatus hoursLabel={settings.hoursLabel} cafeOpen={settings.cafeOpen} />
              </div>
              <ul className="mt-6 space-y-2 font-medium">
                {goodToKnow.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
              <h2 className="display flex items-center gap-3 text-4xl">
                <Mail className="size-8 text-accent" /> Say hello
              </h2>
              <p className="mt-5 text-primary-muted">
                For events, bulk orders, or questions about this sample website, write to{" "}
                <a
                  href={`mailto:${cafe.email}`}
                  className="font-semibold text-primary-foreground underline underline-offset-4"
                >
                  {cafe.email}
                </a>
                .
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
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
            </div>
          </Reveal>

          <Reveal delay={100}>
            <iframe
              title="Map of Vijay Nagar, Indore"
              src={cafe.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-[32rem] w-full rounded-2xl border-0 bg-secondary grayscale lg:h-full"
            />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
