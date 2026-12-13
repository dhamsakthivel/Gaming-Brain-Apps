import { copy } from "@/content/copy";
import type { PhaseName } from "@/engine/difficulty";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import { radarLevel } from "@/games/radar-rush/levels";
import type { RadarRound } from "@/games/radar-rush/generate";
import type { ShipId } from "@/theme/assets";

export interface RadarResponse {
  shipId: ShipId;
  position: number;
  responseMs: number;
  shownMs: number;
}

function isRound(value: unknown): value is RadarRound {
  if (!value || typeof value !== "object") return false;
  return "shipId" in value && "signalIndex" in value && "flashMs" in value;
}

function isResponse(value: unknown): value is RadarResponse {
  if (!value || typeof value !== "object") return false;
  return "shipId" in value && "position" in value;
}

export function scoreRadar(round: unknown, response: unknown): TrialScore {
  if (!isRound(round) || !isResponse(response)) {
    return { correct: false, metricValue: 0, explanation: copy.radar.missSignal(copy.radar.clocks[0]) };
  }
  const shipOk = response.shipId === round.shipId;
  const posOk = response.position === round.signalIndex;
  const place = copy.radar.clocks[round.signalIndex] ?? copy.radar.clocks[0];
  const ship = copy.radar.ships[round.shipId];
  if (shipOk && posOk) {
    return { correct: true, metricValue: round.flashMs };
  }
  if (shipOk && !posOk) {
    return { correct: false, metricValue: round.flashMs, explanation: copy.radar.closeSignal(place) };
  }
  if (!shipOk && posOk) {
    return { correct: false, metricValue: round.flashMs, explanation: copy.radar.closeShip(ship) };
  }
  return { correct: false, metricValue: round.flashMs, explanation: copy.radar.missSignal(place) };
}

export function summarizeRadar(played: PlayedRound[], endLevel: number): { metric: number | null } & GameExtras {
  const core = played.filter((trial) => trial.phase === ("core" satisfies PhaseName));
  const source = core.length > 0 ? core : played;
  const correct = source.filter((trial) => trial.correct);
  const metric = correct.length > 0 ? radarLevel(endLevel).flashMs : radarLevel(endLevel).flashMs;
  return { metric };
}
