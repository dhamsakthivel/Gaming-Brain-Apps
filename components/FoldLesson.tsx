import { PatternMark } from "@/components/Art";
import { copy } from "@/content/copy";
import { theme } from "@/theme/default";

const paper = theme.color.paper;
const ink = theme.color.inkOnPaper;

export function FoldLesson() {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <figure className="card p-3">
        <figcaption className="text-sm text-muted">{copy.fold.paper}</figcaption>
        <div className="mt-2 grid grid-cols-3 justify-items-center gap-1">
          <span />
          <Face kind="arc" label={copy.fold.faceTop} />
          <span />
          <Face kind={null} label="" />
          <Face kind="dot" label={copy.fold.faceFront} />
          <Face kind={null} label={copy.fold.faceSide} />
          <span />
          <Face kind={null} label="" />
          <span />
        </div>
      </figure>
      <div className="grid gap-3">
        <figure className="card p-3">
          <figcaption className="text-sm text-mist">{copy.fold.becomes}</figcaption>
          <MiniCube front="dot" top="arc" />
        </figure>
        <figure className="card p-3">
          <figcaption className="text-sm text-hot">{copy.fold.notThis}</figcaption>
          <MiniCube front="diamond" top="arc" />
        </figure>
      </div>
    </div>
  );
}

function Face({ kind, label }: { kind: "dot" | "arc" | "diamond" | null; label: string }) {
  return (
    <span className="flex w-14 flex-col items-center">
      <span
        className="grid h-14 w-14 place-items-center rounded-md border-2"
        style={{ backgroundColor: paper, color: ink, borderColor: ink }}
      >
        <PatternMark kind={kind} size={28} />
      </span>
      <span className="mt-1 h-5 text-base text-muted">{label}</span>
    </span>
  );
}

function MiniCube({ front, top }: { front: "dot" | "diamond"; top: "arc" }) {
  return (
    <div className="relative mx-auto h-24 w-36 text-onpaper">
      <svg viewBox="0 0 160 110" className="h-full w-full" aria-hidden="true">
        <polygon points="80,18 118,38 80,58 42,38" fill={paper} stroke={ink} />
        <polygon points="42,38 80,58 80,92 42,72" fill={theme.color.muted} stroke={ink} />
        <polygon points="118,38 80,58 80,92 118,72" fill={theme.color.gold} stroke={ink} />
      </svg>
      <span className="absolute left-[44%] top-[22%]" style={{ color: ink }}>
        <PatternMark kind={top} size={16} />
      </span>
      <span className="absolute left-[30%] top-[46%]" style={{ color: ink }}>
        <PatternMark kind={front} size={16} />
      </span>
    </div>
  );
}
