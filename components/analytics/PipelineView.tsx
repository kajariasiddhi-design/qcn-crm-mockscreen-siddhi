import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ALL_AMS,
  AMS,
  CURRENT_AM,
  CUSTOMER_KINDS,
  CustomerKind,
  Role,
  fmtMoney,
  pipelineByAm,
  pipelineCustomers,
  pipelineMonthly,
  pipelineSummary,
} from '../data/analytics';
import { Card, Seg, SelectBox, Tile } from './ui';

type StatusFilter = 'All' | 'Not contacted' | 'Met' | 'Proposal sent';
const STATUS_FILTERS: StatusFilter[] = ['All', 'Not contacted', 'Met', 'Proposal sent'];

const statusOf = (meetings: number, proposals: number): Exclude<StatusFilter, 'All'> =>
  proposals > 0 ? 'Proposal sent' : meetings > 0 ? 'Met' : 'Not contacted';
const STATUS_STYLE: Record<string, string> = {
  'Proposal sent': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Met: 'bg-blue-50 text-blue-700 border-blue-200',
  'Not contacted': 'bg-amber-50 text-amber-800 border-amber-200',
};

const MonthlyChart: React.FC<{ data: any[]; dataKey: string; name: string; money?: boolean }> = ({ data, dataKey, name, money }) => (
  <div className="h-[240px]">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 12, fill: '#475569' }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={money ? (v) => `${(v / 1e5).toFixed(0)}` : undefined}
          label={money ? { value: '₹ L', angle: -90, position: 'insideLeft', fontSize: 12, fill: '#475569' } : undefined}
        />
        <Tooltip formatter={(v: number) => [money ? fmtMoney(v) : v, name]} cursor={{ fill: '#f1f5f9' }} />
        <Bar dataKey={dataKey} fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

const PipelineView: React.FC<{ role: Role }> = ({ role }) => {
  const [am, setAm] = useState(role === 'AM' ? CURRENT_AM : ALL_AMS);
  const [status, setStatus] = useState<StatusFilter>('All');
  const [kind, setKind] = useState<CustomerKind>('Dormant customers');
  const dormant = kind === 'Dormant customers';

  const sum = useMemo(() => pipelineSummary(am, kind), [am, kind]);
  const monthly = useMemo(() => pipelineMonthly(am, kind), [am, kind]);
  const customers = useMemo(
    () =>
      pipelineCustomers(am, kind)
        .filter((c) => status === 'All' || statusOf(c.meetingsYtd, c.proposalsYtd) === status)
        .sort((a, b) => (dormant ? b.spend18m - a.spend18m : b.baseline - a.baseline)),
    [am, kind, status, dormant],
  );
  const byAm = useMemo(() => pipelineByAm(kind), [kind]);
  const scope = role === 'AM' ? 'your' : am === ALL_AMS ? "the region's" : `${am}'s`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg options={CUSTOMER_KINDS} value={kind} onChange={(k) => { setKind(k); setStatus('All'); }} />
        {role === 'RSM' && <SelectBox label="Account manager" value={am} options={[ALL_AMS, ...AMS.map((a) => a.name)]} onChange={setAm} />}
      </div>
      <p className="text-sm text-slate-600 font-medium -mt-2">
        {dormant
          ? 'Activity on dormant customers, April to October. A dormant customer has had no campaign in the last 12 months.'
          : 'Activity on new customers, April to October. A new customer is a prospect that has not run a campaign with Qube before.'}
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile label={dormant ? 'Dormant customers' : 'New customers'} value={String(sum.customers)} sub={dormant ? `spent ${fmtMoney(sum.spend18m)} in the 18 months before their last campaign` : `potential of ${fmtMoney(sum.baseline)} a year`} />
        <Tile label="Meetings held (YTD)" value={String(sum.meetings)} sub={`with ${sum.met} of ${sum.customers} ${dormant ? 'dormant' : 'new'} customers`} />
        <Tile label="Proposals generated (YTD)" value={String(sum.proposals)} sub={`for ${sum.proposalCustomers} ${sum.proposalCustomers === 1 ? 'customer' : 'customers'}`} />
        <Tile
          label="Proposal value (YTD)"
          value={fmtMoney(sum.proposalValue)}
          sub={dormant ? `${((sum.proposalValue / sum.spend18m) * 100).toFixed(0)}% of their spend in the 18 months before their last campaign` : `${((sum.proposalValue / sum.baseline) * 100).toFixed(0)}% of their estimated potential`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card title={`Meetings with ${dormant ? 'dormant' : 'new'} customers`} subtitle={`By month, for ${scope} pipeline`}>
          <MonthlyChart data={monthly} dataKey="meetings" name="Meetings" />
        </Card>
        <Card title={`Proposal value for ${dormant ? 'dormant' : 'new'} customers`} subtitle="Value of proposals generated, by month">
          <MonthlyChart data={monthly} dataKey="proposalValue" name="Proposal value" money />
        </Card>
      </div>

      {role === 'RSM' && am === ALL_AMS && (
        <Card title={`${dormant ? 'Dormant' : 'New'}-customer activity by account manager`} subtitle="Year to date">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap min-w-[720px]">
              <thead>
                <tr className="text-xs font-bold text-slate-600">
                  <th className="py-2 pr-4">Account manager</th>
                  <th className="py-2 px-4 text-right">{dormant ? 'Dormant' : 'New'} customers</th>
                  <th className="py-2 px-4 text-right">Customers met</th>
                  <th className="py-2 px-4 text-right">Meetings</th>
                  <th className="py-2 px-4 text-right">Proposals</th>
                  <th className="py-2 pl-4 text-right">Proposal value</th>
                </tr>
              </thead>
              <tbody>
                {byAm.map((r) => (
                  <tr key={r.am} className="border-t border-slate-50">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">{r.am}</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">{r.customers}</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">{r.met} <span className="text-slate-600">({Math.round((r.met / r.customers) * 100)}%)</span></td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">{r.meetings}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">{r.proposals}</td>
                    <td className="py-2.5 pl-4 text-right font-bold text-slate-900">{fmtMoney(r.proposalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card
        title={dormant ? 'Dormant customers' : 'New customers'}
        subtitle={dormant ? 'Sorted by spend in the 18 months before their last campaign' : 'Sorted by estimated potential'}
        action={<Seg options={STATUS_FILTERS} value={status} onChange={setStatus} />}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[860px]">
            <thead>
              <tr className="text-xs font-bold text-slate-600">
                <th className="py-2 pr-4">Customer</th>
                {role === 'RSM' && <th className="py-2 px-4">Account manager</th>}
                <th className="py-2 px-4">{dormant ? 'Last campaign' : 'Added to pipeline'}</th>
                {dormant ? (
                  <>
                    <th className="py-2 px-4 text-right">Spend, 18 months<br />before last campaign</th>
                    <th className="py-2 px-4 text-right">Spend, 6 months<br />before last campaign</th>
                  </>
                ) : (
                  <th className="py-2 px-4 text-right">Estimated annual potential</th>
                )}
                <th className="py-2 px-4 text-right">Meetings (YTD)</th>
                <th className="py-2 px-4 text-right">Proposals (YTD)</th>
                <th className="py-2 px-4 text-right">Proposal value</th>
                <th className="py-2 pl-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => {
                const st = statusOf(c.meetingsYtd, c.proposalsYtd);
                return (
                  <tr key={c.am + c.name} className="border-t border-slate-50">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">{c.name}</td>
                    {role === 'RSM' && <td className="py-2.5 px-4 text-slate-700">{c.am}</td>}
                    <td className="py-2.5 px-4 text-slate-700">{c.ageMonths} {c.ageMonths === 1 ? 'month' : 'months'} ago</td>
                    {dormant ? (
                      <>
                        <td className="py-2.5 px-4 text-right text-slate-700">{fmtMoney(c.spend18m)}</td>
                        <td className="py-2.5 px-4 text-right text-slate-700">{fmtMoney(c.spend6m)}</td>
                      </>
                    ) : (
                      <td className="py-2.5 px-4 text-right text-slate-700">{fmtMoney(c.baseline)}</td>
                    )}
                    <td className="py-2.5 px-4 text-right text-slate-900 font-semibold">{c.meetingsYtd}</td>
                    <td className="py-2.5 px-4 text-right text-slate-900 font-semibold">{c.proposalsYtd}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">{c.proposalValue > 0 ? fmtMoney(c.proposalValue) : '-'}</td>
                    <td className="py-2.5 pl-4"><span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${STATUS_STYLE[st]}`}>{st}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {customers.length === 0 && <p className="p-6 text-center text-sm text-slate-600 font-medium">No customers match this filter.</p>}
        </div>
      </Card>
    </div>
  );
};

export default PipelineView;
