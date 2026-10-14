import React, { useState } from 'react';
import { 
  ChevronRight, 
  FileText, 
  Download, 
  Edit3, 
  Plus, 
  X, 
  ArrowRight, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  CreditCard, 
  Search,
  Check,
  Camera
} from 'lucide-react';

interface CampaignDeepDiveProps {
  onBack: () => void;
}

interface Screen {
  id: string;
  theater: string;
  screen: string;
  dates: string;
  movie: string;
  occupancy: "Interval Full, Preshow Available" | "Preshow Full, Interval Available" | "Both Preshow and Interval Available";
  seats: number;
  theaterType: "Multiplex" | "Single Screen";
  category: "Premium" | "Normal";
  pricing: string;
  rating: "A++" | "A+" | "A" | "B" | "C";
}

const SCREENS_DATA: Screen[] = [
  { id: '1', theater: 'PVR Select Citywalk', screen: 'Screen 1', dates: 'Nov 01 - Dec 31', movie: 'Jawan', occupancy: "Interval Full, Preshow Available", seats: 285, theaterType: "Multiplex", category: "Premium", pricing: "₹ 1,500", rating: "A++" },
  { id: '2', theater: 'INOX Nehru Place', screen: 'Screen 3', dates: 'Nov 01 - Dec 31', movie: 'The Marvels', occupancy: "Both Preshow and Interval Available", seats: 210, theaterType: "Multiplex", category: "Premium", pricing: "₹ 1,100", rating: "A+" },
  { id: '3', theater: 'Delite Cinema', screen: 'Main Screen', dates: 'Nov 01 - Dec 31', movie: 'Animal', occupancy: "Both Preshow and Interval Available", seats: 980, theaterType: "Single Screen", category: "Normal", pricing: "₹ 750", rating: "A" },
  { id: '4', theater: 'PVR Promenade', screen: 'Screen 2', dates: 'Nov 01 - Dec 31', movie: 'Dunki', occupancy: "Preshow Full, Interval Available", seats: 310, theaterType: "Multiplex", category: "Premium", pricing: "₹ 1,350", rating: "A+" },
  { id: '5', theater: 'DT Cinemas Saket', screen: 'Screen 4', dates: 'Nov 01 - Dec 31', movie: 'Sam Bahadur', occupancy: "Interval Full, Preshow Available", seats: 180, theaterType: "Multiplex", category: "Normal", pricing: "₹ 500", rating: "B" },
  { id: '6', theater: 'Wave Cinema', screen: 'Screen 1', dates: 'Nov 01 - Dec 31', movie: 'Tiger 3', occupancy: "Both Preshow and Interval Available", seats: 450, theaterType: "Multiplex", category: "Normal", pricing: "₹ 450", rating: "B" },
  { id: '7', theater: 'Carnival Cinemas', screen: 'Audi 2', dates: 'Nov 01 - Dec 31', movie: 'Fighter', occupancy: "Preshow Full, Interval Available", seats: 200, theaterType: "Multiplex", category: "Normal", pricing: "₹ 600", rating: "C" },
  { id: '8', theater: 'Cinepolis DLF', screen: 'Screen 5', dates: 'Nov 01 - Dec 31', movie: 'Animal', occupancy: "Both Preshow and Interval Available", seats: 240, theaterType: "Multiplex", category: "Premium", pricing: "₹ 1,200", rating: "A" },
];

const ScreenModal: React.FC<{ 
  onClose: () => void; 
  title: string; 
  onAddMore?: () => void;
  isAddMode?: boolean;
}> = ({ onClose, title, onAddMore, isAddMode }) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(isAddMode ? [] : SCREENS_DATA.map(s => s.id)));

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const displayScreens = isAddMode ? [...SCREENS_DATA].reverse() : SCREENS_DATA;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-[95vw] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h2>
            <p className="text-sm text-slate-500">{selectedIds.size} screens selected of {SCREENS_DATA.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50">
              <Download size={16} />
              Download List
            </button>
            {!isAddMode && (
              <>
                <button 
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-colors ${isEditMode ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <Edit3 size={16} />
                  {isEditMode ? 'Done Editing' : 'Edit Screens'}
                </button>
                <button onClick={onAddMore} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700">
                  <Plus size={16} />
                  Add Other Screens
                </button>
              </>
            )}
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors ml-2">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse table-auto">
            <thead className="sticky top-0 bg-white z-10 shadow-sm">
              <tr className="border-b border-slate-100">
                {(isEditMode || isAddMode) && <th className="px-4 py-4 w-12"></th>}
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Theater</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Screen</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Dates</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Movies</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Occupancy</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Seats</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Type</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Cat.</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right">Pricing</th>
                <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Ratings</th>
              </tr>
            </thead>
            <tbody>
              {displayScreens.map((screen) => (
                <tr key={screen.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group text-xs">
                  {(isEditMode || isAddMode) && (
                    <td className="px-4 py-4">
                      <div 
                        onClick={() => toggleSelect(screen.id)}
                        className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors ${selectedIds.has(screen.id) ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 hover:border-blue-400'}`}
                      >
                        {selectedIds.has(screen.id) && <Check size={10} strokeWidth={4} />}
                      </div>
                    </td>
                  )}
                  <td className="px-4 py-4 font-bold text-slate-800 whitespace-nowrap">{screen.theater}</td>
                  <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.screen}</td>
                  <td className="px-4 py-4 text-center text-slate-500 font-semibold whitespace-nowrap">{screen.dates}</td>
                  <td className="px-4 py-4 text-center font-bold text-slate-800">{screen.movie}</td>
                  <td className="px-4 py-4 text-center">
                    <span className={`inline-block px-2 py-1 rounded-[6px] text-[9px] font-bold border whitespace-nowrap ${
                      screen.occupancy.includes('Both') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      screen.occupancy.includes('Interval Full') ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-orange-50 text-orange-600 border-orange-100'
                    }`}>
                      {screen.occupancy}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center text-slate-700 font-bold">{screen.seats}</td>
                  <td className="px-4 py-4 text-center text-slate-500 font-medium whitespace-nowrap">{screen.theaterType}</td>
                  <td className="px-4 py-4 text-center text-slate-500 font-medium">{screen.category}</td>
                  <td className="px-4 py-4 text-right font-black text-slate-900 whitespace-nowrap">{screen.pricing}</td>
                  <td className="px-4 py-4 text-center">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black rounded border border-slate-200">{screen.rating}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const CampaignDeepDive: React.FC<CampaignDeepDiveProps> = ({ onBack }) => {
  const [showScreenModal, setShowScreenModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-[#f1f5f9] relative">
      <div className={`flex-1 p-8 max-w-[1400px] mx-auto w-full transition-all duration-300 ${showScreenModal || showAddModal ? 'blur-md' : ''}`}>
        <div className="flex items-center gap-2 mb-8 text-xs font-semibold text-slate-400">
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Overview</button>
          <ChevronRight size={14} />
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Campaigns</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">Details</span>
        </div>

        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Coca-Cola - Festive</h1>
            <p className="text-sm text-slate-500">Lifecycle analytics and tactical oversight</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
              <FileText size={18} className="text-blue-500" />
              Client Snapshot
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
              <Download size={18} className="text-slate-400" />
              Export
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 mb-8 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <Camera size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Coca-Cola India Ltd</h2>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase tracking-wider">CP-8021</span>
              </div>
              <p className="text-sm text-slate-500 font-medium">Coke Zero Sugar • Owned by Arjun Kapoor</p>
            </div>
          </div>
          <div className="text-right min-w-[240px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Budget Spent</p>
            <div className="flex items-center gap-4">
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.3)]" style={{ width: '42%' }}></div>
              </div>
              <p className="text-4xl font-black text-blue-600">42%</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col">
            <div className="flex items-center gap-2 mb-8">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Clock size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</h3>
            </div>
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Start</p>
                <p className="text-lg font-black text-slate-900">01 Nov 2023</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">End</p>
                <p className="text-lg font-black text-slate-900">31 Dec 2023</p>
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-50">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Timeline Health</p>
               <p className="text-sm font-black text-blue-600 uppercase tracking-widest">45 Days Remaining</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-8">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <TrendingUp size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Performance</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <p className="text-sm font-bold text-slate-500">Playout Run-Rate</p>
                <p className="text-xl font-black text-emerald-600">98.5%</p>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]" style={{ width: '98.5%' }}></div>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Target: 95%+ compliance across all screens</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <CreditCard size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Budget</h3>
            </div>
            <div className="mb-8">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total</p>
              <p className="text-3xl font-black text-slate-900">₹ 4,25,000</p>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-6">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Spent</p>
                <p className="text-sm font-black text-slate-700">₹ 1,78,500</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Unused</p>
                <p className="text-sm font-black text-blue-600">₹ 2,46,500</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-8">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <MapPin size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Geography</h3>
            </div>
            <button 
              onClick={() => setShowScreenModal(true)}
              className="w-full p-8 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center justify-between group hover:bg-blue-50 transition-all"
            >
              <div>
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Screens</p>
                <p className="text-4xl font-black text-blue-600 tracking-tight">450</p>
              </div>
              <div className="p-3 rounded-full bg-white text-blue-600 shadow-sm group-hover:translate-x-1 transition-transform">
                <ArrowRight size={24} />
              </div>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <AlertTriangle size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Concerns</h3>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex flex-col gap-3">
              <div className="flex gap-2">
                <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-amber-900 font-bold leading-tight">
                  2 screen closures: Wave Cinemas Screen 3, M2K Cinemas Screen 2
                </p>
              </div>
              <div className="pl-6 border-l border-amber-200">
                <p className="text-[10px] text-amber-700 font-black uppercase tracking-wider mb-0.5">Resolution</p>
                <p className="text-[11px] text-amber-800 font-medium">Replacements: Wave Cinemas Screen 2, M2K Cinemas Screen 1</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <TrendingUp size={18} />
              </div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Pipeline</h3>
            </div>
            <div className="flex justify-between items-center mb-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next Campaign Status</p>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded border border-blue-100 uppercase tracking-widest">Proposal Shared</span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-sm font-black text-slate-800 mb-1">FY26 Q1 IPL Tie-in proposal</p>
              <p className="text-xs font-bold text-blue-600">(Value: ₹ 1.2 Cr)</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-8">
          © 2024 Qube Cinema Network. All rights reserved.
        </div>
      </div>

      {showScreenModal && (
        <ScreenModal 
          title="Campaign screens" 
          onClose={() => setShowScreenModal(false)} 
          onAddMore={() => setShowAddModal(true)}
        />
      )}
      {showAddModal && (
        <ScreenModal 
          title="Add new screens" 
          onClose={() => setShowAddModal(false)} 
          isAddMode 
        />
      )}
    </div>
  );
};

export default CampaignDeepDive;