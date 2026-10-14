import React, { useState, useMemo } from 'react';
import { 
  ArrowRight, 
  Filter as FilterIcon, 
  ChevronDown, 
  ChevronUp, 
  ChevronRight,
  X, 
  Zap, 
  Search,
  Activity,
  ArrowLeft,
  User,
  BarChart3,
  Download,
  Flame,
  Snowflake,
  TrendingUp,
  Target,
  Layers,
  Lock,
  MessageSquare,
  Send,
  ArrowDown
} from 'lucide-react';

interface RSMPipelinePageProps {
  onNavigateToAccount?: (accountId: string) => void;
}

interface NegotiationAccount {
  id: string;
  name: string;
  segment: string;
  seasonality: 'peak ongoing' | 'peak upcoming' | 'off season';
  status: 'HOT' | 'WARM' | 'COLD';
  expectedValue: string;
  valNumeric: number;
  expectedStartDate: string;
  lastInteraction: string;
}

const CATEGORIES = ['All Categories', 'FMCG', 'Industrial Goods', 'Retail', 'Jewellery'];
const DATA_CATEGORIES = ['FMCG', 'Industrial Goods', 'Retail', 'Jewellery'];
const ASMS = ['Rahul Khanna', 'Anaya Sharma', 'Arjun Kapoor'];

// Mock data structure to support realistic filtering
const BASE_STATS: Record<string, Record<string, any>> = {
  'Rahul Khanna': {
    'FMCG': { count: [100, 70, 55, 45, 20, 5], val: '₹ 1.2 Cr', tgt: '₹ 1.0 Cr' },
    'Industrial Goods': { count: [50, 35, 30, 25, 10, 3], val: '₹ 0.5 Cr', tgt: '₹ 0.4 Cr' },
    'Retail': { count: [40, 28, 22, 18, 8, 2], val: '₹ 0.4 Cr', tgt: '₹ 0.3 Cr' },
    'Jewellery': { count: [20, 15, 12, 10, 5, 2], val: '₹ 0.2 Cr', tgt: '₹ 0.15 Cr' },
  },
  'Anaya Sharma': {
    'FMCG': { count: [80, 55, 45, 35, 15, 4], val: '₹ 0.8 Cr', tgt: '₹ 0.7 Cr' },
    'Industrial Goods': { count: [30, 20, 15, 12, 5, 1], val: '₹ 0.2 Cr', tgt: '₹ 0.25 Cr' },
    'Retail': { count: [35, 25, 20, 15, 10, 3], val: '₹ 0.3 Cr', tgt: '₹ 0.2 Cr' },
    'Jewellery': { count: [15, 10, 8, 5, 2, 1], val: '₹ 0.1 Cr', tgt: '₹ 0.1 Cr' },
  },
  'Arjun Kapoor': {
    'FMCG': { count: [30, 25, 20, 18, 12, 4], val: '₹ 0.3 Cr', tgt: '₹ 0.3 Cr' },
    'Industrial Goods': { count: [10, 8, 6, 5, 3, 1], val: '₹ 0.1 Cr', tgt: '₹ 0.05 Cr' },
    'Retail': { count: [10, 8, 5, 8, 7, 1], val: '₹ 0.1 Cr', tgt: '₹ 0.05 Cr' },
    'Jewellery': { count: [3, 2, 2, 2, 1, 0], val: '₹ 0.0L', tgt: '₹ 0.0L' },
  }
};

const NEGOTIATION_ACCOUNTS: NegotiationAccount[] = [
  { id: '1', name: 'Titan Company Ltd.', segment: 'Retail', seasonality: 'peak upcoming', status: 'HOT', expectedValue: '₹ 45.0L', valNumeric: 4500000, expectedStartDate: 'Nov 15, 2024', lastInteraction: 'Nov 02, 2023' },
  { id: '2', name: 'Zomato Ltd', segment: 'Tech', seasonality: 'off season', status: 'COLD', expectedValue: '₹ 0.0L', valNumeric: 0, expectedStartDate: 'Dec 01, 2024', lastInteraction: 'Nov 01, 2023' },
  { id: '3', name: 'Maruti Suzuki', segment: 'Automotive', seasonality: 'peak ongoing', status: 'HOT', expectedValue: '₹ 35.0L', valNumeric: 3500000, expectedStartDate: 'Nov 10, 2024', lastInteraction: 'Oct 28, 2023' },
  { id: '4', name: 'ICICI Bank', segment: 'BFSI', seasonality: 'off season', status: 'COLD', expectedValue: '₹ 0.0L', valNumeric: 0, expectedStartDate: 'Dec 20, 2024', lastInteraction: 'Oct 25, 2023' },
  { id: '5', name: 'Hindustan Unilever', segment: 'FMCG', seasonality: 'peak upcoming', status: 'HOT', expectedValue: '₹ 40.0L', valNumeric: 4000000, expectedStartDate: 'Nov 22, 2024', lastInteraction: 'Nov 03, 2023' },
  { id: '6', name: 'PepsiCo India', segment: 'FMCG', seasonality: 'peak ongoing', status: 'HOT', expectedValue: '₹ 30.0L', valNumeric: 3000000, expectedStartDate: 'Nov 12, 2024', lastInteraction: 'Nov 04, 2023' },
  { id: '7', name: 'Asian Paints', segment: 'Retail', seasonality: 'off season', status: 'HOT', expectedValue: '₹ 15.0L', valNumeric: 1500000, expectedStartDate: 'Oct 28, 2024', lastInteraction: 'Oct 30, 2023' },
  { id: '8', name: 'Reliance Retail', segment: 'Retail', seasonality: 'peak upcoming', status: 'HOT', expectedValue: '₹ 15.0L', valNumeric: 1500000, expectedStartDate: 'Nov 12, 2024', lastInteraction: 'Nov 05, 2023' },
  { id: '9', name: 'Dummy Client A', segment: 'Industrial Goods', seasonality: 'off season', status: 'WARM', expectedValue: '₹ 0.0L', valNumeric: 0, expectedStartDate: 'Dec 15, 2024', lastInteraction: 'Nov 02, 2023' },
  { id: '10', name: 'Dummy Client B', segment: 'FMCG', seasonality: 'peak ongoing', status: 'WARM', expectedValue: '₹ 0.0L', valNumeric: 0, expectedStartDate: 'Dec 20, 2024', lastInteraction: 'Oct 28, 2023' },
];

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 px-6 text-left hover:bg-slate-50/50 transition-colors"
      >
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</span>
        {isOpen ? <ChevronUp size={14} className="text-slate-300" /> : <ChevronDown size={14} className="text-slate-300" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-6 animate-in slide-in-from-top-1 duration-200">
          {children}
        </div>
      )}
    </div>
  );
};

const RSMPipelinePage: React.FC<RSMPipelinePageProps> = ({ onNavigateToAccount }) => {
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  // Benchmarks on by default
  const [activeBenchmarks, setActiveBenchmarks] = useState<string[]>(['ly', 'nat']);
  const [timePeriod, setTimePeriod] = useState<'MTD' | 'QTD' | 'YTD'>('QTD');
  
  // Pipeline Dashboard Filter States
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [asmFilter, setAsmFilter] = useState('All AMs');
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  
  // New Sidebar Filter States
  const [selectedCreatives, setSelectedCreatives] = useState<string[]>([]);
  const [selectedOfferings, setSelectedOfferings] = useState<string[]>([]);
  
  // Negotiation View Filter States
  const [isNegFilterOpen, setIsNegFilterOpen] = useState(false);
  const [negMinVal, setNegMinVal] = useState(0);
  const [negStatusFilters, setNegStatusFilters] = useState<string[]>([]);
  const [negSegmentFilters, setNegSegmentFilters] = useState<string[]>([]);
  const [negExpectedStart, setNegExpectedStart] = useState<'This Month' | 'Any Time'>('Any Time');

  const filteredStats = useMemo(() => {
    let lead = 0, meet = 0, opp = 0, prop = 0, neg = 0, camp = 0;
    let totalVal = 0, totalTgt = 0;
    const scale = timePeriod === 'MTD' ? 1 : timePeriod === 'QTD' ? 3.5 : 12;

    ASMS.forEach(asm => {
      if (asmFilter !== 'All AMs' && asmFilter !== asm) return;
      DATA_CATEGORIES.forEach(cat => {
        if (categoryFilter !== 'All Categories' && categoryFilter !== cat) return;
        const s = BASE_STATS[asm][cat];
        if (!s) return;
        
        lead += Math.round(s.count[0] * scale);
        meet += Math.round(s.count[1] * scale);
        opp += Math.round(s.count[2] * scale);
        prop += Math.round(s.count[3] * scale);
        neg += Math.round(s.count[4] * scale);
        camp += Math.round(s.count[5] * scale);
        
        const parseMoney = (m: string) => {
          if (m.includes('Cr')) return parseFloat(m.replace('₹ ', '').replace(' Cr', '')) * 100;
          if (m.includes('L')) return parseFloat(m.replace('₹ ', '').replace('L', ''));
          return 0;
        };
        totalVal += parseMoney(s.val) * scale;
        totalTgt += parseMoney(s.tgt) * scale;
      });
    });

    const formatMoney = (v: number) => {
      if (v >= 100) return `₹ ${(v/100).toFixed(1)} Cr`;
      return `₹ ${v.toFixed(1)}L`;
    };

    let finalVal = formatMoney(totalVal * 0.12);
    let finalTgt = formatMoney(totalTgt * 0.11);
    if (timePeriod === 'QTD') { finalVal = '₹ 1.3 Cr'; finalTgt = '₹ 2.0 Cr'; }
    else if (timePeriod === 'YTD') { finalVal = '₹ 6.0 Cr'; finalTgt = '₹ 8.0 Cr'; }

    // Adex sits before Prospect in the funnel — raw market/ad-intelligence signals, not yet
    // qualified leads. Scaled off the lead count at roughly the same ratio as the AM pipeline.
    const adex = Math.round(lead * 2.83);

    return [
      { id: 'adex', label: 'ADEX', count: adex, ly: Math.round(adex * 0.95), nat: Math.round(adex * 0.98) },
      { id: 'prospect', label: 'PROSPECT', count: lead, ly: Math.round(lead * 0.95), nat: Math.round(lead * 0.98) },
      { id: 'opportunity', label: 'OPPORTUNITY', count: opp, ly: Math.round(opp * 0.92), nat: Math.round(opp * 0.97) },
      { id: 'proposal', label: 'PROPOSAL', count: prop, value: formatMoney(totalVal), targetValue: formatMoney(totalTgt), ly: Math.round(prop * 0.93), nat: Math.round(prop * 0.95) },
      { id: 'negotiation', label: 'NEGOTIATION', count: neg, value: formatMoney(totalVal * 0.42), targetValue: formatMoney(totalTgt * 0.4), ly: Math.round(neg * 0.91), nat: Math.round(neg * 1.05) },
      { id: 'campaign', label: 'CAMPAIGN', count: camp, value: finalVal, targetValue: finalTgt, ly: Math.round(camp * 0.9), nat: Math.round(camp * 1.1) },
    ];
  }, [categoryFilter, asmFilter, timePeriod]);

  const sortedAndFilteredNegotiationAccounts = useMemo(() => {
    let result = NEGOTIATION_ACCOUNTS.filter(acc => {
      // Status Filter
      if (negStatusFilters.length > 0 && !negStatusFilters.includes(acc.status.charAt(0) + acc.status.slice(1).toLowerCase())) return false;
      
      // Segment Filter
      if (negSegmentFilters.length > 0 && !negSegmentFilters.includes(acc.segment)) return false;
      
      // Expected Value Range
      if (acc.valNumeric < negMinVal) return false;
      
      // Expected Start Filter
      if (negExpectedStart === 'This Month') {
        const date = new Date(acc.expectedStartDate);
        const now = new Date('Oct 20, 2024'); // Mock "now" context based on instructions
        if (date.getMonth() !== now.getMonth() || date.getFullYear() !== now.getFullYear()) return false;
      }
      
      return true;
    });

    // Sorting by Expected Start Date
    result.sort((a, b) => new Date(a.expectedStartDate).getTime() - new Date(b.expectedStartDate).getTime());

    return result;
  }, [negStatusFilters, negSegmentFilters, negMinVal, negExpectedStart]);

  const showLY = activeBenchmarks.includes('ly');
  const showNat = activeBenchmarks.includes('nat');

  const handleBenchmarkToggle = (id: string) => {
    setActiveBenchmarks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getBenchmarkDelta = (current: number, bench: number, prefix: string) => {
    const delta = current - bench;
    const color = delta >= 0 ? 'text-emerald-500' : 'text-rose-500';
    return (
      <div className="flex items-center gap-1">
        <span className="text-[7px] font-black text-slate-400 uppercase">{prefix}:</span>
        <span className={`text-[7px] font-bold ${color}`}>{delta >= 0 ? '+' : ''}{delta}</span>
      </div>
    );
  };

  const getConvRate = (idx: number) => {
    if (idx === 0) return 0;
    const prev = filteredStats[idx-1].count;
    if (prev === 0) return 0;
    return Math.round((filteredStats[idx].count / prev) * 100);
  };

  const getConvBenchmark = (idx: number, type: 'ly' | 'nat') => {
    if (idx === 0) return null;
    const currentRate = getConvRate(idx);
    const prevBench = type === 'ly' ? filteredStats[idx-1].ly : filteredStats[idx-1].nat;
    const currBench = type === 'ly' ? filteredStats[idx].ly : filteredStats[idx].nat;
    if (prevBench === 0) return null;
    const benchRate = Math.round((currBench / prevBench) * 100);
    const delta = currentRate - benchRate;
    const color = delta >= 0 ? 'text-emerald-500' : 'text-rose-500';
    return (
      <span className={`text-[7px] font-bold ${color} block`}>
        {type.toUpperCase()}: {delta >= 0 ? '+' : ''}{delta}%
      </span>
    );
  };

  if (selectedStageId === 'negotiation') {
    return (
      <div className="h-screen bg-white flex flex-col overflow-hidden animate-in slide-in-from-right duration-500 relative">
        <header className="px-10 py-8 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => setSelectedStageId(null)} className="p-2.5 bg-slate-50 rounded-full hover:bg-slate-100 transition-all text-slate-400 shadow-sm">
                <ArrowLeft size={18} />
              </button>
              <div>
                 <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Negotiation Accounts</h1>
                 <p className="text-slate-500 font-medium text-xs">Managing conversion velocity for accounts in negotiation stage</p>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-center">
                 <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-0.5">Pipeline Value</p>
                 <p className="text-sm font-black text-indigo-900">Total Expected Value: 1.8 Cr.</p>
              </div>
              <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                <Download size={14} /> Export
              </button>
              <button 
                onClick={() => setIsNegFilterOpen(true)}
                className={`flex items-center gap-2 px-5 py-2.5 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${isNegFilterOpen ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
              >
                <FilterIcon size={14} /> Filter
              </button>
           </div>
        </header>

        <div className="px-10 mb-6">
           <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input 
                    type="text" 
                    placeholder="Search by Client Name or Lead ID" 
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                 />
              </div>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto px-10 pb-10">
           <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="border-b border-slate-100 bg-slate-50/50">
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest w-12"></th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Client Name</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Seasonality</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Expected Value</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Expected Start</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Last Activity</th>
                      <th className="px-6 py-4 w-10"></th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {sortedAndFilteredNegotiationAccounts.map((acc) => (
                      <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer" onClick={() => onNavigateToAccount?.(acc.id)}>
                         <td className="px-6 py-5">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                               <User size={20} />
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div>
                               <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight leading-tight">{acc.name}</h4>
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">LD-{Math.floor(Math.random()*900)+100}</span>
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="flex justify-center">
                               <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border uppercase font-black text-[8px] tracking-widest ${
                                  acc.status === 'HOT' ? 'bg-rose-50 border-rose-100 text-rose-600' :
                                  acc.status === 'WARM' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                  'bg-blue-50 border-blue-100 text-blue-600'
                               }`}>
                                  {acc.status === 'HOT' ? <Flame size={10} fill="currentColor" /> : acc.status === 'WARM' ? <Activity size={10} /> : <Snowflake size={10} />}
                                  {acc.status}
                               </div>
                            </div>
                         </td>
                         <td className="px-6 py-5 text-center">
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md border tracking-widest ${
                               acc.seasonality === 'peak ongoing' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                               acc.seasonality === 'peak upcoming' ? 'bg-blue-50 border-blue-100 text-blue-600' :
                               'bg-slate-100 border-slate-200 text-slate-500'
                            }`}>
                               {acc.seasonality}
                            </span>
                         </td>
                         <td className="px-6 py-5 text-right">
                            <span className={`text-base font-black ${acc.valNumeric === 0 ? 'text-slate-300' : 'text-slate-900'}`}>{acc.expectedValue}</span>
                         </td>
                         <td className="px-6 py-5 text-center">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{acc.expectedStartDate}</span>
                         </td>
                         <td className="px-6 py-5">
                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{acc.lastInteraction}</span>
                         </td>
                         <td className="px-6 py-5 text-right">
                            <ChevronRight size={14} className="text-slate-200 group-hover:text-blue-500 transition-all group-hover:translate-x-1" />
                         </td>
                      </tr>
                   ))}
                   {sortedAndFilteredNegotiationAccounts.length === 0 && (
                     <tr>
                       <td colSpan={8} className="px-6 py-20 text-center">
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">No accounts match selected filters</p>
                       </td>
                     </tr>
                   )}
                </tbody>
              </table>
           </div>
        </div>

        {/* Negotiation Filter Side Pane */}
        <div className={`fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-slate-200 shadow-2xl flex flex-col z-[100] transition-transform duration-300 ${isNegFilterOpen ? 'translate-x-0' : 'translate-x-full'}`}>
           <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                 <FilterIcon size={16} className="text-indigo-600" />
                 <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">FILTERS</h2>
              </div>
              <button onClick={() => setIsNegFilterOpen(false)} className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 transition-colors"><X size={20} /></button>
           </div>
           
           <div className="flex-1 overflow-y-auto">
              <CollapsibleSection title="EXPECTED START">
                 <div className="flex bg-slate-100 p-1 rounded-xl">
                    {['This Month', 'Any Time'].map(opt => (
                       <button 
                         key={opt}
                         onClick={() => setNegExpectedStart(opt as any)}
                         className={`flex-1 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${negExpectedStart === opt ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-50/50'}`}
                       >
                         {opt}
                       </button>
                    ))}
                 </div>
              </CollapsibleSection>

              <CollapsibleSection title="OPPORTUNITY STATUS">
                 <div className="flex flex-wrap gap-2">
                    {['Hot', 'Warm', 'Cold'].map(s => (
                       <button 
                         key={s} 
                         onClick={() => setNegStatusFilters(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                         className={`px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${negStatusFilters.includes(s) ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                       >
                         {s}
                       </button>
                    ))}
                 </div>
              </CollapsibleSection>

              <CollapsibleSection title="SEGMENT">
                 <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                       {['FMCG', 'Industrial Goods', 'Retail', 'Tech', 'Automotive', 'BFSI', 'Jewellery'].map(seg => (
                          <button 
                            key={seg} 
                            onClick={() => setNegSegmentFilters(prev => prev.includes(seg) ? prev.filter(x => x !== seg) : [...prev, seg])}
                            className={`px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${negSegmentFilters.includes(seg) ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                          >
                            {seg}
                          </button>
                       ))}
                    </div>
                 </div>
              </CollapsibleSection>

              <CollapsibleSection title="EXPECTED VALUE" defaultOpen={true}>
                 <div className="space-y-4">
                    <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       <span>₹ 0</span>
                       <span>₹ 1 Cr+</span>
                    </div>
                    <input 
                       type="range" min="0" max="10000000" step="500000" 
                       value={negMinVal} 
                       onChange={(e) => setNegMinVal(parseInt(e.target.value))}
                       className="w-full h-1 bg-slate-100 rounded-full appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex items-center gap-3">
                       <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-2">
                          <span className="text-slate-400 text-xs font-bold">₹</span>
                          <input 
                             type="number" 
                             value={negMinVal}
                             onChange={(e) => setNegMinVal(parseInt(e.target.value) || 0)}
                             className="bg-transparent text-sm font-black w-full outline-none"
                          />
                       </div>
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold italic leading-relaxed uppercase tracking-tight">minimum value of quotation generated</p>
                 </div>
              </CollapsibleSection>
           </div>

           <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <button 
                onClick={() => {
                  setNegStatusFilters([]);
                  setNegSegmentFilters([]);
                  setNegMinVal(0);
                  setNegExpectedStart('Any Time');
                }}
                className="w-full py-4 bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest mb-3 hover:bg-slate-300 transition-all"
              >
                Reset All
              </button>
              <button onClick={() => setIsNegFilterOpen(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all">Close Controls</button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#f8fafc] flex flex-col overflow-hidden relative">
      <div className={`flex-1 overflow-y-auto p-10 transition-all duration-300 ${isFilterPaneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">
          
          <div className="flex justify-between items-start mb-10">
            <div>
              <h1 className="text-4xl font-black text-[#1e293b] tracking-tight mb-1 uppercase">Pipeline</h1>
              <p className="text-base text-slate-500 font-medium">Regional sales conversion and velocity monitoring console.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative group">
                <select 
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="appearance-none bg-white border border-slate-300 rounded-2xl px-6 py-2.5 pr-10 text-[10px] font-black uppercase tracking-widest shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all cursor-pointer"
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              
              <div className="relative group">
                <select 
                  value={asmFilter}
                  onChange={(e) => setAsmFilter(e.target.value)}
                  className="appearance-none bg-white border border-slate-300 rounded-2xl px-6 py-2.5 pr-10 text-[10px] font-black uppercase tracking-widest shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all cursor-pointer"
                >
                  <option>All AMs</option>
                  {ASMS.map(a => <option key={a}>{a}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <button 
                onClick={() => setIsFilterPaneOpen(!isFilterPaneOpen)}
                className={`flex items-center gap-2 px-5 py-2.5 border rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
                  isFilterPaneOpen ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FilterIcon size={14} /> Filters & Benchmarks
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm mb-10 relative">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                <span className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] bg-indigo-50 border border-indigo-100 px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap">
                   Existing Accounts: 35
                </span>
            </div>

            <div className="flex items-center gap-2 mb-10">
              <BarChart3 className="text-blue-600" size={18} />
              <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Funnel • {timePeriod}</h3>
            </div>

            <div className="flex items-stretch justify-between w-full relative mb-4">
              {filteredStats.map((stage, idx) => (
                <React.Fragment key={stage.id}>
                  <div className="flex flex-col items-center flex-1 relative px-1">
                    <button
                      onClick={() => setSelectedStageId(stage.id)}
                      className={`w-full h-36 rounded-[1.5rem] border-2 transition-all flex flex-col items-center justify-between py-5 group/tile hover:scale-[1.01] active:scale-[0.98] ${
                        stage.id === 'adex' ? 'bg-indigo-900 border-indigo-900 hover:bg-indigo-800' :
                        stage.id === 'negotiation' ? 'bg-amber-50 border-amber-300' :
                        stage.id === 'campaign' ? 'bg-emerald-50 border-emerald-300' :
                        'bg-white border-slate-300 hover:border-blue-400'
                    }`}>
                      <p className={`text-[8px] font-black uppercase tracking-[0.15em] text-center transition-colors h-4 flex items-center ${stage.id === 'adex' ? 'text-indigo-300' : 'text-slate-400 group-hover/tile:text-blue-500'}`}>{stage.label}</p>

                      <div className="text-center flex-1 flex flex-col justify-center">
                         <span className={`text-xl font-black tracking-tighter leading-none ${stage.id === 'adex' ? 'text-white' : 'text-[#0f172a]'}`}>{stage.count}</span>
                         {(showLY || showNat) && (
                           <div className="mt-2 space-y-0.5">
                              {showLY && getBenchmarkDelta(stage.count, stage.ly, 'LY')}
                              {showNat && getBenchmarkDelta(stage.count, stage.nat, 'Nat')}
                           </div>
                         )}
                      </div>
                    </button>
                    
                    <div className="mt-3 text-center min-h-[40px]">
                      {(stage.value) && (
                        <div className="animate-in fade-in duration-300">
                          <p className="text-[11px] font-black text-slate-900 leading-none mb-1">{stage.value}</p>
                          <div className="flex items-center justify-center gap-1 opacity-60">
                             <p className="text-[7px] font-bold uppercase whitespace-nowrap">vs. Target</p>
                             <p className="text-[8px] font-black uppercase whitespace-nowrap">{stage.targetValue}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {idx < filteredStats.length - 1 && (
                    <div className="flex flex-col items-center justify-center shrink-0 w-12 pb-10">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-black text-blue-600">{getConvRate(idx+1)}%</span>
                        <div className="w-8 h-[2px] bg-slate-400 relative">
                           <ArrowRight size={14} className="text-slate-400 absolute -right-1 -top-[6px]" />
                        </div>
                        <div className="mt-1 flex flex-col items-center">
                           {showLY && getConvBenchmark(idx+1, 'ly')}
                           {showNat && getConvBenchmark(idx+1, 'nat')}
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Revenue Projections Section */}
          <div className="mb-10 bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity size={16} className="text-indigo-600" /> This Month's Revenue Projections
              </h2>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all">
                  <MessageSquare size={12} className="text-indigo-500" /> Request Clarification
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
                  <Send size={12} /> Submit to Leadership
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm flex flex-col">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Contracted</p>
                <p className="text-2xl font-black text-slate-900 mb-1">55.0 L</p>
                <div className="flex items-center gap-1.5 opacity-60">
                   <p className="text-[7px] font-bold uppercase">vs Target</p>
                   <p className="text-[9px] font-black uppercase">50.0 L</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm flex flex-col">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Expected</p>
                <p className="text-2xl font-black text-slate-900 mb-1">15.0 L</p>
                <p className="text-[7px] font-bold uppercase text-indigo-500">From Oct Hot Leads</p>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border-2 border-indigo-200 shadow-sm flex flex-col relative group">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Commitment (AMs)</p>
                <p className="text-2xl font-black text-slate-900 mb-4">10.0 L</p>
                <button className="mt-auto py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-1.5">
                  <Lock size={10} /> Lock Value
                </button>
              </div>

              <div className="bg-indigo-900 p-6 rounded-[2rem] shadow-xl flex flex-col text-white">
                <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-3">Projected</p>
                <p className="text-3xl font-black mb-1">65.0 L</p>
                <p className="text-[7px] font-bold uppercase text-indigo-400">Contracted + Commitment</p>
              </div>
            </div>
          </div>

          {/* Performance Spotlight Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col relative group hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                  <TrendingUp size={18} />
                </div>
                <div className="space-y-1 mb-2">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Best Conversion (Opp &rarr; Prop)</p>
                  <p className="text-11px font-black text-slate-900 uppercase tracking-tight leading-tight">
                    Top Performer: <span className="text-emerald-600">Rahul Khanna</span>
                  </p>
                </div>
                <div className="flex items-baseline gap-2 mt-auto">
                  <span className="text-3xl font-black text-slate-900 leading-none">88%</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">vs 83% Avg</span>
                </div>
                <ChevronRight size={10} className="absolute bottom-6 right-6 text-slate-200 group-hover:text-blue-500" />
             </div>

             <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col relative group hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                  <Zap size={18} />
                </div>
                <div className="space-y-1 mb-2">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Fastest Velocity (Prop &rarr; Neg)</p>
                  <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-tight">
                    Speed Leader: <span className="text-blue-600">Anaya Sharma</span>
                  </p>
                </div>
                <div className="flex items-baseline gap-2 mt-auto">
                  <span className="text-3xl font-black text-slate-900 leading-none">8 Days</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">vs 14 Days Avg</span>
                </div>
                <ChevronRight size={10} className="absolute bottom-6 right-6 text-slate-200 group-hover:text-blue-500" />
             </div>

             <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col relative group hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-500 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                  <Target size={18} />
                </div>
                <div className="space-y-1 mb-2">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Highest Deal Value</p>
                  <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-tight">
                    Value Hunter: <span className="text-violet-600">Arjun Kapoor</span>
                  </p>
                </div>
                <div className="flex items-baseline gap-2 mt-auto">
                  <span className="text-3xl font-black text-slate-900 leading-none">₹ 18.5L</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">Avg Ticket</span>
                </div>
                <ChevronRight size={10} className="absolute bottom-6 right-6 text-slate-200 group-hover:text-blue-500" />
             </div>

             <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col relative group hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                  <Layers size={18} />
                </div>
                <div className="space-y-1 mb-2">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Best Closing Rate</p>
                  <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-tight">
                    Closer: <span className="text-amber-600">Rahul Khanna</span>
                  </p>
                </div>
                <div className="flex items-baseline gap-2 mt-auto">
                  <span className="text-3xl font-black text-slate-900 leading-none">42%</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">Neg to Won</span>
                </div>
                <ChevronRight size={10} className="absolute bottom-6 right-6 text-slate-200 group-hover:text-blue-500" />
             </div>
          </div>
        </div>
      </div>

      {/* Filters & Benchmarks Sidebar */}
      <div className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-[60] transition-transform duration-300 shadow-2xl ${isFilterPaneOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsFilterPaneOpen(false)} className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 transition-colors"><X size={20} /></button>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Filters & Benchmarks</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <CollapsibleSection title="Time Period">
            <div className="flex flex-wrap gap-2">
              {['MTD', 'QTD', 'YTD'].map(opt => (
                <button 
                  key={opt} 
                  onClick={() => setTimePeriod(opt as any)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${
                    timePeriod === opt 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </CollapsibleSection>

          {/* New Creatives Filter Section */}
          <CollapsibleSection title="Creatives">
            <div className="flex flex-wrap gap-2">
              {['SPARQ', 'Non-SPARQ'].map(opt => (
                <button 
                  key={opt} 
                  onClick={() => setSelectedCreatives(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt])}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${
                    selectedCreatives.includes(opt) 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </CollapsibleSection>

          {/* New Offering Type Filter Section */}
          <CollapsibleSection title="Offering Type">
            <div className="flex flex-wrap gap-2">
              {['FCT', 'Non-FCT'].map(opt => (
                <button 
                  key={opt} 
                  onClick={() => setSelectedOfferings(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt])}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${
                    selectedOfferings.includes(opt) 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Benchmarks">
            <div className="space-y-3">
               <button 
                onClick={() => handleBenchmarkToggle('ly')}
                className={`flex items-center justify-between w-full px-5 py-4 rounded-2xl border text-[11px] font-black uppercase tracking-widest transition-all ${
                  showLY ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-600'
                }`}
               >
                 <span>vs. Last Year</span>
                 {showLY && <Zap size={14} fill="currentColor" />}
               </button>
               <button 
                onClick={() => handleBenchmarkToggle('nat')}
                className={`flex items-center justify-between w-full px-5 py-4 rounded-2xl border text-[11px] font-black uppercase tracking-widest transition-all ${
                  showNat ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-600'
                }`}
               >
                 <span>vs. National Avg</span>
                 {showNat && <Zap size={14} fill="currentColor" />}
               </button>
            </div>
          </CollapsibleSection>
        </div>
      </div>
    </div>
  );
};

export default RSMPipelinePage;