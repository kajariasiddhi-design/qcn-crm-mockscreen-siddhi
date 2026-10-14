
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, Users, TrendingUp, ChevronRight, Clock, Filter, X, 
  ChevronDown, ChevronUp, ArrowUpDown, ArrowUp, ArrowDown, User, Check,
  Download, Plus
} from 'lucide-react';
import RSMAccountDetails from './RSMAccountDetails';

export interface AccountData {
  id: string; 
  name: string; 
  territory: string; 
  asm: string; 
  ltv: number; 
  status: 'Campaign Active' | 'Dormant';
  type: 'National' | 'Regional' | 'New' | 'Old';
  pipelineStage: 'Lead' | 'Meeting' | 'Opportunity' | 'Proposal' | 'Negotiation' | 'Campaign';
  theaterPref: string[];
  tgPref: string[];
  segment: string;
  credit: 'Settled' | 'Due' | 'Overdue';
  seasonality: string;
  lastMetDate: string;
}

const DATA: AccountData[] = [
  { id: '1', name: 'Hindustan Unilever Ltd', territory: 'North 1', asm: 'Rahul K.', ltv: 3250000, status: 'Campaign Active', type: 'National', pipelineStage: 'Campaign', theaterPref: ['Multiplex', 'Premium'], tgPref: ['Youth-heavy', 'Corporate crowd'], segment: 'FMCG', credit: 'Settled', seasonality: 'Peak ongoing', lastMetDate: '2023-10-24' },
  { id: '3', name: 'Titan Company Ltd', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 2400000, status: 'Campaign Active', type: 'National', pipelineStage: 'Campaign', theaterPref: ['Multiplex', 'Normal'], tgPref: ['Women-heavy', 'Traditional crowd'], segment: 'Retail', credit: 'Due', seasonality: 'Peak upcoming', lastMetDate: '2023-10-20' },
  { id: '4', name: 'Jindal Steel', territory: 'North 1', asm: 'Rahul K.', ltv: 850000, status: 'Dormant', type: 'Regional', pipelineStage: 'Meeting', theaterPref: ['Single Screen'], tgPref: ['Corporate crowd'], segment: 'Industrial', credit: 'Overdue', seasonality: 'Off season', lastMetDate: '2023-09-15' },
  { id: '5', name: 'Zomato Ltd', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 1200000, status: 'Campaign Active', type: 'National', pipelineStage: 'Proposal', theaterPref: ['Multiplex'], tgPref: ['Youth-heavy'], segment: 'Tech/Startup', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-11-02' },
  { id: '6', name: 'Tata Motors', territory: 'North 2', asm: 'Anaya S.', ltv: 1800000, status: 'Dormant', type: 'Regional', pipelineStage: 'Lead', theaterPref: ['Normal'], tgPref: ['Traditional crowd'], segment: 'Automotive', credit: 'Due', seasonality: 'Key date upcoming', lastMetDate: '2023-08-12' },
  { id: '7', name: 'Maruti Suzuki', territory: 'North 2', asm: 'Anaya S.', ltv: 4500000, status: 'Campaign Active', type: 'National', pipelineStage: 'Negotiation', theaterPref: ['Multiplex'], tgPref: ['Family', 'Mass'], segment: 'Automotive', credit: 'Settled', seasonality: 'Peak ongoing', lastMetDate: '2023-10-28' },
  { id: '8', name: 'PepsiCo India', territory: 'North 1', asm: 'Rahul K.', ltv: 2900000, status: 'Campaign Active', type: 'National', pipelineStage: 'Campaign', theaterPref: ['Multiplex', 'Youth'], tgPref: ['Youth-heavy'], segment: 'FMCG', credit: 'Settled', seasonality: 'Peak ongoing', lastMetDate: '2023-10-25' },
  { id: '9', name: 'Samsung India', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 5500000, status: 'Campaign Active', type: 'National', pipelineStage: 'Proposal', theaterPref: ['Premium'], tgPref: ['Tech-savvy', 'Premium'], segment: 'Tech', credit: 'Due', seasonality: 'Peak upcoming', lastMetDate: '2023-11-01' },
  { id: '10', name: 'Hero MotoCorp', territory: 'North 2', asm: 'Anaya S.', ltv: 1500000, status: 'Dormant', type: 'Regional', pipelineStage: 'Lead', theaterPref: ['Single Screen', 'Multiplex'], tgPref: ['Mass', 'Youth'], segment: 'Automotive', credit: 'Overdue', seasonality: 'Off season', lastMetDate: '2023-07-15' },
  { id: '11', name: 'Dabur India', territory: 'North 1', asm: 'Rahul K.', ltv: 1100000, status: 'Dormant', type: 'Regional', pipelineStage: 'Meeting', theaterPref: ['Normal'], tgPref: ['Family'], segment: 'FMCG', credit: 'Settled', seasonality: 'Off season', lastMetDate: '2023-09-10' },
  { id: '12', name: 'Havells India', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 950000, status: 'Campaign Active', type: 'Regional', pipelineStage: 'Opportunity', theaterPref: ['Multiplex'], tgPref: ['Home owners'], segment: 'Consumer Durables', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-10-15' },
  { id: '13', name: 'DLF Ltd', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 2200000, status: 'Dormant', type: 'Regional', pipelineStage: 'Lead', theaterPref: ['Premium'], tgPref: ['HNI'], segment: 'Real Estate', credit: 'Settled', seasonality: 'Off season', lastMetDate: '2023-06-20' },
  { id: '14', name: 'Patanjali', territory: 'North 1', asm: 'Rahul K.', ltv: 1750000, status: 'Campaign Active', type: 'National', pipelineStage: 'Negotiation', theaterPref: ['Single Screen'], tgPref: ['Mass'], segment: 'FMCG', credit: 'Due', seasonality: 'Peak ongoing', lastMetDate: '2023-10-22' },
  { id: '15', name: 'LG Electronics', territory: 'North 2', asm: 'Anaya S.', ltv: 3100000, status: 'Campaign Active', type: 'National', pipelineStage: 'Campaign', theaterPref: ['Multiplex'], tgPref: ['Family'], segment: 'Consumer Durables', credit: 'Settled', seasonality: 'Peak ongoing', lastMetDate: '2023-10-30' },
  { id: '16', name: 'Britannia', territory: 'North 1', asm: 'Rahul K.', ltv: 1400000, status: 'Dormant', type: 'National', pipelineStage: 'Lead', theaterPref: ['Normal'], tgPref: ['Kids', 'Family'], segment: 'FMCG', credit: 'Settled', seasonality: 'Off season', lastMetDate: '2023-08-05' },
  { id: '17', name: 'Flipkart', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 4800000, status: 'Campaign Active', type: 'National', pipelineStage: 'Proposal', theaterPref: ['Multiplex'], tgPref: ['Youth', 'Digital'], segment: 'E-commerce', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-11-03' },
  { id: '18', name: 'Asian Paints', territory: 'North 2', asm: 'Anaya S.', ltv: 2600000, status: 'Campaign Active', type: 'National', pipelineStage: 'Negotiation', theaterPref: ['Multiplex'], tgPref: ['Home owners'], segment: 'Home Decor', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-10-29' },
  { id: '19', name: 'Bajaj Auto', territory: 'North 1', asm: 'Rahul K.', ltv: 1900000, status: 'Dormant', type: 'National', pipelineStage: 'Meeting', theaterPref: ['Single Screen'], tgPref: ['Mass', 'Youth'], segment: 'Automotive', credit: 'Due', seasonality: 'Off season', lastMetDate: '2023-09-25' },
  { id: '20', name: 'ICICI Bank', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 3500000, status: 'Campaign Active', type: 'National', pipelineStage: 'Campaign', theaterPref: ['Premium'], tgPref: ['Corporate'], segment: 'BFSI', credit: 'Settled', seasonality: 'Peak ongoing', lastMetDate: '2023-10-27' },
  { id: '21', name: 'Amul', territory: 'North 2', asm: 'Anaya S.', ltv: 2100000, status: 'Dormant', type: 'National', pipelineStage: 'Lead', theaterPref: ['Normal'], tgPref: ['Family'], segment: 'FMCG', credit: 'Settled', seasonality: 'Off season', lastMetDate: '2023-07-20' },
  { id: '22', name: 'TVS Motor', territory: 'North 1', asm: 'Rahul K.', ltv: 1300000, status: 'Campaign Active', type: 'Regional', pipelineStage: 'Opportunity', theaterPref: ['Single Screen'], tgPref: ['Mass'], segment: 'Automotive', credit: 'Due', seasonality: 'Key date upcoming', lastMetDate: '2023-10-18' },
  { id: '23', name: 'Lenskart', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 1600000, status: 'Campaign Active', type: 'Regional', pipelineStage: 'Proposal', theaterPref: ['Multiplex'], tgPref: ['Youth'], segment: 'Retail', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-11-04' },
  { id: '24', name: 'Haldiram', territory: 'North 2', asm: 'Anaya S.', ltv: 900000, status: 'Dormant', type: 'Regional', pipelineStage: 'Meeting', theaterPref: ['Normal'], tgPref: ['Family'], segment: 'FMCG', credit: 'Overdue', seasonality: 'Off season', lastMetDate: '2023-09-05' },
  { id: '25', name: 'PolicyBazaar', territory: 'Delhi NCR', asm: 'Arjun K.', ltv: 2800000, status: 'Campaign Active', type: 'National', pipelineStage: 'Negotiation', theaterPref: ['Multiplex'], tgPref: ['Corporate'], segment: 'Fintech', credit: 'Settled', seasonality: 'Peak upcoming', lastMetDate: '2023-10-31' },
];

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-100">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 px-6 hover:bg-slate-50 transition-colors"
      >
        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{title}</span>
        {isOpen ? <ChevronUp size={14} className="text-slate-300" /> : <ChevronDown size={14} className="text-slate-300" />}
      </button>
      {isOpen && <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-1 duration-200">{children}</div>}
    </div>
  );
};

const FilterBadge: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
      active 
      ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' 
      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
    }`}
  >
    {label}
  </button>
);

const FilterDropdown: React.FC<{ 
  options: string[]; 
  selected: string[]; 
  onToggle: (val: string) => void;
  isOpen: boolean;
  onClose: () => void;
}> = ({ options, selected, onToggle, isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute top-full mt-2 left-0 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2 space-y-1 animate-in zoom-in-95 origin-top">
        {options.map(opt => (
          <button 
            key={opt}
            onClick={() => onToggle(opt)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors ${selected.includes(opt) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <span>{opt}</span>
            {selected.includes(opt) && <Check size={12} />}
          </button>
        ))}
      </div>
    </>
  );
};

// Props interface for RSMAccountsPage to handle external selection
interface RSMAccountsPageProps {
  initialAccountId?: string | null;
  onClearSelection?: () => void;
}

const RSMAccountsPage: React.FC<RSMAccountsPageProps> = ({ initialAccountId, onClearSelection }) => {
  // Use initialAccountId to initialize selection state
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(initialAccountId || null);
  
  // Sync local selection state if initialAccountId prop changes
  useEffect(() => {
    if (initialAccountId) {
      setSelectedAccountId(initialAccountId);
    }
  }, [initialAccountId]);

  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  
  const [sortConfig, setSortConfig] = useState<{ key: keyof AccountData; direction: 'asc' | 'desc' } | null>(null);
  const [tableASMFilters, setTableASMFilters] = useState<string[]>([]);
  const [tableStatusFilters, setTableStatusFilters] = useState<string[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<'asm' | 'status' | null>(null);

  const [globalFilters, setGlobalFilters] = useState({
    type: [] as string[],
    status: [] as string[],
    stage: [] as string[],
    ltv: 0,
    theater: [] as string[],
    tg: [] as string[],
    segment: [] as string[],
    credit: [] as string[],
    ambassadors: [] as string[],
    actors: [] as string[],
    seasonality: [] as string[],
  });

  const uniqueASMs = useMemo(() => Array.from(new Set(DATA.map(a => a.asm))), []);
  const possibleStatuses = ['Campaign Active', 'Dormant'];

  const handleSort = (key: keyof AccountData) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const toggleTableFilter = (filterState: string[], setFilterState: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setFilterState(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const toggleGlobalFilter = (key: keyof typeof globalFilters, value: string) => {
    setGlobalFilters(prev => {
      const current = (prev[key] as string[]);
      const next = current.includes(value) 
        ? current.filter(item => item !== value) 
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const filteredData = useMemo(() => {
    let result = DATA.filter(acc => {
      const matchesTableASM = tableASMFilters.length === 0 || tableASMFilters.includes(acc.asm);
      const matchesTableStatus = tableStatusFilters.length === 0 || tableStatusFilters.includes(acc.status);
      
      const matchesType = globalFilters.type.length === 0 || globalFilters.type.includes(acc.type);
      const matchesStatus = globalFilters.status.length === 0 || globalFilters.status.includes(acc.status);
      const matchesStage = globalFilters.stage.length === 0 || globalFilters.stage.includes(acc.pipelineStage);
      const matchesLTV = acc.ltv >= globalFilters.ltv;
      const matchesSegment = globalFilters.segment.length === 0 || globalFilters.segment.includes(acc.segment);
      const matchesCredit = globalFilters.credit.length === 0 || globalFilters.credit.includes(acc.credit);
      const matchesSeasonality = globalFilters.seasonality.length === 0 || globalFilters.seasonality.includes(acc.seasonality);
      
      return matchesTableASM && matchesTableStatus && matchesType && matchesStatus && matchesStage && matchesLTV && matchesSegment && matchesCredit && matchesSeasonality;
    });

    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [tableASMFilters, tableStatusFilters, globalFilters, sortConfig]);

  if (selectedAccountId) {
    const account = DATA.find(a => a.id === selectedAccountId);
    if (account) {
      // Fix: Ensure onBack clears both local and parent state
      return (
        <RSMAccountDetails 
          account={account as any} 
          onBack={() => {
            setSelectedAccountId(null);
            onClearSelection?.();
          }} 
        />
      );
    }
  }

  const SortIcon = ({ column }: { column: keyof AccountData }) => {
    const isActive = sortConfig?.key === column;
    return (
      <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
        {!isActive ? <ArrowUpDown size={14} /> : sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
      </div>
    );
  };

  return (
    <div className="h-full bg-slate-50 relative flex overflow-hidden">
      <div className={`flex-1 flex flex-col p-8 transition-all duration-300 ${isFilterPaneOpen ? 'mr-80' : ''} overflow-y-auto`}>
        <div className="max-w-[1400px] w-full mx-auto animate-in fade-in duration-500">
          <div className="flex justify-between items-end mb-6 px-1">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Accounts</h1>
              <p className="text-sm text-slate-500 font-medium">Manage your portfolio of cinema advertising clients</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsFilterPaneOpen(!isFilterPaneOpen)}
                className={`px-6 py-3 border rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center gap-2 ${
                  isFilterPaneOpen ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Filter size={14} /> Filters
              </button>
              <button className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2">
                <Download size={14} /> Export
              </button>
              <button className="px-6 py-3 bg-slate-900 text-white border border-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-all flex items-center gap-2">
                <Plus size={14} /> New Account
              </button>
            </div>
          </div>

          <div className="mb-8 px-1 flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-1.5"><Users size={12} /> Total Portfolio: <span className="text-slate-900">{DATA.length}</span></div>
            <div className="flex items-center gap-1.5"><TrendingUp size={12} className="text-emerald-500" /> Campaign Active: <span className="text-slate-900">{DATA.filter(a => a.status === 'Campaign Active').length}</span></div>
            <div className="flex items-center gap-1.5"><Clock size={12} className="text-amber-500" /> Dormant: <span className="text-slate-900">{DATA.filter(a => a.status === 'Dormant').length}</span></div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-6 group cursor-pointer" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Name</span>
                      <SortIcon column="name" />
                    </div>
                  </th>
                  <th className="px-8 py-6 relative">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 group cursor-pointer" onClick={() => handleSort('asm')}>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AM</span>
                        <SortIcon column="asm" />
                      </div>
                      <button 
                        onClick={() => setActiveDropdown(activeDropdown === 'asm' ? null : 'asm')}
                        className={`p-1.5 rounded-lg transition-colors ${tableASMFilters.length > 0 ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-200'}`}
                      >
                        <Filter size={14} />
                      </button>
                    </div>
                    <FilterDropdown 
                      options={uniqueASMs} 
                      selected={tableASMFilters} 
                      onToggle={(val) => toggleTableFilter(tableASMFilters, setTableASMFilters, val)}
                      isOpen={activeDropdown === 'asm'}
                      onClose={() => setActiveDropdown(null)}
                    />
                  </th>
                  <th className="px-8 py-6 relative">
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
                      <button 
                        onClick={() => setActiveDropdown(activeDropdown === 'status' ? null : 'status')}
                        className={`p-1.5 rounded-lg transition-colors ${tableStatusFilters.length > 0 ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-200'}`}
                      >
                        <Filter size={14} />
                      </button>
                    </div>
                    <FilterDropdown 
                      options={possibleStatuses} 
                      selected={tableStatusFilters} 
                      onToggle={(val) => toggleTableFilter(tableStatusFilters, setTableStatusFilters, val)}
                      isOpen={activeDropdown === 'status'}
                      onClose={() => setActiveDropdown(null)}
                    />
                  </th>
                  <th className="px-8 py-6 group cursor-pointer" onClick={() => handleSort('lastMetDate')}>
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Met</span>
                      <SortIcon column="lastMetDate" />
                    </div>
                  </th>
                  <th className="px-8 py-6 group cursor-pointer" onClick={() => handleSort('ltv')}>
                    <div className="flex items-center justify-end gap-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">LTV to Date</span>
                      <SortIcon column="ltv" />
                    </div>
                  </th>
                  <th className="px-8 py-6 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredData.map((acc) => (
                  <tr 
                    key={acc.id} 
                    onClick={() => setSelectedAccountId(acc.id)} 
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      <span className="text-[14px] font-black text-slate-900 uppercase tracking-tight">{acc.name}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-start gap-2">
                        <User size={12} className="text-blue-400 mt-0.5" />
                        <div>
                          <p className="text-[12px] font-bold text-slate-700 uppercase tracking-tight">{acc.asm}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{acc.territory}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`inline-block whitespace-nowrap px-4 py-1.5 text-[9px] font-black rounded-full border uppercase tracking-widest leading-none ${
                        acc.status === 'Campaign Active' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {acc.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                        {new Date(acc.lastMetDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-sm font-black text-slate-900">
                        ₹{(acc.ltv/100000).toFixed(1)}L
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <ChevronRight size={16} className="text-slate-200 group-hover:text-blue-600 transition-all" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Global Filter Pane */}
      <div className={`fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-slate-200 shadow-2xl flex flex-col z-[100] transition-transform duration-300 ${isFilterPaneOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-blue-600" />
            <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-widest">Filters</h2>
          </div>
          <button onClick={() => setIsFilterPaneOpen(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <CollapsibleSection title="Account Type">
            <div className="flex flex-wrap gap-2">
              {['National', 'Regional', 'New', 'Old'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.type.includes(opt)} onClick={() => toggleGlobalFilter('type', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Account Status">
            <div className="flex flex-wrap gap-2">
              {['Campaign Active', 'Dormant'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.status.includes(opt)} onClick={() => toggleGlobalFilter('status', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Pipeline Stage">
            <div className="flex flex-wrap gap-2">
              {['Lead', 'Meeting', 'Opportunity', 'Proposal', 'Negotiation', 'Campaign'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.stage.includes(opt)} onClick={() => toggleGlobalFilter('stage', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="LTV Till Date">
            <div className="space-y-4">
              <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <span>MIN: ₹0</span>
                <span>MAX: 1Cr+</span>
              </div>
              <input 
                type="range" min="0" max="5000000" step="100000" 
                value={globalFilters.ltv} 
                onChange={(e) => setGlobalFilters(prev => ({ ...prev, ltv: parseInt(e.target.value) }))}
                className="w-full h-1 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
              />
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-2">
                <span className="text-slate-400 text-sm font-bold">₹</span>
                <span className="text-slate-900 text-sm font-black tracking-tight">{globalFilters.ltv.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium italic leading-relaxed">Showing accounts with LTV higher than specified value</p>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Theater Preferences">
            <div className="flex flex-wrap gap-2">
              {['Multiplex', 'Single Screen', 'Premium', 'Normal'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.theater.includes(opt)} onClick={() => toggleGlobalFilter('theater', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="TG Preferences">
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input type="text" placeholder="Search TG Preferences..." className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              {['Youth-heavy', 'Corporate crowd', 'Women-heavy', 'Traditional crowd'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.tg.includes(opt)} onClick={() => toggleGlobalFilter('tg', opt)} />
              ))}
            </div>
            <button className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-4 hover:underline">VIEW MORE</button>
          </CollapsibleSection>

          <CollapsibleSection title="Segment">
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input type="text" placeholder="Search Segment..." className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              {['FMCG', 'Industrial', 'Retail', 'Tech/Startup', 'Automotive', 'BFSI'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.segment.includes(opt)} onClick={() => toggleGlobalFilter('segment', opt)} />
              ))}
            </div>
            <button className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-4 hover:underline">VIEW MORE</button>
          </CollapsibleSection>

          <CollapsibleSection title="Credit">
            <div className="flex flex-wrap gap-2">
              {['Settled', 'Due', 'Overdue'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.credit.includes(opt)} onClick={() => toggleGlobalFilter('credit', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Ambassadors">
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input type="text" placeholder="Search Ambassadors..." className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              {['Shah Rukh Khan', 'Virat Kohli', 'Deepika Padukone', 'P.V. Sindhu'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.ambassadors.includes(opt)} onClick={() => toggleGlobalFilter('ambassadors', opt)} />
              ))}
            </div>
            <button className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-4 hover:underline">VIEW MORE</button>
          </CollapsibleSection>

          <CollapsibleSection title="Actors">
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input type="text" placeholder="Search Actors..." className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              {['Ranbir Kapoor', 'Alia Bhatt', 'Ranveer Singh', 'Kiara Advani'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.actors.includes(opt)} onClick={() => toggleGlobalFilter('actors', opt)} />
              ))}
            </div>
            <button className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-4 hover:underline">VIEW MORE</button>
          </CollapsibleSection>

          <CollapsibleSection title="Seasonality, Key Dates">
            <div className="flex flex-wrap gap-2">
              {['Peak ongoing', 'Peak upcoming', 'Off season', 'Key date upcoming'].map(opt => (
                <FilterBadge key={opt} label={opt} active={globalFilters.seasonality.includes(opt)} onClick={() => toggleGlobalFilter('seasonality', opt)} />
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Smart Presets">
            <div className="space-y-2">
              {[
                'Who should I call today', 
                'Follow-ups overdue', 
                'Dormant but high potential', 
                'Clients up for renewal', 
                'Safe to pitch new campaign'
              ].map(p => (
                <button key={p} className="w-full text-left px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-all border-l-4 hover:border-l-blue-600">
                  {p}
                </button>
              ))}
            </div>
          </CollapsibleSection>
        </div>

        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
          <button 
            onClick={() => setGlobalFilters({ type: [], status: [], stage: [], ltv: 0, theater: [], tg: [], segment: [], credit: [], ambassadors: [], actors: [], seasonality: [] })}
            className="w-full py-3 bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default RSMAccountsPage;
