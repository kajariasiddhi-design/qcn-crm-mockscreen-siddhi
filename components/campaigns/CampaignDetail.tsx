import React, { useMemo, useState } from 'react';
import { ChevronRight, FileText, Download, AlertTriangle, Search, Film } from 'lucide-react';
import { Campaign, CampaignScreen, ScreenStatus, fmtDate, inr, inrDecimal, num } from '../data/campaigns';
import ColumnFilter from './ColumnFilter';
import { CampaignFlags, KeyValue, ProgressBar, StatusChip, runRateBar, runRateTone } from './campaignUi';

interface CampaignDetailProps {
  campaign: Campaign;
  onBack: () => void;
  backLabel?: string;
}

interface Col<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  text: (row: T) => string; // value used for display and for the column filter
  render?: (row: T) => React.ReactNode;
}

interface TheatreRow {
  theatreName: string;
  chainName: string;
  city: string;
  state: string;
  screens: number;
  seats: number;
  status: ScreenStatus;
}

const Card: React.FC<{ title: string; children: React.ReactNode; action?: React.ReactNode }> = ({
  title,
  children,
  action,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
    <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
      <h3 className="text-sm font-black text-slate-900">{title}</h3>
      {action}
    </div>
    {children}
  </div>
);

const KpiTile: React.FC<{ label: string; value: string; sub?: string; subTone?: string }> = ({
  label,
  value,
  sub,
  subTone = 'text-slate-500',
}) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
    <p className="text-xs font-semibold text-slate-500 mb-1">{label}</p>
    <p className="text-3xl font-black text-slate-900 tracking-tight">{value}</p>
    {sub && <p className={`text-xs font-semibold mt-1 ${subTone}`}>{sub}</p>}
  </div>
);

const CampaignDetail: React.FC<CampaignDetailProps> = ({ campaign: c, onBack, backLabel = 'Campaigns' }) => {
  const [tab, setTab] = useState<'details' | 'screens'>('details');
  const [screenView, setScreenView] = useState<'screens' | 'theatres'>('screens');
  const [screenSearch, setScreenSearch] = useState('');

  const plannedWhileLive = c.status === 'Live' ? c.screens.filter((s) => s.status === 'Planned').length : 0;
  const hasConcerns = c.unavailablePlays > 0 || plannedWhileLive > 0;

  const filteredScreens = useMemo(() => {
    const q = screenSearch.trim().toLowerCase();
    return c.screens.filter(
      (s) => !q || `${s.theatreName} ${s.chainName} ${s.city} ${s.screenCode}`.toLowerCase().includes(q),
    );
  }, [c.screens, screenSearch]);

  const theatres: TheatreRow[] = useMemo(() => {
    const map = new Map<string, { theatreName: string; chainName: string; city: string; state: string; screens: number; seats: number; statuses: ScreenStatus[] }>();
    filteredScreens.forEach((s) => {
      const key = `${s.theatreName}|${s.city}`;
      const cur = map.get(key) || { theatreName: s.theatreName, chainName: s.chainName, city: s.city, state: s.state, screens: 0, seats: 0, statuses: [] };
      cur.screens += 1;
      cur.seats += s.seats;
      cur.statuses.push(s.status);
      map.set(key, cur);
    });
    return Array.from(map.values()).map((t) => ({
      ...t,
      status: (t.statuses.includes('Planned') ? 'Planned' : t.statuses.includes('Active') ? 'Active' : 'Completed') as ScreenStatus,
    }));
  }, [filteredScreens]);

  const [colFilters, setColFilters] = useState<{ screens: Record<string, string[] | undefined>; theatres: Record<string, string[] | undefined> }>({ screens: {}, theatres: {} });

  const screenCols: Col<CampaignScreen>[] = [
    { key: 'theatre', label: 'Theatre', text: (s) => s.theatreName },
    { key: 'chain', label: 'Chain', text: (s) => s.chainName },
    { key: 'code', label: 'Screen code', text: (s) => s.screenCode, render: (s) => <span className="font-mono text-xs text-slate-600">{s.screenCode}</span> },
    { key: 'screen', label: 'Screen', text: (s) => s.screenName },
    { key: 'city', label: 'City', text: (s) => s.city },
    { key: 'state', label: 'State', text: (s) => s.state },
    { key: 'type', label: 'Type', text: (s) => s.theatreType },
    { key: 'category', label: 'Category', text: (s) => s.category },
    { key: 'rating', label: 'Rating', align: 'center', text: (s) => s.rating, render: (s) => <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-bold rounded border border-slate-200">{s.rating}</span> },
    { key: 'seats', label: 'Seats', align: 'right', text: (s) => String(s.seats), render: (s) => <span className="font-semibold text-slate-800">{num(s.seats)}</span> },
    { key: 'rate', label: 'Rate / 10 sec / wk', align: 'right', text: (s) => String(s.ratePer10SecWeek), render: (s) => <span className="font-bold text-slate-900">{inr(s.ratePer10SecWeek)}</span> },
    { key: 'status', label: 'Status', text: (s) => s.status, render: (s) => <StatusChip status={s.status} /> },
  ];
  const theatreCols: Col<TheatreRow>[] = [
    { key: 'theatre', label: 'Theatre', text: (t) => t.theatreName },
    { key: 'chain', label: 'Chain', text: (t) => t.chainName },
    { key: 'city', label: 'City', text: (t) => t.city },
    { key: 'state', label: 'State', text: (t) => t.state },
    { key: 'screens', label: 'Screens', align: 'right', text: (t) => String(t.screens) },
    { key: 'seats', label: 'Seats', align: 'right', text: (t) => num(t.seats) },
    { key: 'status', label: 'Status', text: (t) => t.status, render: (t) => <StatusChip status={t.status} /> },
  ];

  const activeCols = (screenView === 'screens' ? screenCols : theatreCols) as Col<any>[];
  const activeRows: any[] = screenView === 'screens' ? filteredScreens : theatres;
  const activeFilters = colFilters[screenView];
  const visibleRows = activeRows.filter((row) =>
    activeCols.every((col) => {
      const sel = activeFilters[col.key];
      return sel === undefined || sel.includes(col.text(row));
    }),
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-300">
      <div className="flex items-center gap-2 mb-6 text-xs font-semibold text-slate-500">
        <button onClick={onBack} className="hover:text-slate-800 transition-colors">Overview</button>
        <ChevronRight size={14} />
        <button onClick={onBack} className="hover:text-slate-800 transition-colors">{backLabel}</button>
        <ChevronRight size={14} />
        <span className="text-slate-900">Details</span>
      </div>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-5">
        <div className="flex justify-between items-start gap-6 mb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">{c.campaignName}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip status={c.status} />
              <CampaignFlags campaign={c} />
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
              <FileText size={16} className="text-blue-500" />
              Client snapshot
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
              <Download size={16} className="text-slate-500" />
              Export
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5 pt-5 border-t border-slate-100">
          <KeyValue label="Client" value={c.clientName} />
          <KeyValue label="Brand" value={c.brand} />
          <KeyValue label="Campaign ID" value={c.campaignId} />
          <KeyValue label="Account manager" value={c.accountManager} />
          <KeyValue label="Territory" value={c.territory} />
        </div>
      </div>

      {/* Key figures */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <KpiTile label="Screens" value={num(c.screensScheduled)} sub={`${num(c.theatresScheduled)} theatres in ${c.citiesCovered} ${c.citiesCovered === 1 ? 'city' : 'cities'}`} />
        <KpiTile label="Estimated reach" value={num(c.estimatedReach)} sub="People across all plays" />
        <KpiTile label="Total estimated plays" value={num(c.totalEstimatedPlays)} sub={`${num(c.qtyOrdered)} billable`} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 mb-5">
        {([['details', 'Details'], ['screens', `Screens (${c.screensScheduled})`]] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-5 py-2.5 text-sm font-bold border-b-2 -mb-px transition-colors ${
              tab === key ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'details' && (
        <div className="space-y-5">
          {hasConcerns && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex gap-3">
              <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
              <div className="space-y-1">
                <p className="text-sm font-black text-amber-900">Delivery concerns</p>
                {c.unavailablePlays > 0 && (
                  <p className="text-sm text-amber-900 font-medium">
                    {num(c.unavailablePlays)} plays unavailable across {c.unavailableDays} {c.unavailableDays === 1 ? 'day' : 'days'}.
                  </p>
                )}
                {plannedWhileLive > 0 && (
                  <p className="text-sm text-amber-900 font-medium">
                    {plannedWhileLive} {plannedWhileLive === 1 ? 'screen is' : 'screens are'} still Planned although the campaign is Live.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card title="Timeline and delivery">
              <div className="grid grid-cols-2 gap-6 pb-6 mb-6 border-b border-slate-100">
                <div>
                  <div className="flex justify-between items-end mb-1.5">
                    <p className="text-xs font-semibold text-slate-500">Time elapsed</p>
                    <p className="text-sm font-black text-slate-900">{c.completionPct}%</p>
                  </div>
                  <ProgressBar pct={c.completionPct} />
                </div>
                <div>
                  <div className="flex justify-between items-end mb-1.5">
                    <p className="text-xs font-semibold text-slate-500">Playout run rate</p>
                    <p className={`text-sm font-black ${c.status === 'Upcoming' ? 'text-slate-900' : runRateTone(c.playoutRunRate)}`}>
                      {c.status === 'Upcoming' ? '-' : `${c.playoutRunRate}%`}
                    </p>
                  </div>
                  <ProgressBar pct={c.status === 'Upcoming' ? 0 : c.playoutRunRate} tone={runRateBar(c.playoutRunRate)} />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-6 mt-auto">
                <KeyValue label="Start date" value={fmtDate(c.startDate)} />
                <KeyValue label="End date" value={fmtDate(c.endDate)} />
                <KeyValue label="Duration" value={`${c.durationDays} days`} />
                <KeyValue label="Days remaining" value={c.status === 'Completed' ? 'Completed' : `${c.daysRemaining} days`} />
                <KeyValue label="Plays ordered" value={num(c.qtyOrdered)} />
                <KeyValue label="Plays played" value={num(c.qtyPlayed)} />
                <KeyValue label="Unavailable plays" value={num(c.unavailablePlays)} tone={c.unavailablePlays > 0 ? 'text-rose-600' : undefined} />
                <KeyValue label="Unavailable days" value={num(c.unavailableDays)} tone={c.unavailableDays > 0 ? 'text-rose-600' : undefined} />
              </div>
            </Card>

            <Card title="Commercials">
              <div className="grid grid-cols-2 gap-4 pb-6 mb-6 border-b border-slate-100">
                <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4">
                  <KeyValue label="Effective rate (per 10 sec per week)" value={inrDecimal(c.effectiveRateWeek)} strong />
                </div>
                <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4">
                  <KeyValue label="Effective rate (per spot)" value={inrDecimal(c.effectiveRate)} strong />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-5 gap-y-6 mt-auto">
                <KeyValue label="Sale order value" value={inr(c.saleOrderValue)} />
                <KeyValue label="Discount" value={inr(c.discountValue)} />
                <KeyValue label="Budget accepted" value={inr(c.campaignBudgetAccepted)} />
                <KeyValue label="Accepted rate (per play)" value={inrDecimal(c.acceptedRate)} />
              </div>
            </Card>
          </div>

          <Card title="Campaign information">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-x-5 gap-y-6">
              <KeyValue label="Ad type" value={c.adType} />
              <KeyValue label="Ad duration" value={`${c.adDurationSec} sec`} />
              <KeyValue label="Order date" value={fmtDate(c.orderDate)} />
              <KeyValue label="Theatre type targeted" value={c.theatreTypeTargeted} />
              <KeyValue label="Product category" value={c.productCategory} />
              <KeyValue label="RO type" value={c.roType} />
              <KeyValue label="Client type" value={c.clientType} />
              <KeyValue label="Content" value={c.contentAvailability === 'Content Available' ? 'Available' : 'Unavailable'} />
              <KeyValue label="Cities" value={c.citiesCovered} />
              <KeyValue label="States" value={c.statesCovered} />
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card title="Campaign brief">
              {c.quotation ? (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-6">
                    <KeyValue label="Movie in focus" value={<span className="inline-flex items-center gap-1.5"><Film size={13} className="text-violet-500" />{c.quotation.movie}</span>} />
                    <KeyValue label="Type of pitch" value={c.quotation.pitchType} />
                    <KeyValue label="Campaign objective" value={c.quotation.objective} />
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Target groups</p>
                      <div className="flex flex-wrap gap-1.5">
                        {c.quotation.targetGroups.map((g) => (
                          <span key={g} className="px-2.5 py-0.5 bg-violet-50 text-violet-700 text-xs font-bold rounded-md border border-violet-100">{g}</span>
                        ))}
                      </div>
                    </div>
                    <KeyValue label="Brand has assets" value={c.quotation.hasBrandAssets} />
                    <KeyValue label="SparQ" value={c.quotation.hasBrandAssets === 'Yes' ? 'N/A' : c.quotation.sparqTag || '-'} />
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-auto pt-6">From quotation {c.quotationId}</p>
                </>
              ) : (
                <p className="text-sm text-slate-600 font-medium">This campaign is not linked to a quotation created in the CRM.</p>
              )}
            </Card>

            <Card title="Reference IDs">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-6">
                <KeyValue label="Slate campaign no." value={c.slateCampaignNo} />
                <KeyValue label="Slate schedule no." value={c.slateScheduleNo} />
                <KeyValue label="PI reference no." value={c.piRefNo} />
                <KeyValue label="Quotation ID" value={c.quotationId || '-'} />
                <KeyValue label="Proposal ID" value={c.proposalId || '-'} />
                <KeyValue label="Order ID" value={c.orderId || '-'} />
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'screens' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                <input
                  type="text"
                  value={screenSearch}
                  onChange={(e) => setScreenSearch(e.target.value)}
                  placeholder="Search theatre, chain, city or screen code"
                  className="w-80 pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="inline-flex bg-slate-100 rounded-xl p-1">
                {(['screens', 'theatres'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setScreenView(v)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${screenView === v ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
                  >
                    {v === 'screens' ? 'Screens' : 'Theatres'}
                  </button>
                ))}
              </div>
              {Object.values(activeFilters).some((f) => f !== undefined) && (
                <button onClick={() => setColFilters((p) => ({ ...p, [screenView]: {} }))} className="text-xs font-bold text-blue-600 hover:underline">
                  Clear column filters
                </button>
              )}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50">
              <Download size={15} />
              Download list
            </button>
          </div>
          <div className="overflow-x-auto min-h-[320px]">
            <table className="w-full text-left border-collapse whitespace-nowrap" style={{ minWidth: screenView === 'screens' ? 1500 : 1000 }}>
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-bold text-slate-600">
                  {activeCols.map((col, i) => (
                    <th key={col.key} className={`py-3 ${i === 0 ? 'px-5' : 'px-4'} ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}>
                      <ColumnFilter
                        label={col.label}
                        align={col.align}
                        values={activeRows.map(col.text)}
                        selected={activeFilters[col.key]}
                        onChange={(sel) => setColFilters((p) => ({ ...p, [screenView]: { ...p[screenView], [col.key]: sel } }))}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-50 text-sm hover:bg-slate-50">
                    {activeCols.map((col, i) => (
                      <td key={col.key} className={`py-3 ${i === 0 ? 'px-5 font-semibold text-slate-900' : 'px-4 text-slate-700'} ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}>
                        {col.render ? col.render(row) : col.text(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {visibleRows.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-600 font-medium">No rows match the search and filters.</p>
            )}
          </div>
          <p className="px-5 py-3 text-xs font-medium text-slate-600 border-t border-slate-100">
            Showing {visibleRows.length} of {activeRows.length} {screenView}
          </p>
        </div>
      )}
    </div>
  );
};

export default CampaignDetail;
