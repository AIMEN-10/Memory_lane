"use client";

import { useEffect, useState } from "react";

/**
 * Formats the date on the client only, so a statically built page never shows
 * a stale build-time date. The container keeps its height while empty.
 */
export function TodayDate() {
  const [label, setLabel] = useState("");

  useEffect(() => {
    setLabel(
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date()),
    );
  }, []);

  return <>{label}</>;
}
