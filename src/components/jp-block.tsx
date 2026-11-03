import { SpeakButton } from "@/components/speak-button";

export function JpBlock({
  jp,
  reading,
  zh,
}: {
  jp: string;
  reading?: string;
  zh: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl bg-muted/70 px-3 py-3">
      <div className="min-w-0">
        <p className="font-serif text-lg leading-relaxed">{jp}</p>
        {reading ? (
          <p className="mt-0.5 text-xs tracking-wide text-muted-foreground">{reading}</p>
        ) : null}
        <p className="mt-1.5 text-sm leading-6">{zh}</p>
      </div>
      <SpeakButton text={jp} />
    </div>
  );
}
