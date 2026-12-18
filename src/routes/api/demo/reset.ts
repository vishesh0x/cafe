import { createFileRoute } from "@tanstack/react-router";

// Nightly demo reset. Protect with the DEMO_RESET_SECRET secret and call:
//   curl -X POST https://cafe.virek.in/api/demo/reset -H "x-demo-reset-secret: <secret>"
// An external cron can hit this, or a Cloudflare Cron Trigger can be added
// with a custom worker entry later. See README.
export const Route = createFileRoute("/api/demo/reset")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const secret =
          request.headers.get("x-demo-reset-secret") ??
          request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
          null;
        const { resetDemoWithSecret } = await import("@/server/db.server");
        const status = await resetDemoWithSecret(secret);
        return Response.json(
          {
            ok: status === 200,
            message:
              status === 200
                ? "Demo data reset."
                : status === 503
                  ? "DEMO_RESET_SECRET is not configured."
                  : "Invalid reset secret.",
          },
          { status },
        );
      },
    },
  },
});
