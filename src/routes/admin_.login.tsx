import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { LogoMark, buttonAccent, fieldClass } from "@/components/site/Brand";
import { sampleNote } from "@/content/cafe";
import { adminLogin } from "@/lib/api.functions";

export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [{ title: "Demo admin sign in | Pesto & Pine" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState("demo");
  const [password, setPassword] = useState("pesto-demo");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await adminLogin({ data: { user, password } });
      if (!result.ok) {
        setError("That username and password do not match. The demo login is shown below.");
        setSubmitting(false);
        return;
      }
      await navigate({ to: "/admin" });
    } catch {
      setError("Could not sign in. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-3" aria-label="Pesto and Pine home">
          <LogoMark className="size-12" />
          <span className="display text-3xl">Pesto &amp; Pine</span>
        </Link>
        <form
          onSubmit={onSubmit}
          className="mt-8 rounded-2xl bg-primary p-7 text-primary-foreground sm:p-9"
        >
          <h1 className="display text-4xl">Owner admin</h1>
          <p className="mt-3 text-primary-muted">
            This is the side of the sample cafe owners care about: orders, bookings, menu and
            settings, all live.
          </p>
          <div className="mt-6 grid gap-5">
            <label className="block text-sm font-semibold">
              Username
              <input
                required
                autoComplete="username"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-semibold">
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
              />
            </label>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-background px-4 py-3 font-medium text-destructive"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={`${buttonAccent} mt-7 w-full py-4 text-base`}
          >
            {submitting ? "Signing in..." : "Sign in to the demo"}
          </button>
          <p className="mt-5 rounded-xl border border-primary-foreground/25 px-4 py-3 text-center text-sm text-primary-muted">
            Demo login: <strong className="text-primary-foreground">demo</strong> /{" "}
            <strong className="text-primary-foreground">pesto-demo</strong>
          </p>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">{sampleNote}</p>
      </div>
    </div>
  );
}
