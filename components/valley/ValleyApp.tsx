"use client";

import { useState } from "react";
import Link from "next/link";
import { copy } from "@/content/copy";
import { EndView } from "@/components/valley/EndView";
import { HelpButton, HelpSheet } from "@/components/valley/HelpSheet";
import { HubView } from "@/components/valley/HubView";
import { KiteView, type FlightResult } from "@/components/valley/KiteView";
import { readValley, writeValley, type ValleySave } from "@/lib/kite/save";
import { Tuning } from "@/lib/kite/tuning";

type Screen = "hub" | "kite" | "end";

export function ValleyApp() {
  const [save, setSave] = useState<ValleySave>(() => readValley());
  const [screen, setScreen] = useState<Screen>("hub");
  const [help, setHelp] = useState(false);
  const [calm, setCalm] = useState(false);
  const [result, setResult] = useState<FlightResult | null>(null);

  function store(next: ValleySave) {
    writeValley(next);
    setSave(next);
  }

  return (
    <div style={{ background: Tuning.palette.sky, color: Tuning.palette.night }}>
      <HelpButton onOpen={() => setHelp(true)} />
      <Link href="/" className="fixed left-3 top-3 z-40 min-h-12 rounded-full px-4 py-2" style={{ background: Tuning.palette.cream }}>
        {copy.a11y.navHome}
      </Link>
      {screen === "hub" ? <HubView save={save} onHill={() => { setCalm(false); setScreen("kite"); }} /> : null}
      {screen === "kite" ? (
        <KiteView
          calm={calm}
          onDone={(flight) => {
            setResult(flight);
            setScreen("end");
          }}
        />
      ) : null}
      {screen === "end" && result ? <EndView result={result} save={save} onSave={store} onHub={() => setScreen("hub")} /> : null}
      {help ? (
        <HelpSheet
          onClose={() => setHelp(false)}
          onCalm={() => {
            setHelp(false);
            setCalm(true);
            setScreen("kite");
          }}
        />
      ) : null}
    </div>
  );
}
