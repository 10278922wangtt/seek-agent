export function LoadingSheet({ label = "正在打开手帖…" }: { label?: string }) {
  return (
    <div
      className="flex min-h-[60vh] flex-1 flex-col items-center justify-center px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="grid size-16 place-items-center rounded-2xl border border-primary/25 bg-card font-serif text-3xl text-primary shadow-sm">
        四
      </span>
      <p className="mt-5 font-serif text-2xl">四級手帖</p>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
      <div className="mt-8 h-1.5 w-40 overflow-hidden rounded-full bg-foreground/10">
        <div className="boot-bar h-full w-1/2 rounded-full bg-primary" />
      </div>
    </div>
  );
}
