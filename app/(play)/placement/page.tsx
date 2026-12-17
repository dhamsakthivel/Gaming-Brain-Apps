"use client";

import { PlacementScreen } from "@/components/PlacementScreen";
import { copy } from "@/content/copy";
import { usePlayer } from "@/lib/player";

export default function PlacementPage() {
  const hydrated = usePlayer((state) => state.hydrated);
  if (!hydrated) return <p className="p-8 text-lg text-muted">{copy.placement.eyebrow}</p>;
  return <PlacementScreen />;
}
