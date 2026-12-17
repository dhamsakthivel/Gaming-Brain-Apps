"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { bindAmbientPad } from "@/lib/sound";
import { setAnalyticsUser, track } from "@/systems/analytics";
import { usePlayer } from "@/lib/player";

let opened = false;

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  const hydrated = usePlayer((state) => state.hydrated);
  const anonId = usePlayer((state) => state.anonId);
  const reduced = usePlayer((state) => state.settings.reducedMotion);
  const sound = usePlayer((state) => state.settings.sound);

  useEffect(() => {
    void usePlayer.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!hydrated || opened) return;
    opened = true;
    setAnalyticsUser(anonId);
    track("app_opened", {});
  }, [hydrated, anonId]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduce" : "full";
  }, [reduced]);

  useEffect(() => bindAmbientPad(hydrated && sound), [hydrated, sound]);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
