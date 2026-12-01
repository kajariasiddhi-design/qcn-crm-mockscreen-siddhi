import React, { useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Search } from 'lucide-react';
import {
  ADEX_LATEST_LABEL,
  ADEX_MONTH_LABELS,
  ADEX_REGIONS,
  ALL_REGIONS,
  AdexSeries,
  CURRENT_MONTH_IDX,
  FY_MONTHS,
  SEASONALITY,
  SEASON_CATEGORIES,
  adexBrands,
  adexByCategory,
  adexByRegion,
  adexTotal,
  Role,
  categoryRegionSplit,
  hours,
  peakMonths,
  regionCategorySplit,
  rnd,
} from '../data/analytics';
import { ADEX_DEC25_BRANDS, AdexBrand } from '../data/adexDec25';
import { Card, Delta, Seg, SelectBox, Tile } from './ui';
import ColumnFilter from '../campaigns/ColumnFilter';
import BookVsMarket from './BookVsMarket';
import PipelineView from './PipelineView';

// Qube customer flag: the AdEx file's flag where it has one, otherwise an illustrative value until the CRM account list is matched
const isQubeCustomer = (b: AdexBrand) => (b.qubeAdvertiser !== 'Unknown' ? b.qubeAdvertiser : rnd(`qube-${b.name}`) < 0.3 ? 'Yes' : 'No');

type Dimension = 'Region' | 'Product category' | 'Top 50 brands';
const DIMENSIONS: Dimension[] = ['Top 50 brands', 'Product category', 'Region'];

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

const MiniStat: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex flex-col justify-between min-h-[72px]">
    <p className="text-xs font-semibold text-slate-600">{label}</p>
    <div className="text-lg font-black text-slate-900">{children}</div>
  </div>
);

const AdexView: React.FC<{ role: Role }> = ({ role }) => {
  const [dim, setDim] = useState<Dimension>('Top 50 brands');
  const [region, setRegion] = useState(ALL_REGIONS);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string[] | undefined>(undefined);
  const [qubeFilter, setQubeFilter] = useState<string[] | undefined>(undefined);

  const total = useMemo(() => adexTotal(region), [region]);
  const rows = useMemo(() => {
    if (dim === 'Region') return adexByRegion().map((s) => ({ series: s, category: '', qube: '', brandIdx: -1 }));
    if (dim === 'Product category') return adexByCategory(region).map((s) => ({ series: s, category: '', qube: '', brandIdx: -1 }));
    return adexBrands(region).map((b) => ({ series: b.series, category: b.brand.category, qube: isQubeCustomer(b.brand), brandIdx: ADEX_DEC25_BRANDS.indexOf(b.brand) }));
  }, [dim, region]);

  const sorted = useMemo(() => [...rows].sort((a, b) => b.series.latest - a.series.latest), [rows]);
  const visible = sorted.filter(
    (r) =>
      (!search.trim() || r.series.label.toLowerCase().includes(search.trim().toLowerCase())) &&
      (catFilter === undefined || catFilter.includes(r.category)) &&
      (qubeFilter === undefined || qubeFilter.includes(r.qube)),
  );

  useEffect(() => {
    setSelected(null);
    setCatFilter(undefined);
    setQubeFilter(undefined);
    setSearch('');
  }, [dim, region]);

  const current = (selected && sorted.find((r) => r.series.key === selected)) || visible[0] || sorted[0];
  const max = Math.max(...sorted.map((r) => r.series.latest), 1);
  const showRegionFilter = dim !== 'Region';

  const brand = current && current.brandIdx >= 0 ? ADEX_DEC25_BRANDS[current.brandIdx] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg options={DIMENSIONS} value={dim} onChange={setDim} />
        {showRegionFilter && <SelectBox label="AdEx region" value={region} options={[ALL_REGIONS, ...ADEX_REGIONS]} onChange={setRegion} />}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Tile label={`TV ad volume, ${ADEX_LATEST_LABEL}`} value={hours(total.latest)} sub={region === ALL_REGIONS ? 'All regions' : region} />
        <Tile label="Change vs. previous month" value={`${total.mom >= 0 ? '+' : '-'}${Math.abs(total.mom * 100).toFixed(1)}%`} delta={total.mom} sub="Month on month" />
        <Tile label="Change vs. same month last year" value={`${total.yoy >= 0 ? '+' : '-'}${Math.abs(total.yoy * 100).toFixed(1)}%`} delta={total.yoy} sub="Year on year" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <Card
          title={dim === 'Top 50 brands' ? 'Top 50 advertisers by volume' : `AdEx by ${dim.toLowerCase()}`}
          subtitle={dim === 'Top 50 brands' ? `Hours of TV ad duration in ${ADEX_LATEST_LABEL}` : `Hours of TV ad duration in ${ADEX_LATEST_LABEL}. Select a row for the breakdown.`}
          className={dim === 'Top 50 brands' ? 'xl:col-span-12 h-[720px]' : 'xl:col-span-7 h-[720px]'}
          action={
            dim === 'Top 50 brands' ? (
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brand" className="w-44 pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
            ) : undefined
          }
        >
          <div className="overflow-auto -mx-2 px-2 flex-1 min-h-0">
            <table className="w-full text-sm text-left whitespace-nowrap min-w-[560px]">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="text-xs font-bold text-slate-600">
                  <th className="py-2 pr-3 w-8">#</th>
                  <th className="py-2 pr-3">{dim === 'Top 50 brands' ? 'Advertiser' : dim}</th>
                  {dim === 'Top 50 brands' && (
                    <th className="py-2 pr-3">
                      <ColumnFilter label="Category" values={sorted.map((r) => r.category)} selected={catFilter} onChange={setCatFilter} />
                    </th>
                  )}
                  {dim === 'Top 50 brands' && (
                    <th className="py-2 pr-3">
                      <ColumnFilter label="Qube customer" values={sorted.map((r) => r.qube)} selected={qubeFilter} onChange={setQubeFilter} />
                    </th>
                  )}
                  <th className="py-2 pr-3 w-36">Volume</th>
                  <th className="py-2 pr-3 text-right">vs. last month</th>
                  <th className="py-2 text-right">vs. last year</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => {
                  const active = current?.series.key === r.series.key;
                  return (
                    <tr key={r.series.key} onClick={() => setSelected(r.series.key)} className={`border-t border-slate-50 cursor-pointer transition-colors ${active ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}>
                      <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900 max-w-[260px] truncate">{r.series.label}</td>
                      {dim === 'Top 50 brands' && <td className="py-2.5 pr-3 text-slate-700 max-w-[220px] truncate">{r.category}</td>}
                      {dim === 'Top 50 brands' && (
                        <td className="py-2.5 pr-3">
                          <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${r.qube === 'Yes' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>{r.qube}</span>
                        </td>
                      )}
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${(r.series.latest / max) * 100}%` }} /></div>
                          <span className="w-16 text-right font-bold text-slate-900">{hours(r.series.latest)}</span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-right"><Delta v={r.series.mom} digits={1} /></td>
                      <td className="py-2.5 text-right"><Delta v={r.series.yoy} digits={1} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {visible.length === 0 && <p className="p-6 text-center text-sm text-slate-600 font-medium">No rows match.</p>}
          </div>
        </Card>

        {dim !== 'Top 50 brands' && (
        <Card title={current ? current.series.label : 'Breakdown'} subtitle={brand ? brand.category : dim === 'Region' ? 'Region' : dim === 'Product category' ? 'Product category' : ''} className="xl:col-span-5 h-[720px]">
          {current && (
            <div className="space-y-5 overflow-y-auto overflow-x-hidden flex-1 min-h-0">
              <div className="grid grid-cols-3 gap-3">
                <MiniStat label={`Volume, ${ADEX_LATEST_LABEL}`}>{hours(current.series.latest)}</MiniStat>
                <MiniStat label="Month on month"><Delta v={current.series.mom} digits={1} /></MiniStat>
                <MiniStat label="Year on year"><Delta v={current.series.yoy} digits={1} /></MiniStat>
              </div>
              <div>
                <p className="text-sm font-black text-slate-900 mb-1">Monthly trend, last 24 months</p>
                <TrendChart series={current.series} />
              </div>
              {dim === 'Region' && <SplitBars title="Category mix" rows={regionCategorySplit(current.series.label)} />}
              {dim === 'Product category' && <SplitBars title="Region split" rows={categoryRegionSplit(current.series.label)} />}
              {brand && (
                <>
                  <SplitBars title="Region split" rows={Object.entries(brand.regions).sort((a, b) => b[1] - a[1])} max={5} />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-black text-slate-900 mb-1.5">Main product groups</p>
                      <ul className="text-sm text-slate-800 font-medium space-y-1">{brand.productGroups.map((g) => <li key={g}>{g}</li>)}</ul>
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 mb-1.5">Main channels</p>
                      <ul className="text-sm text-slate-800 font-medium space-y-1">{brand.channels.map((g) => <li key={g}>{g}</li>)}</ul>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <MiniStat label="Advertises in cinema">{brand.onCinema}</MiniStat>
                    <MiniStat label="Qube advertiser">{brand.qubeAdvertiser}</MiniStat>
                  </div>
                </>
              )}
            </div>
          )}
        </Card>
        )}
      </div>

      <BookVsMarket role={role} region={region} />
    </div>
  );
};

// ---------------------------------------------------------------- seasonality
const cellStyle = (v: number) =>
  v >= 130 ? 'bg-blue-700 text-white' : v >= 115 ? 'bg-blue-400 text-white' : v >= 100 ? 'bg-blue-100 text-slate-900' : v >= 85 ? 'bg-slate-50 text-slate-700' : 'bg-slate-200 text-slate-800';

const SeasonalityView: React.FC<{ role: Role }> = ({ role }) => {
  const [cat, setCat] = useState(SEASON_CATEGORIES[0]);
  const curve = FY_MONTHS.map((m, i) => ({ month: m, index: SEASONALITY[cat][i] }));

  return (
    <div className="space-y-5">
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
