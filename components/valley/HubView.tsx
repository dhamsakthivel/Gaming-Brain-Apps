"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy";
import { Tuning } from "@/lib/kite/tuning";
import type { ValleySave } from "@/lib/kite/save";

function hourTint(hour: number): string {
  if (hour >= 5 && hour < 8) return "rgba(242,140,56,0.28)";
  if (hour >= 17 && hour < 20) return "rgba(181,101,29,0.35)";
  if (hour >= 20 || hour < 5) return "rgba(31,42,68,0.45)";
  return "transparent";
}

export function HubView({ save, onHill }: { save: ValleySave; onHill: () => void }) {
  const [pos, setPos] = useState(save.avatar ?? { x: 0.18, y: 0.72 });
  const [goal, setGoal] = useState(save.avatar ?? { x: 0.18, y: 0.72 });
  const [hint, setHint] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const idle = useRef(0);
  const entered = useRef(false);
  const onHillRef = useRef(onHill);
  onHillRef.current = onHill;
  const hour = new Date().getHours();

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPos((current) => {
        const dx = goal.x - current.x;
        const dy = goal.y - current.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.012) {
          idle.current += dt;
          if (idle.current > Tuning.companionIdleMs / 1000) setHint(true);
          if (!entered.current && goal.x > 0.78 && goal.y < 0.42) {
            entered.current = true;
            onHillRef.current();
          }
          return current;
        }
        idle.current = 0;
        setHint(false);
        const step = Math.min(dist, dt * 0.55);
        return { x: current.x + (dx / dist) * step, y: current.y + (dy / dist) * step };
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [goal]);

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: `linear-gradient(${Tuning.palette.sky}, ${Tuning.palette.cream})`, color: Tuning.palette.night }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: hourTint(hour) }} />
      <button
        type="button"
        aria-label={copy.valley.hill}
        className="absolute right-[8%] top-[18%] h-28 w-36 rounded-t-full"
        style={{ background: Tuning.palette.leaf }}
        onClick={() => setGoal({ x: 0.84, y: 0.34 })}
      >
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm">{copy.valley.hill}</span>
      </button>
      <button type="button" className="absolute left-[18%] top-[46%] rounded-2xl px-3 py-2 text-sm" style={{ background: Tuning.palette.earth, color: Tuning.palette.cream }} onClick={() => setBubble(copy.valley.soon)}>
        {copy.valley.mystery}
      </button>
      <button type="button" className="absolute left-[42%] top-[40%] rounded-2xl px-3 py-2 text-sm" style={{ background: Tuning.palette.leaf, color: Tuning.palette.cream }} onClick={() => setBubble(copy.valley.soon)}>
        {copy.valley.garden}
      </button>
      <div className="absolute inset-x-0 bottom-[28%] h-16" style={{ background: "#5BA7C9" }} />
      <div className="absolute bottom-[28%] left-[40%] h-16 w-24" style={{ background: Tuning.palette.earth }} />
      <div
        className="absolute bottom-0 left-0 right-0 h-[28%]"
        style={{ background: Tuning.palette.leaf }}
        onClick={(event) => {
          const rect = event.currentTarget.parentElement?.getBoundingClientRect();
          if (!rect) return;
          let x = (event.clientX - rect.left) / rect.width;
          let y = (event.clientY - rect.top) / rect.height;
          const inRiver = y > 0.58 && y < 0.74;
          const onBridge = x > 0.38 && x < 0.5;
          if (inRiver && !onBridge) y = y < 0.66 ? 0.56 : 0.76;
          setGoal({ x, y });
        }}
      />
      <div className="absolute h-10 w-10 rounded-full" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, background: Tuning.palette.dawn, transform: "translate(-50%, -100%)" }} />
      <div className="absolute h-6 w-8 rounded-full" style={{ left: `${(pos.x - 0.04) * 100}%`, top: `${(pos.y + 0.02) * 100}%`, background: Tuning.palette.earth, transform: "translate(-50%, -100%)" }} />
      {save.ribbons > 0 ? (
        <div className="absolute right-[18%] top-[14%] h-8 w-8 rotate-45" style={{ background: Tuning.palette.dawn }} aria-label={copy.valley.ribbons(save.ribbons)} />
      ) : null}
      {hint ? <p className="absolute left-4 top-20 max-w-xs rounded-2xl px-3 py-2" style={{ background: Tuning.palette.cream }}>{copy.valley.hint}</p> : null}
      {bubble ? <p className="absolute left-4 top-20 rounded-2xl px-3 py-2" style={{ background: Tuning.palette.cream }}>{bubble}</p> : null}
      <p className="absolute bottom-16 left-4 rounded-full px-3 py-1 text-lg" style={{ background: Tuning.palette.night, color: Tuning.palette.cream }}>{copy.valley.sunstones(save.sunstones)}</p>
    </div>
  );
}
