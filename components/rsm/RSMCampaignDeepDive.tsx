
import React from 'react';
import { 
  ChevronLeft, ShieldCheck, Target, TrendingUp, DollarSign, LayoutGrid, FileSearch, AlertCircle
} from 'lucide-react';

const RSMCampaignDeepDive: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in slide-in-from-right duration-500">
      <button onClick={onBack} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 hover:text-indigo-600 transition-all">
        <ChevronLeft size={16} /> Back to Radar Feed
      </button>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm mb-10">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-indigo-900 text-white rounded-3xl flex items-center justify-center shadow-2xl">
              <ShieldCheck size={40} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Amazon Prime - Delivery Audit</h1>
                <span className="px-3 py-1 bg-rose-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest animate-pulse">Late Stage Intervention</span>
              </div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">AM Owner: Rahul Khanna • Focus: Animal (Blockbuster Window)</p>
            </div>
          </div>
          <div className="bg-slate-900 px-10 py-6 rounded-[2.5rem] text-right shadow-xl">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Consumption Pace</p>
             <p className="text-4xl font-black text-white tracking-tighter">85% <span className="text-sm text-indigo-400">Yield Risk</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
              <div className="flex items-center justify-between mb-10 border-b border-slate-50 pb-4">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Target size={18} className="text-indigo-600" /> Regional Compliance Audit</h3>
                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Action Required: Verify POE Logs</span>
              </div>
              <div className="grid grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div className="flex justify-between items-end border-b border-slate-50 pb-4">
                       <div><p className="text-[10px] font-black text-slate-400 uppercase mb-1">Playout Variance</p><p className="text-lg font-black text-rose-600">-12% Under-delivery</p></div>
                    </div>
                    <div className="flex justify-between items-end border-b border-slate-50 pb-4">
                       <div><p className="text-[10px] font-black text-slate-400 uppercase mb-1">Regional Threshold</p><p className="text-lg font-black text-slate-900">95% Compliance Target</p></div>
                    </div>
                 </div>
                 <div className="p-8 bg-indigo-50 border border-indigo-100 rounded-[2rem]">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2"><AlertCircle size={14} /> Triage Insight</p>
                    <p className="text-[13px] font-medium text-slate-700 italic leading-relaxed">
                      "Amazon Prime is at 85% budget consumption but North 2 multiplexes show inconsistent playout logs for the 'Animal' trailer mix. Risk of billing dispute if POE is not reconciled before campaign wrap-up."
                    </p>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-8"><LayoutGrid size={18} className="text-blue-600" /> Regional Screen Audit</h3>
              <div className="grid grid-cols-3 gap-6">
                 <div className="p-6 bg-slate-50 rounded-3xl text-center"><p className="text-2xl font-black text-slate-900">450</p><p className="text-[9px] font-bold text-slate-400 uppercase">Total regional Screens</p></div>
                 <div className="p-6 bg-indigo-50 rounded-3xl text-center border border-indigo-100"><p className="text-2xl font-black text-indigo-700">312</p><p className="text-[9px] font-bold text-indigo-400 uppercase">Premium Multiplexes</p></div>
                 <div className="p-6 bg-rose-50 rounded-3xl text-center border border-rose-100"><p className="text-2xl font-black text-rose-700">138</p><p className="text-[9px] font-bold text-rose-400 uppercase">Audit-Pending Screens</p></div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 shadow-2xl flex flex-col justify-between h-full">
              <div>
                <h3 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 mb-8"><FileSearch size={18} /> Intervention Command</h3>
                <p className="text-sm font-medium text-slate-400 leading-relaxed mb-10">Select intervention path to resolve playout variance and protect regional yield for this account.</p>
              </div>
              <div className="space-y-4">
                 <button className="w-full py-5 bg-indigo-600 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all">Deep Audit Proof of Execution</button>
                 <button className="w-full py-5 bg-white text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-md">Instruct AM Intervention</button>
                 <button className="w-full py-4 bg-transparent border border-white/10 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest">Log Performance Review</button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RSMCampaignDeepDive;
