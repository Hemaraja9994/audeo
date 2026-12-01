"use client";

import { useEffect, useState } from "react";
import { Download, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** Shows a one-tap install button on browsers that support it (Chrome, Edge, Samsung Internet). */
export function InstallButton() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    const onInstalled = () => { setInstalled(true); setEvt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <p role="status" className="inline-flex items-center gap-2 rounded-xl bg-left-tint px-4 py-3 text-sm font-medium text-ink">
        <CircleCheck className="h-5 w-5 text-left-ink" aria-hidden="true" /> Audeo is installed on this device.
      </p>
    );
  }
  if (!evt) {
    return <p className="text-sm text-mute">Use the steps below for your device.</p>;
  }
  return (
    <Button
      size="lg"
      onClick={async () => {
        await evt.prompt();
        await evt.userChoice;
        setEvt(null);
      }}
    >
      <Download aria-hidden="true" /> Install Audeo
    </Button>
  );
}
