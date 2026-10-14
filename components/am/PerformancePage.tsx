
import React from 'react';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Zap, 
  Activity, 
  Clock, 
  Briefcase, 
  CheckCircle2, 
  Download, 
  FileText,
  Info,
  Calendar,
  Users
} from 'lucide-react';

const MetricCard: React.FC<{ 
  title: string; 
  score: string | number; 
  subtext?: string; 
  icon: React.ReactNode; 
  colorClass: string;
  max?: string;
}> = ({ title, score, subtext, icon, colorClass, max = "/10" }) => (
  <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between group hover:border-blue-300 transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2.5 rounded-xl ${colorClass} shrink-0`}>
        {icon}
      </div>
      {subtext && (
        <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-tighter bg-slate-50 px-2 py-1 rounded-lg">
          <Info size={10} />
          {subtext}
        </div>
      )}
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <div className="flex items-baseline gap-0.5">
        <h4 className="text-3xl font-black text-slate-900 tracking-tight">{score}</h4>
        <span className="text-sm font-bold text-slate-400">{max}</span>
      </div>
    </div>
  </div>
);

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

const PerformancePage: React.FC = () => {
  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Performance</h1>
          <p className="text-sm text-slate-500 font-medium">Track your performance and productivity metrics.</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
          <Download size={16} className="text-blue-400" />
          Download Latest Scorecard
        </button>
      </div>

      {/* Revenue Achievement Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm mb-10">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Performance Metrics Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <Activity className="text-rose-500" size={20} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Performance Metrics</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricCard 
              title="Performance Score" 
              score="8.4" 
              max="/10"
              subtext="fairness-adjusted"
              icon={<Trophy size={20} />} 
              colorClass="bg-rose-50 text-rose-600" 
            />
            <MetricCard 
              title="Conversion effectiveness" 
              score="7.6" 
              max="/10"
              icon={<TrendingUp size={20} />} 
              colorClass="bg-emerald-50 text-emerald-600" 
            />
            <MetricCard 
              title="Sales velocity" 
              score="6.4" 
              max="/10"
              icon={<Zap size={20} />} 
              colorClass="bg-amber-50 text-amber-600" 
            />
            <MetricCard 
              title="Service handling" 
              score="9.8" 
              max="/10"
              icon={<CheckCircle2 size={20} />} 
              colorClass="bg-blue-50 text-blue-600" 
            />
          </div>
        </div>

        {/* Productivity / Activity Metrics Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <Users className="text-indigo-500" size={20} />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Productivity</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricCard 
              title="Meeting productivity" 
              score="7.8" 
              max="/10"
              subtext="territory-adjusted"
              icon={<Calendar size={20} />} 
              colorClass="bg-indigo-50 text-indigo-600" 
            />
            <MetricCard 
              title="Productivity ratio" 
              score="3.2 : 1" 
              max=""
              subtext="client time : travel time"
              icon={<Clock size={20} />} 
              colorClass="bg-slate-100 text-slate-600" 
            />
            <MetricCard 
              title="Contact intensity" 
              score="8.8" 
              max="/10"
              icon={<Activity size={20} />} 
              colorClass="bg-violet-50 text-violet-600" 
            />
            <MetricCard 
              title="Task reliability" 
              score="9.2" 
              max="/10"
              icon={<Briefcase size={20} />} 
              colorClass="bg-cyan-50 text-cyan-600" 
            />
          </div>
        </div>
      </div>

      <div className="mt-20 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-12">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default PerformancePage;
