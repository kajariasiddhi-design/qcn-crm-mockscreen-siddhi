import React, { useMemo, useState } from 'react';
import { REGION_NAME, Role, screensFor } from '../data/analytics';
import HistoricalTab from './HistoricalTab';
import OperationalTab from './OperationalTab';
import ForwardTab from './ForwardTab';
import AnalyticsChat from './AnalyticsChat';

const TABS = [
  { key: 'historical', label: 'Historical performance', blurb: 'How sales have performed against target and against last year' },
  { key: 'operational', label: 'Operational metrics', blurb: 'How well the screens are performing and being used' },
  { key: 'forward', label: 'Business growth', blurb: 'Pipeline activity, advertiser spend trends and seasonality to plan the next pitches' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

const AnalyticsPage: React.FC<{ role: Role }> = ({ role }) => {
  const [tab, setTab] = useState<TabKey>('historical');
  const screens = useMemo(() => screensFor(role), [role]);
  const active = TABS.find((t) => t.key === tab)!;

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1500px] mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Analytics & Performance</h1>
          <p className="text-sm text-slate-600 font-medium mt-1">
            {role === 'AM' ? 'Your performance and market signals' : `Performance and market signals for the ${REGION_NAME}`}
          </p>
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200 mb-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2.5 text-sm font-bold border-b-2 -mb-px whitespace-nowrap transition-colors ${
              tab === t.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-600 font-medium mb-6">{active.blurb}</p>

      {tab === 'historical' && <HistoricalTab role={role} />}
      {tab === 'operational' && <OperationalTab role={role} screens={screens} />}
      {tab === 'forward' && <ForwardTab role={role} />}

      <AnalyticsChat role={role} />
    </div>
  );
};

export default AnalyticsPage;
