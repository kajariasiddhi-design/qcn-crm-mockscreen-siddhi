import React, { useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ADEX_LATEST_LABEL,
  ADEX_MONTH_LABELS,
  ADEX_REGIONS,
  ALL_AMS,
  ALL_REGIONS,
  AMS,
  AdexSeries,
  CURRENT_AM,
  CURRENT_MONTH_IDX,
  FY_MONTHS,
  SEASONALITY,
  SEASON_CATEGORIES,
  adexByCategory,
  adexByRegion,
  adexTotal,
  Role,
  categoryRegionSplit,
  hours,
  peakMonths,
  regionCategorySplit,
} from '../data/analytics';
import {
  ADEX_WINDOW_LABEL,
  ADEX_WINDOW_LY_LABEL,
  AccountAdex,
  PEAK_INDEX,
  PEAK_LIMIT,
  accountPeakMonths,
  accountsPeakingIn,
  accountsSpendingLess,
  accountsSpendingMore,
  lastVolumeIn,
  monthsUntil,
  nonQubeGrowing,
} from '../data/accountSignals';
import { Card, Delta, Seg, SelectBox, Tile } from './ui';
import BookVsMarket from './BookVsMarket';
import PipelineView from './PipelineView';

type Dimension = 'Advertisers' | 'Product category' | 'Region';
const DIMENSIONS: Dimension[] = ['Advertisers', 'Product category', 'Region'];

const SplitBars: React.FC<{ title: string; rows: [string, number][]; max?: number }> = ({ title, rows, max = 8 }) => {
  const shown = rows.slice(0, max);
  const top = Math.max(...shown.map((r) => r[1]), 1);
  const total = rows.reduce((s, r) => s + r[1], 0);
  return (
    <div>
      <p className="text-sm font-black text-slate-900 mb-2">{title}</p>
      <div className="space-y-2">
        {shown.map(([name, sec]) => (
          <div key={name} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_72px] gap-3 items-center">
            <span className="text-sm text-slate-800 font-medium truncate">{name}</span>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${(sec / top) * 100}%` }} /></div>
            <span className="text-xs font-bold text-slate-700 text-right">{((sec / total) * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const TrendChart: React.FC<{ series: AdexSeries }> = ({ series }) => {
  const data = series.values.map((v, i) => ({ month: ADEX_MONTH_LABELS[i], hours: Math.round(v) }));
  return (
    <div className="h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} interval={3} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${v}`)} />
          <Tooltip formatter={(v: number) => [`${v.toLocaleString('en-IN')} hrs`, 'Ad volume']} />
          <ReferenceLine x="Dec '25" stroke="#cbd5e1" strokeDasharray="4 4" />
          <Line dataKey="hours" stroke="#2563eb" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Last 12 months of TV ad volume as a small line
const Sparkline: React.FC<{ series: AdexSeries; up: boolean }> = ({ series, up }) => {
  const vals = series.values.slice(-12);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const w = 88;
  const h = 24;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 2 - ((v - lo) / Math.max(hi - lo, 1e-9)) * (h - 4)}`).join(' ');
  return (
    <svg width={w} height={h} className="inline-block align-middle" aria-label="Last 12 months">
      <polyline points={pts} fill="none" stroke={up ? '#059669' : '#e11d48'} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

const MiniStat: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex flex-col justify-between min-h-[72px]">
    <p className="text-xs font-semibold text-slate-600">{label}</p>
    <div className="text-lg font-black text-slate-900">{children}</div>
  </div>
);

const Pill: React.FC<{ tone: 'green' | 'slate' | 'amber' | 'blue'; children: React.ReactNode }> = ({ tone, children }) => {
  const cls = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
  }[tone];
  return <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border whitespace-nowrap ${cls}`}>{children}</span>;
};

const EmptyRow: React.FC<{ cols: number; text: string }> = ({ cols, text }) => (
  <tr>
    <td colSpan={cols} className="py-6 text-center text-sm text-slate-600 font-medium">{text}</td>
  </tr>
);

// ---------------------------------------------------------------- AdEx: the three advertiser tables
const AccountSpendTable: React.FC<{ rows: AccountAdex[]; showAm: boolean; up: boolean }> = ({ rows, showAm, up }) => (
  <div className="overflow-x-auto -mx-2 px-2">
    <table className="w-full text-sm text-left whitespace-nowrap">
      <thead>
        <tr className="text-xs font-bold text-slate-600">
          <th className="py-2 pr-3 w-8">#</th>
          <th className="py-2 pr-3">Account</th>
          {showAm && <th className="py-2 pr-3">Account manager</th>}
          <th className="py-2 pr-3">Category</th>
          <th className="py-2 pr-3 text-right">TV ad volume</th>
          <th className="py-2 pr-3 text-right">Change</th>
          <th className="py-2 text-right">Last 12 months</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((a, i) => (
          <tr key={a.name} className="border-t border-slate-100">
            <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
            <td className="py-2.5 pr-3 font-bold text-slate-900 max-w-[220px] truncate" title={a.name}>{a.name}</td>
            {showAm && <td className="py-2.5 pr-3 text-slate-700">{a.am}</td>}
            <td className="py-2.5 pr-3 text-slate-700 max-w-[180px] truncate" title={a.category}>{a.category}</td>
            <td className="py-2.5 pr-3 text-right" title={`${hours(a.ly)} in ${ADEX_WINDOW_LY_LABEL}`}>
              <span className="font-bold text-slate-900">{hours(a.cur)}</span>
              <span className="block text-xs text-slate-500 font-medium">was {hours(a.ly)}</span>
            </td>
            <td className="py-2.5 pr-3 text-right"><Delta v={a.change} digits={0} /></td>
            <td className="py-2.5 text-right"><Sparkline series={a.series} up={up} /></td>
          </tr>
        ))}
        {rows.length === 0 && <EmptyRow cols={showAm ? 7 : 6} text="No accounts in this list." />}
      </tbody>
    </table>
  </div>
);

const AdvertiserTables: React.FC<{ role: Role }> = ({ role }) => {
  const [am, setAm] = useState(role === 'AM' ? CURRENT_AM : ALL_AMS);
  const more = useMemo(() => accountsSpendingMore(am), [am]);
  const less = useMemo(() => accountsSpendingLess(am), [am]);
  const prospects = useMemo(() => nonQubeGrowing(), []);
  const showAm = role === 'RSM' && am === ALL_AMS;
  const whose = role === 'AM' ? 'Your' : am === ALL_AMS ? "The region's" : `${am}'s`;
  const period = `TV ad volume, ${ADEX_WINDOW_LABEL} against ${ADEX_WINDOW_LY_LABEL}`;

  return (
    <div className="space-y-5">
      {role === 'RSM' && (
        <div className="flex justify-end">
          <SelectBox label="Account manager" value={am} options={[ALL_AMS, ...AMS.map((a) => a.name)]} onChange={setAm} />
        </div>
      )}
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5 items-start">
        <Card title={`${whose} top 10 accounts spending more`} subtitle={`${period}. Good time to pitch a cinema add-on.`}>
          <AccountSpendTable rows={more} showAm={showAm} up />
        </Card>
        <Card title={`${whose} top 10 accounts spending less`} subtitle={`${period}. Check in before the budget moves elsewhere.`}>
          <AccountSpendTable rows={less} showAm={showAm} up={false} />
        </Card>
      </div>

      <Card title="10 non-Qube advertisers growing their ad spend" subtitle={`${period}. Advertisers that are not Qube customers yet: new-business leads.`}>
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[820px]">
            <thead>
              <tr className="text-xs font-bold text-slate-600">
                <th className="py-2 pr-3 w-8">#</th>
                <th className="py-2 pr-3">Advertiser</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Main region</th>
                <th className="py-2 pr-3">Advertises in cinema</th>
                <th className="py-2 pr-3 text-right">TV ad volume</th>
                <th className="py-2 pr-3 text-right">Change</th>
                <th className="py-2 text-right">Last 12 months</th>
              </tr>
            </thead>
            <tbody>
              {prospects.map((b, i) => (
                <tr key={b.name} className="border-t border-slate-100">
                  <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
                  <td className="py-2.5 pr-3 font-bold text-slate-900 max-w-[260px] truncate" title={b.name}>{b.name}</td>
                  <td className="py-2.5 pr-3 text-slate-700 max-w-[200px] truncate">{b.category}</td>
                  <td className="py-2.5 pr-3 text-slate-700">{b.region}</td>
                  <td className="py-2.5 pr-3"><Pill tone={b.onCinema === 'Yes' ? 'green' : 'slate'}>{b.onCinema}</Pill></td>
                  <td className="py-2.5 pr-3 text-right">
                    <span className="font-bold text-slate-900">{hours(b.cur)}</span>
                    <span className="block text-xs text-slate-500 font-medium">was {hours(b.ly)}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-right"><Delta v={b.change} digits={0} /></td>
                  <td className="py-2.5 text-right"><Sparkline series={b.series} up /></td>
                </tr>
              ))}
              {prospects.length === 0 && <EmptyRow cols={8} text="No growing non-Qube advertisers in this period." />}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ---------------------------------------------------------------- AdEx: category and region breakdowns
const BreakdownView: React.FC<{ dim: Exclude<Dimension, 'Advertisers'>; region: string }> = ({ dim, region }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const rows = useMemo(() => (dim === 'Region' ? adexByRegion() : adexByCategory(region)), [dim, region]);
  const sorted = useMemo(() => [...rows].sort((a, b) => b.latest - a.latest), [rows]);
  useEffect(() => setSelected(null), [dim, region]);

  const current = (selected && sorted.find((r) => r.key === selected)) || sorted[0];
  const max = Math.max(...sorted.map((r) => r.latest), 1);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <Card title={`AdEx by ${dim.toLowerCase()}`} subtitle={`Hours of TV ad duration in ${ADEX_LATEST_LABEL}. Select a row for the breakdown.`} className="xl:col-span-7 h-[720px]">
        <div className="overflow-auto -mx-2 px-2 flex-1 min-h-0">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[560px]">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="text-xs font-bold text-slate-600">
                <th className="py-2 pr-3 w-8">#</th>
                <th className="py-2 pr-3">{dim}</th>
                <th className="py-2 pr-3 w-36">Volume</th>
                <th className="py-2 pr-3 text-right">vs. last month</th>
                <th className="py-2 text-right">vs. last year</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => {
                const active = current?.key === r.key;
                return (
                  <tr key={r.key} onClick={() => setSelected(r.key)} className={`border-t border-slate-50 cursor-pointer transition-colors ${active ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}>
                    <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
                    <td className="py-2.5 pr-3 font-bold text-slate-900 max-w-[260px] truncate">{r.label}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${(r.latest / max) * 100}%` }} /></div>
                        <span className="w-16 text-right font-bold text-slate-900">{hours(r.latest)}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-right"><Delta v={r.mom} digits={1} /></td>
                    <td className="py-2.5 text-right"><Delta v={r.yoy} digits={1} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={current ? current.label : 'Breakdown'} subtitle={dim} className="xl:col-span-5 h-[720px]">
        {current && (
          <div className="space-y-5 overflow-y-auto overflow-x-hidden flex-1 min-h-0">
            <div className="grid grid-cols-3 gap-3">
              <MiniStat label={`Volume, ${ADEX_LATEST_LABEL}`}>{hours(current.latest)}</MiniStat>
              <MiniStat label="Month on month"><Delta v={current.mom} digits={1} /></MiniStat>
              <MiniStat label="Year on year"><Delta v={current.yoy} digits={1} /></MiniStat>
            </div>
            <div>
              <p className="text-sm font-black text-slate-900 mb-1">Monthly trend, last 24 months</p>
              <TrendChart series={current} />
            </div>
            {dim === 'Region' && <SplitBars title="Category mix" rows={regionCategorySplit(current.label)} />}
            {dim === 'Product category' && <SplitBars title="Region split" rows={categoryRegionSplit(current.label)} />}
          </div>
        )}
      </Card>
    </div>
  );
};

const AdexView: React.FC<{ role: Role }> = ({ role }) => {
  const [dim, setDim] = useState<Dimension>('Advertisers');
  const [region, setRegion] = useState(ALL_REGIONS);
  const showRegionFilter = dim === 'Product category';
  const tileRegion = showRegionFilter ? region : ALL_REGIONS;
  const total = useMemo(() => adexTotal(tileRegion), [tileRegion]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg options={DIMENSIONS} value={dim} onChange={setDim} />
        {showRegionFilter && <SelectBox label="AdEx region" value={region} options={[ALL_REGIONS, ...ADEX_REGIONS]} onChange={setRegion} />}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Tile label={`TV ad volume, ${ADEX_LATEST_LABEL}`} value={hours(total.latest)} sub={tileRegion === ALL_REGIONS ? 'All regions' : tileRegion} />
        <Tile label="Change vs. previous month" value={`${total.mom >= 0 ? '+' : '-'}${Math.abs(total.mom * 100).toFixed(1)}%`} delta={total.mom} sub="Month on month" />
        <Tile label="Change vs. same month last year" value={`${total.yoy >= 0 ? '+' : '-'}${Math.abs(total.yoy * 100).toFixed(1)}%`} delta={total.yoy} sub="Year on year" />
      </div>

      {dim === 'Advertisers' ? <AdvertiserTables role={role} /> : <BreakdownView dim={dim} region={tileRegion} />}

      <BookVsMarket role={role} region={tileRegion} />
    </div>
  );
};

// ---------------------------------------------------------------- seasonality
const cellStyle = (v: number) =>
  v >= 130 ? 'bg-blue-700 text-white' : v >= 115 ? 'bg-blue-400 text-white' : v >= 100 ? 'bg-blue-100 text-slate-900' : v >= 85 ? 'bg-slate-50 text-slate-700' : 'bg-slate-200 text-slate-800';

const monthOption = (i: number) => (i === CURRENT_MONTH_IDX ? `${FY_MONTHS[i]} (this month)` : FY_MONTHS[i]);
const MONTH_OPTIONS = FY_MONTHS.map((_, i) => monthOption(i));

const timing = (fyMonth: number) => {
  const k = monthsUntil(fyMonth);
  if (k === 0) return { text: 'Peak is now', tone: 'amber' as const };
  if (k === 1) return { text: `Next month: pitch in ${FY_MONTHS[CURRENT_MONTH_IDX]}`, tone: 'blue' as const };
  return { text: `In ${k} months: pitch by ${FY_MONTHS[(fyMonth + 11) % 12]}`, tone: 'slate' as const };
};

const PeakAccountsTable: React.FC<{ role: Role }> = ({ role }) => {
  const [month, setMonth] = useState(CURRENT_MONTH_IDX);
  const [am, setAm] = useState(role === 'AM' ? CURRENT_AM : ALL_AMS);
  const rows = useMemo(() => accountsPeakingIn(month, am), [month, am]);
  const showAm = role === 'RSM' && am === ALL_AMS;
  const when = timing(month);
  const whose = role === 'AM' ? 'your' : am === ALL_AMS ? "the region's" : `${am}'s`;
  const cols = showAm ? 8 : 7;

  return (
    <Card
      title={`Top ${PEAK_LIMIT} accounts peaking in ${FY_MONTHS[month]}`}
      subtitle={`Of ${whose} accounts, the ones whose own ad spend is busiest in this month (index ${PEAK_INDEX} or more; 100 is an average month)`}
      action={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {role === 'RSM' && <SelectBox label="Account manager" value={am} options={[ALL_AMS, ...AMS.map((a) => a.name)]} onChange={setAm} />}
          <SelectBox label="Month" value={MONTH_OPTIONS[month]} options={MONTH_OPTIONS} onChange={(v) => setMonth(MONTH_OPTIONS.indexOf(v))} />
        </div>
      }
    >
      <div className="flex items-center gap-2 mb-3 text-sm font-medium text-slate-700">
        <Pill tone={when.tone}>{when.text}</Pill>
      </div>
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[820px]">
          <thead>
            <tr className="text-xs font-bold text-slate-600">
              <th className="py-2 pr-3 w-8">#</th>
              <th className="py-2 pr-3">Account</th>
              {showAm && <th className="py-2 pr-3">Account manager</th>}
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3 w-48">Index in {FY_MONTHS[month]}</th>
              <th className="py-2 pr-3">Account's peak months</th>
              <th className="py-2 pr-3 text-right">TV ad volume last {FY_MONTHS[month]}</th>
              <th className="py-2 text-right">TV spend trend</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a, i) => {
              const v = a.season[month];
              const last = lastVolumeIn(a, month);
              return (
                <tr key={a.name} className="border-t border-slate-100">
                  <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{a.name}</td>
                  {showAm && <td className="py-2.5 pr-3 text-slate-700">{a.am}</td>}
                  <td className="py-2.5 pr-3 text-slate-700">{a.category}</td>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min(100, (v / 160) * 100)}%` }} /></div>
                      <span className="w-9 text-right font-bold text-slate-900">{v}</span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{accountPeakMonths(a).join(', ')}</td>
                  <td className="py-2.5 pr-3 text-right font-bold text-slate-900" title={last.label}>{hours(last.hours)}</td>
                  <td className="py-2.5 text-right"><Delta v={a.change} digits={0} /></td>
                </tr>
              );
            })}
            {rows.length === 0 && <EmptyRow cols={cols} text={`None of ${whose} accounts peak in ${FY_MONTHS[month]}.`} />}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && rows.length < PEAK_LIMIT && (
        <p className="text-xs text-slate-600 font-medium mt-3">Only {rows.length} of {whose} accounts peak in {FY_MONTHS[month]}.</p>
      )}
      <p className="text-xs text-slate-500 font-medium mt-3">
        Each account's index comes from its own TV ad volume over the last 12 months, with the yearly trend taken out. TV spend trend compares {ADEX_WINDOW_LABEL} with {ADEX_WINDOW_LY_LABEL}.
      </p>
    </Card>
  );
};

const SeasonalityView: React.FC<{ role: Role }> = ({ role }) => {
  const [cat, setCat] = useState(SEASON_CATEGORIES[0]);
  const curve = FY_MONTHS.map((m, i) => ({ month: m, index: SEASONALITY[cat][i] }));

  return (
    <div className="space-y-5">
      <PeakAccountsTable role={role} />

      <div>
        <Card title="Seasonal curve" subtitle="Index of ad spend; 100 is an average month" action={<SelectBox label="Category" value={cat} options={SEASON_CATEGORIES} onChange={setCat} />}>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curve} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 160]} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={36} />
                <Tooltip formatter={(v: number) => [v, 'Index']} />
                <ReferenceLine y={100} stroke="#94a3b8" strokeDasharray="4 4" />
                <ReferenceLine x={FY_MONTHS[CURRENT_MONTH_IDX]} stroke="#f59e0b" label={{ value: 'Now', fill: '#b45309', fontSize: 12, position: 'top' }} />
                <Line dataKey="index" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3.5, fill: '#2563eb' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-700 font-medium mt-3">Peak months: <span className="font-bold text-slate-900">{peakMonths(cat).join(', ') || 'none'}</span></p>
        </Card>
      </div>

      <Card title="Category seasonality" subtitle="When each category spends the most on advertising. Darker means busier.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap min-w-[900px] border-separate border-spacing-1">
            <thead>
              <tr className="text-xs font-bold text-slate-600">
                <th className="text-left py-1 pr-3">Category</th>
                {FY_MONTHS.map((m, i) => (
                  <th key={m} className={`py-1 w-14 ${i === CURRENT_MONTH_IDX ? 'text-amber-700' : ''}`}>{m}{i === CURRENT_MONTH_IDX ? ' (now)' : ''}</th>
                ))}
                <th className="text-left py-1 pl-3">Peak months</th>
              </tr>
            </thead>
            <tbody>
              {SEASON_CATEGORIES.map((c) => (
                <tr key={c} onClick={() => setCat(c)} className="cursor-pointer">
                  <td className={`pr-3 py-1 font-bold ${c === cat ? 'text-blue-700' : 'text-slate-900'}`}>{c}</td>
                  {SEASONALITY[c].map((v, i) => (
                    <td key={i} className={`text-center py-2 rounded font-bold ${cellStyle(v)} ${i === CURRENT_MONTH_IDX ? 'ring-2 ring-amber-400' : ''}`}>{v}</td>
                  ))}
                  <td className="pl-3 text-slate-700 font-medium">{peakMonths(c).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-4 mt-4 text-xs font-semibold text-slate-700">
          {[['bg-blue-700', '130 and above'], ['bg-blue-400', '115 to 129 (peak)'], ['bg-blue-100', '100 to 114'], ['bg-slate-50 border border-slate-200', '85 to 99'], ['bg-slate-200', 'Below 85']].map(([c, l]) => (
            <span key={l} className="flex items-center gap-1.5"><span className={`w-4 h-4 rounded ${c}`} />{l}</span>
          ))}
        </div>
      </Card>

      <BookVsMarket role={role} region={ALL_REGIONS} />
    </div>
  );
};

const ForwardTab: React.FC<{ role: Role }> = ({ role }) => {
  const [view, setView] = useState<'Pipeline analytics' | 'AdEx' | 'Seasonality'>('Pipeline analytics');
  return (
    <div className="space-y-5">
      <Seg options={['Pipeline analytics', 'AdEx', 'Seasonality'] as const} value={view} onChange={setView} />
      {view === 'Pipeline analytics' ? <PipelineView role={role} /> : view === 'AdEx' ? <AdexView role={role} /> : <SeasonalityView role={role} />}
    </div>
  );
};

export default ForwardTab;
