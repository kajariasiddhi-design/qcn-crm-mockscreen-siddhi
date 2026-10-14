import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ChevronRight, 
  ChevronDown, 
  User, 
  Phone,
  Moon,
  Filter as FilterIcon,
  X,
  Download,
  Flame,
  Thermometer,
  Snowflake,
  TrendingUp
} from 'lucide-react';

interface PipelineAccount {
  id: string;
  name: string;
  category: string;
  leadId: string;
  accountType: 'National' | 'Regional';
  lastContacted: string;
  contactName: string;
  contactPhone: string;
  seasonality: string;
  confidence?: number;
}

const DUMMY_ACCOUNTS: PipelineAccount[] = [
  { id: '1', name: 'Titan Company Ltd.', category: 'Retail', leadId: 'LD-102', accountType: 'National', lastContacted: 'Nov 02, 2023', contactName: 'Anand Kumar', contactPhone: '+91 98765 43210', seasonality: 'Peak upcoming', confidence: 85 },
  { id: '2', name: 'Zomato Ltd', category: 'Tech/Startup', leadId: 'LD-442', accountType: 'National', lastContacted: 'Nov 01, 2023', contactName: 'Deepinder G.', contactPhone: '+91 99999 11111', seasonality: 'Off season', confidence: 45 },
  { id: '3', name: 'Maruti Suzuki', category: 'Automotive', leadId: 'LD-882', accountType: 'Regional', lastContacted: 'Oct 28, 2023', contactName: 'R.C. Bhargava', contactPhone: '+91 98110 55667', seasonality: 'Peak ongoing', confidence: 65 },
  { id: '4', name: 'ICICI Bank', category: 'BFSI', leadId: 'LD-331', accountType: 'National', lastContacted: 'Oct 25, 2023', contactName: 'Sandeep Bakhshi', contactPhone: '+91 98100 22334', seasonality: 'Key date upcoming', confidence: 20 },
  { id: '5', name: 'Reliance Retail', category: 'Retail', leadId: 'LD-992', accountType: 'National', lastContacted: 'Oct 24, 2023', contactName: 'Isha Ambani', contactPhone: '+91 99887 76655', seasonality: 'Peak upcoming', confidence: 92 },
  { id: '6', name: 'Nykaa', category: 'Retail', leadId: 'LD-221', accountType: 'Regional', lastContacted: 'Oct 20, 2023', contactName: 'Falguni Nayar', contactPhone: '+91 91234 56789', seasonality: 'Peak ongoing', confidence: 75 },
];

const FilterSection: React.FC<{ 
  title: string; 
  children: React.ReactNode;
  hasSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onViewMore?: () => void;
  defaultOpen?: boolean;
}> = ({ title, children, hasSearch, searchValue, onSearchChange, onViewMore, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left hover:bg-slate-50/50 transition-colors px-4"
      >
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{title}</span>
        {isOpen ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
      </button>
      {isOpen && (
        <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-200">
          {hasSearch && (
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input 
                type="text" 
                placeholder={`Search ${title}...`}
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs focus:outline-none focus:border-blue-400 transition-all"
              />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {children}
          </div>
          {onViewMore && (
            <button 
              onClick={onViewMore}
              className="mt-3 text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline block"
            >
              View more
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const FilterButton: React.FC<{ label: string; active?: boolean; onClick?: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
      active 
      ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const PipelineStageAccounts: React.FC<{ stage: string; onBack: () => void; isNegotiation?: boolean }> = ({ stage, onBack, isNegotiation }) => {
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [segmentSearch, setSegmentSearch] = useState('');
  const [accounts, setAccounts] = useState<PipelineAccount[]>(DUMMY_ACCOUNTS);
  const [filters, setFilters] = useState<Record<string, string[]>>({
    leadStatus: [],
    accountType: [],
    segment: [],
    seasonality: []
  });

  const toggleFilter = (cat: string, val: string) => {
    setFilters(prev => ({
      ...prev,
      [cat]: prev[cat].includes(val) ? prev[cat].filter(v => v !== val) : [...prev[cat], val]
    }));
  };

  const handleConfidenceChange = (id: string, value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return;
    setAccounts(prev => prev.map(acc => 
      acc.id === id ? { ...acc, confidence: Math.max(0, Math.min(100, num)) } : acc
    ));
  };

  const getConfidenceStatus = (confidence: number = 0) => {
    if (confidence > 80) return { label: 'Hot', color: 'bg-rose-50 text-rose-600 border-rose-100', icon: <Flame size={12} className="fill-current" /> };
    if (confidence >= 50) return { label: 'Warm', color: 'bg-amber-50 text-amber-600 border-amber-100', icon: <Thermometer size={12} className="fill-current" /> };
    return { label: 'Cold', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <Snowflake size={12} className="fill-current" /> };
  };

  const segmentOptions = ['FMCG', 'Industrial', 'Retail', 'Tech/Startup', 'Automotive', 'BFSI'];
  const filteredSegmentOptions = useMemo(() => 
    segmentOptions.filter(opt => opt.toLowerCase().includes(segmentSearch.toLowerCase())),
    [segmentSearch]
  );

  const filteredAccounts = useMemo(() => {
    return accounts.filter(acc => {
      const matchesSearch = acc.name.toLowerCase().includes(search.toLowerCase()) || 
                           acc.leadId.toLowerCase().includes(search.toLowerCase());
      
      const status = getConfidenceStatus(acc.confidence);
      const matchesLeadStatus = filters.leadStatus.length === 0 || filters.leadStatus.includes(status.label);
      const matchesAccountType = filters.accountType.length === 0 || filters.accountType.includes(acc.accountType);
      const matchesSegment = filters.segment.length === 0 || filters.segment.includes(acc.category);
      const matchesSeasonality = filters.seasonality.length === 0 || filters.seasonality.includes(acc.seasonality);

      return matchesSearch && matchesLeadStatus && matchesAccountType && matchesSegment && matchesSeasonality;
    });
  }, [accounts, search, filters]);

  return (
    <div className="flex h-screen overflow-hidden relative bg-slate-50">
      <div className={`flex-1 overflow-y-auto p-8 transition-all duration-300 ${isFilterPaneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 mb-8 text-xs font-semibold text-slate-400">
            <button onClick={onBack} className="hover:text-slate-600 transition-colors uppercase tracking-widest">Pipeline</button>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-bold uppercase tracking-widest">Accounts: {stage} Stage</span>
          </div>

          {/* Header */}
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">{stage} Overview</h1>
              <p className="text-sm text-slate-500 font-medium">Managing conversion velocity for all active accounts in {stage.toLowerCase()}.</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
                <Moon size={20} />
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
                <Download size={18} className="text-slate-400" />
                Export Data
              </button>
              <button 
                onClick={() => setIsFilterPaneOpen(!isFilterPaneOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-bold transition-all shadow-sm ${
                  isFilterPaneOpen ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FilterIcon size={18} className={isFilterPaneOpen ? 'text-blue-600' : 'text-slate-400'} />
                Filter View
              </button>
            </div>
          </div>

          {/* Search & Sort */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Client Name or Lead ID" 
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[240px] px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Sort by:</span>
              <select className="text-sm font-black text-slate-700 focus:outline-none bg-transparent flex-1 cursor-pointer">
                <option>Recency (Newest)</option>
                <option>Name (A-Z)</option>
                {isNegotiation && <option>Confidence (High-Low)</option>}
              </select>
            </div>
          </div>

          {/* Accounts List */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
            {filteredAccounts.length > 0 ? filteredAccounts.map((acc, idx) => {
              const status = getConfidenceStatus(acc.confidence);
              return (
                <div key={acc.id} className={`p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors ${idx !== filteredAccounts.length - 1 ? 'border-b border-slate-100' : ''}`}>
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-[1.25rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group">
                      <User size={24} className="group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <h3 className="text-base font-black text-slate-900 tracking-tight">{acc.name}</h3>
                        <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase tracking-widest border ${
                          acc.accountType === 'National' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {acc.accountType}
                        </span>
                      </div>
                      <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                        <span className="font-mono text-slate-500">{acc.leadId}</span>
                        <span className="text-slate-200">•</span>
                        <span className="text-slate-600">{acc.category}</span>
                        <span className="text-slate-200">•</span>
                        <span className="text-blue-600">{acc.seasonality}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-12 shrink-0">
                    {isNegotiation && (
                      <div className="flex items-center gap-8 py-2 px-6 bg-slate-50/50 rounded-2xl border border-slate-100">
                        <div className="flex flex-col items-center">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Status</p>
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-black text-[10px] uppercase tracking-widest transition-colors ${status.color}`}>
                            {status.icon}
                            {status.label}
                          </div>
                        </div>
                        <div className="flex flex-col items-center">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Confidence %</p>
                          <div className="relative group">
                            <input 
                              type="number" 
                              value={acc.confidence}
                              onChange={(e) => handleConfidenceChange(acc.id, e.target.value)}
                              className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-center text-sm font-black text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none"
                            />
                            <span className="absolute right-[-14px] top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">%</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col items-end min-w-[140px]">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Primary Contact</p>
                      <div className="text-xs font-black text-slate-900 mb-0.5">{acc.contactName}</div>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        <Phone size={10} className="text-slate-300" />
                        {acc.contactPhone}
                      </div>
                    </div>

                    <div className="min-w-[100px] text-right">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Last Interaction</p>
                      <p className="text-xs font-black text-slate-700">{acc.lastContacted}</p>
                    </div>
                    
                    <button className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-300 hover:text-blue-600 transition-all">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              );
            }) : (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <Search size={48} className="text-slate-200" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No accounts found matching your filters</p>
              </div>
            )}
          </div>
          
          <div className="mt-12 text-center text-[9px] text-slate-300 font-black tracking-[0.4em] uppercase pb-8">
            © 2024 Qube Cinema Network • Stage Analytics
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-50 transition-transform duration-300 ease-in-out ${isFilterPaneOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsFilterPaneOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
              <X size={16} />
            </button>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Filters</h2>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto pb-8">
          {isNegotiation && (
            <FilterSection title="Opportunity Status" defaultOpen={false}>
              {['Hot', 'Warm', 'Cold'].map(l => (
                <FilterButton 
                  key={l} 
                  label={l} 
                  active={filters.leadStatus.includes(l)} 
                  onClick={() => toggleFilter('leadStatus', l)} 
                />
              ))}
            </FilterSection>
          )}
          <FilterSection title="Account Type">
            {['National', 'Regional'].map(l => (
              <FilterButton key={l} label={l} active={filters.accountType.includes(l)} onClick={() => toggleFilter('accountType', l)} />
            ))}
          </FilterSection>
          <FilterSection 
            title="Segment"
            hasSearch
            searchValue={segmentSearch}
            onSearchChange={setSegmentSearch}
            onViewMore={() => {}}
          >
            {filteredSegmentOptions.map(l => (
              <FilterButton key={l} label={l} active={filters.segment.includes(l)} onClick={() => toggleFilter('segment', l)} />
            ))}
          </FilterSection>
          <FilterSection title="Seasonality">
            {['Peak ongoing', 'Peak upcoming', 'Off season', 'Key date upcoming'].map(l => (
              <FilterButton key={l} label={l} active={filters.seasonality.includes(l)} onClick={() => toggleFilter('seasonality', l)} />
            ))}
          </FilterSection>
        </div>
      </div>
    </div>
  );
};

export default PipelineStageAccounts;