import { createFileRoute, useLoaderData } from "@tanstack/react-router";

import { Guests } from "@/components/site/Guests";
import { Hero } from "@/components/site/Hero";
import { MenuSection } from "@/components/site/MenuSection";
import { SiteShell } from "@/components/site/SiteShell";
import { Story } from "@/components/site/Story";
import { Visit } from "@/components/site/Visit";
import { getMenu } from "@/lib/api.functions";

export const Route = createFileRoute("/")({
  loader: async () => ({ categories: await getMenu() }),
  head: () => ({
    meta: [
      { title: "Pesto & Pine | A cozy cafe in Vijay Nagar, Indore" },
      {
        name: "description",
        content:
          "Hand-poured coffee, pesto pasta, ramen and a warm wooden corner in Vijay Nagar, Indore. Open every day, 10 AM to 11 PM.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { categories } = Route.useLoaderData();
  const { settings } = useLoaderData({ from: "__root__" });
  return (
    <SiteShell>
      <Hero settings={settings} />
      <Story />
      <MenuSection categories={categories} />
      <Guests />
      <Visit settings={settings} />
    </SiteShell>
  );
}
