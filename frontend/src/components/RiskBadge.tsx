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
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: ShieldCheck,
  },
  yellow: {
    label: 'Yellow — Potential Threat Developing',
    shortLabel: 'Watch',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: AlertTriangle,
  },
  orange: {
    label: 'Orange — Elevated Risk (Prepare)',
    shortLabel: 'Prepare',
    classes: 'bg-orange-50 text-orange-800 border-orange-300',
    icon: AlertOctagon,
  },
  red: {
    label: 'Red — Immediate Danger',
    shortLabel: 'Danger',
    classes: 'bg-red-50 text-red-800 border-red-300',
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
