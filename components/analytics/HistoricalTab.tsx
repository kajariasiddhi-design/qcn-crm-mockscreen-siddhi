import React, { useMemo, useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ALL_AMS,
  ALL_BRAND_TYPES,
  ALL_CATEGORIES,
  AMS,
  BRAND_TYPE_NAMES,
  CATEGORY_NAMES,
  CURRENT_AM,
  Role,
  TargetGrain,
  amLeaderboard,
  fmtCr,
  fmtMoney,
  isFiltered,
  pct,
  targetSeries,
} from '../data/analytics';
import { Card, Delta, Seg, SelectBox, attainmentTone } from './ui';

const crTick = (v: number) => `${(v / 1e7).toFixed(v >= 1e8 ? 0 : 1)}`;

const TargetTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-black text-slate-900 mb-1.5">{label}{row.partial ? ' (so far)' : ''}</p>
      {row.target !== null && <p className="text-slate-700">Target: <span className="font-bold">{fmtMoney(row.target)}</span></p>}
      <p className="text-slate-700">Achievement: <span className="font-bold">{row.achievement === null ? '-' : fmtMoney(row.achievement)}</span></p>
      <p className="text-slate-700">Last year: <span className="font-bold">{fmtMoney(row.lastYear)}</span></p>
    </div>
  );
};

const TargetSection: React.FC<{ role: Role }> = ({ role }) => {
  const [grain, setGrain] = useState<TargetGrain>('Month');
  const [am, setAm] = useState(role === 'AM' ? CURRENT_AM : ALL_AMS);
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [brandType, setBrandType] = useState(ALL_BRAND_TYPES);
  const filter = { category, brandType };
  const filtered = isFiltered(filter);
  const rows = useMemo(() => targetSeries(am, grain, filter), [am, grain, category, brandType]);
  const chartData = rows.map((r) => ({ ...r, achievement: r.achievement ?? undefined, target: r.target ?? undefined }));
  const scopeLabel = role === 'AM' ? 'your' : am === ALL_AMS ? "the region's" : `${am}'s`;
  return (
    <Card
      title="Target vs. achievement"
      subtitle={`${grain === 'Year' ? 'Yearly' : grain === 'Half-year' ? 'Half-yearly' : grain === 'Quarter' ? 'Quarterly' : 'Monthly'} view of ${scopeLabel} target and achievement, compared with last year`}
      action={<Seg options={['Month', 'Quarter', 'Half-year', 'Year'] as const} value={grain} onChange={setGrain} />}
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {role === 'RSM' && <SelectBox label="Account manager" value={am} options={[ALL_AMS, ...AMS.map((a) => a.name)]} onChange={setAm} />}
        <SelectBox label="Product category" value={category} options={[ALL_CATEGORIES, ...CATEGORY_NAMES]} onChange={setCategory} />
        {role === 'RSM' && <SelectBox label="Brand type" value={brandType} options={[ALL_BRAND_TYPES, ...BRAND_TYPE_NAMES]} onChange={setBrandType} />}
        {filtered && (
          <p className="text-sm text-slate-600 font-medium">Targets are set per account manager, so they are hidden when a category or brand type is selected.</p>
        )}
      </div>
      <div className="h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={crTick} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={44} label={{ value: '₹ Cr', angle: -90, position: 'insideLeft', fontSize: 12, fill: '#475569' }} />
            <Tooltip content={<TargetTooltip />} cursor={{ fill: '#f1f5f9' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="lastYear" name="Last year" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="achievement" name="Achievement" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={28} />
            {!filtered && <Line dataKey="target" name="Target" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3.5, fill: '#f59e0b' }} type="linear" />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="overflow-x-auto mt-5 border-t border-slate-100 pt-4">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[640px]">
          <thead>
            <tr className="text-xs font-bold text-slate-600">
              <th className="py-2 pr-4">{grain === 'Month' ? 'Month' : grain === 'Quarter' ? 'Quarter' : grain === 'Half-year' ? 'Half-year' : 'Financial year'}</th>
              <th className="py-2 px-4 text-right">Target</th>
              <th className="py-2 px-4 text-right">Achievement</th>
              <th className="py-2 px-4 text-right">Achievement %</th>
              <th className="py-2 px-4 text-right">Last year</th>
              <th className="py-2 pl-4 text-right">Growth over last year</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-slate-50">
                <td className="py-2.5 pr-4 font-bold text-slate-900">{r.label}{r.partial && r.achievement !== null ? <span className="text-xs font-medium text-slate-500"> (so far)</span> : null}</td>
                <td className="py-2.5 px-4 text-right text-slate-700">{r.target === null ? '-' : fmtMoney(r.target)}</td>
                <td className="py-2.5 px-4 text-right font-bold text-slate-900">{r.achievement === null ? '-' : fmtMoney(r.achievement)}</td>
                <td className={`py-2.5 px-4 text-right font-bold ${attainmentTone(r.attainment)}`}>{r.attainment === null ? '-' : pct(r.attainment, 1)}</td>
                <td className="py-2.5 px-4 text-right text-slate-700">{r.achievement === null ? '-' : fmtMoney(r.lastYear)}</td>
                <td className="py-2.5 pl-4 text-right"><Delta v={r.variance} digits={1} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const LeaderboardSection: React.FC = () => {
  const rows = useMemo(() => amLeaderboard(), []);
  return (
    <Card title="Achievement by account manager" subtitle="Financial year to date against the target for the days elapsed">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[720px]">
          <thead>
            <tr className="text-xs font-bold text-slate-600">
              <th className="py-2 pr-4">Account manager</th>
              <th className="py-2 px-4 text-right">Annual target</th>
              <th className="py-2 px-4 text-right">Achievement so far</th>
              <th className="py-2 px-4 w-56">Achievement %</th>
              <th className="py-2 pl-4 text-right">Growth over last year</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-slate-50">
                <td className="py-3 pr-4 font-bold text-slate-900">{r.name}</td>
                <td className="py-3 px-4 text-right text-slate-700">{fmtCr(r.target)}</td>
                <td className="py-3 px-4 text-right font-bold text-slate-900">{fmtCr(r.achievement)}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${r.attainment >= 1 ? 'bg-emerald-500' : r.attainment >= 0.85 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${Math.min(100, r.attainment * 100)}%` }} />
                    </div>
                    <span className={`w-14 text-right font-black ${attainmentTone(r.attainment)}`}>{pct(r.attainment, 1)}</span>
                  </div>
                </td>
                <td className="py-3 pl-4 text-right"><Delta v={r.vsLastYear} digits={1} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const HistoricalTab: React.FC<{ role: Role }> = ({ role }) => (
  <div className="space-y-5">
    <TargetSection role={role} />
    {role === 'RSM' && <LeaderboardSection />}
  </div>
);

export default HistoricalTab;
