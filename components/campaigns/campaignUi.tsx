import React from 'react';
import {
  Campaign,
  CampaignStatus,
  ScreenStatus,
  getHealth,
  hasActivationDelay,
  hasLateStageRisk,
} from '../data/campaigns';

const STATUS_STYLE: Record<CampaignStatus | ScreenStatus, string> = {
  Live: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
  Planned: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const StatusChip: React.FC<{ status: CampaignStatus | ScreenStatus }> = ({ status }) => (
  <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${STATUS_STYLE[status]}`}>
    {status}
  </span>
);

const Flag: React.FC<{ tone: 'rose' | 'amber' | 'indigo'; children: React.ReactNode }> = ({ tone, children }) => {
  const style = {
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  }[tone];
  return <span className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-md border ${style}`}>{children}</span>;
};

// Only raises a flag when something needs a look, so a healthy row stays quiet.
export const CampaignFlags: React.FC<{ campaign: Campaign }> = ({ campaign }) => {
  const flags: React.ReactNode[] = [];
  if (hasLateStageRisk(campaign)) flags.push(<Flag key="late" tone="rose">Late-stage risk</Flag>);
  else if (getHealth(campaign) === 'Attention') flags.push(<Flag key="att" tone="rose">Needs attention</Flag>);
  if (hasActivationDelay(campaign)) flags.push(<Flag key="act" tone="indigo">Activation delay</Flag>);
  if (campaign.erpOrderStatus !== 'Authorized')
    flags.push(<Flag key="erp" tone="amber">ERP order: {campaign.erpOrderStatus}</Flag>);
  if (campaign.contentAvailability === 'Content Unavailable')
    flags.push(<Flag key="content" tone="amber">Content unavailable</Flag>);
  if (flags.length === 0) return null;
  return <div className="flex flex-wrap gap-1.5">{flags}</div>;
};

export const KeyValue: React.FC<{ label: string; value: React.ReactNode; strong?: boolean; tone?: string }> = ({
  label,
  value,
  strong,
  tone,
}) => (
  <div>
    <p className="text-xs font-semibold text-slate-500 mb-0.5">{label}</p>
    <p className={`${strong ? 'text-lg font-black' : 'text-sm font-bold'} ${tone || 'text-slate-900'}`}>{value}</p>
  </div>
);

export const ProgressBar: React.FC<{ pct: number; tone?: string }> = ({ pct, tone = 'bg-blue-600' }) => (
  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
    <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
  </div>
);

export const runRateTone = (pct: number) => (pct >= 95 ? 'text-emerald-700' : 'text-rose-600');
export const runRateBar = (pct: number) => (pct >= 95 ? 'bg-emerald-500' : 'bg-rose-500');
