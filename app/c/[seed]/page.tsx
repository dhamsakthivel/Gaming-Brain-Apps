"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChallengeScreen } from "@/components/ChallengeScreen";
import { copy } from "@/content/copy";

function ChallengeRoute() {
  const params = useParams<{ seed: string }>();
  const search = useSearchParams();
  const seed = Number(params.seed);
  if (!Number.isFinite(seed)) return <p className="p-8">{copy.challenge.title}</p>;
  return (
    <ChallengeScreen
      seed={seed >>> 0}
      game={search.get("game") ?? undefined}
      metric={search.get("m") ? Number(search.get("m")) : undefined}
      betterIs={search.get("b") ?? undefined}
    />
  );
}

export default function ChallengePage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted">{copy.challenge.title}</p>}>
      <ChallengeRoute />
    </Suspense>
  );
}
