import { IconCash, IconFileText, IconLayoutDashboard, IconLifebuoy, IconUserPlus, IconUsers } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { TourIcon } from "@/global/lib/tour";

const ICONS: Record<TourIcon, ReactNode> = {
  welcome: <IconLayoutDashboard size={28} stroke={1.6} aria-hidden />,
  lifevest: <IconLifebuoy size={28} stroke={1.6} aria-hidden />,
  clients: <IconUsers size={28} stroke={1.6} aria-hidden />,
  money: <IconCash size={28} stroke={1.6} aria-hidden />,
  leads: <IconUserPlus size={28} stroke={1.6} aria-hidden />,
  more: <IconFileText size={28} stroke={1.6} aria-hidden />,
};

/** The round icon chip at the top of a tour step. */
export function TourStepIcon({ icon }: { icon: TourIcon }) {
  return (
    <span className="grid size-14 place-items-center rounded-2xl border border-[var(--divider)] bg-[var(--surface-inset)] text-[var(--accent)]">
      {ICONS[icon]}
    </span>
  );
}
