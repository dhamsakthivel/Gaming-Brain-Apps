"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import { Tuning } from "@/lib/kite/tuning";
import type { FlightResult } from "@/components/valley/KiteView";
import type { ValleySave } from "@/lib/kite/save";

export function EndView({ result, save, onSave, onHub }: { result: FlightResult; save: ValleySave; onSave: (next: ValleySave) => void; onHub: () => void }) {
  const reward = Tuning.sunstones[result.minutes];
  const [shown, setShown] = useState(0);
  const [mission, setMission] = useState(save.mission);
  const [mood, setMood] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setShown((value) => (value >= reward ? reward : value + 1)), 40);
    return () => window.clearInterval(timer);
  }, [reward]);

  function finish(nextMission: "accept" | "skip") {
    const next: ValleySave = {
      ...save,
      sunstones: save.sunstones + reward,
      ribbons: save.ribbons + result.ribbons,
      mission: nextMission,
      moods: mood == null ? save.moods : [...save.moods, { at: new Date().toISOString(), weather: mood }],
      rounds: [...save.rounds, { at: new Date().toISOString(), minutes: result.minutes, breathsPerMin: result.breathsPerMin, gates: result.gates, mode: result.mode }],
    };
    onSave(next);
    onHub();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-5" style={{ background: Tuning.palette.night, color: Tuning.palette.cream }}>
      <p className="font-display text-6xl">{copy.valley.sunstones(shown)}</p>
      <p className="text-xl">{copy.valley.ribbons(result.ribbons)}</p>
      <p className="text-lg">{copy.valley.mission}</p>
      <div className="flex gap-3">
        <button type="button" className="min-h-14 flex-1 rounded-2xl text-lg" style={{ background: Tuning.palette.dawn, color: Tuning.palette.night }} onClick={() => { setMission("accept"); finish("accept"); }}>{copy.valley.accept}</button>
        <button type="button" className="min-h-14 flex-1 rounded-2xl text-lg" style={{ background: Tuning.palette.cream, color: Tuning.palette.night }} onClick={() => { setMission("skip"); finish("skip"); }}>{copy.valley.notToday}</button>
      </div>
      <p>{copy.valley.weather}</p>
      <div className="grid grid-cols-5 gap-2">
        {copy.valley.moods.map((label, index) => (
          <button key={label} type="button" className="min-h-14 rounded-2xl text-sm" style={{ background: mood === index ? Tuning.palette.dawn : Tuning.palette.cream, color: Tuning.palette.night }} onClick={() => setMood(index)}>
            {label}
          </button>
        ))}
      </div>
      <p className="text-sm">{mission === "accept" ? copy.valley.accept : ""}</p>
    </main>
  );
}
