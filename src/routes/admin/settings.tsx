import { createFileRoute, useRouter } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AdminHeader } from "@/components/admin/AdminShell";
import { buttonAccent, fieldClass } from "@/components/site/Brand";
import { getAdminSettings, resetDemo, updateSettings } from "@/lib/api.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/settings")({
  loader: async () => ({ settings: await getAdminSettings() }),
  component: AdminSettingsPage,
});

function Toggle({
  label,
  detail,
  checked,
  onChange,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl border border-foreground/10 p-5">
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{detail}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={(e) => {
          e.preventDefault();
          onChange(!checked);
        }}
        className={cn(
          "relative h-8 w-14 shrink-0 rounded-full transition-colors duration-150",
          checked ? "bg-primary" : "bg-foreground/20",
        )}
      >
        <span
          className={cn(
            "absolute top-1 size-6 rounded-full bg-background transition-[left] duration-150",
            checked ? "left-7" : "left-1",
          )}
        />
      </button>
    </label>
  );
}

function AdminSettingsPage() {
  const { settings } = Route.useLoaderData();
  const router = useRouter();
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [hoursLabel, setHoursLabel] = useState(settings.hoursLabel);
  const [cafeOpen, setCafeOpen] = useState(settings.cafeOpen);
  const [acceptingOrders, setAcceptingOrders] = useState(settings.acceptingOrders);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateSettings({
        data: { announcement, hoursLabel, cafeOpen, acceptingOrders },
      });
      await router.invalidate();
      setMessage("Settings saved. The public site now shows the new banner and hours.");
    } catch {
      setMessage("Could not save settings. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onReset() {
    if (
      !window.confirm(
        "Reset all demo data? Orders, bookings, menu edits and settings go back to the seeded demo.",
      )
    ) {
      return;
    }
    setResetting(true);
    setMessage(null);
    try {
      await resetDemo();
      await router.invalidate();
      setMessage(
        "Demo data reset. Menu, orders, bookings and settings are back to the seeded state.",
      );
    } catch {
      setMessage("Could not reset the demo. Try again.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div>
      <AdminHeader
        title="Settings"
        intro="The announcement banner, hours and open switches on the public site, controlled from here."
      />
      <form onSubmit={onSave} className="grid max-w-3xl gap-5">
        <label className="block text-sm font-semibold">
          Announcement banner
          <input
            maxLength={200}
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="Weekday happy hours: 20% off manual brews, 3 to 6 PM."
            className={fieldClass}
          />
          <span className="mt-2 block font-normal text-muted-foreground">
            Shown at the top of every public page. Leave empty to hide it.
          </span>
        </label>
        <label className="block text-sm font-semibold">
          Opening hours label
          <input
            required
            maxLength={60}
            value={hoursLabel}
            onChange={(e) => setHoursLabel(e.target.value)}
            className={fieldClass}
          />
        </label>
        <Toggle
          label="Cafe open"
          detail="Turn off for a holiday. Booking and ordering pause, and the site shows closed."
          checked={cafeOpen}
          onChange={setCafeOpen}
        />
        <Toggle
          label="Accepting pickup orders"
          detail="Turn off when the kitchen is slammed. Bookings keep working."
          checked={acceptingOrders}
          onChange={setAcceptingOrders}
        />
        {message && (
          <p role="status" className="rounded-xl bg-secondary px-4 py-3 font-medium">
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className={`${buttonAccent} w-fit px-8 py-4 text-base`}
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>

      <section className="mt-12 max-w-3xl rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
        <h2 className="display text-4xl">Reset demo data</h2>
        <p className="mt-3 text-primary-muted">
          Restore the seeded menu, settings, demo orders and demo bookings. The same reset runs
          nightly through the protected reset endpoint, so the sample always looks alive.
        </p>
        <button
          type="button"
          disabled={resetting}
          onClick={onReset}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
        >
          <RotateCcw className="size-4" />
          {resetting ? "Resetting..." : "Reset demo data"}
        </button>
      </section>
    </div>
  );
}
