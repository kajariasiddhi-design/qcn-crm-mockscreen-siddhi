import React, { useState, useRef, useEffect } from 'react';
import {
  BarChart3, TrendingUp,
  Download, ChevronRight, PieChart, Zap,
  X, Radio, Monitor, Wifi, ChevronDown, Check, LineChart as LineChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell,
  LineChart, Line, Legend
} from 'recharts';

type Period = 'MTD' | 'QTD' | 'YTD';
type ComparisonMode = 'All-India' | 'Other Regions';
type Channel = 'Radio' | 'TV' | 'Digital';

// Category-wise Revenue: same 6 categories the old Sector Performance tiles used, now
// shown as a horizontal bar chart so it visually matches the AdEx Patterns chart beside it.
const CATEGORY_REVENUE_DATA = [
  { name: 'FMCG', value: 25, color: '#059669' },
  { name: 'Retail', value: 20, color: '#10b981' },
  { name: 'Industrial', value: 15, color: '#34d399' },
  { name: 'Auto', value: 15, color: '#6ee7b7' },
  { name: 'Tech', value: 15, color: '#a7f3d0' },
  { name: 'Govt', value: 10, color: '#d1fae5' },
];

const REGION_RANKINGS = [
  { name: 'West Region', value: 92, delta: '+4%' },
  { name: 'North Region (You)', value: 85, delta: '+2%' },
  { name: 'South Region', value: 78, delta: '-1%' },
  { name: 'East Region', value: 64, delta: '-5%' },
];

const ADEX_DATA = {
  Radio: [
    { name: 'Real Estate', value: 45, color: '#6366f1' },
    { name: 'Education', value: 38, color: '#818cf8' },
    { name: 'Auto', value: 32, color: '#a5b4fc' },
    { name: 'Retail', value: 28, color: '#c7d2fe' },
    { name: 'FMCG', value: 15, color: '#e0e7ff' },
    { name: 'BFSI', value: 12, color: '#e0e7ff' },
  ],
  TV: [
    { name: 'FMCG', value: 150, color: '#6366f1' },
    { name: 'Auto', value: 120, color: '#818cf8' },
    { name: 'Tech', value: 90, color: '#a5b4fc' },
    { name: 'BFSI', value: 85, color: '#c7d2fe' },
    { name: 'Retail', value: 40, color: '#e0e7ff' },
    { name: 'Pharma', value: 30, color: '#e0e7ff' },
  ],
  Digital: [
    { name: 'E-Comm', value: 210, color: '#6366f1' },
    { name: 'Gaming', value: 180, color: '#818cf8' },
    { name: 'Fintech', value: 140, color: '#a5b4fc' },
    { name: 'EdTech', value: 95, color: '#c7d2fe' },
    { name: 'OTT', value: 80, color: '#e0e7ff' },
    { name: 'Travel', value: 60, color: '#e0e7ff' },
  ]
};

const TEAM_DRILLDOWN_MOCK = [
  { name: 'Rahul Khanna', role: 'AM - North 1', val: '105%', delta: '+5%' },
  { name: 'Anaya Sharma', role: 'AM - North 2', val: '82%', delta: '-4%' },
  { name: 'Arjun Kapoor', role: 'AM - Delhi', val: '112%', delta: '+12%' },
  { name: 'Vikram Singh', role: 'AM - Punjab', val: '94%', delta: '-1%' },
  { name: 'Priya M', role: 'AM - Jaipur', val: '88%', delta: '-2%' },
];

// Projected vs Actual revenue, last 6 months — for spotting deviation between plan and
// delivery at a glance. Values in ₹ Cr for the region.
const REVENUE_TREND_DATA = [
  { month: 'Apr', projected: 4.6, actual: 4.3 },
  { month: 'May', projected: 4.9, actual: 5.1 },
  { month: 'Jun', projected: 5.1, actual: 4.7 },
  { month: 'Jul', projected: 5.4, actual: 5.5 },
  { month: 'Aug', projected: 5.7, actual: 5.3 },
  { month: 'Sep', projected: 6.0, actual: 6.03 },
];

const TERRITORY_OPTIONS = [
  { id: 't1', label: 'North 1' },
  { id: 't2', label: 'North 2' },
  { id: 't3', label: 'Delhi NCR' },
  { id: 't4', label: 'Punjab' },
];

const AM_OPTIONS = ['Rahul Khanna', 'Anaya Sharma', 'Arjun Kapoor', 'Vikram Singh', 'Priya M'];

// Same mock segmentation approach used elsewhere in the RSM module (Regional Performance
// filters on the Overview page): purely visual filters here, not wired to recompute the
// mock chart data, since this page has no equivalent per-segment weighted dataset yet.
type CreativeOwnership = 'Client Owned' | 'SparQ' | 'Non-SparQ';
type OfferingType = 'FCT' | 'Non-FCT';
const CREATIVE_OWNERSHIP_OPTIONS: CreativeOwnership[] = ['Client Owned', 'SparQ', 'Non-SparQ'];
const OFFERING_TYPE_OPTIONS: OfferingType[] = ['FCT', 'Non-FCT'];

// Compact multi-select dropdown — matches the pattern used on the RSM Overview page's
// Regional Performance filters.
const MultiSelectDropdown: React.FC<{
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}> = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const toggleOption = (opt: string) => {
    onChange(selected.includes(opt) ? selected.filter((v) => v !== opt) : [...selected, opt]);
  };

  const buttonLabel =
    selected.length === 0 ? label : selected.length === 1 ? selected[0] : `${label} (${selected.length})`;

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 border rounded-lg px-2 py-1 text-[8px] font-black uppercase outline-none transition-all focus:ring-1 focus:ring-indigo-500 ${
          selected.length > 0
            ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
            : 'bg-slate-50 border-slate-200 text-slate-500'
        }`}
      >
        {buttonLabel}
        <ChevronDown size={10} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 min-w-[150px] py-1 animate-in fade-in slide-in-from-top-1 duration-150">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => toggleOption(opt)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-slate-700 hover:bg-slate-50 text-left"
            >
              <span
                className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                  selected.includes(opt) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'
                }`}
              >
                {selected.includes(opt) && <Check size={9} className="text-white" strokeWidth={3} />}
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const RSMAnalyticsPage: React.FC = () => {
  const [period, setPeriod] = useState<Period>('MTD');
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('All-India');
  const [selectedEntity, setSelectedEntity] = useState<any | null>(null);

  const [activeSovChannel, setActiveSovChannel] = useState<Channel>('Radio');
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  // Trend filters — territory/AM narrow which slice of the region the trendline covers;
  // creative ownership/offering type mirror the filters used elsewhere in the RSM module.
  const [territoryId, setTerritoryId] = useState('all');
  const [amId, setAmId] = useState('all');
  const [creativeOwnershipFilters, setCreativeOwnershipFilters] = useState<CreativeOwnership[]>([]);
  const [offeringTypeFilters, setOfferingTypeFilters] = useState<OfferingType[]>([]);

  const benchmarkLabel = comparisonMode === 'All-India' ? 'All-India' : 'Region Avg';

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-24">
      {/* 1) Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Analytics & Performance</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
            {(['MTD', 'QTD', 'YTD'] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${period === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
            {(['All-India', 'Other Regions'] as ComparisonMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setComparisonMode(m)}
                className={`px-3 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${comparisonMode === m ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Vs {m}
              </button>
            ))}
          </div>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm">
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* 2) Section A: Benchmark Scoreboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <BenchmarkTile label="Revenue Achievement" region="85%" benchmark="78%" status="Ahead" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Revenue')} />
        <BenchmarkTile label="Monthly Acquisition" region="12" benchmark="8.5" status="Ahead" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Acquisition')} />
        <BenchmarkTile label="Avg. Meetings" region="3.2" benchmark="3.5" status="Below" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Activity')} />
        <BenchmarkTile label="Campaign Conv. %" region="64%" benchmark="58%" status="Ahead" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Conversion')} />
        <BenchmarkTile label="New Client Mix" region="24%" benchmark="20%" status="Ahead" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Mix')} />
        <BenchmarkTile label="Campaign Execution" region="97%" benchmark="95%" status="Stable" comparison={benchmarkLabel} onClick={() => setSelectedMetric('Execution')} />
      </div>

      {/* 3) Projected vs Actual Revenue trendline, last 6 months */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <LineChartIcon size={20} className="text-indigo-600" />
            <div>
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Projected vs Actual Revenue</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Last 6 months · deviation between plan and delivery</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[8px] font-black uppercase outline-none focus:ring-1 focus:ring-indigo-500"
              value={territoryId}
              onChange={(e) => setTerritoryId(e.target.value)}
            >
              <option value="all">Territory</option>
              {TERRITORY_OPTIONS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
            <select
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[8px] font-black uppercase outline-none focus:ring-1 focus:ring-indigo-500"
              value={amId}
              onChange={(e) => setAmId(e.target.value)}
            >
              <option value="all">AM</option>
              {AM_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <MultiSelectDropdown
              label="Creative Ownership"
              options={CREATIVE_OWNERSHIP_OPTIONS}
              selected={creativeOwnershipFilters}
              onChange={(next) => setCreativeOwnershipFilters(next as CreativeOwnership[])}
            />
            <MultiSelectDropdown
              label="Offering Type"
              options={OFFERING_TYPE_OPTIONS}
              selected={offeringTypeFilters}
              onChange={(next) => setOfferingTypeFilters(next as OfferingType[])}
            />
          </div>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={REVENUE_TREND_DATA} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} width={36} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px' }}
                itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                formatter={(value: number) => [`₹ ${value} Cr`]}
              />
              <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }} />
              <Line type="monotone" dataKey="projected" name="Projected" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3 }} />
              <Line type="monotone" dataKey="actual" name="Actual" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4) Region Ranking (Conditional) — full width, above the two charts below */}
      {comparisonMode === 'Other Regions' && (
        <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-top duration-500 mb-8">
          <div className="flex justify-between items-start mb-8">
             <div>
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Region Ranking</h3>
                <p className="text-xl font-black tracking-tight uppercase">Your Region vs Others</p>
             </div>
             <span className="text-[8px] font-black text-slate-600 uppercase bg-white/5 px-2 py-1 rounded">Private View</span>
          </div>

          <div className="mb-8">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Ranked by Revenue Pace</p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {REGION_RANKINGS.map((r, i) => (
                  <div key={r.name} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${r.name.includes('You') ? 'bg-indigo-600 border-indigo-500 shadow-lg' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                     <div className="flex items-center gap-4">
                        <span className="text-xs font-black opacity-40">0{i+1}</span>
                        <span className="text-[11px] font-black uppercase tracking-tight">{r.name}</span>
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-sm font-black">{r.value}%</span>
                        <span className={`text-[8px] font-black ${r.delta.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{r.delta}</span>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
            Change Ranking Metric <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* 5) Category-wise Revenue & AdEx Patterns — equal-width charts side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <PieChart size={20} className="text-emerald-600" />
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Category-wise Revenue</h2>
            </div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vs {benchmarkLabel}</span>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_REVENUE_DATA} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={70} tick={{ fontSize: 9, fontWeight: 800, fill: '#64748b', textTransform: 'uppercase' }} />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold', color: '#1e293b' }}
                  formatter={(value: number) => [`${value}%`, 'Revenue Share']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {CATEGORY_REVENUE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-2">
            <p className="text-[9px] font-bold text-slate-400 italic">Values recalibrated to represent revenue share total of 100%</p>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Zap size={20} className="text-amber-500" />
              <div>
                <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">AdEx Patterns</h2>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Source: Ad-Hoc Data (ADEX)</p>
              </div>
            </div>
            <div className="flex bg-slate-50 p-0.5 rounded-lg border border-slate-100">
              <button onClick={() => setActiveSovChannel('Radio')} className={`p-1.5 rounded-md transition-all ${activeSovChannel === 'Radio' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><Radio size={12} /></button>
              <button onClick={() => setActiveSovChannel('TV')} className={`p-1.5 rounded-md transition-all ${activeSovChannel === 'TV' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><Monitor size={12} /></button>
              <button onClick={() => setActiveSovChannel('Digital')} className={`p-1.5 rounded-md transition-all ${activeSovChannel === 'Digital' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><Wifi size={12} /></button>
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADEX_DATA[activeSovChannel]} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={70} tick={{fontSize: 9, fontWeight: 800, fill: '#64748b', textTransform: 'uppercase'}} />
                <Tooltip
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold', color: '#1e293b' }}
                  formatter={(value: number) => [`₹ ${value} Cr`, 'Spend']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {ADEX_DATA[activeSovChannel].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-2">
             <p className="text-[9px] font-bold text-slate-400 italic">Showing Total AdEx Spends (₹ Cr) for {activeSovChannel}</p>
          </div>
        </div>
      </div>

      {/* Team Metric Drill-down Popup */}
      {selectedMetric && (
        <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedMetric(null)} />
          <div className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedMetric} Breakdown</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Team Performance View</p>
              </div>
              <button onClick={() => setSelectedMetric(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
               <div className="space-y-4">
                  {TEAM_DRILLDOWN_MOCK.map((member, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-indigo-100 transition-all">
                       <div>
                          <p className="text-[11px] font-black text-slate-900 uppercase leading-none mb-1">{member.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{member.role}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-lg font-black text-slate-900">{member.val}</p>
                          <p className={`text-[9px] font-black ${member.delta.startsWith('+') ? 'text-emerald-600' : 'text-rose-50'}`}>{member.delta}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
            <div className="p-6 border-t border-slate-50 bg-slate-50/50">
               <button onClick={() => setSelectedMetric(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Close Breakdown</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BenchmarkTile: React.FC<{ label: string; region: string; benchmark: string; status: 'Ahead' | 'Below' | 'Stable'; comparison: string; onClick?: () => void }> = ({ label, region, benchmark, status, comparison, onClick }) => (
  <div onClick={onClick} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[110px]">
    <div>
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 leading-none">{label}</p>
      <div className="flex justify-between items-end mb-1">
        <p className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{region}</p>
        <span className={`text-[8px] font-black uppercase tracking-tight mb-1 ${
          status === 'Ahead' ? 'text-emerald-600' : status === 'Below' ? 'text-amber-600' : 'text-slate-400'
        }`}>
          {status === 'Ahead' ? 'Ahead' : status === 'Below' ? 'Below' : 'Stable'}
        </span>
      </div>
    </div>
    <div className="pt-3 border-t border-slate-50 flex items-center justify-between">
      <span className="text-[8px] font-bold text-slate-400 uppercase">{comparison}</span>
      <span className="text-[10px] font-black text-slate-600">{benchmark}</span>
    </div>
  </div>
);

export default RSMAnalyticsPage;
