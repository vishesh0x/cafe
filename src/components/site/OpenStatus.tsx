import { useEffect, useState } from "react";

import { isOpenAt } from "@/lib/opening-hours";
import { cn } from "@/lib/utils";

/** Current time, known only after mount so server and browser output match. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function OpenStatus({
  className,
  hoursLabel = "10 AM to 11 PM",
  cafeOpen = true,
}: {
  className?: string;
  hoursLabel?: string;
  cafeOpen?: boolean;
}) {
  const now = useNow();
  const open = !cafeOpen ? false : now ? isOpenAt(now) : null;
  const label = !cafeOpen
    ? "Closed today"
    : open === null
      ? `Open daily, ${hoursLabel}`
      : open
        ? "Open now, until 11 PM"
        : "Closed now, opens 10 AM";

  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", className)}>
      <span
        className={cn(
          "size-2 shrink-0 rounded-full",
          open === false
            ? "bg-destructive"
            : "bg-success motion-safe:animate-[pulse-dot_2.4s_ease-in-out_infinite]",
        )}
      />
      {label}
    </span>
  );
}
