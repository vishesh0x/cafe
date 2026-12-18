import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { LogoMark, buttonAccent, buttonOutline } from "@/components/site/Brand";
import { getPublicSettings } from "@/lib/api.functions";
import { CartProvider } from "@/lib/cart";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <LogoMark className="mx-auto size-16" />
        <h1 className="display mt-6 text-7xl">404</h1>
        <h2 className="mt-4 text-xl font-semibold">This corner does not exist</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for has moved or never existed.
        </p>
        <div className="mt-6">
          <Link to="/" className={buttonAccent}>
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <LogoMark className="mx-auto size-16" />
        <h1 className="mt-6 text-xl font-semibold tracking-tight">This page did not load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={buttonAccent}
          >
            Try again
          </button>
          <a href="/" className={buttonOutline}>
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => ({ settings: await getPublicSettings() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Pesto & Pine | A cozy cafe in Vijay Nagar, Indore" },
      {
        name: "description",
        content:
          "Hand-poured coffee, pesto pasta, ramen and a warm wooden corner in Vijay Nagar, Indore. Book a table or order pickup. A concept sample by Virek Studio.",
      },
      { name: "author", content: "Virek Studio" },
      { property: "og:title", content: "Pesto & Pine, Indore" },
      {
        property: "og:description",
        content: "Coffee, pesto and slow evenings in Vijay Nagar, Indore.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og.png" },
      { name: "theme-color", content: "#173F2E" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Outlet />
      </CartProvider>
    </QueryClientProvider>
  );
}
