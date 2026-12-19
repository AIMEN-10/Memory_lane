"use client";

import { useEffect, useState } from "react";
import { canPromptInstall, isIos, isStandalone, promptInstall, subscribeInstall } from "@/lib/pwa";
import { Button } from "@/components/ui/Button";

export function InstallSection() {
  const [installed, setInstalled] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    setIos(isIos());
    setCanPrompt(canPromptInstall());
    return subscribeInstall(() => {
      setCanPrompt(canPromptInstall());
      setInstalled(isStandalone());
    });
  }, []);

  if (installed) return <p className="text-callout text-muted">Memory Lane is installed and works offline.</p>;

  return (
    <div className="space-y-3">
      <p className="text-callout text-muted">
        Install it like an app: its own window or home-screen icon, and it works without a connection.
      </p>
      {canPrompt ? (
        <Button
          variant="quiet"
          onClick={async () => {
            await promptInstall();
          }}
        >
          Install Memory Lane
        </Button>
      ) : ios ? (
        <p className="text-callout">On iPhone or iPad: tap Share, then &ldquo;Add to Home Screen&rdquo;.</p>
      ) : (
        <p className="text-callout">
          In Chrome or Edge (including on Windows): use the install icon in the address bar, or open the browser menu
          and choose Install. Installing needs the app served over https (or localhost).
        </p>
      )}
    </div>
  );
}
