"use client";

import { useEffect, useState } from "react";
import { getThemePref, setThemePref, type ThemePref } from "@/lib/theme";
import { Segmented } from "@/components/ui/Segmented";
import { notify } from "@/lib/feedback";

export function AppearanceSection() {
  const [pref, setPref] = useState<ThemePref>("system");
  useEffect(() => setPref(getThemePref()), []);

  return (
    <div className="space-y-3">
      <Segmented
        label="Theme"
        value={pref}
        onChange={(next) => {
          setPref(next);
          setThemePref(next);
          notify(`Theme: ${next === "system" ? "follow device" : next}`, { kind: "info" });
        }}
        options={[
          { value: "system", label: "System" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
      <p className="text-callout text-muted">System follows your device&rsquo;s light or dark setting.</p>
    </div>
  );
}
