import React, { useMemo, useState } from 'react';
import { ALL_AMS, AMS, AdexSeries, CURRENT_AM, CURRENT_MONTH_IDX, FY_MONTHS, Role, hours } from '../data/analytics';
import {
  ADEX_WINDOW_LABEL,
  ADEX_WINDOW_LY_LABEL,
  Client,
  ClientType,
  IndustryRow,
  PEAK_INDEX,
  PEAK_LIMIT,
  PEAK_LOOKAHEAD,
  RisingIntoPeak,
  UPCOMING_PEAK_MONTH,
  activeClients,
  clientPeakMonths,
  industryView,
  lastVolumeIn,
  monthsUntil,
  newClients,
  peakingIn,
  risingIntoPeak,
  spendingLess,
  spendingMore,
} from '../data/accountSignals';
import { Card, Delta, Seg, SelectBox } from './ui';
import PipelineView from './PipelineView';

const PERIOD = `TV ad volume, ${ADEX_WINDOW_LABEL} against ${ADEX_WINDOW_LY_LABEL}`;

// ---------------------------------------------------------------- small pieces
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

type Tone = 'green' | 'slate' | 'amber' | 'blue' | 'violet';
const TONES: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  violet: 'bg-violet-50 text-violet-700 border-violet-200',
};
const Pill: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => (
  <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border whitespace-nowrap ${TONES[tone]}`}>{children}</span>
);
const TYPE_TONE: Record<ClientType, Tone> = { Active: 'green', Dormant: 'amber', 'Non-Qube': 'blue' };
const TypePill: React.FC<{ type: ClientType }> = ({ type }) => <Pill tone={TYPE_TONE[type]}>{type}</Pill>;

const EmptyRow: React.FC<{ cols: number; text: string }> = ({ cols, text }) => (
  <tr>
    <td colSpan={cols} className="py-6 text-center text-sm text-slate-600 font-medium">{text}</td>
  </tr>
);

const Volume: React.FC<{ cur: number; ly: number }> = ({ cur, ly }) => (
  <>
    <span className="font-bold text-slate-900">{hours(cur)}</span>
    <span className="block text-xs text-slate-500 font-medium">was {hours(ly)}</span>
  </>
);

const inMonths = (k: number) => (k === 0 ? 'Now' : k === 1 ? 'Next month' : `In ${k} months`);

// Columns shared by the client tables
interface ColOpts {
  showType: boolean;
  showAm: boolean;
}
const ClientHead: React.FC<ColOpts & { label?: string }> = ({ showType, showAm, label = 'Account' }) => (
  <>
    <th className="py-2 pr-3 w-8">#</th>
    <th className="py-2 pr-3">{label}</th>
    {showType && <th className="py-2 pr-3">Type</th>}
    {showAm && <th className="py-2 pr-3">Account manager</th>}
    <th className="py-2 pr-3">Industry</th>
  </>
);
const ClientCells: React.FC<ColOpts & { c: Client; i: number }> = ({ c, i, showType, showAm }) => (
  <>
    <td className="py-2.5 pr-3 text-slate-500 font-semibold">{i + 1}</td>
    <td className="py-2.5 pr-3 font-bold text-slate-900 max-w-[240px] truncate" title={c.name}>{c.name}</td>
    {showType && <td className="py-2.5 pr-3"><TypePill type={c.type} /></td>}
    {showAm && <td className="py-2.5 pr-3 text-slate-700">{c.am || '-'}</td>}
    <td className="py-2.5 pr-3 text-slate-700 max-w-[180px] truncate" title={c.category}>{c.category}</td>
  </>
);

// ---------------------------------------------------------------- 1. AdEx
const SpendTable: React.FC<ColOpts & { rows: Client[]; up: boolean }> = ({ rows, up, ...opts }) => {
  const cols = 5 + (opts.showType ? 1 : 0) + (opts.showAm ? 1 : 0);
  return (
    <div className="overflow-x-auto -mx-2 px-2">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead>
          <tr className="text-xs font-bold text-slate-600">
            <ClientHead {...opts} />
            <th className="py-2 pr-3 text-right">TV ad volume</th>
            <th className="py-2 pr-3 text-right">Change</th>
            <th className="py-2 text-right">Last 12 months</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c, i) => (
            <tr key={c.type + c.name} className="border-t border-slate-100">
              <ClientCells c={c} i={i} {...opts} />
              <td className="py-2.5 pr-3 text-right"><Volume cur={c.cur} ly={c.ly} /></td>
              <td className="py-2.5 pr-3 text-right"><Delta v={c.change} digits={0} /></td>
              <td className="py-2.5 text-right"><Sparkline series={c.series} up={up} /></td>
            </tr>
          ))}
          {rows.length === 0 && <EmptyRow cols={cols} text="No accounts in this list." />}
        </tbody>
      </table>
      {rows.length > 0 && rows.length < 10 && (
        <p className="text-xs text-slate-600 font-medium mt-3">Only {rows.length} {rows.length === 1 ? 'account is' : 'accounts are'} {up ? 'growing' : 'falling'} in this period.</p>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- 2. Seasonality
const monthOption = (i: number) =>
  i === CURRENT_MONTH_IDX ? `${FY_MONTHS[i]} (this month)` : i === UPCOMING_PEAK_MONTH ? `${FY_MONTHS[i]} (in ${PEAK_LOOKAHEAD} months)` : FY_MONTHS[i];
const MONTH_OPTIONS = FY_MONTHS.map((_, i) => monthOption(i));

const timing = (fyMonth: number) => {
  const k = monthsUntil(fyMonth);
  if (k === 0) return { text: 'Peak is now', tone: 'amber' as const };
  if (k === 1) return { text: `Next month: pitch in ${FY_MONTHS[CURRENT_MONTH_IDX]}`, tone: 'blue' as const };
  return { text: `In ${k} months: pitch by ${FY_MONTHS[(fyMonth + 11) % 12]}`, tone: 'slate' as const };
};

const PeakTable: React.FC<ColOpts & { clients: Client[]; whose: string; noun: string }> = ({ clients, whose, noun, ...opts }) => {
  // Opens on the month two months ahead, so there is time to pitch before the peak
  const [month, setMonth] = useState(UPCOMING_PEAK_MONTH);
  const rows = useMemo(() => peakingIn(clients, month), [clients, month]);
  const when = timing(month);
  const cols = 7 + (opts.showType ? 1 : 0) + (opts.showAm ? 1 : 0);

  return (
    <Card
      title={`Seasonality: top ${PEAK_LIMIT} ${noun} peaking in ${FY_MONTHS[month]}`}
      subtitle={`Of ${whose}, the ones whose own ad spend is busiest in this month (index ${PEAK_INDEX} or more; 100 is an average month). Opens on ${FY_MONTHS[UPCOMING_PEAK_MONTH]}, ${PEAK_LOOKAHEAD} months ahead, so there is time to pitch before the peak.`}
      action={<SelectBox label="Month" value={MONTH_OPTIONS[month]} options={MONTH_OPTIONS} onChange={(v) => setMonth(MONTH_OPTIONS.indexOf(v))} />}
    >
      <div className="mb-3"><Pill tone={when.tone}>{when.text}</Pill></div>
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[820px]">
          <thead>
            <tr className="text-xs font-bold text-slate-600">
              <ClientHead {...opts} />
              <th className="py-2 pr-3 w-44">Index in {FY_MONTHS[month]}</th>
              <th className="py-2 pr-3">Own peak months</th>
              <th className="py-2 pr-3 text-right">TV ad volume last {FY_MONTHS[month]}</th>
              <th className="py-2 text-right">TV spend trend</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => {
              const v = c.season[month];
              const last = lastVolumeIn(c, month);
              return (
                <tr key={c.type + c.name} className="border-t border-slate-100">
                  <ClientCells c={c} i={i} {...opts} />
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min(100, (v / 160) * 100)}%` }} /></div>
                      <span className="w-9 text-right font-bold text-slate-900">{v}</span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{clientPeakMonths(c).join(', ')}</td>
                  <td className="py-2.5 pr-3 text-right font-bold text-slate-900" title={last.label}>{hours(last.hours)}</td>
                  <td className="py-2.5 text-right"><Delta v={c.change} digits={0} /></td>
                </tr>
              );
            })}
            {rows.length === 0 && <EmptyRow cols={cols} text={`None of ${whose} peak in ${FY_MONTHS[month]}.`} />}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && rows.length < PEAK_LIMIT && <p className="text-xs text-slate-600 font-medium mt-3">Only {rows.length} of {whose} peak in {FY_MONTHS[month]}.</p>}
    </Card>
  );
};

// ---------------------------------------------------------------- 3. AdEx x seasonality
const RisingPeakTable: React.FC<ColOpts & { rows: RisingIntoPeak[]; whose: string; noun: string }> = ({ rows, whose, noun, ...opts }) => {
  const cols = 8 + (opts.showType ? 1 : 0) + (opts.showAm ? 1 : 0);
  const next = Array.from({ length: PEAK_LOOKAHEAD }, (_, k) => FY_MONTHS[(CURRENT_MONTH_IDX + k + 1) % 12]).join(' or ');
  return (
    <Card
      title={`AdEx × seasonality: ${noun} spending more, heading into their peak`}
      subtitle={`Of ${whose}, the ones whose season peaks in the next ${PEAK_LOOKAHEAD} months (${next}) and whose TV spend is rising. Best pitches right now, sorted by spend growth.`}
    >
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm text-left whitespace-nowrap min-w-[880px]">
          <thead>
            <tr className="text-xs font-bold text-slate-600">
              <ClientHead {...opts} />
              <th className="py-2 pr-3">Peaks in</th>
              <th className="py-2 pr-3 text-right">Peak index</th>
              <th className="py-2 pr-3 text-right">TV ad volume</th>
              <th className="py-2 pr-3 text-right">TV spend change</th>
              <th className="py-2 text-right">Last 12 months</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.client.type + r.client.name} className="border-t border-slate-100">
                <ClientCells c={r.client} i={i} {...opts} />
                <td className="py-2.5 pr-3">
                  <span className="font-bold text-slate-900">{FY_MONTHS[r.month]}</span>
                  <span className="text-xs text-slate-500 font-medium">
                    {' · '}
                    {(r.month + 11) % 12 === CURRENT_MONTH_IDX ? 'pitch now' : `pitch by ${FY_MONTHS[(r.month + 11) % 12]}`}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-right font-bold text-slate-900">{r.index}</td>
                <td className="py-2.5 pr-3 text-right"><Volume cur={r.client.cur} ly={r.client.ly} /></td>
                <td className="py-2.5 pr-3 text-right"><Delta v={r.client.change} digits={0} /></td>
                <td className="py-2.5 text-right"><Sparkline series={r.client.series} up /></td>
              </tr>
            ))}
            {rows.length === 0 && <EmptyRow cols={cols} text={`None of ${whose} are both spending more and peaking in ${next}.`} />}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ---------------------------------------------------------------- 4. Industry view
const IndustryTable: React.FC<{ rows: IndustryRow[]; isNew: boolean; whose: string; noun: string }> = ({ rows, isNew, whose, noun }) => (
  <Card
    title={`Industry view: AdEx and seasonality`}
    subtitle={`${whose[0].toUpperCase()}${whose.slice(1)} by industry: how their TV spend is moving against the whole industry, and when the industry peaks. Industries peaking within ${PEAK_LOOKAHEAD} months are highlighted.`}
  >
    <div className="overflow-x-auto -mx-2 px-2">
      <table className="w-full text-sm text-left whitespace-nowrap min-w-[940px]">
        <thead>
          <tr className="text-xs font-bold text-slate-600">
            <th className="py-2 pr-3">Industry</th>
            <th className="py-2 pr-3">{noun[0].toUpperCase() + noun.slice(1)}</th>
            <th className="py-2 pr-3 text-right">Their TV ad volume</th>
            <th className="py-2 pr-3 text-right">Their change</th>
            <th className="py-2 pr-3 text-right">Whole industry change</th>
            <th className="py-2 pr-3">Industry peak months</th>
            <th className="py-2">Next peak</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const soon = r.monthsToPeak !== null && r.monthsToPeak <= PEAK_LOOKAHEAD;
            return (
              <tr key={r.category} className={`border-t border-slate-100 ${soon ? 'bg-violet-50/40' : ''}`}>
                <td className="py-2.5 pr-3 font-bold text-slate-900">{r.category}</td>
                <td className="py-2.5 pr-3 text-slate-700">
                  {isNew ? (
                    <span className="flex items-center gap-1.5">
                      {r.dormant > 0 && <Pill tone="amber">{r.dormant} dormant</Pill>}
                      {r.nonQube > 0 && <Pill tone="blue">{r.nonQube} non-Qube</Pill>}
                    </span>
                  ) : (
                    <span className="font-semibold">{r.clients}</span>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-right"><Volume cur={r.cur} ly={r.ly} /></td>
                <td className="py-2.5 pr-3 text-right"><Delta v={r.change} digits={0} /></td>
                <td className="py-2.5 pr-3 text-right"><Delta v={r.marketChange} digits={0} /></td>
                <td className="py-2.5 pr-3 text-slate-700">{r.peakMonths.join(', ') || 'No clear peak'}</td>
                <td className="py-2.5">
                  {r.monthsToPeak === null ? (
                    <span className="text-xs text-slate-500 font-semibold">-</span>
                  ) : (
                    <Pill tone={r.monthsToPeak === 0 ? 'amber' : soon ? 'violet' : 'slate'}>{inMonths(r.monthsToPeak)}</Pill>
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && <EmptyRow cols={7} text="No industries to show." />}
        </tbody>
      </table>
    </div>
    <p className="text-xs text-slate-500 font-medium mt-3">
      Changes compare {ADEX_WINDOW_LABEL} with {ADEX_WINDOW_LY_LABEL}. Whole industry is every advertiser in that AdEx category. Peak months use the industry's seasonality index ({PEAK_INDEX} or more).
    </p>
  </Card>
);

// ---------------------------------------------------------------- the two tabs
const useAmScope = (role: Role) => {
  const [am, setAm] = useState(role === 'AM' ? CURRENT_AM : ALL_AMS);
  const picker = role === 'RSM' ? <SelectBox label="Account manager" value={am} options={[ALL_AMS, ...AMS.map((a) => a.name)]} onChange={setAm} /> : null;
  return { am, picker, showAm: role === 'RSM' && am === ALL_AMS };
};

const ExistingClientsTab: React.FC<{ role: Role }> = ({ role }) => {
  const { am, picker, showAm } = useAmScope(role);
  const clients = useMemo(() => activeClients(am), [am]);
  const whose = role === 'AM' ? 'your active accounts' : am === ALL_AMS ? "the region's active accounts" : `${am}'s active accounts`;
  const Whose = role === 'AM' ? 'Your' : am === ALL_AMS ? "The region's" : `${am}'s`;
  const opts = { showType: false, showAm };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 font-medium">Accounts that have run a campaign with Qube in the last 12 months ({clients.length}).</p>
        {picker}
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5 items-start">
        <Card title={`AdEx: ${Whose} top 10 accounts spending more`} subtitle={`${PERIOD}. Good time to pitch a cinema add-on.`}>
          <SpendTable rows={spendingMore(clients)} up {...opts} />
        </Card>
        <Card title={`AdEx: ${Whose} top 10 accounts spending less`} subtitle={`${PERIOD}. Check in before the budget moves elsewhere.`}>
          <SpendTable rows={spendingLess(clients)} up={false} {...opts} />
        </Card>
      </div>

      <PeakTable key={am} clients={clients} whose={whose} noun="accounts" {...opts} />
      <RisingPeakTable rows={risingIntoPeak(clients)} whose={whose} noun="accounts" {...opts} />
      <IndustryTable rows={industryView(clients)} isNew={false} whose={whose} noun="accounts" />
    </div>
  );
};

type NewFilter = 'All' | 'Dormant' | 'Non-Qube';
const NEW_FILTERS: NewFilter[] = ['All', 'Dormant', 'Non-Qube'];

const NewClientsTab: React.FC<{ role: Role }> = ({ role }) => {
  const { am, picker, showAm } = useAmScope(role);
  const [filter, setFilter] = useState<NewFilter>('All');
  const all = useMemo(() => newClients(am), [am]);
  const clients = useMemo(() => (filter === 'All' ? all : all.filter((c) => c.type === filter)), [all, filter]);
  const dormantCount = all.filter((c) => c.type === 'Dormant').length;
  const nonQubeCount = all.length - dormantCount;
  const dormantWhose = role === 'AM' ? 'your dormant accounts' : am === ALL_AMS ? "the region's dormant accounts" : `${am}'s dormant accounts`;
  const whose = filter === 'Dormant' ? dormantWhose : filter === 'Non-Qube' ? 'non-Qube advertisers' : `${dormantWhose} and non-Qube advertisers`;
  const noun = filter === 'Dormant' ? 'dormant accounts' : filter === 'Non-Qube' ? 'non-Qube advertisers' : 'clients';
  const opts = { showType: filter === 'All', showAm: showAm && filter !== 'Non-Qube' };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Seg options={NEW_FILTERS} value={filter} onChange={setFilter} />
          <p className="text-sm text-slate-600 font-medium">
            {dormantCount} dormant (no campaign in the last 12 months) and {nonQubeCount} non-Qube advertisers from AdEx.
          </p>
        </div>
        {picker}
      </div>

      <Card title={`AdEx: top 10 ${noun} growing their TV spend`} subtitle={`${PERIOD}. ${filter === 'Non-Qube' ? 'New-business leads.' : filter === 'Dormant' ? 'Good time to win them back.' : 'Win-back and new-business leads.'}`}>
        <SpendTable rows={spendingMore(clients)} up {...opts} />
      </Card>

      <PeakTable key={`${am}-${filter}`} clients={clients} whose={whose} noun={noun} {...opts} />
      <RisingPeakTable rows={risingIntoPeak(clients)} whose={whose} noun={noun} {...opts} />
      <IndustryTable rows={industryView(clients)} isNew whose={whose} noun={noun} />
    </div>
  );
};

// ---------------------------------------------------------------- Business growth
const VIEWS = ['Pipeline analytics', 'Existing clients (active)', 'New clients'] as const;
type View = (typeof VIEWS)[number];

const ForwardTab: React.FC<{ role: Role }> = ({ role }) => {
  const [view, setView] = useState<View>('Pipeline analytics');
  return (
    <div className="space-y-5">
      <Seg options={VIEWS} value={view} onChange={setView} />
      {view === 'Pipeline analytics' ? <PipelineView role={role} /> : view === 'Existing clients (active)' ? <ExistingClientsTab role={role} /> : <NewClientsTab role={role} />}
    </div>
  );
};

export default ForwardTab;
