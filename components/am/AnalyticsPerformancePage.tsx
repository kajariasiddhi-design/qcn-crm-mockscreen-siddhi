
import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, ReferenceLine
} from 'recharts';
import { 
  TrendingUp, FileCheck, Users, CheckSquare, 
  Zap, ArrowUpRight, Check, Target, Download
} from 'lucide-react';

const playbackData = [
  { day: 'Mon', rate: 97.2, team: 96.1 },
  { day: 'Tue', rate: 98.5, team: 95.8 },
  { day: 'Wed', rate: 96.8, team: 96.5 },
  { day: 'Thu', rate: 99.1, team: 97.2 },
  { day: 'Fri', rate: 95.4, team: 95.9 },
  { day: 'Sat', rate: 98.2, team: 96.8 },
  { day: 'Sun', rate: 97.9, team: 96.2 },
];

const ticketStats = [
  { label: 'Tickets Raised', value: 24, status: 'total' },
  { label: 'Resolved within SLA', value: 18, status: 'resolved' },
  { label: 'Resolved outside SLA', value: 4, status: 'breached' },
  { label: 'Open Tickets', value: 2, status: 'open' },
];

const rawQuotationData = [
  { month: "Aug'24", value: 45.2, teamValue: 40 },
  { month: "Sep'24", value: 58.5, teamValue: 52 },
  { month: "Oct'24", value: 52.4, teamValue: 48 },
];

const meetingData = [
  { day: 'Oct 23', meetings: 3, team: 2.5 },
  { day: 'Oct 24', meetings: 4, team: 3 },
  { day: 'Oct 25', meetings: 2, team: 3 },
  { day: 'Oct 26', meetings: 3, team: 2 },
  { day: 'Oct 27', meetings: 4, team: 3.5 },
  { day: 'Oct 28', meetings: 2, team: 2 },
  { day: 'Oct 29', meetings: 4, team: 3 },
];

const taskCompletionData = [
  { day: 'Mon', completed: 8, total: 10 },
  { day: 'Tue', completed: 6, total: 6 },
  { day: 'Wed', completed: 9, total: 12 },
  { day: 'Thu', completed: 11, total: 12 },
  { day: 'Fri', completed: 7, total: 8 },
  { day: 'Sat', completed: 4, total: 5 },
  { day: 'Sun', completed: 2, total: 2 },
].map(d => ({ ...d, rate: (d.completed / d.total) * 100 }));

const ProgressBar: React.FC<{ label: string; percentage: number; target: string; current: string; color: string }> = ({ label, percentage, target, current, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-sm font-black text-slate-900">{current} achieved</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-black text-slate-900">{percentage}%</p>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Target: {target}</p>
      </div>
    </div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-1000 ${color}`} style={{ width: `${percentage}%` }} />
    </div>
  </div>
);

const AnalyticsPerformancePage: React.FC = () => {
  const [showBenchmarks, setShowBenchmarks] = useState(false);
  const [activeQuoteFilters, setActiveQuoteFilters] = useState<string[]>(['SPARQ', 'Non-SPARQ']);

  const isOnlySparq = activeQuoteFilters.includes('SPARQ') && !activeQuoteFilters.includes('Non-SPARQ');
  const isOnlyNonSparq = !activeQuoteFilters.includes('SPARQ') && activeQuoteFilters.includes('Non-SPARQ');

  const filteredQuotationData = rawQuotationData.map(d => {
    let multiplier = 1.0;
    if (isOnlySparq) multiplier = 0.15;
    else if (isOnlyNonSparq) multiplier = 0.85;
    return { ...d, value: d.value * multiplier, teamValue: d.teamValue * multiplier };
  });

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen flex flex-col gap-8">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Analytics & Performance</h1>
          <p className="text-sm text-slate-500 font-medium">Core business KPIs and operational monitoring.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowBenchmarks(!showBenchmarks)} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all shadow-sm ${showBenchmarks ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
            <Zap size={18} className={showBenchmarks ? 'text-blue-100' : 'text-blue-600'} />
            {showBenchmarks ? 'Benchmarks On' : 'Show Benchmarks'}
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
            <Download size={16} className="text-blue-400" />
            Export Data
          </button>
        </div>
      </div>

      {/* 1. Revenue Achievement - Shifted to Top */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-8">
          <Target className="text-blue-600" size={20} />
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Revenue Achievement</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <ProgressBar label="Oct 2025" percentage={84} target="₹ 8.5L" current="₹ 7.14L" color="bg-blue-500" />
          <ProgressBar label="Q3 FY25" percentage={72} target="₹ 25.0L" current="₹ 18.0L" color="bg-indigo-500" />
          <ProgressBar label="Annual Target" percentage={68} target="₹ 1.2 Cr" current="₹ 81.6L" color="bg-emerald-500" />
        </div>
      </div>

      {/* 2. Business Activity Charts - Quotations, Meetings, Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quotations */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileCheck size={18} className="text-blue-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Quotations</h3>
              </div>
              <p className="text-[10px] text-slate-500 font-bold">Value booked in L3M (₹ lakhs)</p>
            </div>
          </div>
          <div className="h-48 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredQuotationData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9, fontWeight: 700}} interval={0} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
                  formatter={(val, name) => [`₹${val}L`, name === 'value' ? 'Value' : 'Team Avg']}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                {showBenchmarks && <Bar dataKey="teamValue" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={24} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Meetings */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Users size={18} className="text-indigo-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Meetings</h3>
              </div>
              <p className="text-[10px] text-slate-500 font-bold">Activity velocity (7D)</p>
            </div>
          </div>
          <div className="h-48 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={meetingData} margin={{ left: 5, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 8, fontWeight: 700}} interval={0} padding={{ left: 5, right: 5 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
                  formatter={(val, name) => [val, name === 'meetings' ? 'Meetings' : 'Team Avg']}
                />
                <Line type="monotone" dataKey="meetings" stroke="#6366f1" strokeWidth={3} dot={{r: 3, fill: '#6366f1'}} />
                {showBenchmarks && <Line type="monotone" dataKey="team" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="4 4" dot={false} />}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <CheckSquare size={18} className="text-amber-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Tasks Done</h3>
              </div>
              <p className="text-[10px] text-slate-500 font-bold">Goal adherence rate</p>
            </div>
          </div>
          <div className="h-48 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={taskCompletionData} margin={{ left: 5, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9, fontWeight: 700}} interval={0} padding={{ left: 5, right: 5 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
                  formatter={(val) => [`${Math.round(val as number)}%`, 'Rate']}
                />
                <Line type="monotone" dataKey="rate" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Operational Analytics - Playback & Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={20} className="text-emerald-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Playback Run-Rate</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium">7-Day territory compliance.</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100 uppercase">Target: 95%+</div>
          </div>
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={playbackData} margin={{ left: 5, right: 35, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} interval={0} />
                <YAxis hide domain={[85, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} 
                  formatter={(val, name) => [`${val}%`, name === 'rate' ? 'Run-rate' : 'Team Avg']}
                />
                <ReferenceLine y={95} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: '95%', position: 'right', fill: '#d97706', fontSize: 10, fontWeight: 800 }} />
                <Line type="linear" dataKey="rate" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} />
                {showBenchmarks && <Line type="linear" dataKey="team" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} />}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 h-full">
          {ticketStats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <h4 className={`text-5xl font-black tracking-tight ${
                  stat.status === 'total' ? 'text-slate-900' : 
                  stat.status === 'resolved' ? 'text-emerald-600' : 
                  stat.status === 'breached' ? 'text-rose-600' : 
                  'text-amber-600'
                }`}>{stat.value}</h4>
              </div>
              {showBenchmarks && (
                <div className="flex items-center gap-1.5 pt-3 border-t border-slate-50 mt-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase">Avg: {stat.value - 2}</span>
                  <ArrowUpRight size={14} className="text-emerald-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto py-6 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default AnalyticsPerformancePage;
