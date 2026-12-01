
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Download, 
  Plus, 
  ChevronDown, 
  ChevronRight, 
  MapPin, 
  User, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Moon,
  Filter as FilterIcon,
  X
} from 'lucide-react';
import AccountDetails from './AccountDetails';
import AddProspectPage, { ProspectFormData } from './AddProspectPage';
import AccountSignalLabels from './AccountSignalLabels';

interface Account {
  id: string;
  name: string;
  category: string;
  clientId: string;
  status: 'Campaign Active' | 'Dormant' | 'Prospect';
  location: string;
  contact: string;
  lastMet: string;
  ltv: number;
  alert?: {
    type: 'warning' | 'success' | 'danger';
    message: string;
  };
}

const ACCOUNTS_DATA: Account[] = [
  { id: '1', name: 'Hindustan Unilever Ltd', category: 'FMCG', clientId: 'CL-48291', status: 'Campaign Active', location: 'Delhi', contact: 'Rajiv Mehta', lastMet: 'Oct 24, 2023', ltv: 3250000, alert: { type: 'warning', message: 'Proposal pending review' } },
  { id: '2', name: 'Tata Motors', category: 'AUTOMOTIVE', clientId: 'LD-88321', status: 'Dormant', location: 'Gurgaon', contact: 'Sneha Gupta', lastMet: 'Aug 12, 2023', ltv: 1800000 },
  { id: '3', name: 'Titan Company Ltd', category: 'RETAIL', clientId: 'CL-18293', status: 'Campaign Active', location: 'Delhi', contact: 'Anand Kumar', lastMet: 'Oct 20, 2023', ltv: 2400000, alert: { type: 'success', message: 'Festive campaign live' } },
  { id: '4', name: 'Jindal Steel & Power', category: 'INDUSTRIAL', clientId: 'CL-55821', status: 'Dormant', location: 'Delhi', contact: 'Vikram Rathore', lastMet: 'Sep 05, 2023', ltv: 850000, alert: { type: 'danger', message: 'Payment Overdue (45 days)' } },
  { id: '5', name: 'Zomato Ltd', category: 'TECH/STARTUP', clientId: 'CL-77182', status: 'Campaign Active', location: 'Gurgaon', contact: 'Deepinder G.', lastMet: 'Oct 27, 2023', ltv: 1200000 },
  { id: '6', name: 'Reliance Retail', category: 'RETAIL', clientId: 'CL-99210', status: 'Campaign Active', location: 'Mumbai', contact: 'Isha Ambani', lastMet: 'Nov 02, 2023', ltv: 3800000, alert: { type: 'success', message: 'Safe to pitch new campaign' } },
  { id: '7', name: 'Maruti Suzuki', category: 'AUTOMOTIVE', clientId: 'CL-44321', status: 'Dormant', location: 'Gurgaon', contact: 'R.C. Bhargava', lastMet: 'Jul 15, 2023', ltv: 2900000 },
  { id: '8', name: 'Nykaa', category: 'RETAIL', clientId: 'CL-22109', status: 'Campaign Active', location: 'Mumbai', contact: 'Falguni Nayar', lastMet: 'Oct 30, 2023', ltv: 1500000, alert: { type: 'success', message: 'Festive campaign live' } },
  { id: '9', name: 'ICICI Bank', category: 'BFSI', clientId: 'CL-33882', status: 'Campaign Active', location: 'Mumbai', contact: 'Sandeep Bakhshi', lastMet: 'Nov 05, 2023', ltv: 4000000, alert: { type: 'warning', message: 'Quote sent for review' } },
  { id: '10', name: 'Amul', category: 'FMCG', clientId: 'CL-11023', status: 'Dormant', location: 'Ahmedabad', contact: 'Jayen Mehta', lastMet: 'Aug 20, 2023', ltv: 600000, alert: { type: 'warning', message: 'Dormant but high potential' } },
];

const FilterSection: React.FC<{ 
  title: string; 
  children: React.ReactNode; 
  hasSearch?: boolean; 
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onViewMore?: () => void;
}> = ({ title, children, hasSearch, searchValue, onSearchChange, onViewMore }) => {
  const [isOpen, setIsOpen] = useState(false);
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
    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
      active 
      ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const AccountsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>(ACCOUNTS_DATA);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [isAddingProspect, setIsAddingProspect] = useState(false);
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [ltvValue, setLtvValue] = useState(0);
  const [ltvInput, setLtvInput] = useState('0');
  
  // Multi-select filter states
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({
    accountType: ['National'],
    pipelineStage: [],
    theaterPrefs: [],
    tgPrefs: [],
    segment: [],
    credit: [],
    ambassadors: [],
    actors: [],
    accountStatus: [],
    seasonality: [],
    presets: []
  });

  // Search states for filters
  const [tgSearch, setTgSearch] = useState('');
  const [segmentSearch, setSegmentSearch] = useState('');
  const [ambassadorSearch, setAmbassadorSearch] = useState('');
  const [actorSearch, setActorSearch] = useState('');

  const toggleFilter = (category: string, value: string) => {
    setSelectedFilters(prev => {
      const current = prev[category] || [];
      const updated = current.includes(value) 
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      accountType: [],
      pipelineStage: [],
      theaterPrefs: [],
      tgPrefs: [],
      segment: [],
      credit: [],
      ambassadors: [],
      actors: [],
      accountStatus: [],
      seasonality: [],
      presets: []
    });
    setLtvValue(0);
    setLtvInput('0');
  };

  const handleLtvInputChange = (val: string) => {
    setLtvInput(val);
    const num = parseInt(val.replace(/,/g, ''), 10);
    if (!isNaN(num)) {
      setLtvValue(Math.min(num, 10000000));
    }
  };

  const handleSliderChange = (val: number) => {
    setLtvValue(val);
    setLtvInput(val.toString());
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const tgOptions = ["Youth-heavy", "Corporate crowd", "Women-heavy", "Traditional crowd"];
  const segmentOptions = ["FMCG", "Industrial", "Retail", "Tech/Startup", "Automotive", "BFSI"];
  const ambassadorOptions = ["Shah Rukh Khan", "Virat Kohli", "Deepika Padukone", "P.V. Sindhu"];
  const actorOptions = ["Ranbir Kapoor", "Alia Bhatt", "Ranveer Singh", "Kiara Advani"];

  const filteredTgOptions = useMemo(() => 
    tgOptions.filter(opt => opt.toLowerCase().includes(tgSearch.toLowerCase())), 
    [tgSearch]
  );

  const filteredSegmentOptions = useMemo(() => 
    segmentOptions.filter(opt => opt.toLowerCase().includes(segmentSearch.toLowerCase())), 
    [segmentSearch]
  );

  const filteredAmbassadorOptions = useMemo(() => 
    ambassadorOptions.filter(opt => opt.toLowerCase().includes(ambassadorSearch.toLowerCase())), 
    [ambassadorSearch]
  );

  const filteredActorOptions = useMemo(() => 
    actorOptions.filter(opt => opt.toLowerCase().includes(actorSearch.toLowerCase())), 
    [actorSearch]
  );

  const handleAddProspect = (data: ProspectFormData) => {
    const newAccount: Account = {
      id: Math.random().toString(36).slice(2, 9),
      name: data.companyName,
      category: data.category,
      clientId: 'PENDING',
      status: 'Prospect',
      location: data.region,
      contact: data.contacts[0]?.name || '',
      lastMet: '—',
      ltv: 0,
    };
    setAccounts((prev) => [newAccount, ...prev]);
    setIsAddingProspect(false);
  };

  if (isAddingProspect) {
    return (
      <AddProspectPage
        onBack={() => setIsAddingProspect(false)}
        onSubmit={handleAddProspect}
      />
    );
  }

  if (selectedAccountId === '3') {
    return <AccountDetails onBack={() => setSelectedAccountId(null)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Main Content Area */}
      <div className={`flex-1 overflow-y-auto bg-slate-50 transition-all duration-300 ease-in-out ${isFilterPaneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="p-8 max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Accounts</h1>
              <p className="text-sm text-slate-500">Manage your portfolio of cinema advertising clients.</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
                <Moon size={20} />
              </button>
              <button 
                onClick={() => setIsFilterPaneOpen(!isFilterPaneOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all shadow-sm ${
                  isFilterPaneOpen 
                  ? 'bg-blue-50 border-blue-200 text-blue-700' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FilterIcon size={18} className={isFilterPaneOpen ? 'text-blue-600' : 'text-slate-400'} />
                {isFilterPaneOpen ? 'Filters Active' : 'Show Filters'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                <Download size={18} className="text-slate-400" />
                Export
              </button>
              <button
                onClick={() => setIsAddingProspect(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                <Plus size={18} />
                New Account
              </button>
            </div>
          </div>

          {/* Search and Sort */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by Client Name, Lead ID, or Client ID" 
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[220px] px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs text-slate-400 font-medium">Sort by:</span>
              <select className="text-sm font-semibold text-slate-700 focus:outline-none bg-transparent flex-1 cursor-pointer">
                <option>Date Last Met (Newest)</option>
                <option>Date Last Met (Oldest)</option>
                <option>LTV (High to Low)</option>
                <option>Client Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Accounts List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {accounts.map((acc, index) => (
              <div 
                key={acc.id} 
                onClick={() => setSelectedAccountId(acc.id)}
                className={`p-5 flex items-start gap-6 hover:bg-slate-50 transition-colors cursor-pointer ${index !== 0 ? 'border-t border-slate-100' : ''}`}
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm shrink-0 uppercase">
                  {acc.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-bold text-slate-900 truncate">{acc.name}</h3>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase tracking-wider">{acc.category}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs mb-3">
                    <span className="text-slate-400 font-mono">{acc.clientId}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${acc.status === 'Campaign Active' ? 'bg-emerald-50 text-emerald-600' : acc.status === 'Prospect' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                      {acc.status}
                    </span>
                    <AccountSignalLabels name={acc.name} />
                  </div>
                  
                  <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-slate-300" />
                      {acc.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User size={14} className="text-slate-300" />
                      Contact: {acc.contact}
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-700">
                      LTV: {acc.status === 'Prospect' ? 'No revenue yet' : formatCurrency(acc.ltv)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Calendar size={14} className="text-slate-300" />
                    Last Met: <span className="text-slate-700 font-bold">{acc.lastMet}</span>
                  </div>
                  {acc.alert && (
                    <div className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-2 border ${
                      acc.alert.type === 'warning' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                      acc.alert.type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      'bg-rose-50 text-rose-600 border-rose-100'
                    }`}>
                      {acc.alert.type === 'warning' && <AlertTriangle size={14} />}
                      {acc.alert.type === 'success' && <CheckCircle2 size={14} />}
                      {acc.alert.type === 'danger' && <AlertCircle size={14} />}
                      {acc.alert.message}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Info */}
          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400">Showing <span className="font-bold text-slate-700">1 to 10</span> of <span className="font-bold text-slate-700">42</span> results</p>
            <div className="flex items-center gap-1">
              <button className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-400">&lt;</button>
              <button className="w-9 h-9 flex items-center justify-center bg-blue-600 text-white rounded-lg font-bold text-sm shadow-sm">1</button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">2</button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">3</button>
              <span className="px-2 text-slate-400">...</span>
              <button className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-400">&gt;</button>
            </div>
          </div>
          
          <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase">
            © 2024 Qube Cinema Network. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right-side Filters Sidebar */}
      <div className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-10 transition-transform duration-300 ease-in-out ${isFilterPaneOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsFilterPaneOpen(false)}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <X size={16} />
            </button>
            <h2 className="text-sm font-bold text-slate-900 uppercase">Filters</h2>
          </div>
          <button 
            onClick={clearAllFilters}
            className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline"
          >
            Clear all
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-8">
          <FilterSection title="Account Type">
            {["National", "Regional", "New", "Old"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.accountType.includes(label)} 
                onClick={() => toggleFilter('accountType', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Account Status">
            {["Campaign Active", "Dormant"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.accountStatus.includes(label)} 
                onClick={() => toggleFilter('accountStatus', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Pipeline Stage">
            {["Lead", "Contact", "Meeting", "Opportunity", "Proposal", "Campaign"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.pipelineStage.includes(label)} 
                onClick={() => toggleFilter('pipelineStage', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="LTV Till Date">
            <div className="space-y-4 pt-2 w-full">
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-400">
                <span>MIN: ₹0</span>
                <span>MAX: 1Cr+</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="10000000" 
                step="100000"
                value={ltvValue}
                onChange={(e) => handleSliderChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
              />
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                <input 
                  type="text" 
                  value={ltvInput}
                  onChange={(e) => handleLtvInputChange(e.target.value)}
                  placeholder="Min LTV Amount"
                  className="w-full pl-7 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-inner"
                />
              </div>
              <p className="text-[10px] text-slate-400 italic">Showing accounts with LTV higher than specified value</p>
            </div>
          </FilterSection>

          <FilterSection title="Theater Preferences">
            {["Multiplex", "Single Screen", "Premium", "Normal"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.theaterPrefs.includes(label)} 
                onClick={() => toggleFilter('theaterPrefs', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="TG Preferences" 
            hasSearch 
            searchValue={tgSearch}
            onSearchChange={setTgSearch}
            onViewMore={() => {}}
          >
            {filteredTgOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.tgPrefs.includes(label)} 
                onClick={() => toggleFilter('tgPrefs', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="Segment" 
            hasSearch 
            searchValue={segmentSearch}
            onSearchChange={setSegmentSearch}
            onViewMore={() => {}}
          >
            {filteredSegmentOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.segment.includes(label)} 
                onClick={() => toggleFilter('segment', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Credit">
            {["Settled", "Due", "Overdue"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.credit.includes(label)} 
                onClick={() => toggleFilter('credit', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="Ambassadors" 
            hasSearch 
            searchValue={ambassadorSearch}
            onSearchChange={setAmbassadorSearch}
            onViewMore={() => {}}
          >
            {filteredAmbassadorOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.ambassadors.includes(label)} 
                onClick={() => toggleFilter('ambassadors', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="Actors" 
            hasSearch 
            searchValue={actorSearch}
            onSearchChange={setActorSearch}
            onViewMore={() => {}}
          >
            {filteredActorOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.actors.includes(label)} 
                onClick={() => toggleFilter('actors', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Seasonality, Key Dates">
            {["Peak ongoing", "Peak upcoming", "Off season", "Key date upcoming"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.seasonality.includes(label)} 
                onClick={() => toggleFilter('seasonality', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Smart Presets">
            {[
              "Who should I call today",
              "Follow-ups overdue",
              "Dormant but high potential",
              "Clients up for renewal",
              "Safe to pitch new campaign"
            ].map(preset => (
              <FilterButton 
                key={preset} 
                label={preset} 
                active={selectedFilters.presets.includes(preset)} 
                onClick={() => toggleFilter('presets', preset)} 
              />
            ))}
          </FilterSection>
        </div>
      </div>
    </div>
  );
};

export default AccountsPage;
