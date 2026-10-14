import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  ChevronRight, 
  DollarSign, 
  Play, 
  ShieldCheck, 
  Search,
  Calendar,
  User,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import RSMQuotationDetail from './RSMQuotationDetail';
import RSMCampaignDeepDive from './RSMCampaignDeepDive';

interface Quotation {
  id: string;
  client: string;
  asm: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  qId: string;
  yieldDelta: number;
  value: number;
  movie: string;
  dateModified: string;
}

interface Campaign {
  id: string;
  client: string;
  asm: string;
  movie: string;
  status: 'LIVE' | 'UPCOMING';
  health: 'Good' | 'Attention';
  spent: number;
  budget: number;
}

const QUOTATIONS_DATA: Quotation[] = [
  { id: 'q1', client: 'Asian Paints Ltd', asm: 'Rahul Khanna', status: 'Pending Approval', qId: 'Q-2023-901', yieldDelta: 14, value: 1500000, movie: 'Tiger 3', dateModified: '12 Jan 2025' },
  { id: 'q3', client: 'Samsung India', asm: 'Arjun Kapoor', status: 'Pending Approval', qId: 'Q-2023-882', yieldDelta: 8, value: 8750000, movie: 'Pushpa 2', dateModified: '14 Jan 2025' },
  { id: 'q4', client: 'Jindal Steel', asm: 'Rahul Khanna', status: 'Pending Approval', qId: 'Q-2023-912', yieldDelta: -5, value: 2200000, movie: 'Dunki', dateModified: '10 Jan 2025' },
  { id: 'q5', client: 'Maruti Suzuki', asm: 'Anaya Sharma', status: 'Pending Approval', qId: 'Q-2023-944', yieldDelta: 2, value: 4500000, movie: 'Singham Again', dateModified: '15 Jan 2025' },
  { id: 'q6', client: 'Titan Company', asm: 'Arjun Kapoor', status: 'Pending Approval', qId: 'Q-2023-955', yieldDelta: 5, value: 3500000, movie: 'Pushpa 2', dateModified: '16 Jan 2025' },
  { id: 'q7', client: 'HUL', asm: 'Rahul Khanna', status: 'Pending Approval', qId: 'Q-2023-966', yieldDelta: -2, value: 1200000, movie: 'Tiger 3', dateModified: '17 Jan 2025' },
  { id: 'q8', client: 'Amazon Pay', asm: 'Anaya Sharma', status: 'Pending Approval', qId: 'Q-2023-977', yieldDelta: 10, value: 2800000, movie: 'Animal', dateModified: '18 Jan 2025' },
];

const CAMPAIGNS_DATA: Campaign[] = [
  { id: 'c1', client: 'Amazon Prime', asm: 'Rahul Khanna', movie: 'Animal', status: 'LIVE', health: 'Attention', spent: 85, budget: 1200000 },
  { id: 'c3', client: 'Coca-Cola India', asm: 'Arjun Kapoor', movie: 'Jawan', status: 'LIVE', health: 'Good', spent: 42, budget: 850000 },
  { id: 'c4', client: 'Netflix India', asm: 'Rahul Khanna', movie: 'Dunki', status: 'UPCOMING', health: 'Good', spent: 5, budget: 2500000 },
  { id: 'c5', client: 'Zomato Ltd', asm: 'Arjun Kapoor', movie: 'Pushpa 2', status: 'LIVE', health: 'Good', spent: 68, budget: 1500000 },
  { id: 'c6', client: 'PepsiCo India', asm: 'Rahul Khanna', movie: 'Pushpa 2', status: 'UPCOMING', health: 'Good', spent: 0, budget: 1800000 },
  { id: 'c7', client: 'Reliance Retail', asm: 'Anaya Sharma', movie: 'Singham Again', status: 'UPCOMING', health: 'Good', spent: 0, budget: 1200000 },
];

const RSMQuotationsCampaignsPage: React.FC = () => {
  const [selectedQuotationId, setSelectedQuotationId] = useState<string | null>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredQuotes = useMemo(() => 
    QUOTATIONS_DATA.filter(q => q.client.toLowerCase().includes(searchQuery.toLowerCase())), 
    [searchQuery]
  );
  
  const filteredCampaigns = useMemo(() => 
    CAMPAIGNS_DATA.filter(c => c.client.toLowerCase().includes(searchQuery.toLowerCase())), 
    [searchQuery]
  );

  if (selectedQuotationId) return <RSMQuotationDetail onBack={() => setSelectedQuotationId(null)} />;
  if (selectedCampaignId) return <RSMCampaignDeepDive onBack={() => setSelectedCampaignId(null)} />;

  return (
    <div className="p-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Quotations & Campaigns</h1>
          <p className="text-sm text-slate-500 font-medium">Unified management for regional pricing and campaign delivery.</p>
        </div>
        <div className="relative w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
           <input 
            type="text" 
            placeholder="Search all..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left: Quotations Table */}
        <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm flex flex-col h-[700px]">
          <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-indigo-600" />
              <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Quotations</h2>
            </div>
            <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">
              {filteredQuotes.length} Pending
            </span>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="sticky top-0 z-10 bg-white border-b border-slate-100">
                <tr className="bg-white">
                  <th className="px-6 py-4 w-[30%] text-[9px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                  <th className="px-6 py-4 w-[25%] text-[9px] font-black text-slate-400 uppercase tracking-widest">Movie</th>
                  <th className="px-6 py-4 w-[25%] text-[9px] font-black text-slate-400 uppercase tracking-widest">Date Modified</th>
                  <th className="px-6 py-4 w-[20%] text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredQuotes.map(q => (
                  <tr 
                    key={q.id} 
                    onClick={() => setSelectedQuotationId(q.id)}
                    className={`hover:bg-slate-50 cursor-pointer transition-colors group ${q.yieldDelta < 0 ? 'bg-rose-50/20' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <p className="text-[12px] font-black text-slate-900 uppercase tracking-tight truncate">{q.client}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{q.asm.split(' ')[0]}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-indigo-600 uppercase">
                        <Play size={10} fill="currentColor" /> {q.movie}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap">
                        <Calendar size={12} className="text-slate-300" /> {q.dateModified}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-[13px] font-black text-slate-900 tracking-tight">₹{(q.value/100000).toFixed(1)}L</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Campaigns Table */}
        <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm flex flex-col h-[700px]">
          <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Campaigns</h2>
            </div>
            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase">
              {filteredCampaigns.length} Active
            </span>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="sticky top-0 z-10 bg-white border-b border-slate-100">
                <tr className="bg-white">
                  <th className="px-6 py-4 w-[30%] text-[9px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                  <th className="px-6 py-4 w-[25%] text-[9px] font-black text-slate-400 uppercase tracking-widest">Movie</th>
                  <th className="px-6 py-4 w-[25%] text-[9px] font-black text-slate-400 uppercase tracking-widest">AM</th>
                  <th className="px-6 py-4 w-[20%] text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredCampaigns.map(c => (
                  <tr 
                    key={c.id} 
                    onClick={() => setSelectedCampaignId(c.id)}
                    className={`hover:bg-slate-50 cursor-pointer transition-colors group ${c.health === 'Attention' ? 'bg-rose-50/20' : ''} ${c.status === 'UPCOMING' ? 'opacity-60' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <p className="text-[12px] font-black text-slate-900 uppercase tracking-tight truncate">{c.client}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[8px] font-black uppercase tracking-tight ${c.health === 'Attention' ? 'text-rose-500' : 'text-blue-600'}`}>
                          {c.spent}% Spent
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-blue-600 uppercase">
                        <Play size={10} fill="currentColor" /> {c.movie}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700 uppercase whitespace-nowrap">
                        <User size={12} className="text-slate-300" /> {c.asm}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-[13px] font-black text-slate-900 tracking-tight">₹{(c.budget/100000).toFixed(1)}L</p>
                      <div className="w-16 h-1 bg-slate-100 rounded-full mt-1.5 ml-auto overflow-hidden">
                        <div className={`h-full ${c.health === 'Attention' ? 'bg-rose-500' : 'bg-blue-600'}`} style={{ width: `${c.spent}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RSMQuotationsCampaignsPage;