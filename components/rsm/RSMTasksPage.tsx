
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Activity, Target, BarChart3, CheckCircle2, History,
  Plus, X, Phone, Users, ShieldAlert, ArrowLeft, Clock,
  TrendingUp, Maximize2, Calendar, CreditCard, Briefcase, ChevronRight, AlertTriangle,
  Plane, TrendingDown, ArrowDown, Zap, CheckSquare, ChevronDown, Check
} from 'lucide-react';
import CalendarView from '../CalendarView';

interface Task {
  id: string;
  type: string;
  client: string;
  action: string;
  status: 'Pending' | 'Completed';
  outcome?: string;
}

interface ASMData {
  id: string;
  name: string;
  territory: string;
  dsrStatus: 'Pending' | 'Submitted';
  tasksCount: number;
  meetingsThisWeek: number;
  stuckDeals: number;
  tasks: Task[];
}

const TEAM_DATA: ASMData[] = [
  { 
    id: '1', name: 'Rahul Khanna', territory: 'North 1', dsrStatus: 'Submitted', tasksCount: 4, meetingsThisWeek: 8, stuckDeals: 2,
    tasks: [
      { id: 't1', type: 'Call', client: 'PepsiCo', action: 'Budget sign-off', status: 'Completed', outcome: 'Confirmed ₹12L Q4 spend.' },
      { id: 't2', type: 'Meeting', client: 'Jindal Steel', action: 'Lead validation', status: 'Completed', outcome: 'Prospect is hot. Ready for proposal.' },
      { id: 't3', type: 'Call', client: 'Maruti Suzuki', action: 'POE Review', status: 'Pending' },
    ]
  },
  { 
    id: '2', name: 'Anaya Sharma', territory: 'North 2', dsrStatus: 'Pending', tasksCount: 2, meetingsThisWeek: 12, stuckDeals: 5,
    tasks: [
      { id: 't4', type: 'Call', client: 'Netflix India', action: 'Dunki Campaign Prep', status: 'Pending' },
      { id: 't5', type: 'Meeting', client: 'Local Dealership', action: 'Territory Visit', status: 'Completed', outcome: 'Delayed due to logistics.' },
    ]
  },
  { 
    id: '3', name: 'Arjun Kapoor', territory: 'Delhi NCR', dsrStatus: 'Pending', tasksCount: 6, meetingsThisWeek: 15, stuckDeals: 1,
    tasks: [
      { id: 't6', type: 'Meeting', client: 'Titan', action: 'Quarterly review', status: 'Completed', outcome: 'Discussed PVR placement strategy.' },
      { id: 't7', type: 'Call', client: 'Samsung', action: 'Pricing follow-up', status: 'Completed', outcome: 'Disputed 4% yield gap.' },
    ]
  },
];

const ACCOUNT_LISTS = {
  revenue: [
    { name: 'Coca-Cola India', revenue: '₹ 85L', status: 'Active', trend: '+12%' },
    { name: 'Maruti Suzuki', revenue: '₹ 72L', status: 'Active', trend: '+5%' },
    { name: 'Samsung India', revenue: '₹ 68L', status: 'Active', trend: '-2%' },
    { name: 'Nestle India', revenue: '₹ 55L', status: 'Dormant', trend: '0%' },
    { name: 'Titan Company', revenue: '₹ 48L', status: 'Active', trend: '+18%' },
    { name: 'Hindustan Unilever', revenue: '₹ 45L', status: 'Active', trend: '+8%' },
    { name: 'Hyundai Motor', revenue: '₹ 42L', status: 'Active', trend: '+4%' },
    { name: 'Flipkart', revenue: '₹ 38L', status: 'Active', trend: '+15%' },
    { name: 'Amazon Prime', revenue: '₹ 35L', status: 'Active', trend: '-1%' },
    { name: 'Zomato Ltd', revenue: '₹ 32L', status: 'Active', trend: '+22%' },
  ],
  growth: [
    { name: 'HUL', revenue: '₹ 42L', status: 'Active', trend: '+24%' },
    { name: 'Zomato Ltd', revenue: '₹ 38L', status: 'Active', trend: '+18%' },
    { name: 'Tata Motors', revenue: '₹ 35L', status: 'Active', trend: '+15%' },
    { name: 'PepsiCo', revenue: '₹ 31L', status: 'Active', trend: '+12%' },
    { name: 'Netflix India', revenue: '₹ 28L', status: 'Active', trend: '+10%' },
    { name: 'Swiggy', revenue: '₹ 25L', status: 'Active', trend: '+9%' },
    { name: 'Myntra', revenue: '₹ 22L', status: 'Active', trend: '+8%' },
    { name: 'PhonePe', revenue: '₹ 20L', status: 'Active', trend: '+7%' },
    { name: 'Lenskart', revenue: '₹ 18L', status: 'Active', trend: '+6%' },
    { name: 'Nykaa', revenue: '₹ 15L', status: 'Active', trend: '+5%' },
  ],
  degrowth: [
    { name: 'Asian Paints', revenue: '₹ 32L', status: 'Active', trend: '-14%' },
    { name: 'Jindal Steel', revenue: '₹ 28L', status: 'Active', trend: '-10%' },
    { name: 'Toyota Kirloskar', revenue: '₹ 25L', status: 'Active', trend: '-8%' },
    { name: 'HP India', revenue: '₹ 22L', status: 'Active', trend: '-6%' },
    { name: 'Dell India', revenue: '₹ 19L', status: 'Active', trend: '-4%' },
    { name: 'Lenovo', revenue: '₹ 18L', status: 'Active', trend: '-3%' },
    { name: 'Vivo', revenue: '₹ 16L', status: 'Active', trend: '-2%' },
    { name: 'Oppo', revenue: '₹ 15L', status: 'Active', trend: '-1%' },
    { name: 'Realme', revenue: '₹ 14L', status: 'Active', trend: '-1%' },
    { name: 'Xiaomi', revenue: '₹ 12L', status: 'Active', trend: '0%' },
  ],
  dormant: [
    { name: 'Ambuja Cement', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹45L' },
    { name: 'JK Tyre', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹38L' },
    { name: 'Castrol India', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹32L' },
    { name: 'LG Electronics', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹28L' },
    { name: 'Whirlpool', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹22L' },
    { name: 'Voltas', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹20L' },
    { name: 'Blue Star', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹18L' },
    { name: 'Godrej', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹15L' },
    { name: 'Dabur', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹12L' },
    { name: 'Patanjali', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹10L' },
  ]
};

const DIARY_ITEMS = [
  { id: 'd1', text: 'Approve pending expense reports for North 1 team', checked: false },
  { id: 'd2', text: 'Review Q4 strategy deck with Marketing Head', checked: true },
  { id: 'd3', text: 'Call Regional Head of Samsung for renewal', checked: false },
  { id: 'd4', text: 'Finalize venue for Annual Sales Meet', checked: false },
];

// --- Regional Performance filters (Creative Ownership x Offering Type) ---
// Same mock segmentation approach used on the AM Tasks & Activity page's Revenue
// Performance section: each period's achieved/target total is split across 6 fixed-weight
// segments; filtering sums only the matching segments' weight (no selection = "all").
type CreativeOwnership = 'Client Owned' | 'SparQ' | 'Non-SparQ';
type OfferingType = 'FCT' | 'Non-FCT';

const CREATIVE_OWNERSHIP_OPTIONS: CreativeOwnership[] = ['Client Owned', 'SparQ', 'Non-SparQ'];
const OFFERING_TYPE_OPTIONS: OfferingType[] = ['FCT', 'Non-FCT'];

const REVENUE_SEGMENT_WEIGHTS: { co: CreativeOwnership; ot: OfferingType; weight: number }[] = [
  { co: 'Client Owned', ot: 'FCT', weight: 0.3 },
  { co: 'Client Owned', ot: 'Non-FCT', weight: 0.15 },
  { co: 'SparQ', ot: 'FCT', weight: 0.2 },
  { co: 'SparQ', ot: 'Non-FCT', weight: 0.15 },
  { co: 'Non-SparQ', ot: 'FCT', weight: 0.1 },
  { co: 'Non-SparQ', ot: 'Non-FCT', weight: 0.1 },
];

const getRevenueFilterFraction = (
  selectedCO: CreativeOwnership[],
  selectedOT: OfferingType[],
) =>
  REVENUE_SEGMENT_WEIGHTS.filter(
    (s) =>
      (selectedCO.length === 0 || selectedCO.includes(s.co)) &&
      (selectedOT.length === 0 || selectedOT.includes(s.ot)),
  ).reduce((sum, s) => sum + s.weight, 0);

// Formats a lakh-denominated value the way the existing Regional Performance figures read
// (e.g. "₹ 55.0L", "₹ 1.34 Cr").
const formatLakhs = (lakhs: number) => {
  if (lakhs >= 100) return `₹ ${(lakhs / 100).toFixed(2)} Cr`;
  return `₹ ${lakhs.toFixed(1)}L`;
};

// Compact multi-select dropdown — visually matches the existing Territory/AM <select>
// dropdowns on this page, extended to support multiple selections via checkboxes.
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

const RSMTasksPage: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'calendar'>('dashboard');
  const [viewContext, setViewContext] = useState({ level: 'Region', territoryId: 'all', asmId: 'all' });
  const [isForecastDrawerOpen, setIsForecastDrawerOpen] = useState(false);
  // Regional Performance filters — empty selection means "all" for that axis.
  const [creativeOwnershipFilters, setCreativeOwnershipFilters] = useState<CreativeOwnership[]>([]);
  const [offeringTypeFilters, setOfferingTypeFilters] = useState<OfferingType[]>([]);
  const revenueFraction = getRevenueFilterFraction(creativeOwnershipFilters, offeringTypeFilters);
  const [selectedAsmId, setSelectedAsmId] = useState<string | null>(null);
  const [accountSort, setAccountSort] = useState<'revenue' | 'growth' | 'degrowth' | 'dormant'>('revenue');
  const [diaryItems, setDiaryItems] = useState(DIARY_ITEMS);

  const regionName = "North Region";

  const toggleDiaryItem = (id: string) => {
    setDiaryItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  if (view === 'calendar') return <CalendarView onBack={() => setView('dashboard')} />;

  if (selectedAsmId) {
    const selectedAsm = TEAM_DATA.find(asm => asm.id === selectedAsmId);
    if (selectedAsm) {
      return (
        <div className="p-4 max-w-[1400px] mx-auto animate-in slide-in-from-right duration-500">
          <button onClick={() => setSelectedAsmId(null)} className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4 hover:text-indigo-600">
            <ArrowLeft size={14} /> Back to Overview
          </button>
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">
                {selectedAsm.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 uppercase">{selectedAsm.name}</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedAsm.territory} Territory Audit</p>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-xl text-white font-black text-xl shadow-lg ${selectedAsm.dsrStatus === 'Submitted' ? 'bg-emerald-600' : 'bg-amber-500'}`}>
              {selectedAsm.tasks.filter(t => t.status === 'Completed').length}/{selectedAsm.tasksCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h2 className="text-[10px] font-black uppercase tracking-widest">AM Field Logs</h2>
              <Clock size={14} className="text-slate-400" />
            </div>
            <div className="divide-y divide-slate-50">
              {selectedAsm.tasks.map(task => (
                <div key={task.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {task.type === 'Call' ? <Phone size={14} className="text-slate-400" /> : <Users size={14} className="text-slate-400" />}
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase">{task.client}</p>
                        <p className="text-[9px] text-slate-500 font-bold uppercase">{task.action}</p>
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {task.status}
                    </span>
                  </div>
                  {task.outcome && <p className="mt-2 ml-7 text-[11px] text-slate-600 italic border-l-2 border-indigo-100 pl-3">"{task.outcome}"</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="p-4 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Regional Overview</h1>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Regional Command: {regionName}</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setView('calendar')}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase hover:bg-slate-50 shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Calendar size={14} className="text-indigo-600" /> Calendar
          </button>
          <button className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
            Assign Team Task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Main Section Row 1: Performance + DSR */}
        <div className="col-span-12 lg:col-span-9 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm relative overflow-hidden h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Target className="text-indigo-600" size={18} />
                <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Regional Performance</h2>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setViewContext({ level: 'Region', territoryId: 'all', asmId: 'all' })}
                  className={`px-3 py-1 text-[8px] font-black uppercase border rounded-lg transition-all ${viewContext.level === 'Region' ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-400'}`}
                >
                  Region
                </button>
                <select 
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[8px] font-black uppercase outline-none focus:ring-1 focus:ring-indigo-500"
                  value={viewContext.territoryId}
                  onChange={(e) => setViewContext({ ...viewContext, level: 'Territory', territoryId: e.target.value })}
                >
                  <option value="all">Territory</option>
                  <option value="t1">North 1</option>
                  <option value="t2">North 2</option>
                  <option value="t3">Delhi NCR</option>
                </select>
                <select
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[8px] font-black uppercase outline-none focus:ring-1 focus:ring-indigo-500"
                  value={viewContext.asmId}
                  onChange={(e) => setViewContext({ ...viewContext, level: 'ASM', asmId: e.target.value })}
                >
                  <option value="all">AM</option>
                  {TEAM_DATA.map(asm => <option key={asm.id} value={asm.id}>{asm.name}</option>)}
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

            <div className="grid grid-cols-3 gap-6 mb-2">
              {[
                { label: 'MTD REVENUE', achievedLakhs: 55.0, targetLakhs: 50.0, color: 'bg-emerald-500' },
                { label: 'QTD REVENUE', achievedLakhs: 134.0, targetLakhs: 200.0, color: 'bg-blue-500' },
                { label: 'ANNUAL PACE', achievedLakhs: 603.0, targetLakhs: 800.0, color: 'bg-blue-500' },
              ].map((period) => {
                const achieved = period.achievedLakhs * revenueFraction;
                const target = period.targetLakhs * revenueFraction;
                const pct = target > 0 ? Math.round((achieved / target) * 100) : 0;
                return (
                  <PerformanceBar
                    key={period.label}
                    label={period.label}
                    val={formatLakhs(achieved)}
                    target={formatLakhs(target)}
                    pct={pct}
                    color={period.color}
                  />
                );
              })}
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex gap-10">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">AOP (Month)</span>
                  <span className="text-xs font-black text-slate-900 uppercase">₹ 50.0L</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Actual (MTD)</span>
                  <span className="text-xs font-black text-slate-900 uppercase">₹ 55.0L</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Achievement %</span>
                  <span className="text-xs font-black text-emerald-600 uppercase">110% of Target</span>
                </div>
              </div>
              <button className="text-slate-300 hover:text-indigo-600 transition-colors" onClick={() => setIsForecastDrawerOpen(true)}>
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Section: DSR */}
        <div className="col-span-12 lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col h-full">
            <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">DSR</h2>
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">5 / 8 SUBMITTED</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-2">
              <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1">DSRs to review</p>
              {TEAM_DATA.filter(a => a.dsrStatus === 'Pending').map(a => (
                <div key={a.id} className="p-2 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between hover:border-indigo-200 transition-all cursor-pointer group">
                  <span className="text-[10px] font-black text-slate-700 uppercase group-hover:text-indigo-600">{a.name}</span>
                  <ChevronRight size={10} className="text-indigo-600" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Row 2: My Actions | Top Accounts | Funnel */}
        <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Section: My Actions */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col h-[400px]">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert size={16} className="text-indigo-600" />
                <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">My Actions</h2>
              </div>
              <span className="px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-black rounded uppercase">9 Pending</span>
            </div>
            
            <div className="flex-1 p-3 flex flex-col gap-2 overflow-y-auto">
                 {[
                   { label: 'Pricing Approvals Pending', count: 3, icon: <CreditCard size={14} className="text-rose-600" />, bg: 'bg-rose-50/50', border: 'border-rose-100' },
                   { label: 'Campaign Escalations', count: 4, icon: <ShieldAlert size={14} className="text-amber-600" />, bg: 'bg-amber-50/50', border: 'border-amber-100' },
                   { label: 'New Account Approvals', count: 2, icon: <AlertTriangle size={14} className="text-blue-600" />, bg: 'bg-blue-50/50', border: 'border-blue-100' }
                 ].map(action => (
                   <div key={action.label} className={`px-4 py-3 ${action.bg} hover:shadow-md border ${action.border} rounded-xl flex items-center justify-between cursor-pointer group transition-all`}>
                     <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm shrink-0 border border-white group-hover:scale-105 transition-transform">{action.icon}</div>
                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-tight">{action.label}</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-white border border-slate-200 text-indigo-600 text-[10px] font-black rounded shadow-sm shrink-0">{action.count}</span>
                        <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                     </div>
                   </div>
                 ))}
            </div>
          </div>

          {/* Section: Top Accounts */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col h-[400px]">
            <div className="flex flex-col gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Briefcase size={16} className="text-indigo-600" />
                <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Top Accounts</h2>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setAccountSort('revenue')}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[8px] font-black uppercase transition-all ${accountSort === 'revenue' ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-indigo-300'}`}
                >
                  <BarChart3 size={12} /> Revenue
                </button>
                <button 
                  onClick={() => setAccountSort('growth')}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[8px] font-black uppercase transition-all ${accountSort === 'growth' ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-emerald-300'}`}
                >
                  <TrendingUp size={12} /> Growth
                </button>
                <button 
                  onClick={() => setAccountSort('degrowth')}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[8px] font-black uppercase transition-all ${accountSort === 'degrowth' ? 'bg-rose-600 border-rose-600 text-white shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-rose-300'}`}
                >
                  <TrendingDown size={12} /> Degrowth
                </button>
                <button 
                  onClick={() => setAccountSort('dormant')}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[8px] font-black uppercase transition-all ${accountSort === 'dormant' ? 'bg-amber-600 border-amber-600 text-white shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-amber-300'}`}
                >
                  <Clock size={12} /> Dormant
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-1.5 pr-1 overflow-y-auto custom-scrollbar">
              {ACCOUNT_LISTS[accountSort].map((acc, i) => (
                <div key={i} className="p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-50 rounded-xl flex items-center justify-between group cursor-pointer transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-indigo-600 font-black text-[10px]">{acc.name[0]}</div>
                    <div>
                      <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight truncate max-w-[80px]">{acc.name}</p>
                      <span className={`text-[7px] font-black px-1 py-0.2 rounded uppercase ${acc.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>{acc.status}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-tighter">{acc.revenue}</p>
                    <p className={`text-[8px] font-black ${acc.trend.startsWith('+') ? 'text-emerald-600' : acc.trend.startsWith('LY') ? 'text-slate-400' : 'text-rose-500'}`}>{acc.trend}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-2 py-2 text-[8px] font-black text-blue-600 uppercase tracking-widest hover:underline border-t border-slate-100 pt-3">View All (10)</button>
          </div>

          {/* Section: Funnel - Enhanced layout with connectors and larger boxes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col h-[400px]">
            <div className="mb-4">
              <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <BarChart3 size={16} className="text-indigo-600" /> Region Funnel
              </h2>
              <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-1">Proposal to Closure Cycle</p>
            </div>
            <div className="flex-1 flex flex-col py-1 justify-center gap-2">
              {[
                { label: 'Proposal', count: 198, value: '₹ 4.2 Cr', target: '₹ 3.5 Cr', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', conv: '50% Conv' },
                { label: 'Negotiation', count: 98, value: '₹ 1.8 Cr', target: '₹ 1.6 Cr', color: 'bg-violet-50 text-violet-600 border-violet-100', conv: '28% Conv' },
                { label: 'Campaign', count: 27, value: '₹ 55.0L', target: '₹ 50.0L', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', conv: null },
              ].map((stage, i) => (
                <React.Fragment key={stage.label}>
                  <div className="w-full relative h-[80px]">
                    <div className={`w-full h-full ${stage.color} px-5 rounded-2xl border flex items-center justify-between shadow-sm hover:scale-[1.01] transition-all cursor-pointer group`}>
                      <div className="w-[30%]">
                         <span className="text-[10px] font-black uppercase tracking-widest">{stage.label}</span>
                      </div>
                      <div className="w-[30%] text-center">
                         <span className="text-2xl font-black tracking-tight leading-none text-slate-900">{stage.count}</span>
                      </div>
                      <div className="w-[40%] text-right flex flex-col gap-0.5">
                         <span className="text-[13px] font-black tracking-tight leading-none mb-0.5">{stage.value}</span>
                         <div className="flex items-center justify-end gap-1 opacity-60">
                            <p className="text-[7px] font-bold uppercase">vs. Target</p>
                            <p className="text-[9px] font-black uppercase">{stage.target}</p>
                         </div>
                      </div>
                    </div>
                  </div>
                  {i < 2 && (
                    <div className="h-[20px] relative flex flex-col items-center justify-center">
                       {/* Longer connected arrow */}
                       <div className="w-[2px] bg-indigo-100 h-full relative">
                          <ArrowDown size={14} className="text-indigo-200 absolute -bottom-1.5 -left-[6px]" />
                       </div>
                       {/* Centered Conversion Rate */}
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                          <div className="flex items-center gap-1 px-3 py-0.5 bg-white border border-indigo-100 rounded-full shadow-sm">
                             <Zap size={8} className="text-indigo-500 fill-indigo-500" />
                             <span className="text-[8px] font-black text-indigo-600 uppercase whitespace-nowrap">{stage.conv}</span>
                          </div>
                       </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Upcoming Travel & Diary */}
        <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-4">
           {/* Travel Banner (Left 2/3) */}
           <div className="lg:col-span-2 bg-indigo-900 text-white rounded-2xl p-6 shadow-xl flex items-center justify-between overflow-hidden relative min-h-[160px]">
              <div className="absolute -right-4 -top-4 opacity-10">
                 <Plane size={140} />
              </div>
              <div className="flex-1 z-10">
                 <h3 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Plane size={14} /> Upcoming Travel & Reviews (7D)
                 </h3>
                 <div className="flex gap-12">
                    <div className="flex gap-4 cursor-pointer group" onClick={() => setView('calendar')}>
                       <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-white/20 transition-all"><Calendar size={20} /></div>
                       <div>
                          <p className="text-[14px] font-black uppercase leading-tight group-hover:text-blue-300 transition-colors mb-1">North 1 Review</p>
                          <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Chandigarh • Oct 28</p>
                       </div>
                    </div>
                    <div className="flex gap-4 cursor-pointer group" onClick={() => setView('calendar')}>
                       <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-white/20 transition-all"><Users size={20} /></div>
                       <div>
                          <p className="text-[14px] font-black uppercase leading-tight group-hover:text-blue-300 transition-colors mb-1">Samsung Planning</p>
                          <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Delhi • Oct 29</p>
                       </div>
                    </div>
                 </div>
              </div>
              <button 
                onClick={() => setView('calendar')}
                className="px-6 py-3 bg-indigo-700 hover:bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-indigo-600/50 shadow-xl z-10"
              >
                 Manage Regional Travel
              </button>
           </div>

           {/* My Diary (Right 1/3) */}
           <div className="lg:col-span-1 bg-[#fefce8] border-l-4 border-l-[#fcd34d] rounded-r-2xl p-6 shadow-sm relative overflow-hidden flex flex-col min-h-[160px]">
              <div className="flex justify-between items-center mb-4 border-b border-[#fef08a] pb-2">
                 <h3 className="text-[12px] font-black text-amber-900 uppercase tracking-widest flex items-center gap-2">
                    My Diary
                 </h3>
                 <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{diaryItems.filter(i => !i.checked).length} Open</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                 {diaryItems.map(item => (
                    <div key={item.id} className="flex items-start gap-3 group cursor-pointer" onClick={() => toggleDiaryItem(item.id)}>
                       <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${item.checked ? 'bg-amber-400 border-amber-400' : 'bg-white border-amber-300'}`}>
                          {item.checked && <CheckSquare size={10} className="text-white" />}
                       </div>
                       <p className={`text-[11px] font-medium leading-tight transition-all ${item.checked ? 'text-amber-800/50 line-through' : 'text-amber-900 group-hover:text-amber-700'}`}>
                          {item.text}
                       </p>
                    </div>
                 ))}
              </div>
              <button className="mt-3 text-[9px] font-black text-amber-600 uppercase tracking-widest hover:text-amber-800 flex items-center gap-1">
                 <Plus size={10} /> Add Note
              </button>
           </div>
        </div>
      </div>

      {/* Forecast Intelligence Drawer */}
      {isForecastDrawerOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsForecastDrawerOpen(false)} />
           <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                 <div>
                    <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Forecast Intelligence</h2>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Estimated End-of-Month Yield</p>
                 </div>
                 <button onClick={() => setIsForecastDrawerOpen(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                 <div>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Contributing Factors</h3>
                    <div className="space-y-2">
                       <div className="p-3 bg-emerald-50 rounded-2xl flex justify-between items-center border border-emerald-100">
                          <span className="text-[11px] font-black text-emerald-950 uppercase">7 Confirmed Campaigns</span>
                          <span className="text-xs font-black text-emerald-700">₹ 42.5L</span>
                       </div>
                    </div>
                 </div>
                 <div className="p-6 bg-slate-900 text-white rounded-3xl shadow-xl">
                    <p className="text-[9px] font-black text-indigo-400 uppercase mb-2">Assumptions</p>
                    <p className="text-[13px] font-medium leading-relaxed italic opacity-80">
                      Projection assumes 100% activation of Diwali-period signed contracts.
                    </p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const PerformanceBar: React.FC<{ label: string; val: string; target: string; pct: number; color: string }> = ({ label, val, target, pct, color }) => (
  <div className="space-y-1.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
    <div className="flex justify-between items-end mb-1">
       <div>
          <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
          <div className="flex flex-col">
             <span className="text-xs font-black text-slate-900 tracking-tight">{val} Achieved</span>
             <span className="text-[8px] font-black text-slate-400 uppercase">Target: {target}</span>
          </div>
       </div>
       <div className="text-right">
          <p className={`text-sm font-black ${pct > 100 ? 'text-emerald-600' : 'text-blue-600'}`}>{pct}%</p>
          <span className="text-[7px] font-black text-slate-400 uppercase">of Target</span>
       </div>
    </div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
       <div className={`h-full ${color} rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(79,70,229,0.2)]`} style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  </div>
);

export default RSMTasksPage;
