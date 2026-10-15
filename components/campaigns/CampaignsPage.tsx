import React, { useMemo, useState } from 'react';
import { Search, ChevronDown, ChevronRight, Filter as FilterIcon, X, Film } from 'lucide-react';
import { CAMPAIGNS, CURRENT_AM, MOCK_TODAY, Campaign, fmtDate, inr, num } from '../data/campaigns';
import { CampaignFlags, ProgressBar, StatusChip, runRateBar, runRateTone } from './campaignUi';
import CampaignDetail from './CampaignDetail';

type FilterKey = 'status' | 'movie' | 'adType' | 'category' | 'theatreType' | 'state' | 'city' | 'timeline';

const SORTS = [
  'Start date (newest first)',
  'Start date (oldest first)',
  'Run rate (low to high)',
  'Outstanding (high to low)',
  'Client name (A-Z)',
] as const;

const DAY = 24 * 60 * 60 * 1000;
// Each timeline option is a date window; a campaign matches when it overlaps the window.
const TIMELINES: Record<string, [Date, Date]> = {
  'Current month': [new Date(2026, 9, 1), new Date(2026, 9, 31)],
  'Next 30 days': [MOCK_TODAY, new Date(MOCK_TODAY.getTime() + 30 * DAY)],
  'Next 90 days': [MOCK_TODAY, new Date(MOCK_TODAY.getTime() + 90 * DAY)],
  'This quarter': [new Date(2026, 9, 1), new Date(2026, 11, 31)],
  'Financial year': [new Date(2026, 3, 1), new Date(2027, 2, 31)],
};

const FilterSection: React.FC<{ title: string; defaultOpen?: boolean; children: React.ReactNode }> = ({
  title,
  defaultOpen,
  children,
}) => {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3.5 px-4 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="text-sm font-bold text-slate-700">{title}</span>
        {open ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
      </button>
      {open && <div className="px-4 pb-4 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
};

const Pill: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
      active
        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700'
    }`}
  >
    {label}
  </button>
);

const distinct = (values: string[]) => Array.from(new Set(values)).sort();

const CampaignsPage: React.FC = () => {
  const campaigns = useMemo(() => CAMPAIGNS.filter((c) => c.accountManager === CURRENT_AM), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [paneOpen, setPaneOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<(typeof SORTS)[number]>(SORTS[0]);
  const [filters, setFilters] = useState<Record<FilterKey, string[]>>({
    status: ['Live', 'Upcoming'],
    movie: [],
    adType: [],
    category: [],
    theatreType: [],
    state: [],
    city: [],
    timeline: [],
  });

  const toggle = (key: FilterKey, value: string) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value],
    }));
  const clearAll = () =>
    setFilters({ status: [], movie: [], adType: [], category: [], theatreType: [], state: [], city: [], timeline: [] });

  const options = useMemo(
    () => ({
      movie: distinct(campaigns.flatMap((c) => (c.quotation ? [c.quotation.movie] : []))),
      adType: distinct(campaigns.map((c) => c.adType)),
      category: distinct(campaigns.map((c) => c.productCategory)),
      theatreType: distinct(campaigns.map((c) => c.theatreTypeTargeted)),
      state: distinct(campaigns.flatMap((c) => c.screens.map((s) => s.state))),
      city: distinct(campaigns.flatMap((c) => c.screens.map((s) => s.city))),
    }),
    [campaigns],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = campaigns.filter((c: Campaign) => {
      if (q && !`${c.campaignId} ${c.campaignName} ${c.clientName} ${c.clientId} ${c.brand}`.toLowerCase().includes(q)) return false;
      if (filters.status.length && !filters.status.includes(c.status)) return false;
      if (filters.movie.length && !(c.quotation && filters.movie.includes(c.quotation.movie))) return false;
      if (filters.adType.length && !filters.adType.includes(c.adType)) return false;
      if (filters.category.length && !filters.category.includes(c.productCategory)) return false;
      if (filters.theatreType.length && !filters.theatreType.includes(c.theatreTypeTargeted)) return false;
      if (filters.state.length && !c.screens.some((s) => filters.state.includes(s.state))) return false;
      if (filters.city.length && !c.screens.some((s) => filters.city.includes(s.city))) return false;
      if (filters.timeline.length) {
        const start = new Date(`${c.startDate}T00:00:00`);
        const end = new Date(`${c.endDate}T00:00:00`);
        const hit = filters.timeline.some((t) => start <= TIMELINES[t][1] && end >= TIMELINES[t][0]);
        if (!hit) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'Start date (oldest first)': return a.startDate.localeCompare(b.startDate);
        case 'Run rate (low to high)': return a.playoutRunRate - b.playoutRunRate;
        case 'Outstanding (high to low)': return b.outstandingValue - a.outstandingValue;
        case 'Client name (A-Z)': return a.clientName.localeCompare(b.clientName);
        default: return b.startDate.localeCompare(a.startDate);
      }
    });
  }, [campaigns, search, filters, sort]);

  const selected = selectedId ? campaigns.find((c) => c.campaignId === selectedId) : undefined;
  if (selected) return <CampaignDetail campaign={selected} onBack={() => setSelectedId(null)} />;

  const activeFilterCount = (Object.values(filters) as string[][]).reduce((n, v) => n + v.length, 0);

  return (
    <div className="flex h-screen overflow-hidden relative">
      <div className={`flex-1 overflow-y-auto bg-slate-50 transition-all duration-300 ${paneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="p-8 max-w-[1500px] mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900">Campaigns</h1>
              <p className="text-sm text-slate-600">Track delivery and billing of your campaigns.</p>
            </div>
            <button
              onClick={() => setPaneOpen(!paneOpen)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-bold transition-all shadow-sm ${
                paneOpen ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FilterIcon size={16} className={paneOpen ? 'text-blue-600' : 'text-slate-500'} />
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          <div className="flex gap-4 mb-5">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by campaign ID, campaign name, client or brand"
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[250px] px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs text-slate-500 font-semibold">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as (typeof SORTS)[number])}
                className="text-sm font-bold text-slate-800 focus:outline-none bg-transparent flex-1 cursor-pointer"
              >
                {SORTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed min-w-[1280px]">
                <colgroup>
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '8%' }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-bold text-slate-600">
                    <th className="pl-6 pr-3 py-3.5">Client</th>
                    <th className="px-3 py-3.5">Campaign</th>
                    <th className="px-3 py-3.5">Movie</th>
                    <th className="px-3 py-3.5">Status</th>
                    <th className="px-3 py-3.5">Alerts</th>
                    <th className="px-3 py-3.5">Dates</th>
                    <th className="px-3 py-3.5 text-right">Screens</th>
                    <th className="px-3 py-3.5">Run rate</th>
                    <th className="px-3 py-3.5 text-right">Budget</th>
                    <th className="pl-3 pr-6 py-3.5 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((c) => (
                    <tr
                      key={c.campaignId}
                      onClick={() => setSelectedId(c.campaignId)}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors align-middle"
                    >
                      <td className="pl-6 pr-3 py-4">
                        <p className="text-sm font-bold text-slate-900">{c.clientName}</p>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">{c.brand}</p>
                      </td>
                      <td className="px-3 py-4">
                        <p className="text-sm font-bold text-slate-800">{c.campaignName}</p>
                        <p className="text-xs font-mono font-medium text-slate-500 mt-0.5">{c.campaignId}</p>
                      </td>
                      <td className="px-3 py-4">
                        {c.quotation ? (
                          <p className="inline-flex items-start gap-1 text-sm font-semibold text-violet-700">
                            <Film size={13} className="mt-0.5 shrink-0" /> {c.quotation.movie}
                          </p>
                        ) : (
                          <span className="text-sm text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-3 py-4">
                        <StatusChip status={c.status} />
                      </td>
                      <td className="px-3 py-4">
                        <CampaignFlags campaign={c} />
                      </td>
                      <td className="px-3 py-4">
                        <p className="text-sm font-semibold text-slate-800 whitespace-nowrap">{fmtDate(c.startDate)} - {fmtDate(c.endDate)}</p>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                          {c.status === 'Completed' ? 'Completed' : c.status === 'Upcoming' ? `Starts in ${Math.round((new Date(`${c.startDate}T00:00:00`).getTime() - MOCK_TODAY.getTime()) / DAY)} days` : `${c.daysRemaining} days left`}
                        </p>
                      </td>
                      <td className="px-3 py-4 text-right text-sm font-bold text-slate-800">{num(c.screensScheduled)}</td>
                      <td className="px-3 py-4">
                        {c.status === 'Upcoming' ? (
                          <span className="text-sm font-medium text-slate-500">Not started</span>
                        ) : (
                          <div>
                            <p className={`text-sm font-black mb-1 ${runRateTone(c.playoutRunRate)}`}>{c.playoutRunRate}%</p>
                            <ProgressBar pct={c.playoutRunRate} tone={runRateBar(c.playoutRunRate)} />
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-4 text-right text-sm font-bold text-slate-900 whitespace-nowrap">{inr(c.campaignBudgetAccepted)}</td>
                      <td className={`pl-3 pr-6 py-4 text-right text-sm font-bold whitespace-nowrap ${c.outstandingValue > 0 ? 'text-amber-700' : 'text-slate-700'}`}>
                        {inr(c.outstandingValue)}
                      </td>
                    </tr>
                  ))}
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-6 py-12 text-center text-sm font-medium text-slate-600">
                        No campaigns match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-medium mt-4">
            Showing <span className="font-bold text-slate-900">{visible.length}</span> of {campaigns.length} campaigns
          </p>
        </div>
      </div>

      {/* Filter pane */}
      <div
        className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-10 transition-transform duration-300 ${
          paneOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setPaneOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600">
              <X size={16} />
            </button>
            <h2 className="text-sm font-black text-slate-900">Filters</h2>
          </div>
          <button onClick={clearAll} className="text-xs font-bold text-blue-600 hover:underline">Clear all</button>
        </div>
        <div className="flex-1 overflow-y-auto pb-8">
          <FilterSection title="Status" defaultOpen>
            {['Live', 'Upcoming', 'Completed'].map((v) => (
              <Pill key={v} label={v} active={filters.status.includes(v)} onClick={() => toggle('status', v)} />
            ))}
          </FilterSection>
          <FilterSection title="Timeline">
            {Object.keys(TIMELINES).map((v) => (
              <Pill key={v} label={v} active={filters.timeline.includes(v)} onClick={() => toggle('timeline', v)} />
            ))}
          </FilterSection>
          <FilterSection title="Movie">
            {options.movie.map((v) => (
              <Pill key={v} label={v} active={filters.movie.includes(v)} onClick={() => toggle('movie', v)} />
            ))}
          </FilterSection>
          <FilterSection title="Product category">
            {options.category.map((v) => (
              <Pill key={v} label={v} active={filters.category.includes(v)} onClick={() => toggle('category', v)} />
            ))}
          </FilterSection>
          <FilterSection title="Ad type">
            {options.adType.map((v) => (
              <Pill key={v} label={v} active={filters.adType.includes(v)} onClick={() => toggle('adType', v)} />
            ))}
          </FilterSection>
          <FilterSection title="Theatre type targeted">
            {options.theatreType.map((v) => (
              <Pill key={v} label={v} active={filters.theatreType.includes(v)} onClick={() => toggle('theatreType', v)} />
            ))}
          </FilterSection>
          <FilterSection title="State">
            {options.state.map((v) => (
              <Pill key={v} label={v} active={filters.state.includes(v)} onClick={() => toggle('state', v)} />
            ))}
          </FilterSection>
          <FilterSection title="City">
            {options.city.map((v) => (
              <Pill key={v} label={v} active={filters.city.includes(v)} onClick={() => toggle('city', v)} />
            ))}
          </FilterSection>
        </div>
      </div>
    </div>
  );
};

export default CampaignsPage;
