
import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldCheck, ChevronRight, Play, AlertTriangle, Zap, Clock
} from 'lucide-react';
import RSMCampaignDeepDive from './RSMCampaignDeepDive';

interface Campaign {
  id: string;
  client: string;
  asm: string;
  movie: string;
  status: 'LIVE' | 'UPCOMING';
  health: 'Good' | 'Attention';
  spent: number;
}

const REGIONAL_DATA: Campaign[] = [
  { id: 'CMP-7732', client: 'Amazon Prime', asm: 'Rahul Khanna', movie: 'Animal', status: 'LIVE', health: 'Attention', spent: 85 },
  { id: 'CMP-9102', client: 'Maruti Suzuki', asm: 'Anaya Sharma', movie: 'Tiger 3', status: 'UPCOMING', health: 'Good', spent: 0 },
  { id: 'CMP-8021', client: 'Coca-Cola India', asm: 'Arjun Kapoor', movie: 'Jawan', status: 'LIVE', health: 'Good', spent: 42 },
  { id: 'CMP-8841', client: 'Netflix India', asm: 'Rahul Khanna', movie: 'Dunki', status: 'UPCOMING', health: 'Good', spent: 5 },
];

const RSMCampaignsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Implicit Logic Sorting:
  // 1. Attention + High Spend (Late stage risk)
  // 2. Good + Zero Spend (Activation risk)
  // 3. Normal on-track campaigns
  const sortedData = useMemo(() => {
    return [...REGIONAL_DATA].sort((a, b) => {
      const getPriority = (c: Campaign) => {
        if (c.health === 'Attention' && c.spent > 80) return 0; // Late stage risk
        if (c.health === 'Good' && c.spent < 10) return 1;    // Activation risk
        if (c.health === 'Attention') return 2;
        return 3;
      };
      return getPriority(a) - getPriority(b);
    }).filter(c => 
      c.client.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.asm.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  if (selectedId) {
    return <RSMCampaignDeepDive onBack={() => setSelectedId(null)} />;
  }

  const getPaceIndicator = (spent: number, health: string) => {
    if (health === 'Attention' && spent > 80) return 'text-rose-600 bg-rose-50 border-rose-100 shadow-[0_0_15px_rgba(244,63,94,0.15)] animate-pulse';
    if (spent < 10) return 'text-indigo-600 bg-indigo-50 border-indigo-100 shadow-[0_0_10px_rgba(79,70,229,0.1)]';
    if (spent > 80) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    return 'text-slate-900 bg-slate-50 border-slate-100';
  };

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-10 px-1">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Execution Radar</h1>
          <p className="text-sm text-slate-500 font-medium">Detecting regional execution risk and opportunity before they drift.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-5 px-10 text-center shadow-xl">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Regional Run-Rate</p>
          <p className="text-3xl font-black text-white tracking-tighter">97.4%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="lg:col-span-3 relative">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
           <input 
            type="text" 
            placeholder="Search campaigns by client or AM owner..."
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
        <button className="px-6 py-3.5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all">
          <ShieldCheck size={16} /> Audit Delivery Data
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Client & Performance Owner</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Timing Window</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Health Signal</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Consumption Pace</th>
              <th className="px-8 py-5 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((camp) => (
              <tr 
                key={camp.id} 
                onClick={() => setSelectedId(camp.id)} 
                className={`group hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 last:border-0 ${camp.health === 'Attention' && camp.spent > 80 ? 'bg-rose-50/20' : ''}`}
              >
                <td className="px-8 py-6">
                  <div>
                    <p className="text-[14px] font-black text-slate-900 uppercase tracking-tight">{camp.client}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">{camp.asm}</p>
                  </div>
                </td>
                <td className="px-8 py-6 text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 text-white text-[9px] font-black rounded-lg uppercase tracking-tight">
                    <Play size={10} fill="currentColor" />
                    {camp.movie}
                  </span>
                </td>
                <td className="px-8 py-6 text-center">
                   <div className="flex flex-col items-center gap-1">
                      <span className={`px-3 py-1 text-[9px] font-black rounded-full border uppercase tracking-widest ${
                        camp.health === 'Good' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-600 text-white border-rose-600'
                      }`}>
                        {camp.health}
                      </span>
                      {camp.spent === 0 && <span className="text-[8px] font-black text-indigo-500 uppercase">Activation Delay?</span>}
                      {camp.health === 'Attention' && camp.spent > 80 && <span className="text-[8px] font-black text-rose-500 uppercase">Late Stage Risk</span>}
                   </div>
                </td>
                <td className="px-8 py-6 text-right">
                   <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-black tracking-tight ${getPaceIndicator(camp.spent, camp.health)}`}>
                     {camp.spent}% <span className="text-[9px] opacity-60">SPENT</span>
                   </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <ChevronRight size={16} className="text-slate-200 group-hover:text-indigo-500 transition-all group-hover:translate-x-1" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Implicit Intelligence Footer */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-indigo-50/50 border border-indigo-100 rounded-[2rem] flex items-start gap-4">
          <Zap size={20} className="text-indigo-600 shrink-0" />
          <div>
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Low-Spend Activation</p>
            <p className="text-[11px] font-medium text-indigo-950 leading-relaxed italic">Campaigns at 0-10% consumption require activation audit. Verify multiplex playout keys with regional AMs immediately.</p>
          </div>
        </div>
        <div className="p-6 bg-rose-50/50 border border-rose-100 rounded-[2rem] flex items-start gap-4">
          <AlertTriangle size={20} className="text-rose-600 shrink-0" />
          <div>
            <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Late-Stage Intervention</p>
            <p className="text-[11px] font-medium text-rose-950 leading-relaxed italic">Attention flags on campaigns &gt;80% spent indicate closure or renewal risks. Check POE logs for Amazon Prime.</p>
          </div>
        </div>
        <div className="p-6 bg-emerald-50/50 border border-emerald-100 rounded-[2rem] flex items-start gap-4">
          <Clock size={20} className="text-emerald-600 shrink-0" />
          <div>
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Movie Urgency Window</p>
            <p className="text-[11px] font-medium text-emerald-950 leading-relaxed italic">Blockbuster focus (Tiger 3, Dunki) creates fixed-time risk. Any activation delay directly reduces regional yield.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RSMCampaignsPage;
