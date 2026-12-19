"use client";

import { useEffect, useState } from "react";
import {
  disableNotifications,
  enableNotifications,
  notificationsEnabled,
  notificationsSupported,
  notifyDueReminders,
} from "@/lib/notify";
import { Button } from "@/components/ui/Button";

type State = "loading" | "unsupported" | "off" | "on" | "blocked";

export function NotificationsSection() {
  const [state, setState] = useState<State>("loading");

  const refresh = () => {
    if (!notificationsSupported()) return setState("unsupported");
    if (Notification.permission === "denied") return setState("blocked");
    setState(notificationsEnabled() ? "on" : "off");
  };
  useEffect(refresh, []);

  return (
    <div className="space-y-3">
      <p className="text-callout text-muted">
        Get a device notification when a reminder comes due. It works while the app is open or running in the
        background; closed apps can&rsquo;t be woken without a server, so your Today list always shows what&rsquo;s due.
      </p>

      {state === "unsupported" && <p className="text-callout">This browser doesn&rsquo;t support notifications.</p>}
      {state === "blocked" && (
        <p className="text-callout">Notifications are blocked. Allow them in your browser&rsquo;s site settings, then come back.</p>
      )}
      {state === "off" && (
        <Button
          variant="quiet"
          onClick={async () => {
            const result = await enableNotifications();
            refresh();
            if (result === "enabled") void notifyDueReminders();
          }}
        >
          Turn on notifications
        </Button>
      )}
      {state === "on" && (
        <div className="flex items-center gap-3">
          <p className="text-callout">Notifications are on.</p>
          <Button
            variant="quiet"
            size="sm"
            onClick={() => {
              disableNotifications();
              refresh();
            }}
          >
            Turn off
          </Button>
        </div>
      )}
    </div>
  );
}
