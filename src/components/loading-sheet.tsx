export function LoadingSheet({ label = "正在打开手帖…" }: { label?: string }) {
  return (
    <div className="space-y-4" aria-live="polite">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="h-40 animate-pulse rounded-3xl bg-card" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-2xl bg-card" />
        <div className="h-24 animate-pulse rounded-2xl bg-card" />
        <div className="h-24 animate-pulse rounded-2xl bg-card" />
      </div>
    </div>
  );
}
