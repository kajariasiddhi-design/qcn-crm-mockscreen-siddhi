import React, { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ALL_SCREENS,
  METRIC_NOTE,
  RateGrain,
  SCREEN_TIERS,
  filterTier,
  rateTrend,
  NORTH_STATE_OPTIONS,
  Role,
  SCREEN_METRICS,
  ScreenMetric,
  ScreenMetrics,
  campaignTypeSplit,
  change,
  fmtInr,
  fmtMetric,
  metricPrev,
  metricSummary,
  metricValue,
  pct,
} from '../data/analytics';
import { Card, Delta, Seg, SelectBox, Tile } from './ui';

const ALL_STATES = 'All states';

const RankList: React.FC<{ rows: ScreenMetrics[]; metric: ScreenMetric; tone: string }> = ({ rows, metric, tone }) => {
  const max = Math.max(...rows.map((r) => metricValue(r, metric)));
  return (
    <div>
      <div className="grid grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_96px_80px] gap-3 text-xs font-bold text-slate-600 pb-2 border-b border-slate-100">
        <span>#</span><span>Screen</span><span /><span className="text-right">{metric}</span><span className="text-right">vs. last year</span>
      </div>
      {rows.map((r, i) => {
        const v = metricValue(r, metric);
        return (
          <div key={r.code + r.screen} className="grid grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_96px_80px] gap-3 items-center py-2 border-b border-slate-50 last:border-0">
            <span className="text-sm font-bold text-slate-500">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{r.theatre}</p>
              <p className="text-xs text-slate-600 font-medium truncate">{r.screen} · {r.city}</p>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${tone}`} style={{ width: `${(v / max) * 100}%` }} />
            </div>
            <span className="text-sm font-black text-slate-900 text-right">{fmtMetric(v, metric)}</span>
            <span className="text-right"><Delta v={change(v, metricPrev(r, metric))} digits={0} /></span>
          </div>
        );
      })}
    </div>
  );
};

const MoverList: React.FC<{ rows: ScreenMetrics[]; metric: ScreenMetric }> = ({ rows, metric }) => (
  <div>
    <div className="grid grid-cols-[minmax(0,1.5fr)_90px_90px_80px] gap-3 text-xs font-bold text-slate-600 pb-2 border-b border-slate-100">
      <span>Screen</span><span className="text-right">Last year</span><span className="text-right">Now</span><span className="text-right">Change</span>
    </div>
    {rows.map((r) => {
      const v = metricValue(r, metric);
      const p = metricPrev(r, metric);
      return (
        <div key={r.code + r.screen} className="grid grid-cols-[minmax(0,1.5fr)_90px_90px_80px] gap-3 items-center py-2 border-b border-slate-50 last:border-0">
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{r.theatre}</p>
            <p className="text-xs text-slate-600 font-medium truncate">{r.screen} · {r.city}</p>
          </div>
          <span className="text-sm text-slate-700 text-right">{fmtMetric(p, metric)}</span>
          <span className="text-sm font-black text-slate-900 text-right">{fmtMetric(v, metric)}</span>
          <span className="text-right"><Delta v={change(v, p)} digits={0} /></span>
        </div>
      );
    })}
  </div>
);

const GRAINS: RateGrain[] = ['Month', 'Quarter', 'Half-year', 'Year'];
const TIER_OPTIONS = [ALL_SCREENS, ...SCREEN_TIERS];

const TrendChart: React.FC<{ rows: ScreenMetrics[]; metric: 'Effective rate' | 'PSPW'; grain: RateGrain }> = ({ rows, metric, grain }) => {
  const data = useMemo(
    () => rateTrend(rows, metric, grain).map((r) => ({ label: r.label, current: r.value === null ? undefined : Number(r.value.toFixed(2)), lastYear: Number(r.lastYear.toFixed(2)) })),
    [rows, metric, grain],
  );
  const money = (v: number) => (metric === 'Effective rate' ? `₹${v.toFixed(2)}` : `₹${Math.round(v).toLocaleString('en-IN')}`);
  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => (metric === 'Effective rate' ? `₹${Math.round(v)}` : `₹${Math.round(v)}`)} domain={['auto', 'auto']} />
          <Tooltip formatter={(v: number, n: string) => [money(v), n]} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Line dataKey="lastYear" name="Last year" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3, fill: '#94a3b8' }} />
          <Line dataKey="current" name="This year" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} connectNulls={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const OperationalTab: React.FC<{ role: Role; screens: ScreenMetrics[] }> = ({ role, screens }) => {
  const [metric, setMetric] = useState<ScreenMetric>('Effective rate');
  const [state, setState] = useState(ALL_STATES);
  const [tier, setTier] = useState<string>(ALL_SCREENS);
  const [grain, setGrain] = useState<RateGrain>('Month');

  const scoped = useMemo(
    () => filterTier(state === ALL_STATES ? screens : screens.filter((s) => s.state === state), tier),
    [screens, state, tier],
  );
  const summary = useMemo(() => metricSummary(scoped), [scoped]);
  const split = useMemo(() => campaignTypeSplit(scoped), [scoped]);

  const sorted = useMemo(() => [...scoped].sort((a, b) => metricValue(b, metric) - metricValue(a, metric)), [scoped, metric]);
  const topN = Math.min(10, Math.floor(sorted.length / 2));
  const top = sorted.slice(0, topN);
  const bottom = sorted.slice(sorted.length - topN).reverse();
  const byChange = useMemo(
    () => [...scoped].sort((a, b) => change(metricValue(b, metric), metricPrev(b, metric)) - change(metricValue(a, metric), metricPrev(a, metric))),
    [scoped, metric],
  );
  const moverN = Math.min(5, Math.floor(byChange.length / 2));
  const improved = byChange.slice(0, moverN);
  const declined = byChange.slice(byChange.length - moverN).reverse();

  const splitRows: { label: string; k: ScreenMetric; f: (s: { er: number; pspw: number; util: number }) => string }[] = [
    { label: 'Effective rate (per spot)', k: 'Effective rate', f: (s) => `₹${s.er.toFixed(2)}` },
    { label: 'PSPW (per 10 sec per week)', k: 'PSPW', f: (s) => fmtInr(s.pspw) },
    { label: 'Utilisation', k: 'Utilisation', f: (s) => pct(s.util, 1) },
  ];
  const pick = (s: any, prev: boolean, k: ScreenMetric) => (k === 'Effective rate' ? (prev ? s.erLy : s.er) : k === 'PSPW' ? (prev ? s.pspwLy : s.pspw) : prev ? s.utilLy : s.util);

  const tierBar = (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-semibold text-slate-600">Screen type</span>
      <Seg options={TIER_OPTIONS} value={tier} onChange={setTier} />
    </div>
  );
  const intro = (
    <p className="text-sm text-slate-600 font-medium">
      {role === 'AM' ? 'Delhi & NCR screens where your campaigns run' : 'Screens in the North region'}, financial year to date against the same period last year.
    </p>
  );

  if (scoped.length === 0) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {role === 'RSM' ? <SelectBox label="State" value={state} options={[ALL_STATES, ...NORTH_STATE_OPTIONS]} onChange={setState} /> : intro}
          {tierBar}
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm font-medium text-slate-600">
          No {tier === ALL_SCREENS ? '' : `${tier.toLowerCase()} `}screens with campaign activity here. Try another screen type{role === 'RSM' ? ' or state' : ''}.
        </div>
      </div>
    );
  }

  // ------------------------------------------------ account manager view: rates and their trend
  if (role === 'AM') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {intro}
          {tierBar}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Tile label="Effective rate" value={fmtMetric(summary.er, 'Effective rate')} delta={change(summary.er, summary.erLy)} sub="per spot (PSPW ÷ 21)" />
          <Tile label="PSPW" value={fmtInr(summary.pspw)} delta={change(summary.pspw, summary.pspwLy)} sub="per 10 sec per week" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div>
            <h2 className="text-lg font-black text-slate-900">Rate trends</h2>
            <p className="text-sm text-slate-600 font-medium">{tier === ALL_SCREENS ? 'All screens' : `${tier} screens`}, against last year</p>
          </div>
          <Seg options={GRAINS} value={grain} onChange={setGrain} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Card title="Effective rate" subtitle="Per spot, PSPW divided by 21">
            <TrendChart rows={scoped} metric="Effective rate" grain={grain} />
          </Card>
          <Card title="PSPW" subtitle="Per 10 sec per week">
            <TrendChart rows={scoped} metric="PSPW" grain={grain} />
          </Card>
        </div>
      </div>
    );
  }

  // ------------------------------------------------ region head view
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SelectBox label="State" value={state} options={[ALL_STATES, ...NORTH_STATE_OPTIONS]} onChange={setState} />
          {intro}
        </div>
        {tierBar}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile label="Screens" value={String(summary.screens)} delta={change(summary.screens, summary.screensLy)} sub="with campaign activity" />
        <Tile label="Effective rate" value={fmtMetric(summary.er, 'Effective rate')} delta={change(summary.er, summary.erLy)} sub="per spot (PSPW ÷ 21)" />
        <Tile label="PSPW" value={fmtInr(summary.pspw)} delta={change(summary.pspw, summary.pspwLy)} sub="per 10 sec per week" />
        <Tile label="Utilisation" value={pct(summary.util, 1)} delta={change(summary.util, summary.utilLy)} sub="of ad time sold" />
      </div>

      <Card title="Local-to-local vs. local-to-national campaigns" subtitle="The same screens, split by the type of campaign running on them">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[680px]">
            <thead>
              <tr className="text-xs font-bold text-slate-600">
                <th className="py-2 pr-4">Metric</th>
                <th className="py-2 px-4 text-right">All campaigns</th>
                <th className="py-2 px-4 text-right">Local-to-local</th>
                <th className="py-2 pl-4 text-right">Local-to-national</th>
              </tr>
            </thead>
            <tbody>
              {splitRows.map((r) => (
                <tr key={r.label} className="border-t border-slate-50">
                  <td className="py-3 pr-4 font-bold text-slate-900">{r.label}</td>
                  {([split.all, split.local, split.national] as const).map((s, i) => (
                    <td key={i} className={`py-3 ${i === 2 ? 'pl-4' : 'px-4'} text-right`}>
                      <span className="font-black text-slate-900 mr-2">{r.f(s)}</span>
                      <Delta v={change(pick(s, false, r.k), pick(s, true, r.k))} digits={0} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-lg font-black text-slate-900">Screen rankings</h2>
          <p className="text-sm text-slate-600 font-medium">{METRIC_NOTE[metric]}</p>
        </div>
        <Seg options={SCREEN_METRICS} value={metric} onChange={setMetric} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card title={`Top ${topN} screens`} subtitle={`Highest ${metric.toLowerCase()}`}>
          <RankList rows={top} metric={metric} tone="bg-emerald-500" />
        </Card>
        <Card title={`Bottom ${topN} screens`} subtitle={`Lowest ${metric.toLowerCase()}`}>
          <RankList rows={bottom} metric={metric} tone="bg-rose-400" />
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card title="Most improved vs. last year" subtitle={`Biggest rise in ${metric.toLowerCase()}`}>
          <MoverList rows={improved} metric={metric} />
        </Card>
        <Card title="Biggest decline vs. last year" subtitle={`Biggest fall in ${metric.toLowerCase()}`}>
          <MoverList rows={declined} metric={metric} />
        </Card>
      </div>
    </div>
  );
};

export default OperationalTab;
