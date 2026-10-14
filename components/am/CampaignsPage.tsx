
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Download, 
  Plus, 
  ChevronDown, 
  ChevronRight, 
  Calendar, 
  Moon,
  Filter as FilterIcon,
  X,
  Play
} from 'lucide-react';
import CampaignDeepDive from './CampaignDeepDive';

interface Campaign {
  id: string;
  client: string;
  brand: string;
  movie: string;
  status: 'LIVE' | 'UPCOMING' | 'COMPLETED';
  dates: string;
  budgetSpent: number;
}

const CAMPAIGNS_DATA: Campaign[] = [
  { id: 'CMP-8021', client: 'Coca-Cola India Ltd', brand: 'Coke Zero Sugar', movie: 'Jawan', status: 'LIVE', dates: 'Nov 01 - Dec 31', budgetSpent: 42 },
  { id: 'CMP-9102', client: 'Maruti Suzuki India', brand: 'New Swift 2024', movie: 'Tiger 3', status: 'UPCOMING', dates: 'Dec 15 - Jan 15', budgetSpent: 0 },
  { id: 'CMP-7732', client: 'Amazon Prime Video', brand: 'The Boys S4', movie: 'Animal', status: 'LIVE', dates: 'Oct 15 - Nov 30', budgetSpent: 85 },
  { id: 'CMP-3310', client: 'Zomato Ltd', brand: 'Gold Membership', movie: 'Dunki', status: 'UPCOMING', dates: 'Nov 10 - Dec 10', budgetSpent: 0 },
  { id: 'CMP-4456', client: 'Samsung Electronics', brand: 'Galaxy S24 Ultra', movie: 'Fighter', status: 'LIVE', dates: 'Jan 25 - Feb 28', budgetSpent: 65 },
  { id: 'CMP-1290', client: 'Pepsico India', brand: 'Pepsi Black', movie: 'Leo', status: 'COMPLETED', dates: 'Sep 01 - Oct 15', budgetSpent: 100 },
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

const CampaignsPage: React.FC = () => {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [budgetSpent, setBudgetSpent] = useState(0);
  const [budgetInput, setBudgetInput] = useState('0');
  
  // Multi-select filter states
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({
    status: ['LIVE', 'UPCOMING'],
    movie: [],
    timeline: [],
    state: [],
    city: []
  });

  // Search states for filters
  const [movieSearch, setMovieSearch] = useState('');
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');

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
      status: [],
      movie: [],
      timeline: [],
      state: [],
      city: []
    });
    setBudgetSpent(0);
    setBudgetInput('0');
  };

  const movieOptions = ["Jawan", "Tiger 3", "Animal", "Dunki", "Fighter", "Leo"];
  const stateOptions = ["Delhi NCR", "Maharashtra", "Karnataka", "Tamil Nadu", "Telangana", "Kerala", "Gujarat", "Punjab"];
  const cityOptions = ["Delhi", "Core Delhi", "Mumbai", "Bangalore", "Chennai", "Hyderabad", "Kolkata", "Ahmedabad", "Pune"];

  const filteredMovieOptions = useMemo(() => 
    movieOptions.filter(opt => opt.toLowerCase().includes(movieSearch.toLowerCase())).slice(0, 4), 
    [movieSearch]
  );

  const filteredStateOptions = useMemo(() => 
    stateOptions.filter(opt => opt.toLowerCase().includes(stateSearch.toLowerCase())).slice(0, 6), 
    [stateSearch]
  );

  const filteredCityOptions = useMemo(() => 
    cityOptions.filter(opt => opt.toLowerCase().includes(citySearch.toLowerCase())).slice(0, 6), 
    [citySearch]
  );

  const handleBudgetSliderChange = (val: number) => {
    setBudgetSpent(val);
    setBudgetInput(val.toString());
  };

  const handleBudgetInputChange = (val: string) => {
    setBudgetInput(val);
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setBudgetSpent(Math.max(0, Math.min(100, num)));
    }
  };

  if (selectedCampaignId === 'CMP-8021') {
    return <CampaignDeepDive onBack={() => setSelectedCampaignId(null)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Main Content Area */}
      <div className={`flex-1 overflow-y-auto bg-slate-50 transition-all duration-300 ease-in-out ${isFilterPaneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="p-8 max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Campaigns</h1>
              <p className="text-sm text-slate-500">Monitor and manage your cinema advertising campaigns.</p>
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
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                <Plus size={18} />
                New Campaign
              </button>
            </div>
          </div>

          {/* Search and Sort */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by Campaign ID, Client Name, Client ID, or Brand Name" 
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[220px] px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs text-slate-400 font-medium">Sort by:</span>
              <select className="text-sm font-semibold text-slate-700 focus:outline-none bg-transparent flex-1 cursor-pointer">
                <option>Start Date (Newest first)</option>
                <option>Start Date (Oldest first)</option>
                <option>Budget Spent (High to Low)</option>
                <option>Client Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Campaigns List Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Client</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Movie</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Campaign ID</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Dates</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Budget</th>
                </tr>
              </thead>
              <tbody>
                {CAMPAIGNS_DATA.map((camp, idx) => (
                  <tr 
                    key={camp.id} 
                    onClick={() => setSelectedCampaignId(camp.id)}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${idx !== CAMPAIGNS_DATA.length - 1 ? 'border-b border-slate-50' : ''}`}
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 font-bold text-xs">
                          {camp.client.split(' ').map(w => w[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{camp.client}</p>
                          <p className="text-xs text-slate-500">{camp.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className="px-2.5 py-1 bg-violet-50 text-violet-600 text-[10px] font-bold rounded flex items-center justify-center gap-1 mx-auto w-fit border border-violet-100 uppercase tracking-wider">
                        <Play size={10} fill="currentColor" />
                        {camp.movie}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-2.5 py-1 text-[10px] font-black rounded w-fit mx-auto border tracking-widest ${
                        camp.status === 'LIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        camp.status === 'UPCOMING' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {camp.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className="text-xs font-mono font-bold text-slate-600">{camp.id}</span>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-xs font-semibold text-slate-700">{camp.dates}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1.5 w-32">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-slate-400">SPENT</span>
                          <span className="text-blue-600">{camp.budgetSpent}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${camp.budgetSpent === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                            style={{ width: `${camp.budgetSpent}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400">Showing <span className="font-bold text-slate-700">6 of 24</span> campaigns</p>
            <div className="flex items-center gap-1">
              <button className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-400">&lt;</button>
              <button className="w-9 h-9 flex items-center justify-center bg-blue-600 text-white rounded-lg font-bold text-sm shadow-sm">1</button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">2</button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">3</button>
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
            <button onClick={() => setIsFilterPaneOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
              <X size={16} />
            </button>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Filters</h2>
          </div>
          <button onClick={clearAllFilters} className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline">
            Clear all
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-8">
          <FilterSection title="Status">
            {["LIVE", "UPCOMING", "COMPLETED"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.status.includes(label)} 
                onClick={() => toggleFilter('status', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="Movie" 
            hasSearch 
            searchValue={movieSearch}
            onSearchChange={setMovieSearch}
            onViewMore={() => {}}
          >
            {filteredMovieOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.movie.includes(label)} 
                onClick={() => toggleFilter('movie', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Timeline">
            {["Current Month", "Next 30 Days", "Next 90 Days", "This Quarter", "Financial Year"].map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.timeline.includes(label)} 
                onClick={() => toggleFilter('timeline', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="State" 
            hasSearch 
            searchValue={stateSearch}
            onSearchChange={setStateSearch}
            onViewMore={() => {}}
          >
            {filteredStateOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.state.includes(label)} 
                onClick={() => toggleFilter('state', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection 
            title="City" 
            hasSearch 
            searchValue={citySearch}
            onSearchChange={setCitySearch}
            onViewMore={() => {}}
          >
            {filteredCityOptions.map(label => (
              <FilterButton 
                key={label} 
                label={label} 
                active={selectedFilters.city.includes(label)} 
                onClick={() => toggleFilter('city', label)} 
              />
            ))}
          </FilterSection>

          <FilterSection title="Budget Spent">
            <div className="space-y-4 pt-2 w-full">
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-400">
                <span>0%</span>
                <span>100%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="1"
                value={budgetSpent}
                onChange={(e) => handleBudgetSliderChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
              />
              <div className="relative mt-4">
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                <input 
                  type="text" 
                  value={budgetInput}
                  onChange={(e) => handleBudgetInputChange(e.target.value)}
                  placeholder="Min % Spent"
                  className="w-full pr-7 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-inner"
                />
              </div>
              <p className="text-[10px] text-slate-400 italic text-center">Filter by minimum budget consumption level</p>
            </div>
          </FilterSection>
        </div>
      </div>
    </div>
  );
};

export default CampaignsPage;
