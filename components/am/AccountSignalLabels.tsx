import React from 'react';
import { CalendarClock, TrendingDown, TrendingUp } from 'lucide-react';
import { ADEX_WINDOW_LABEL, ADEX_WINDOW_LY_LABEL, PEAK_LOOKAHEAD, accountLabels } from '../data/accountSignals';

// AdEx and seasonality labels for an account, from the Business growth module
const AccountSignalLabels: React.FC<{ name: string; size?: 'sm' | 'md' }> = ({ name, size = 'sm' }) => {
  const { adex, peak } = accountLabels(name);
  if (!adex && !peak) return null;
  const base = size === 'sm' ? 'px-2 py-0.5 text-[10px] gap-1' : 'px-2.5 py-1 text-[11px] gap-1.5';
  const icon = size === 'sm' ? 12 : 14;
  const pct = adex ? `${Math.round(Math.abs(adex.change) * 100)}%` : '';

  return (
    <>
      {adex && (
        <span
          title={`AdEx: #${adex.rank} in the top 10 ${adex.direction === 'up' ? 'spending more' : 'spending less'} on TV ads (${ADEX_WINDOW_LABEL} against ${ADEX_WINDOW_LY_LABEL}), see Analytics > Business growth`}
          className={`inline-flex items-center rounded font-bold border whitespace-nowrap ${base} ${
            adex.direction === 'up' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
          }`}
        >
          {adex.direction === 'up' ? <TrendingUp size={icon} /> : <TrendingDown size={icon} />}
          AdEx: TV spend {adex.direction === 'up' ? 'up' : 'down'} {pct}
        </span>
      )}
      {peak && (
        <span
          title={`Seasonality: in the top 5 whose ad spend peaks in ${peak.month}, ${PEAK_LOOKAHEAD} months from now (index ${peak.index}; 100 is an average month). Time to pitch.`}
          className={`inline-flex items-center rounded font-bold border whitespace-nowrap bg-violet-50 text-violet-700 border-violet-100 ${base}`}
        >
          <CalendarClock size={icon} />
          Peak season in {peak.month}: pitch now
        </span>
      )}
    </>
  );
};

export default AccountSignalLabels;
