import React, { useMemo } from 'react';
import { ALL_AMS, CURRENT_AM, Role, bookVsMarket, pct } from '../data/analytics';
import { Card, Delta } from './ui';

const BookVsMarket: React.FC<{ role: Role; region: string }> = ({ role, region }) => {
  const am = role === 'AM' ? CURRENT_AM : ALL_AMS;
  const rows = useMemo(() => bookVsMarket(am, region), [am, region]);
  const max = Math.max(...rows.flatMap((r) => [r.bookShare, r.marketShare]), 0.01);

  return (
    <Card
      title={role === 'AM' ? 'Where your client base can grow' : "Where the region's client base can grow"}
      subtitle={`${role === 'AM' ? 'Your' : "The region's"} revenue mix compared with TV AdEx volume in the same categories (${region === 'All regions' ? 'all regions' : region})`}
    >
      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          <div className="grid grid-cols-[220px_1fr_90px_100px_130px] gap-4 text-xs font-bold text-slate-600 pb-2 border-b border-slate-100 items-end">
            <span>Category</span>
            <span className="flex items-center gap-4">
              Share of mix
              <span className="flex items-center gap-1.5 font-semibold"><span className="w-3 h-3 rounded bg-blue-600" />{role === 'AM' ? 'You' : 'Region'}</span>
              <span className="flex items-center gap-1.5 font-semibold"><span className="w-3 h-3 rounded bg-slate-400" />AdEx</span>
            </span>
            <span className="text-right">{role === 'AM' ? 'Your' : 'Region'} growth</span>
            <span className="text-right">AdEx growth</span>
            <span>Signal</span>
          </div>
          {rows.map((r) => (
            <div key={r.category} className="grid grid-cols-[220px_1fr_90px_100px_130px] gap-4 items-center py-2.5 border-b border-slate-50 last:border-0">
              <span className="text-sm font-bold text-slate-900 truncate">{r.category}</span>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 bg-blue-600 rounded" style={{ width: `${Math.max(1, (r.bookShare / max) * 85)}%` }} />
                  <span className="text-xs font-bold text-slate-800">{pct(r.bookShare)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 bg-slate-400 rounded" style={{ width: `${Math.max(1, (r.marketShare / max) * 85)}%` }} />
                  <span className="text-xs font-bold text-slate-800">{pct(r.marketShare)}</span>
                </div>
              </div>
              <span className="text-right">{r.bookGrowth === null ? <span className="text-sm text-slate-600 font-medium">No revenue</span> : <Delta v={r.bookGrowth} />}</span>
              <span className="text-right"><Delta v={r.marketGrowth} /></span>
              <span className={`text-xs font-bold ${r.gap >= 3 ? 'text-amber-800' : r.gap <= -3 ? 'text-emerald-700' : 'text-slate-700'}`}>
                {r.gap >= 3 ? 'Opportunity' : r.gap <= -3 ? 'Strong position' : 'In line with market'}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-600 font-medium mt-4">QCN product categories are matched to the nearest AdEx category, and shares are taken among the matched categories only.</p>
    </Card>
  );
};

export default BookVsMarket;
