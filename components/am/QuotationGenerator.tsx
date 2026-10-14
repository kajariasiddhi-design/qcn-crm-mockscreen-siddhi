import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronRight, 
  Download, 
  Upload, 
  Search, 
  Moon, 
  MapPin, 
  Calendar, 
  FileText,
  ChevronDown,
  Play,
  X,
  RefreshCw
} from 'lucide-react';

interface QuotationGeneratorProps {
  onBack: () => void;
  onSubmit: () => void;
}

const FilterButton: React.FC<{ label: string; active?: boolean; onClick?: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all shrink-0 ${
      active 
      ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const QuotationGenerator: React.FC<QuotationGeneratorProps> = ({ onBack, onSubmit }) => {
  const [clientSearch, setClientSearch] = useState('');
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState('');

  const [brandSearch, setBrandSearch] = useState('');
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('');

  const clientRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);

  // Form State
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedPincodes, setSelectedPincodes] = useState<string[]>([]);
  const [selectedTGs, setSelectedTGs] = useState<string[]>([]);
  const [includePVR, setIncludePVR] = useState(false);

  const [theaterType, setTheaterType] = useState<string[]>([]);
  const [category, setCategory] = useState<string[]>([]);
  const [minSeats, setMinSeats] = useState<string>('');
  const [genres, setGenres] = useState<string[]>([]);
  const [movies, setMovies] = useState<string[]>([]);

  const [objective, setObjective] = useState<string[]>([]);
  const [creativeOwnership, setCreativeOwnership] = useState<string>('');
  const [sparqUsage, setSparqUsage] = useState<string>('');
  const [offeringType, setOfferingType] = useState<string[]>([]);

  const clients = [
    "Titan Company Ltd. - LD-102",
    "Hindustan Unilever - CL-482",
    "Samsung Electronics - LD-442",
    "Zomato Ltd - CL-771",
    "Maruti Suzuki - CL-443"
  ];

  const brands = ["Fastrack", "Sonata"];

  const filteredClients = clients.filter(c => c.toLowerCase().includes(clientSearch.toLowerCase()));
  const filteredBrands = brands.filter(b => b.toLowerCase().includes(brandSearch.toLowerCase()));

  const toggleMulti = (list: string[], set: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    set(prev => prev.includes(val) ? prev.filter(i => i !== val) : [...prev, val]);
  };

  const toggleSingle = (current: string, set: React.Dispatch<React.SetStateAction<string>>, val: string) => {
    set(prev => prev === val ? '' : val);
  };

  const handleLoadLastCampaign = () => {
    if (!selectedClient) return;
    
    // Autofill values per request
    setSelectedBrand("Sonata");
    setSelectedStates(["Delhi NCR"]);
    setSelectedCities(["Core Delhi"]);
    setSelectedPincodes(["110001", "110017"]);
    setSelectedTGs(["Youth-heavy", "Corporate crowd"]);
    setTheaterType(["Multiplex"]);
    setCategory(["Premium"]);
    setMinSeats("100");
    setGenres(["Action"]);
    setMovies(["Jawan"]);
    setObjective(["Brand Awareness"]);
    setCreativeOwnership("Client");
    setSparqUsage("No");
    setOfferingType(["FCT (Fixed Commercial Time)"]);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (clientRef.current && !clientRef.current.contains(event.target as Node)) {
        setIsClientDropdownOpen(false);
      }
      if (brandRef.current && !brandRef.current.contains(event.target as Node)) {
        setIsBrandDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Overview</button>
          <ChevronRight size={14} />
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Quotations</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">New quotation</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
            <Moon size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
            <Download size={18} className="text-slate-400" />
            Download this form
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            <Upload size={18} />
            Upload Quotation Details
          </button>
        </div>
      </div>

      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Quotation Generator</h1>
        <p className="text-sm text-slate-500">Configure parameters to generate optimal cinema advertising plans.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-8 h-full">
          <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
            <MapPin size={20} className="text-blue-600" />
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Targeting</h3>
          </div>

          <div className="space-y-2 relative" ref={clientRef}>
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Client</label>
              {selectedClient && (
                <button 
                  onClick={handleLoadLastCampaign}
                  className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100"
                >
                  <RefreshCw size={10} />
                  Load Last Campaign Details
                </button>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search Client..."
                value={selectedClient || clientSearch}
                onChange={(e) => {
                  setClientSearch(e.target.value);
                  setSelectedClient('');
                  setIsClientDropdownOpen(true);
                }}
                onFocus={() => setIsClientDropdownOpen(true)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {isClientDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
                  <button 
                    onClick={() => {
                      setSelectedClient('');
                      setClientSearch('');
                      setIsClientDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors border-b border-slate-100"
                  >
                    Select Client (Default)
                  </button>
                  {filteredClients.map(c => (
                    <button 
                      key={c}
                      onClick={() => {
                        setSelectedClient(c);
                        setIsClientDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 relative" ref={brandRef}>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Brand</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search Brand..."
                value={selectedBrand || brandSearch}
                onChange={(e) => {
                  setBrandSearch(e.target.value);
                  setSelectedBrand('');
                  setIsBrandDropdownOpen(true);
                }}
                onFocus={() => setIsBrandDropdownOpen(true)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {isBrandDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
                  {filteredBrands.map(b => (
                    <button 
                      key={b}
                      onClick={() => {
                        setSelectedBrand(b);
                        setIsBrandDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">States</label>
            <div className="flex flex-wrap items-center gap-2">
              {["Delhi NCR", "Maharashtra", "Karnataka", "Tamil Nadu"].map(s => (
                <FilterButton key={s} label={s} active={selectedStates.includes(s)} onClick={() => toggleMulti(selectedStates, setSelectedStates, s)} />
              ))}
              <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cities</label>
            <div className="flex flex-wrap items-center gap-2">
              {["Delhi", "Core Delhi", "Mumbai", "Bangalore", "Chennai"].map(c => (
                <FilterButton key={c} label={c} active={selectedCities.includes(c)} onClick={() => toggleMulti(selectedCities, setSelectedCities, c)} />
              ))}
              <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pincodes</label>
            <div className="flex flex-wrap items-center gap-2">
              {["110001", "110017", "400001", "560001"].map(p => (
                <FilterButton key={p} label={p} active={selectedPincodes.includes(p)} onClick={() => toggleMulti(selectedPincodes, setSelectedPincodes, p)} />
              ))}
              <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Groups</label>
            <div className="flex flex-wrap items-center gap-2">
              {["Youth-heavy", "Corporate crowd", "Women-heavy", "Student-heavy"].map(t => (
                <FilterButton key={t} label={t} active={selectedTGs.includes(t)} onClick={() => toggleMulti(selectedTGs, setSelectedTGs, t)} />
              ))}
              <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
            </div>
          </div>

          <button 
            onClick={() => setIncludePVR(!includePVR)}
            className={`w-full py-4 mt-auto rounded-2xl border text-sm font-bold uppercase tracking-widest transition-all ${
              includePVR 
              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {includePVR ? 'Including PVR Screens' : 'Include PVR Screens'}
          </button>
        </div>

        <div className="flex flex-col gap-8 h-full">
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-8">
            <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
              <FileText size={20} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cinema Preferences</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Theater Type</label>
                <div className="flex flex-col gap-2">
                  {["Multiplex", "Single Screen"].map(t => (
                    <FilterButton key={t} label={t} active={theaterType.includes(t)} onClick={() => toggleMulti(theaterType, setTheaterType, t)} />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                <div className="flex flex-col gap-2">
                  {["Premium", "Normal"].map(c => (
                    <FilterButton key={c} label={c} active={category.includes(c)} onClick={() => toggleMulti(category, setCategory, c)} />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Min Seats</label>
                <input 
                  type="number" 
                  value={minSeats}
                  onChange={(e) => setMinSeats(e.target.value)}
                  placeholder="e.g. 150" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="date" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none cursor-pointer" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="date" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none cursor-pointer" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Genres</label>
                <div className="flex flex-wrap items-center gap-2">
                  {["Action", "Comedy", "Drama", "Thriller"].map(g => (
                    <FilterButton key={g} label={g} active={genres.includes(g)} onClick={() => toggleMulti(genres, setGenres, g)} />
                  ))}
                  <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Movies</label>
                <div className="flex flex-wrap items-center gap-2">
                  {["Tiger 3", "Jawan", "Animal", "Dunki"].map(m => (
                    <FilterButton key={m} label={m} active={movies.includes(m)} onClick={() => toggleMulti(movies, setMovies, m)} />
                  ))}
                  <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-8 flex-1">
            <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
              <Play size={20} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Campaign</h3>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Objective</label>
              <div className="flex flex-wrap items-center gap-2">
                {["Brand Awareness", "New Product Launch", "New Store Opening"].map(o => (
                  <FilterButton key={o} label={o} active={objective.includes(o)} onClick={() => toggleMulti(objective, setObjective, o)} />
                ))}
                <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline ml-1">View more</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Creative Ownership</label>
                <div className="flex gap-2">
                  {["Client", "Qube"].map(opt => (
                    <FilterButton 
                      key={opt} 
                      label={opt} 
                      active={creativeOwnership === opt} 
                      onClick={() => toggleSingle(creativeOwnership, setCreativeOwnership, opt)} 
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SPARQ Usage</label>
                <div className="flex gap-2">
                  {["Yes", "No"].map(opt => (
                    <FilterButton 
                      key={opt} 
                      label={opt} 
                      active={sparqUsage === opt} 
                      onClick={() => toggleSingle(sparqUsage, setSparqUsage, opt)} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Offering Type</label>
              <div className="flex gap-2">
                {["FCT (Fixed Commercial Time)", "Non-FCT"].map(o => (
                  <FilterButton key={o} label={o} active={offeringType.includes(o)} onClick={() => toggleMulti(offeringType, setOfferingType, o)} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-64 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-slate-200 flex justify-center gap-4 z-50">
        <button className="px-10 py-3 bg-white border border-slate-200 text-slate-900 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-slate-50 shadow-sm transition-all">
          Save Draft
        </button>
        <button 
          onClick={onSubmit}
          className="px-10 py-3 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all"
        >
          Submit Details
        </button>
      </div>

      <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-24">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default QuotationGenerator;