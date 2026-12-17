import { Suspense } from "react";
import { HomeScreen } from "@/components/HomeScreen";
import { copy } from "@/content/copy";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-8 font-display text-4xl text-lantern">{copy.appName}</p>}>
      <HomeScreen />
    </Suspense>
  );
}
