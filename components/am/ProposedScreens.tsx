import React, { useState } from 'react';
import { 
  ChevronRight, 
  Download, 
  Search, 
  Plus, 
  X, 
  Check,
  Moon,
  Upload
} from 'lucide-react';

interface ProposedScreensProps {
  onBack: () => void;
  onFinalise: () => void;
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
}> = ({ onClose, title }) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-[95vw] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight uppercase">{title}</h2>
            <p className="text-sm text-slate-500">{selectedIds.size} screens selected of {SCREENS_DATA.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse table-auto">
            <thead className="sticky top-0 bg-white z-10 shadow-sm">
              <tr className="border-b border-slate-100">
                <th className="px-4 py-4 w-10 text-center"></th>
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
              {SCREENS_DATA.map((screen) => (
                <tr key={screen.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group text-[11px]">
                  <td className="px-4 py-4 text-center">
                    <div 
                      onClick={() => toggleSelect(screen.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors ${selectedIds.has(screen.id) ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 hover:border-blue-400'}`}
                    >
                      {selectedIds.has(screen.id) && <Check size={10} strokeWidth={4} />}
                    </div>
                  </td>
                  <td className="px-4 py-4 font-bold text-slate-800 whitespace-nowrap">{screen.theater}</td>
                  <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.screen}</td>
                  <td className="px-4 py-4 text-center text-slate-500 font-semibold whitespace-nowrap">{screen.dates}</td>
                  <td className="px-4 py-4 text-center font-bold text-slate-800 whitespace-nowrap">{screen.movie}</td>
                  <td className="px-4 py-4 text-center">
                    <span className="inline-block px-2 py-0.5 bg-slate-50 text-slate-600 text-[9px] font-bold rounded border border-slate-100 whitespace-nowrap">{screen.occupancy}</span>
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
        <div className="p-6 border-t border-slate-100 flex justify-end shrink-0">
          <button onClick={onClose} className="px-8 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 uppercase tracking-widest">Add Selected Screens</button>
        </div>
      </div>
    </div>
  );
};

const ProposedScreens: React.FC<ProposedScreensProps> = ({ onBack, onFinalise }) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(SCREENS_DATA.map(s => s.id)));
  const [showAddModal, setShowAddModal] = useState(false);

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Overview</button>
          <ChevronRight size={14} />
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Quotations</button>
          <ChevronRight size={14} />
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">New quotation</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">Proposed screen list</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
            <Moon size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
            <Download size={18} className="text-slate-400" />
            Export List
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
            <Upload size={18} className="text-slate-400" />
            Import List
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Plus size={18} />
            Add Other Screens
          </button>
        </div>
      </div>

      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Proposed screen list</h1>
        <p className="text-sm text-slate-500">Review and refine the system-generated list of screens for this campaign.</p>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="px-4 py-5 w-10"></th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Theater</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Screen</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Dates</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Movies</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Occupancy</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Seats</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Type</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Cat.</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right">Pricing</th>
              <th className="px-4 py-5 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Ratings</th>
            </tr>
          </thead>
          <tbody>
            {SCREENS_DATA.map((screen) => (
              <tr key={screen.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors text-xs">
                <td className="px-4 py-5">
                  <div 
                    onClick={() => toggleSelect(screen.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors ${selectedIds.has(screen.id) ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 hover:border-blue-400'}`}
                  >
                    {selectedIds.has(screen.id) && <Check size={10} strokeWidth={4} />}
                  </div>
                </td>
                <td className="px-4 py-5 font-bold text-slate-800 whitespace-nowrap">{screen.theater}</td>
                <td className="px-4 py-5 text-slate-500 font-medium whitespace-nowrap">{screen.screen}</td>
                <td className="px-4 py-5 text-center text-slate-500 font-semibold whitespace-nowrap">{screen.dates}</td>
                <td className="px-4 py-5 text-center font-bold text-slate-800 whitespace-nowrap">{screen.movie}</td>
                <td className="px-4 py-5 text-center">
                  <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold border whitespace-nowrap ${
                    screen.occupancy.includes('Both') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    screen.occupancy.includes('Interval Full') ? 'bg-amber-50 text-amber-600 border-amber-100' :
                    'bg-orange-50 text-orange-600 border-orange-100'
                  }`}>
                    {screen.occupancy}
                  </span>
                </td>
                <td className="px-4 py-5 text-center text-slate-700 font-bold">{screen.seats}</td>
                <td className="px-4 py-5 text-center text-slate-500 font-medium whitespace-nowrap">{screen.theaterType}</td>
                <td className="px-4 py-5 text-center text-slate-500 font-medium">{screen.category}</td>
                <td className="px-4 py-5 text-right font-black text-slate-900 whitespace-nowrap">{screen.pricing}</td>
                <td className="px-4 py-5 text-center">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[9px] font-black rounded border border-slate-200">{screen.rating}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-12 gap-4">
        <button className="px-12 py-3 bg-white border border-slate-200 text-slate-900 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
          Save draft selection
        </button>
        <button 
          onClick={onFinalise}
          className="px-12 py-3 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
        >
          Finalise quotation
        </button>
      </div>

      <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-12">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>

      {showAddModal && (
        <ScreenModal title="Add new screens" onClose={() => setShowAddModal(false)} />
      )}
    </div>
  );
};

export default ProposedScreens;