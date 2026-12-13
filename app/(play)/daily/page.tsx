"use client";

import { DailyScreen } from "@/components/DailyScreen";
import { copy } from "@/content/copy";
import { usePlayer } from "@/lib/player";

export default function DailyPage() {
  const hydrated = usePlayer((state) => state.hydrated);
  if (!hydrated) return <p className="p-8 text-lg text-muted">{copy.daily.eyebrow}</p>;
  return <DailyScreen />;
}
