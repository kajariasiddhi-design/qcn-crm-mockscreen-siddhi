
import React from 'react';
import { 
  Edit3, Upload, CheckCircle2, 
  Calendar, History, Star, 
  Tag, MapPin, Phone, FileText,
  ArrowUpRight, ChevronLeft, AlertTriangle,
  Zap, ThumbsUp, TrendingUp
} from 'lucide-react';
import { AccountData } from './RSMAccountsPage';

interface RSMAccountDetailsProps {
  account: AccountData;
  onBack: () => void;
}

const RSMAccountDetails: React.FC<RSMAccountDetailsProps> = ({ account, onBack }) => {
  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in slide-in-from-right duration-500">
      {/* Breadcrumb & Actions */}
      <div className="flex justify-between items-center mb-6">
         <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <button onClick={onBack} className="hover:text-blue-600 transition-colors">Overview</button>
            <span>&gt;</span>
            <span className="text-slate-900">Client details</span>
         </div>
         <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
               <Edit3 size={12} /> Edit Details
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
               <Upload size={12} /> Export
            </button>
         </div>
      </div>

      {/* Main Account Header Card */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mb-8">
         <div className="grid grid-cols-12 gap-8 items-stretch">
            {/* Left Column: Core Info */}
            <div className="col-span-5 flex gap-6">
              <div className="w-16 h-16 rounded-[1.25rem] bg-violet-100 flex items-center justify-center text-violet-600 font-black text-2xl shrink-0">
                {account.name.substring(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none">{account.name}</h1>
                  <span className="bg-emerald-50 text-emerald-600 text-[8px] font-black px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest leading-none">
                    Campaign Active
                  </span>
                </div>
                <div className="space-y-1 mb-6">
                  <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><Tag size={12} className="text-slate-300 shrink-0" /> SEGMENT: <span className="text-slate-600">RETAIL</span></span>
                    <span className="flex items-center gap-1.5"><MapPin size={12} className="text-slate-300 shrink-0" /> TERRITORY: <span className="text-slate-600">{account.territory.toUpperCase()}</span></span>
                  </div>
                  <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-slate-300 shrink-0" /> TYPE: <span className="text-slate-600">NATIONAL | NEW CLIENT</span></span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Brand Details</p>
                    <p className="text-[12px] font-black text-slate-800 uppercase">Brands: <span className="text-blue-600">SONATA, FASTRACK</span></p>
                  </div>
                  
                  {/* Contact Info: Reorganized to single row */}
                  <div className="flex items-center gap-6 pt-2">
                    <div className="shrink-0">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Anand Kumar</p>
                      <p className="text-[11px] font-black text-slate-900 uppercase leading-none">Brand Manager</p>
                    </div>
                    <div className="h-6 w-px bg-slate-100 shrink-0" />
                    <p className="text-[11px] font-bold text-slate-600 flex items-center gap-2 whitespace-nowrap">
                      <Phone size={12} className="text-slate-300 shrink-0" /> +91 98765 43210
                    </p>
                    <div className="h-6 w-px bg-slate-100 shrink-0" />
                    <p className="text-[11px] font-bold text-slate-600 flex items-center gap-2 whitespace-nowrap">
                      <FileText size={12} className="text-slate-300 shrink-0" /> anand.k@titan.co.in
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Column: LTV card in the blank space */}
            <div className="col-span-3 flex items-center justify-center border-l border-slate-50 px-6">
              <div className="bg-[#f0fdf4] border border-[#dcfce7] py-6 px-4 rounded-[1.5rem] text-center shadow-sm w-full min-h-[110px] flex flex-col justify-center">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">LTV Till Date</p>
                <div className="flex items-center justify-center">
                   <p className="text-[26px] font-black text-slate-900 tracking-tight leading-none whitespace-nowrap">
                      ₹ {(account.ltv).toLocaleString('en-IN')}
                   </p>
                </div>
              </div>
            </div>

            {/* Right Column: Ownership (top) and Credit (bottom) */}
            <div className="col-span-4 border-l border-slate-50 pl-8 flex flex-col justify-between">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Account Ownership</p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                    <span className="text-slate-400 font-black tracking-widest text-[8px]">Sales Exec</span>
                    <span className="text-slate-900 ml-4 truncate">{account.asm}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                    <span className="text-slate-400 font-black tracking-widest text-[8px]">Sales Mgr</span>
                    <span className="text-slate-900 ml-4 truncate">Priya Sharma</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                    <span className="text-slate-400 font-black tracking-widest text-[8px]">RSM</span>
                    <span className="text-slate-900 ml-4 truncate">Rahul Singh</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50">
                 <div className="flex items-center gap-2 mb-2">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Credit Status</span>
                    <span className="bg-amber-100 text-amber-700 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest leading-none">Due</span>
                 </div>
                 <div className="flex items-baseline">
                    <p className="text-[13px] font-black text-slate-900 tracking-tight leading-none">
                      ₹ 1,00,000 <span className="text-slate-400 font-bold uppercase text-[8px] ml-1.5">for 3 days</span>
                    </p>
                 </div>
              </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
         {/* Meeting Recap & Live Issue */}
         <div className="bg-white rounded-[1.5rem] border border-slate-200 p-6 shadow-sm">
            <div className="mb-6">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><History size={14} /> Last Meeting Recap</h3>
                  <button className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline">View History</button>
               </div>
               <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                     <Calendar size={14} className="text-emerald-600" />
                     <span className="text-xs font-black text-emerald-800 uppercase">Oct 20, 2023</span>
                  </div>
                  <p className="text-xs font-medium text-slate-800 italic mb-4">"Met Anand to review final creative set. Sign-off complete for upcoming festive promos."</p>
                  <div className="flex justify-between items-center border-t border-emerald-100 pt-3">
                     <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Outcome: Creative Approved</span>
                     <CheckCircle2 size={16} className="text-emerald-500" />
                  </div>
               </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
               <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={14} className="text-rose-500" />
                  <h3 className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Live Issue</h3>
               </div>
               <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                  <p className="text-xs font-bold text-rose-900 leading-tight">
                    Proof of execution to be shared for Wave Cinemas Screen 3
                  </p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">Logged: Today, 11:30 AM</p>
               </div>
            </div>
         </div>

         {/* Campaign Info */}
         <div className="bg-white rounded-[1.5rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Star size={14} className="text-amber-500" /> Current Campaign</h3>
                  <span className="bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase">Live</span>
               </div>
               <div className="mb-6">
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-1">Festive Promo 2023</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: CAM-56789</p>
               </div>
               <div className="flex justify-between mb-4">
                  <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Movie</p>
                     <p className="text-sm font-bold text-slate-900">Jawan</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Budget</p>
                     <p className="text-sm font-bold text-slate-900">₹ 5,00,000</p>
                  </div>
               </div>
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Timeline</p>
                  <p className="text-xs font-bold text-slate-900">Nov 01 - Dec 31</p>
               </div>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-100">
               <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2 mb-3"><ArrowUpRight size={14} /> Suggested Next Campaign</h3>
               <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-blue-50 transition-colors">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600"><FileText size={14} /></div>
                     <div>
                        <p className="text-sm font-black text-slate-900 uppercase">Dunki</p>
                        <p className="text-[9px] font-bold text-blue-600 uppercase">Reason: Star cast - Shah Rukh Khan</p>
                     </div>
                  </div>
                  <ChevronLeft size={16} className="rotate-180 text-blue-400 shrink-0" />
               </div>
            </div>
         </div>
      </div>

      {/* Intelligence Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-2 bg-white rounded-[1.5rem] border border-slate-200 p-6 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6"><Zap size={14} className="text-indigo-500" /> Intelligence</h3>
            <div className="grid grid-cols-2 gap-8">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Theater and TG Preferences</p>
                  <div className="flex gap-2 mb-4">
                     <span className="px-2 py-1 bg-violet-50 text-violet-700 text-[9px] font-black uppercase rounded border border-violet-100">Premium Screens</span>
                     <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[9px] font-black uppercase rounded border border-blue-100">Youth-Heavy</span>
                  </div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Star Cast / Ambassadors</p>
                  <div className="flex gap-2">
                     <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[9px] font-black uppercase rounded">Shah Rukh Khan</span>
                     <span className="px-2 py-1 bg-rose-50 text-rose-600 text-[9px] font-black uppercase rounded border border-rose-100">Deepika Padukone</span>
                  </div>
               </div>
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Client Notes</p>
                  <div className="space-y-3">
                     <div className="flex items-start gap-2">
                        <ThumbsUp size={12} className="text-emerald-500 mt-0.5 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-700">Client prefers: One-week long campaigns</span>
                     </div>
                     <div className="flex items-start gap-2">
                        <AlertTriangle size={12} className="text-rose-500 mt-0.5 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-700">Client hates: Animated movies</span>
                     </div>
                  </div>
               </div>
            </div>
            <div className="grid grid-cols-2 gap-8 mt-6 pt-6 border-t border-slate-100">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Seasonality</p>
                  <span className="px-2 py-1 bg-amber-50 text-amber-600 text-[9px] font-black uppercase rounded border border-amber-100 flex items-center gap-1 w-fit"><TrendingUp size={10} /> Peak Upcoming</span>
               </div>
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Key Dates</p>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-700">
                     <Calendar size={12} className="text-blue-500" /> Store Anniversary - Nov 15
                  </div>
               </div>
            </div>
         </div>

         <div className="bg-white rounded-[1.5rem] border border-slate-200 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><AlertTriangle size={14} className="text-rose-500" /> Execution</h3>
               <button className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline">Logs</button>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-4">
               <div className="flex items-start gap-3 mb-4">
                  <div className="p-1.5 bg-rose-100 rounded text-rose-600 shrink-0"><AlertTriangle size={16} /></div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">Screen closed - M2K Cinemas Screen 2</p>
               </div>
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Ticket Details</p>
               <p className="text-[10px] font-bold text-slate-900 mb-4">ST-12345 <span className="text-slate-300 mx-1">|</span> 20 Oct, 10:00 AM</p>
               <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">
                  <CheckCircle2 size={12} /> Resolved (20 Oct, 03:00 PM)
               </div>
               <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-[10px] font-bold text-emerald-800">
                  Replacement: <span className="text-blue-600 underline cursor-pointer">M2K Cinemas Screen 3</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default RSMAccountDetails;
