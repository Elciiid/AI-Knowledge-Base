type HeroMediaPlaceholderProps = {
  className?: string;
  label?: string;
};

export function HeroMediaPlaceholder({ className = "", label = "Knowledge Engine" }: HeroMediaPlaceholderProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[8px] border border-line bg-elevated shadow-soft ${className}`}
      aria-label={label}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_26%_16%,rgba(91,140,255,0.26),transparent_30%),radial-gradient(circle_at_78%_70%,rgba(124,92,255,0.2),transparent_28%),linear-gradient(145deg,#171A20,#08090A)]" />
      <div className="absolute inset-x-8 top-8 h-px bg-gradient-to-r from-transparent via-ink/35 to-transparent" />
      <div className="absolute inset-y-8 right-10 w-px bg-gradient-to-b from-transparent via-ink/20 to-transparent" />

      <div className="relative flex min-h-[inherit] flex-col p-4 md:p-5">
        <div className="flex items-center justify-between rounded-[6px] border border-line bg-paper/70 px-4 py-3 backdrop-blur">
          <p className="text-sm font-semibold text-ink">{label}</p>
          <p className="text-xs text-steel">Future product film</p>
        </div>

        <div className="relative mt-4 flex flex-1 items-center justify-center overflow-hidden rounded-[6px] border border-line bg-paper/70">
          <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(245,247,250,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(245,247,250,.12)_1px,transparent_1px)] [background-size:42px_42px]" />
          <div className="absolute left-8 top-8 h-24 w-24 rounded-full border border-accent/40" />
          <div className="absolute bottom-10 right-10 h-36 w-36 rounded-full border border-violet/35" />
          <div className="absolute inset-8 rounded-[6px] border border-ink/10" />

          <div className="relative mx-auto max-w-xl px-6 text-center">
            <p className="text-xs font-medium uppercase text-accent">SOPs / Policies / Contracts / Handbooks</p>
            <h3 className="mt-6 text-[clamp(2.25rem,4.2vw,4.5rem)] font-semibold leading-tight tracking-normal text-ink">
              Knowledge becoming motion.
            </h3>
            <p className="mx-auto mt-6 max-w-md text-sm leading-6 text-steel md:text-base md:leading-7">
              This frame is reserved for the cinematic product video: company knowledge moving from static documents into
              operational intelligence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
