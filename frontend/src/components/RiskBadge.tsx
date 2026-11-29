import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, Siren } from 'lucide-react';
import { RiskStage } from '../types';

const STAGE_CONFIG: Record<
  RiskStage,
  { label: string; shortLabel: string; classes: string; icon: React.FC<{ className?: string }> }
> = {
  green: {
    label: 'Green — Normal Conditions',
    shortLabel: 'Normal',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: ShieldCheck,
  },
  yellow: {
    label: 'Yellow — Potential Threat Developing',
    shortLabel: 'Watch',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: AlertTriangle,
  },
  orange: {
    label: 'Orange — Elevated Risk (Prepare)',
    shortLabel: 'Prepare',
    classes: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
    icon: AlertOctagon,
  },
  red: {
    label: 'Red — Immediate Danger',
    shortLabel: 'Danger',
    classes: 'bg-red-500/15 text-red-300 border-red-500/35',
    icon: Siren,
  },
};

export const RiskBadge: React.FC<{
  stage: RiskStage;
  compact?: boolean;
}> = ({ stage, compact = false }) => {
  const cfg = STAGE_CONFIG[stage] || STAGE_CONFIG.green;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{compact ? cfg.shortLabel : cfg.label}</span>
    </span>
  );
};
