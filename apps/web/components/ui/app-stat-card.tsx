import { AppCard } from "@/components/ui/app-card";

type AppStatCardProps = {
  label: string;
  value: string;
  detail?: string;
};

export function AppStatCard({ label, value, detail }: AppStatCardProps) {
  return (
    <AppCard className="p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8886A8]">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">{value}</p>
      {detail ? <p className="mt-1.5 text-xs leading-5 text-[#8886A8]">{detail}</p> : null}
    </AppCard>
  );
}
