
import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, 
  LineChart, Line, Legend, ReferenceLine
} from 'recharts';
import { 
  TrendingUp, Clock, AlertCircle, FileCheck, Users, CheckSquare, 
  Zap, ArrowUpRight, ArrowDownRight, Check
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
  { day: 'Oct 23', meetings: 4, team: 3 },
  { day: 'Oct 24', meetings: 6, team: 5 },
  { day: 'Oct 25', meetings: 2, team: 4 },
  { day: 'Oct 26', meetings: 3, team: 3 },
  { day: 'Oct 27', meetings: 5, team: 4 },
  { day: 'Oct 28', meetings: 7, team: 5 },
  { day: 'Oct 29', meetings: 4, team: 4 },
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

const AnalyticsPage: React.FC = () => {
  const [showBenchmarks, setShowBenchmarks] = useState(false);
  const [activeQuoteFilters, setActiveQuoteFilters] = useState<string[]>(['SPARQ', 'Non-SPARQ']);

  const toggleQuoteFilter = (f: string) => {
    setActiveQuoteFilters(prev => {
      const next = prev.includes(f) ? prev.filter(item => item !== f) : [...prev, f];
      return next.length === 0 ? prev : next;
    });
  };

  const isOnlySparq = activeQuoteFilters.includes('SPARQ') && !activeQuoteFilters.includes('Non-SPARQ');
  const isOnlyNonSparq = !activeQuoteFilters.includes('SPARQ') && activeQuoteFilters.includes('Non-SPARQ');

  const filteredQuotationData = rawQuotationData.map(d => {
    let multiplier = 1.0;
    if (isOnlySparq) multiplier = 0.15;
    else if (isOnlyNonSparq) multiplier = 0.85;
    
    return {
      ...d,
      value: d.value * multiplier,
      teamValue: d.teamValue * multiplier
    };
  });

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-500 font-medium">Territory performance and operations monitoring.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowBenchmarks(!showBenchmarks)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all shadow-sm ${
              showBenchmarks 
                ? 'bg-blue-600 text-white shadow-blue-200' 
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Zap size={18} className={showBenchmarks ? 'text-blue-100' : 'text-blue-600'} />
            {showBenchmarks ? 'Benchmarks On' : 'Show Benchmarks'}
          </button>
        </div>
      </div>

      {/* Top Half - Operations & Run Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Playback Run Rate Visualisation */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={20} className="text-emerald-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Playback Run-Rate</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-tight">7-Day playback compliance across territory.</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100 uppercase">
              Target: 95%+
            </div>
          </div>
          
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={playbackData} margin={{ left: 10, right: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} 
                  interval={0} 
                  padding={{ left: 10, right: 10 }}
                />
                <YAxis domain={[90, 100]} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any, name: string) => [
                    `${parseFloat(value).toFixed(1)}%`, 
                    name === 'rate' ? 'Run-Rate' : 'Team Avg'
                  ]}
                />
                <ReferenceLine 
                  y={95} 
                  stroke="#f59e0b" 
                  strokeDasharray="3 3" 
                  label={{ position: 'right', value: '95%', fill: '#d97706', fontSize: 10, fontWeight: 900 }} 
                />
                <Line 
                  type="linear" 
                  dataKey="rate" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }}
                  name="rate"
                />
                {showBenchmarks && (
                  <Line 
                    type="linear" 
                    dataKey="team" 
                    stroke="#94a3b8" 
                    strokeWidth={2} 
                    strokeDasharray="5 5" 
                    dot={{ r: 3, fill: '#94a3b8', strokeWidth: 1, stroke: '#fff' }} 
                    name="team" 
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service Tickets Cards */}
        <div className="grid grid-cols-2 gap-6 h-full">
          {ticketStats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <h4 className={`text-6xl font-black tracking-tight ${
                  stat.status === 'total' ? 'text-slate-900' :
                  stat.status === 'resolved' ? 'text-emerald-600' :
                  stat.status === 'breached' ? 'text-rose-600' : 'text-amber-600'
                }`}>
                  {stat.value}
                </h4>
              </div>
              {showBenchmarks && (
                <div className="flex items-center gap-1.5 pt-4 border-t border-slate-50 mt-4">
                  <span className="text-[12px] font-black text-slate-500 uppercase">Team Avg: {stat.value - 2}</span>
                  {stat.status === 'resolved' ? <ArrowUpRight size={14} className="text-emerald-500" /> : <ArrowDownRight size={14} className="text-rose-500" />}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Half - Business & Personal Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Quotations Generated Visual (Value only) */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileCheck size={20} className="text-blue-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Quotations</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-tight">Value booked in L3M</p>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {['SPARQ', 'Non-SPARQ'].map((f) => (
                <button 
                  key={f}
                  onClick={() => toggleQuoteFilter(f)}
                  className={`px-3 py-1 text-[9px] font-black rounded uppercase transition-all whitespace-nowrap flex items-center gap-1 ${
                    activeQuoteFilters.includes(f) ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'
                  }`}
                >
                  {activeQuoteFilters.includes(f) && <Check size={10} />}
                  {f}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredQuotationData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} interval={0} />
                <YAxis domain={[0, 80]} hide />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  itemSorter={(item) => (item.dataKey === 'value' ? -1 : 1)}
                  formatter={(value: any, name: string) => [
                    `₹${parseFloat(value).toFixed(1)}L`, 
                    name === 'value' ? 'Value' : 'Team Avg'
                  ]}
                />
                <Bar dataKey="value" name="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                {showBenchmarks && (
                  <Bar dataKey="teamValue" name="teamValue" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={32} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Meetings Conducted (Rolling 7 Days) */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Users size={20} className="text-indigo-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Meetings</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-tight">Sales activity velocity (Rolling 7D).</p>
            </div>
            {showBenchmarks && (
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase">
                <span className="w-2 h-2 bg-slate-400 rounded-full" /> Team Avg
              </div>
            )}
          </div>
          
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={meetingData} margin={{ left: 10, right: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 9, fontWeight: 700}} 
                  interval={0}
                  padding={{ left: 10, right: 10 }}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any, name: string) => [
                    value, 
                    name === 'meetings' ? 'Meetings' : 'Team Avg'
                  ]}
                />
                <Line type="linear" dataKey="meetings" stroke="#6366f1" strokeWidth={4} dot={{r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff'}} name="meetings" />
                {showBenchmarks && (
                  <Line 
                    type="linear" 
                    dataKey="team" 
                    stroke="#94a3b8" 
                    strokeWidth={2} 
                    strokeDasharray="4 4" 
                    dot={false} 
                    name="team"
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Completion Data (Straight Line Graph) */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <CheckSquare size={20} className="text-amber-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Tasks Done</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-tight">Personal efficiency & goal adherence.</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">WTD Rate</p>
              <p className="text-lg font-black text-emerald-600">84%</p>
            </div>
          </div>
          
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={taskCompletionData} margin={{ top: 20, left: 10, right: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} 
                  interval={0}
                  padding={{ left: 10, right: 10 }}
                />
                <YAxis domain={[0, 110]} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any) => [`${parseFloat(value).toFixed(0)}%`, 'Completion Rate']}
                />
                <Line 
                  type="linear" 
                  dataKey="rate" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 5, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-12">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default AnalyticsPage;
