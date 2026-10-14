
import React, { useState, useMemo } from 'react';
import { FileText, ChevronRight, DollarSign, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import RSMQuotationDetail from './RSMQuotationDetail';

interface Quotation {
  id: string;
  client: string;
  asm: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  qId: string;
  yieldDelta: number; // Percentage relative to minimum
  value: number;
  submittedAt: string; // ISO date for aging
}

const DATA: Quotation[] = [
  { id: '1', client: 'Asian Paints Ltd', asm: 'Rahul Khanna', status: 'Pending Approval', qId: 'Q-2023-901', yieldDelta: 14, value: 1500000, submittedAt: '2023-11-01T10:00:00Z' },
  { id: '2', client: 'Maruti Suzuki', asm: 'Anaya Sharma', status: 'Approved', qId: 'Q-2023-895', yieldDelta: -2, value: 5200000, submittedAt: '2023-10-30T14:00:00Z' },
  { id: '3', client: 'Samsung India', asm: 'Arjun Kapoor', status: 'Pending Approval', qId: 'Q-2023-882', yieldDelta: 8, value: 8750000, submittedAt: '2023-11-02T09:00:00Z' },
  { id: '4', client: 'Jindal Steel', asm: 'Rahul Khanna', status: 'Pending Approval', qId: 'Q-2023-912', yieldDelta: -5, value: 2200000, submittedAt: '2023-11-02T11:30:00Z' },
];

const RSMQuotationsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Decision-Weighted Sorting:
  // 1. Status (Pending First)
  // 2. Yield Delta (Below minimum/negative first)
  // 3. High Value
  const sortedQuotations = useMemo(() => {
    return [...DATA].sort((a, b) => {
      if (a.status === 'Pending Approval' && b.status !== 'Pending Approval') return -1;
      if (a.status !== 'Pending Approval' && b.status === 'Pending Approval') return 1;
      
      // Below min priority
      if (a.yieldDelta < 0 && b.yieldDelta >= 0) return -1;
      if (a.yieldDelta >= 0 && b.yieldDelta < 0) return 1;

      // Then by value descending
      return b.value - a.value;
    });
  }, []);

  if (selectedId) {
    return <RSMQuotationDetail onBack={() => setSelectedId(null)} />;
  }

  const pendingCount = DATA.filter(q => q.status === 'Pending Approval').length;

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-10 px-1">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Pricing Command</h1>
          <p className="text-sm text-slate-500 font-medium">Protecting regional yield through governance and exception management.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-5 px-8 text-center shadow-sm">
           <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Attention Queue</p>
           <p className="text-2xl font-black text-indigo-900">{pendingCount} Actionable</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
         {/* Main Decision Feed */}
         <div className="lg:col-span-8 bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-8 py-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
               <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Decision Queue</h2>
               <span className="text-[9px] font-bold text-slate-400 uppercase">Ranked by Risk & Yield Impact</span>
            </div>
            <div className="divide-y divide-slate-50">
               {sortedQuotations.map(q => (
                 <div 
                   key={q.id} 
                   onClick={() => setSelectedId(q.id)} 
                   className={`p-8 flex items-center justify-between group hover:bg-slate-50 transition-colors cursor-pointer ${q.yieldDelta < 0 && q.status === 'Pending Approval' ? 'bg-rose-50/30' : ''}`}
                 >
                    <div className="flex items-center gap-6">
                       <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${q.yieldDelta < 0 ? 'bg-rose-100 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                          <FileText size={20} />
                       </div>
                       <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="text-[15px] font-black text-slate-900 uppercase tracking-tight">{q.client}</h4>
                            {q.yieldDelta < 0 && (
                              <span className="flex items-center gap-1 text-[8px] font-black bg-rose-600 text-white px-1.5 py-0.5 rounded-md uppercase tracking-widest">
                                <AlertTriangle size={10} /> Yield Risk
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                             <span className="text-slate-900">{q.asm}</span>
                             <span className="w-1 h-1 rounded-full bg-slate-200" />
                             <span className="font-mono">{q.qId}</span>
                             <span className="w-1 h-1 rounded-full bg-slate-200" />
                             <span className="flex items-center gap-1">
                                {q.yieldDelta >= 0 ? <ArrowUpRight size={12} className="text-emerald-500" /> : <ArrowDownRight size={12} className="text-rose-500" />}
                                <span className={`font-black ${q.yieldDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {q.yieldDelta >= 0 ? '+' : ''}{q.yieldDelta}%
                                </span>
                             </span>
                          </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-8">
                       <div className="text-right">
                          <p className="text-xl font-black text-slate-900 tracking-tighter">₹{(q.value/100000).toFixed(1)}L</p>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                            q.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                            q.status === 'Pending Approval' ? 'bg-amber-100 text-amber-700 animate-pulse' : 
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {q.status}
                          </span>
                       </div>
                       <ChevronRight className="text-slate-200 group-hover:text-indigo-600 transition-all group-hover:translate-x-1" size={20} />
                    </div>
                 </div>
               ))}
            </div>
         </div>

         {/* Contextual Lens Panel */}
         <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 shadow-2xl flex flex-col justify-between">
               <div>
                 <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10 flex items-center gap-2">
                   <DollarSign size={16} /> Regional Yield Lens
                 </h3>
                 <div className="space-y-8">
                    <div className="space-y-3">
                       <div className="flex justify-between text-[11px] font-black uppercase">
                          <span>Regional Yield Buffer</span>
                          <span className="text-emerald-400">+4.5%</span>
                       </div>
                       <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]" style={{ width: '82%' }} />
                       </div>
                    </div>
                    
                    <div className="pt-6 border-t border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <AlertTriangle size={16} className="text-indigo-400" />
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Managerial Context</p>
                      </div>
                      <p className="text-[11px] font-medium text-slate-400 italic leading-relaxed">
                        "North Region yield is currently protected by High-Premium placements. Exceptions for HUL or Samsung should be weighted against long-term LTV growth rather than short-term revenue spikes."
                      </p>
                    </div>
                 </div>
               </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <ArrowUpRight size={14} className="text-emerald-500" /> AM Behavior Audit
               </p>
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                     <span className="text-[11px] font-black text-slate-900 uppercase">Arjun Kapoor</span>
                     <span className="text-[10px] font-black text-emerald-600 uppercase">+12%</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                     <span className="text-[11px] font-black text-slate-900 uppercase">Rahul Khanna</span>
                     <span className="text-[10px] font-black text-rose-500 uppercase">-1%</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default RSMQuotationsPage;
