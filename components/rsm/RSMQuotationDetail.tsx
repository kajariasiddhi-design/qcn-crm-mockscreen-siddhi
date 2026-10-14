
import React from 'react';
import { 
  ChevronLeft, FileText, CheckCircle2, XCircle, DollarSign, History, AlertTriangle, ShieldCheck
} from 'lucide-react';

const RSMQuotationDetail: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in slide-in-from-right duration-500">
      <button onClick={onBack} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 hover:text-indigo-600 transition-all">
        <ChevronLeft size={16} /> Back to Command Feed
      </button>

      <div className="flex justify-between items-start mb-10">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-slate-900 text-white rounded-3xl flex items-center justify-center font-black text-2xl shadow-sm">SI</div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Samsung India - Q4 Promo</h1>
              <span className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-black rounded-full border border-rose-100 uppercase tracking-widest animate-pulse">Below Min Rate</span>
            </div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Owner: Arjun Kapoor (AM) • Quote ID: Q-2023-882</p>
          </div>
        </div>
        <div className="bg-slate-900 px-10 py-6 rounded-[2.5rem] text-right shadow-2xl">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Proposed Value</p>
           <p className="text-4xl font-black text-white tracking-tighter">₹ 87,50,000</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
              <div className="flex items-center justify-between mb-10 border-b border-slate-50 pb-4">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <DollarSign size={18} className="text-emerald-600" /> Pricing Yield Analysis
                </h3>
                <span className="text-[12px] font-black text-rose-500 uppercase tracking-widest">-4%</span>
              </div>
              <div className="grid grid-cols-3 gap-12">
                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Gross Margin</p>
                    <p className="text-2xl font-black text-slate-900">18.2%</p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: '85%' }} /></div>
                 </div>
                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Regional Target</p>
                    <p className="text-2xl font-black text-indigo-600">22.0%</p>
                    <p className="text-[9px] text-rose-500 font-bold uppercase mt-2">Under Goal</p>
                 </div>
                 <div className="space-y-2 text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Premium Screen Mix</p>
                    <p className="text-2xl font-black text-slate-900">72%</p>
                    <p className="text-[9px] text-emerald-600 font-bold uppercase mt-2">Compliant</p>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-8"><History size={18} className="text-indigo-600" /> Audit Trail & Justification</h3>
              <div className="space-y-8">
                 <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl">
                    <div className="flex items-center gap-3 mb-3">
                       <ShieldCheck size={16} className="text-indigo-600" />
                       <span className="text-[11px] font-black text-indigo-900 uppercase">AM Justification (V3)</span>
                    </div>
                    <p className="text-[13px] font-medium text-slate-700 leading-relaxed italic">
                      "Requesting exception to match competitor pricing for North 1 region. Client has committed to an additional 4-week extension in Q1 if we clear this promo at the requested yield."
                    </p>
                 </div>
                 <div className="space-y-6">
                    <div className="flex gap-4 items-start pl-2">
                       <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 font-black text-[10px]">V2</div>
                       <div>
                          <h5 className="text-[13px] font-black text-slate-900 uppercase">RSM Feedback Applied</h5>
                          <p className="text-[11px] text-slate-500 font-medium">Pricing adjusted to include weekend premium loading as per regional strategy. — Oct 29, 11:00 AM</p>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="bg-indigo-50 border border-indigo-100 rounded-[2.5rem] p-10 shadow-sm">
              <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-10 flex items-center gap-2">
                <AlertTriangle size={16} /> Audit Decision
              </h3>
              <div className="space-y-4">
                 <button className="w-full flex items-center justify-center gap-3 py-5 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all">
                    <CheckCircle2 size={18} /> Approve Quotation
                 </button>
                 <button className="w-full flex items-center justify-center gap-3 py-5 bg-rose-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-rose-500/20 hover:bg-rose-700 transition-all">
                    <XCircle size={18} /> Reject & Recalibrate
                 </button>
                 <div className="pt-4 mt-4 border-t border-indigo-200">
                   <button className="w-full py-4 bg-white border border-indigo-200 text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Escalate to Commercial Head</button>
                 </div>
              </div>
           </div>

           <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Pricing Health Tip</p>
              <p className="text-[11px] font-medium text-slate-400 leading-relaxed">
                Samsung India is currently a Net Yield Positive account for the territory. A 4% exception here maintains the relationship without breaching regional profitability thresholds.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RSMQuotationDetail;
