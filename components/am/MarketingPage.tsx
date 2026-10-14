
import React, { useState } from 'react';
import { 
  Film, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  Mail, 
  FileText, 
  ChevronRight,
  Sparkles,
  Gift,
  Building2,
  Monitor
} from 'lucide-react';

interface ActionButtonsProps {
  className?: string;
  tooltipDirection?: 'top' | 'left';
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ className = "", tooltipDirection = 'left' }) => {
  const [hovered, setHovered] = useState<'docs' | 'mail' | null>(null);

  const getTooltipClasses = () => {
    const base = "absolute z-[60] animate-in fade-in duration-200 pointer-events-none";
    if (tooltipDirection === 'left') {
      return `${base} right-full top-1/2 -translate-y-1/2 mr-2 slide-in-from-right-1`;
    }
    return `${base} bottom-full left-1/2 -translate-x-1/2 mb-2 slide-in-from-bottom-1`;
  };

  const getArrowClasses = (color: string) => {
    if (tooltipDirection === 'left') {
      return (
        <div 
          className="absolute left-full top-1/2 -translate-y-1/2 w-0 h-0 border-y-[4px] border-y-transparent border-l-[6px]" 
          style={{ borderLeftColor: color }}
        />
      );
    }
    return (
      <div 
        className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-[4px] border-x-transparent border-t-[6px]" 
        style={{ borderTopColor: color }}
      />
    );
  };

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className="relative">
        <button 
          onMouseEnter={() => setHovered('docs')}
          onMouseLeave={() => setHovered(null)}
          className="p-1.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-blue-100 hover:text-blue-600 transition-all shadow-sm"
        >
          <FileText size={14} />
        </button>
        {hovered === 'docs' && (
          <div className={getTooltipClasses()}>
            <div className="bg-slate-900 text-white px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest whitespace-nowrap shadow-xl flex items-center relative">
              Templates & Cases
              {getArrowClasses('#0f172a')}
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button 
          onMouseEnter={() => setHovered('mail')}
          onMouseLeave={() => setHovered(null)}
          className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <Mail size={14} />
        </button>
        {hovered === 'mail' && (
          <div className={getTooltipClasses()}>
            <div className="bg-blue-600 text-white px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest shadow-xl flex items-center relative">
              Automated Outreach
              {getArrowClasses('#2563eb')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const MarketingPage: React.FC = () => {
  const upcomingMovies = [
    { title: "Bhool Bhulaiyaa 3", genre: "Comedy/Horror", region: "North/West", star: "Kartik Aaryan", date: "Nov 01", client: "" },
    { title: "Kanguva", genre: "Period Action", region: "South", star: "Suriya", date: "Nov 14", client: "Amazon Prime" },
    { title: "Baby John", genre: "Action/Thriller", region: "National", star: "Varun Dhawan", date: "Dec 25", client: "" },
    { title: "Game Changer", genre: "Action", region: "South", star: "Ram Charan", date: "Jan 10", client: "" },
    { title: "Border 2", genre: "Action/War", region: "National", star: "Sunny Deol", date: "Jan 23", client: "" },
  ];

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen flex flex-col">
      {/* Header */}
      <div className="mb-8 shrink-0">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Marketing</h1>
        <p className="text-sm text-slate-500 font-medium">Market updates and outreach suggestions for your sales territory.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-8 mb-8 items-stretch">
        
        {/* Pane 1: Upcoming Releases */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 flex flex-col overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-50 flex items-center gap-2">
            <Film className="text-blue-600" size={20} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Upcoming Releases</h2>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Blockbuster Highlights Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Blockbuster 1 */}
              <div className="relative rounded-[2rem] bg-slate-900 h-36 shadow-xl overflow-visible">
                <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent z-10" />
                  <div className="absolute inset-0 bg-blue-600 opacity-20 transition-opacity" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 z-20 flex justify-between items-end">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-rose-600 text-white text-[8px] font-black rounded-full uppercase tracking-widest animate-pulse">
                        Blockbuster
                      </span>
                      <span className="text-white/60 text-[8px] font-bold uppercase tracking-widest">Dec 05</span>
                    </div>
                    <h3 className="text-lg font-black text-white tracking-tight">Pushpa 2: The Rule</h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8px] font-black text-white/50 uppercase tracking-tighter mb-1">
                      <span>Action/Drama</span>
                      <span className="opacity-30">•</span>
                      <span>National</span>
                      <span className="opacity-30">•</span>
                      <span>Allu Arjun</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-300 text-[9px] font-bold uppercase tracking-wide">
                      <Sparkles size={10} />
                      Suitable for: <span className="text-white underline decoration-blue-400 underline-offset-4 whitespace-nowrap">Coca-Cola India</span>
                    </div>
                  </div>
                  <ActionButtons tooltipDirection="left" />
                </div>
              </div>

              {/* Blockbuster 2 */}
              <div className="relative rounded-[2rem] bg-slate-900 h-36 shadow-xl overflow-visible">
                <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent z-10" />
                  <div className="absolute inset-0 bg-indigo-600 opacity-20 transition-opacity" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 z-20 flex justify-between items-end">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-rose-600 text-white text-[8px] font-black rounded-full uppercase tracking-widest animate-pulse">
                        Blockbuster
                      </span>
                      <span className="text-white/60 text-[8px] font-bold uppercase tracking-widest">Nov 01</span>
                    </div>
                    <h3 className="text-lg font-black text-white tracking-tight">Singham Again</h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8px] font-black text-white/50 uppercase tracking-tighter mb-1">
                      <span>Action</span>
                      <span className="opacity-30">•</span>
                      <span>National</span>
                      <span className="opacity-30">•</span>
                      <span>Ajay Devgn</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-300 text-[9px] font-bold uppercase tracking-wide">
                      <Sparkles size={10} />
                      Suitable for: <span className="text-white underline decoration-blue-400 underline-offset-4 whitespace-nowrap">Maruti Suzuki</span>
                    </div>
                  </div>
                  <ActionButtons tooltipDirection="left" />
                </div>
              </div>
            </div>

            {/* Movie List Table */}
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Other Key Titles</h4>
                <button className="flex items-center gap-2 px-3 py-1 bg-blue-600 border border-blue-600 rounded-lg text-[9px] font-black text-white uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-sm">
                  Access Movie Assets
                  <ChevronRight size={10} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-1.5">
                  <thead>
                    <tr>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest">Movie</th>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest">Genre</th>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Region</th>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Star Cast</th>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Date</th>
                      <th className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Client</th>
                      <th className="px-3 py-1 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingMovies.map((movie, idx) => (
                      <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                        <td className="px-3 py-2 align-middle">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                              <Film size={10} />
                            </div>
                            <span className="text-xs font-black text-slate-900 tracking-tight whitespace-nowrap">{movie.title}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider align-middle">{movie.genre}</td>
                        <td className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center align-middle whitespace-nowrap">{movie.region}</td>
                        <td className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap align-middle">{movie.star}</td>
                        <td className="px-3 py-2 text-[10px] font-black text-blue-600 uppercase tracking-widest text-center align-middle whitespace-nowrap">{movie.date}</td>
                        <td className="px-3 py-2 text-right align-middle">
                          {movie.client ? (
                            <span className="text-[10px] font-bold text-slate-700 italic block leading-tight">{movie.client}</span>
                          ) : (
                            <span className="text-[9px] text-slate-300 font-medium">--</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right align-middle">
                          <ActionButtons tooltipDirection="left" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane (Stack of Pane 2 and 3) */}
        <div className="flex flex-col gap-6">
          
          {/* Pane 2: Theater Updates */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 flex flex-col shadow-sm flex-1">
            <div className="p-5 border-b border-slate-50 flex items-center gap-2">
              <Building2 className="text-blue-600" size={20} />
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Theater Updates</h2>
            </div>
            <div className="p-5 flex flex-col gap-3">
              {/* New Theater */}
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-center justify-between group min-h-[105px]">
                <div className="flex gap-3 items-start">
                  <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                    <MapPin size={18} />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase mb-0.5">M2K Cinemas</h4>
                    <p className="text-[10px] text-slate-500 font-medium mb-1 whitespace-nowrap">Sec 9, Rohini, Delhi (110085)</p>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-emerald-600 text-white text-[8px] font-black rounded uppercase tracking-widest whitespace-nowrap">New Theater</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-black text-blue-600 uppercase tracking-wider mt-2">
                      <Sparkles size={10} />
                      Suitable for: <span className="underline decoration-blue-200">Asian Paints</span>
                    </div>
                  </div>
                </div>
                <ActionButtons tooltipDirection="left" />
              </div>

              {/* Screen Addition */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center justify-between group min-h-[105px]">
                <div className="flex gap-3 items-start">
                  <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                    <Monitor size={18} />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase mb-0.5">Wave Cinemas</h4>
                    <p className="text-[10px] text-slate-500 font-medium mb-1 whitespace-nowrap">Sec 18, Noida, NCR (201301)</p>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-black rounded uppercase tracking-widest whitespace-nowrap">New Screen</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-black text-blue-600 uppercase tracking-wider mt-2">
                      <Sparkles size={10} />
                      Suitable for: <span className="underline decoration-blue-200">Samsung India</span>
                    </div>
                  </div>
                </div>
                <ActionButtons tooltipDirection="left" />
              </div>
            </div>
          </div>

          {/* Pane 3: Seasonality, Key Dates */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 flex flex-col shadow-sm flex-1">
            <div className="p-5 border-b border-slate-50 flex items-center gap-2">
              <Calendar className="text-blue-600" size={20} />
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Seasonality & Key Dates</h2>
            </div>
            <div className="p-5 flex flex-col gap-3">
              {/* Peak Season */}
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 flex items-center justify-between group min-h-[105px]">
                <div className="flex gap-3 items-start">
                  <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                    <TrendingUp size={18} />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase mb-0.5 whitespace-nowrap">Fashion & Retail</h4>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-amber-500 text-white text-[8px] font-black rounded uppercase tracking-widest">Peak Upcoming</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-black text-blue-600 uppercase tracking-wider mt-2.5">
                      <Sparkles size={10} />
                      Suitable for: <span className="underline decoration-blue-200">Nykaa Ltd</span>
                    </div>
                  </div>
                </div>
                <ActionButtons tooltipDirection="left" />
              </div>

              {/* Anniversary */}
              <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 flex items-center justify-between group min-h-[105px]">
                <div className="flex gap-3 items-start">
                  <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-rose-600 shrink-0 mt-0.5">
                    <Gift size={18} />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase mb-0.5 whitespace-nowrap">Titan Company</h4>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-600 text-white text-[8px] font-black rounded uppercase tracking-widest">Store Anniversary</span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2.5">Nov 15, 2024</p>
                  </div>
                </div>
                <ActionButtons tooltipDirection="left" />
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="mt-auto py-6 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default MarketingPage;
