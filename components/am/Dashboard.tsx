
import React from 'react';
import { 
  Target, 
  TrendingUp, 
  Zap, 
  Phone, 
  Clock, 
  Plane, 
  ChevronRight,
  MoreVertical,
  Calendar
} from 'lucide-react';

const ProgressBar: React.FC<{ label: string; percentage: number; target: string; current: string; color: string }> = ({ label, percentage, target, current, color }) => (
  <div className="space-y-3">
    <div className="flex justify-between items-end">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-sm font-black text-slate-900">{current} <span className="text-slate-400 font-bold text-xs whitespace-nowrap">achieved</span></p>
      </div>
      <div className="text-right">
        <p className="text-lg font-black text-slate-900">{percentage}%</p>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Target: {target}</p>
      </div>
    </div>
    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
      <div 
        className={`h-full rounded-full transition-all duration-1000 ${color}`} 
        style={{ width: `${percentage}%` }}
      />
    </div>
  </div>
);

const TaskCard: React.FC<{
  type: string;
  isKeyAccount?: boolean;
  client: string;
  description: string;
  time: string;
  timeColor?: string;
  icon: React.ReactNode;
  iconBg: string;
}> = ({ type, isKeyAccount, client, description, time, timeColor = "text-slate-400", icon, iconBg }) => (
  <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:border-blue-300 transition-all group">
    <div className="flex justify-between items-center mb-4">
      <div className="flex items-center gap-3">
        <div className={`p-1.5 rounded-lg ${iconBg}`}>
          {icon}
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{type}</span>
        {isKeyAccount && (
          <span className="px-2 py-0.5 bg-blue-600 text-white text-[8px] font-black rounded uppercase tracking-tighter flex items-center gap-1">
            <Zap size={8} fill="currentColor" />
            Key Account
          </span>
        )}
      </div>
      <button className="text-slate-300 hover:text-slate-500"><MoreVertical size={16} /></button>
    </div>
    <div className="mb-6">
      <h4 className="text-base font-black text-slate-900 mb-0.5 tracking-tight">{client}</h4>
      <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
    </div>
    <div className="flex items-center justify-between mt-auto">
      <div className="flex items-center gap-1.5 font-black text-[10px] uppercase tracking-wider">
        <Clock size={12} className={timeColor} />
        <span className={timeColor}>{time}</span>
      </div>
      <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">
        Update Status
      </button>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Overview</h1>
          <p className="text-sm text-slate-500 font-medium">Performance monitoring for Oct 2025</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <Calendar size={16} className="text-slate-400" />
            OCT 2025
          </button>
        </div>
      </div>

      {/* Top Half - Revenue Achievement Progress Bars */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm mb-8">
        <div className="flex items-center gap-2 mb-8">
          <Target className="text-blue-600" size={20} />
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Revenue Achievement</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <ProgressBar 
            label="Current Month (Oct)" 
            percentage={84} 
            target="₹ 8.5L" 
            current="₹ 7.14L" 
            color="bg-blue-500" 
          />
          <ProgressBar 
            label="Current Quarter (Q3)" 
            percentage={72} 
            target="₹ 25.0L" 
            current="₹ 18.0L" 
            color="bg-indigo-500" 
          />
          <ProgressBar 
            label="Current Year (FY25)" 
            percentage={68} 
            target="₹ 1.2 Cr" 
            current="₹ 81.6L" 
            color="bg-emerald-500" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Bottom Left - Today's Playback Run-Rate */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="text-emerald-600" size={20} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Playback Run-Rate</h2>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div className="relative w-48 h-48 flex items-center justify-center mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-slate-100"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeDasharray={552}
                  strokeDashoffset={552 - (552 * 97.2) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                  className="text-emerald-500 transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-slate-900 leading-none">97.2%</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Territory Avg</span>
              </div>
            </div>
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Target Benchmark</span>
                <span className="text-xs font-black text-emerald-900">95.0%</span>
              </div>
              <p className="text-[10px] text-center text-slate-400 font-medium italic">Playback compliance is currently 2.2% above target.</p>
            </div>
          </div>
        </div>

        {/* Bottom Middle - Today's Tasks */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center gap-2 px-2 mb-2">
            <Zap className="text-amber-500" size={18} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Priority Tasks</h2>
          </div>
          <TaskCard 
            type="CALL"
            isKeyAccount={true}
            client="Titan Company Ltd."
            description="Follow up on Sonata Diwali proposal"
            time="TODAY, 2:00 PM"
            icon={<Phone size={14} />}
            iconBg="bg-slate-100 text-slate-500"
          />
          <TaskCard 
            type="SERVICE TASK"
            client="Coca-Cola India"
            description="Screen closure: M2K Cinemas Screen 1 - replacement needed"
            time="IN 45 MINS"
            timeColor="text-amber-600"
            icon={<Zap size={14} />}
            iconBg="bg-amber-100 text-amber-600"
          />
          <button className="w-full py-4 border-2 border-dashed border-slate-200 rounded-3xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-blue-400 hover:text-blue-600 transition-all group flex items-center justify-center gap-2">
            View All Tasks
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Bottom Right - Travel Upcoming */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <Plane className="text-blue-600" size={20} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Travel Upcoming</h2>
          </div>
          <div className="p-6 bg-blue-50/50 rounded-[2rem] border border-blue-100 flex-1 flex flex-col">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm mb-6">
              <Plane size={24} />
            </div>
            <div className="space-y-4 mb-8">
              <div>
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">In-person meeting</p>
                <h3 className="text-lg font-black text-slate-900 leading-tight">Pepsico India (Chandigarh)</h3>
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</p>
                  <p className="text-sm font-black text-slate-900">Oct 28, 2025</p>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Time</p>
                  <p className="text-sm font-black text-slate-900 whitespace-nowrap uppercase">08:00 AM - 11:00 AM</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-auto py-3 bg-white border border-blue-200 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-50 transition-all shadow-sm">
              Travel Logistics
            </button>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-12">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default Dashboard;
