export function AppLoadingState({ label = "Loading workspace..." }: { label?: string }) {
  return (
    <div className="rounded-[10px] border border-line bg-surface/80 p-5">
      <div className="h-3 w-32 animate-pulse rounded-full bg-elevated" />
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="h-24 animate-pulse rounded-[8px] bg-elevated/70" />
        <div className="h-24 animate-pulse rounded-[8px] bg-elevated/70" />
        <div className="h-24 animate-pulse rounded-[8px] bg-elevated/70" />
      </div>
      <p className="mt-4 text-sm text-steel">{label}</p>
    </div>
  );
}
