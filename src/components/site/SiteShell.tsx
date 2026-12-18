import { useLoaderData } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { sampleNote } from "@/content/cafe";

import { SiteFooter } from "./SiteFooter";
import { SiteNav } from "./SiteNav";

export function SiteShell({ children }: { children: ReactNode }) {
  const { settings } = useLoaderData({ from: "__root__" });
  return (
    <div className="relative">
      <div className="bg-primary px-5 py-2 text-center text-xs font-medium text-primary-foreground sm:text-sm">
        {settings.announcement ? (
          <>
            <span className="text-accent">{settings.announcement}</span>
            <span className="mx-2 text-primary-muted" aria-hidden="true">
              ·
            </span>
          </>
        ) : null}
        <span className="text-primary-muted">{sampleNote}</span>
      </div>
      <SiteNav settings={settings} />
      <main>{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pt-12 sm:px-8 sm:pt-16">
      <h1 className="display text-[clamp(3.5rem,11vw,9rem)]">{title}</h1>
      {intro && (
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
      )}
    </section>
  );
}
