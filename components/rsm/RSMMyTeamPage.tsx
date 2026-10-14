import React, { useState, useMemo } from 'react';
import { 
  Users, TrendingUp, UserPlus, Activity, Search, ChevronDown, MoreHorizontal, 
  X, ArrowRight, Phone, FileText, CheckCircle2, AlertCircle, Clock, PieChart,
  ListTodo, Zap
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  territory: string;
  revenue: number; // in Lakhs
  newAccounts: number;
  meetings: number;
  revenueTrend: number; // percentage
  mix: { new: number; existing: number }; // percentages
  signals: string[];
  recentActivity: { type: string; desc: string; time: string }[];
  attentionItems: string[];
  tasks: { id: string; client: string; action: string; status: string }[];
  categoryData: Record<string, { revenue: number, newAccounts: number, meetings: number, mix: { new: number, existing: number } }>;
}

const CATEGORIES = ['All Categories', 'FMCG', 'Industrial Goods', 'Apparels', 'Automotive', 'Tech'];

const TEAM_DATA: TeamMember[] = [
  {
    id: '1',
    name: 'Rahul Khanna',
    territory: 'North 1',
    revenue: 18.5,
    newAccounts: 4,
    meetings: 24,
    revenueTrend: 12,
    mix: { new: 40, existing: 60 },
    signals: ['Negotiations stalled'],
    recentActivity: [
      { type: 'Meeting', desc: 'Client meeting: Pepsico India', time: '2h ago' },
      { type: 'Proposal', desc: 'Updated proposal for Jindal Steel', time: '5h ago' }
    ],
    attentionItems: [
      '3 proposals in Negotiation stagnant > 15 days',
      'Meeting volume down 10% vs last month'
    ],
    tasks: [
      { id: 't1', client: 'PepsiCo', action: 'Budget sign-off', status: 'Pending' },
      { id: 't2', client: 'Jindal Steel', action: 'Proposal follow-up', status: 'Pending' },
      { id: 't3', client: 'Maruti Suzuki', action: 'POE Review', status: 'Pending' }
    ],
    categoryData: {
      'FMCG': { revenue: 12.0, newAccounts: 2, meetings: 14, mix: { new: 30, existing: 70 } },
      'Industrial Goods': { revenue: 6.5, newAccounts: 2, meetings: 10, mix: { new: 60, existing: 40 } }
    }
  },
  {
    id: '2',
    name: 'Anaya Sharma',
    territory: 'North 2',
    revenue: 12.2,
    newAccounts: 2,
    meetings: 18,
    revenueTrend: -5,
    mix: { new: 75, existing: 25 },
    signals: ['Low recent activity', 'New acquisition low'],
    recentActivity: [
      { type: 'Login', desc: 'System login', time: '1d ago' }
    ],
    attentionItems: [
      'No DSR submitted for yesterday',
      'Low proposal conversion rate (8%)'
    ],
    tasks: [
      { id: 't4', client: 'Netflix India', action: 'Campaign Prep', status: 'Pending' },
      { id: 't5', client: 'Local Dealership', action: 'Territory Visit', status: 'Pending' }
    ],
    categoryData: {
      'FMCG': { revenue: 4.2, newAccounts: 1, meetings: 8, mix: { new: 50, existing: 50 } },
      'Apparels': { revenue: 8.0, newAccounts: 1, meetings: 10, mix: { new: 85, existing: 15 } }
    }
  },
  {
    id: '3',
    name: 'Arjun Kapoor',
    territory: 'Delhi NCR',
    revenue: 24.0,
    newAccounts: 6,
    meetings: 32,
    revenueTrend: 18,
    mix: { new: 20, existing: 80 },
    signals: [],
    recentActivity: [
      { type: 'DSR', desc: 'DSR submitted', time: '1h ago' },
      { type: 'Win', desc: 'Closed deal: Samsung India', time: '3h ago' },
      { type: 'Meeting', desc: 'Site visit: Ambience Mall', time: '6h ago' }
    ],
    attentionItems: [],
    tasks: [
      { id: 't6', client: 'Samsung', action: 'Pricing follow-up', status: 'Pending' },
      { id: 't7', client: 'Titan', action: 'Quarterly review', status: 'Pending' },
      { id: 't8', client: 'Amazon Pay', action: 'Lead validation', status: 'Pending' },
      { id: 't9', client: 'HUL', action: 'Account Review', status: 'Pending' }
    ],
    categoryData: {
      'Tech': { revenue: 20.0, newAccounts: 5, meetings: 25, mix: { new: 15, existing: 85 } },
      'FMCG': { revenue: 4.0, newAccounts: 1, meetings: 7, mix: { new: 45, existing: 55 } }
    }
  }
];

const RSMMyTeamPage: React.FC = () => {
  const [period, setPeriod] = useState<'MTD' | 'QTD' | 'YTD'>('MTD');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const displayData = useMemo(() => {
    let filtered = TEAM_DATA.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.territory.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (selectedCategory !== 'All Categories') {
      return filtered.map(m => {
        const catStats = m.categoryData[selectedCategory] || { revenue: 0, newAccounts: 0, meetings: 0, mix: { new: 0, existing: 0 } };
        return {
          ...m,
          revenue: catStats.revenue,
          newAccounts: catStats.newAccounts,
          meetings: catStats.meetings,
          mix: catStats.mix
        };
      });
    }
    return filtered;
  }, [searchQuery, selectedCategory]);

  const aggregates = useMemo(() => {
    const total = displayData.reduce((acc, curr) => ({
      revenue: acc.revenue + curr.revenue,
      newAccounts: acc.newAccounts + curr.newAccounts,
      meetings: acc.meetings + curr.meetings,
    }), { revenue: 0, newAccounts: 0, meetings: 0 });

    const avgNewMix = displayData.length ? displayData.reduce((acc, curr) => acc + curr.mix.new, 0) / displayData.length : 0;

    return { ...total, avgNewMix };
  }, [displayData]);

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">My Team</h1>
          <p className="text-sm text-slate-500 font-medium">Coaching view of team contribution, pipeline flow, and activity signals.</p>
        </div>
        <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all">
          Assign Team Task
        </button>
      </div>

      {/* Snapshot Strip */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="bg-white p-1 rounded-xl border border-slate-200 inline-flex">
            {['MTD', 'QTD', 'YTD'].map((p) => (
              <button 
                key={p} 
                onClick={() => setPeriod(p as any)}
                className={`px-3 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${period === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter by Category:</span>
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SnapshotCard 
            title="Team Revenue" 
            value={`₹ ${aggregates.revenue.toFixed(1)}L`} 
            sub={selectedCategory} 
            icon={<TrendingUp size={16} className="text-emerald-500" />} 
          />
          <SnapshotCard 
            title="New vs Existing" 
            value={`${aggregates.avgNewMix.toFixed(0)}% / ${(100 - aggregates.avgNewMix).toFixed(0)}%`} 
            sub="Revenue Mix" 
            icon={<Users size={16} className="text-blue-500" />} 
          />
          <SnapshotCard 
            title="New Accounts" 
            value={`${aggregates.newAccounts} Added`} 
            sub="Net New" 
            icon={<UserPlus size={16} className="text-indigo-500" />} 
          />
          <SnapshotCard 
            title="Team Meetings" 
            value={`${aggregates.meetings} Logs`} 
            sub="Interactions" 
            icon={<Activity size={16} className="text-amber-500" />} 
          />
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search AM or Territory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all" 
          />
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-indigo-300 transition-all">
            Territory <ChevronDown size={12} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-indigo-300 transition-all">
            Sort By <ChevronDown size={12} />
          </button>
        </div>
      </div>

      {/* Team List Table Container */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Team Performance Against Key KRAs</h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">AM & Territory</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Revenue</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest w-40">New / Exist Mix</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">New Accounts</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Meetings</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Today's Tasks</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Signals</th>
              <th className="px-6 py-4 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {displayData.map((member) => (
              <tr 
                key={member.id} 
                onClick={() => setSelectedMember(member)}
                className="hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <td className="px-6 py-5">
                  <div>
                    <p className="text-sm font-black text-slate-900 uppercase">{member.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{member.territory}</p>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div>
                    <p className="text-sm font-black text-slate-900">₹ {member.revenue.toFixed(1)} L</p>
                    <span className={`text-[9px] font-bold uppercase ${member.revenueTrend >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {member.revenueTrend >= 0 ? '+' : ''}{member.revenueTrend}% vs Target
                    </span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-col gap-1.5 w-full">
                    <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-slate-100">
                      <div className="h-full bg-blue-500" style={{ width: `${member.mix.new}%` }} />
                      <div className="h-full bg-slate-300" style={{ width: `${member.mix.existing}%` }} />
                    </div>
                    <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase">
                      <span className="text-blue-600">{member.mix.new}% New</span>
                      <span>{member.mix.existing}% Exist</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-center">
                  <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                    <span className="text-xs font-black text-indigo-700">{member.newAccounts}</span>
                  </div>
                </td>
                <td className="px-6 py-5 text-center">
                   <div className="w-10 h-10 mx-auto rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                    <span className="text-xs font-black text-amber-700">{member.meetings}</span>
                  </div>
                </td>
                <td className="px-6 py-5 text-center">
                  <div className="flex items-center justify-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg w-fit mx-auto">
                    <ListTodo size={12} className="text-slate-400" />
                    <span className="text-[10px] font-black text-slate-900">{member.tasks.length}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-wrap gap-2">
                    {member.signals.length > 0 ? (
                      member.signals.map((signal, idx) => (
                        <span key={idx} className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-lg text-[8px] font-black uppercase tracking-tight whitespace-nowrap">
                          {signal}
                        </span>
                      ))
                    ) : (
                      <span className="px-2 py-1 bg-slate-50 text-slate-400 border border-slate-100 rounded-lg text-[8px] font-black uppercase tracking-tight">On Track</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <button onClick={(e) => e.stopPropagation()} className="p-2 hover:bg-white rounded-full text-slate-300 hover:text-indigo-600 transition-colors">
                    <MoreHorizontal size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          {/* Aggregate Total Row */}
          <tfoot className="bg-slate-900 text-white font-black">
            <tr>
              <td className="px-6 py-4 text-[10px] uppercase tracking-widest">Regional Total / Avg</td>
              <td className="px-6 py-4 text-sm tracking-tight">₹ {aggregates.revenue.toFixed(1)} L</td>
              <td className="px-6 py-4">
                <div className="flex flex-col gap-1">
                   <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-white/10">
                      <div className="h-full bg-blue-400" style={{ width: `${aggregates.avgNewMix}%` }} />
                   </div>
                   <div className="flex justify-between text-[7px] uppercase tracking-tighter opacity-70">
                      <span>{aggregates.avgNewMix.toFixed(0)}% New</span>
                   </div>
                </div>
              </td>
              <td className="px-6 py-4 text-center text-sm">{aggregates.newAccounts}</td>
              <td className="px-6 py-4 text-center text-sm">{aggregates.meetings}</td>
              <td className="px-6 py-4 text-center text-sm">-</td>
              <td colSpan={2} className="px-6 py-4 text-[8px] text-slate-400 uppercase text-right tracking-widest">Consolidated metrics</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Coaching Module */}
      <div className="mt-8 bg-indigo-50/50 border border-indigo-100 rounded-[2rem] p-6 shadow-sm flex items-start gap-6">
        <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
          <Users size={20} />
        </div>
        <div>
          <h3 className="text-[11px] font-black text-indigo-900 uppercase tracking-widest mb-2">Team Coaching Cadence</h3>
          <div className="flex gap-8">
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Reconnect Needed</p>
              <p className="text-xs font-bold text-slate-700">Anaya Sharma, Vikram Singh</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Upcoming Joint Visits</p>
              <p className="text-xs font-bold text-slate-700">Samsung (Oct 30), HUL (Nov 02)</p>
            </div>
          </div>
        </div>
      </div>

      {/* AM Detail Drawer */}
      {selectedMember && (
        <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setSelectedMember(null)} />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedMember.name}</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedMember.territory}</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 bg-white border border-slate-200 text-[9px] font-black uppercase rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-all">Pipeline</button>
                <button onClick={() => setSelectedMember(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Revenue Contrib.</p>
                  <p className="text-xl font-black text-slate-900">₹ {selectedMember.revenue.toFixed(1)}L</p>
                  <p className="text-[9px] font-bold text-emerald-600 uppercase mt-1">LTM Snapshot</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Mix Performance</p>
                  <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-200 mb-2">
                    <div className="h-full bg-blue-500" style={{ width: `${selectedMember.mix.new}%` }} />
                  </div>
                  <p className="text-[9px] font-bold text-slate-600 uppercase">{selectedMember.mix.new}% New Business</p>
                </div>
              </div>

              {/* Today's Tasks Section */}
              <div>
                <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ListTodo size={14} /> AM's Today's Tasks
                </h3>
                <div className="space-y-3">
                  {selectedMember.tasks.map((task) => (
                    <div key={task.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex justify-between items-center group hover:border-indigo-200 transition-all">
                      <div>
                        <p className="text-[12px] font-black text-slate-900 uppercase leading-none mb-1.5 group-hover:text-indigo-600 transition-colors">{task.client}</p>
                        <p className="text-[10px] text-slate-500 font-medium tracking-tight">{task.action}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-slate-100 text-[8px] font-black text-slate-400 rounded uppercase">Pending</span>
                    </div>
                  ))}
                  {selectedMember.tasks.length === 0 && (
                    <p className="text-[11px] text-slate-400 font-medium italic p-2">No tasks assigned for today.</p>
                  )}
                </div>
              </div>

              {/* Detail Stats */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 border border-slate-100 rounded-2xl">
                    <p className="text-[8px] font-black text-slate-400 uppercase mb-2">New Accounts</p>
                    <div className="flex items-center gap-2">
                       <UserPlus size={16} className="text-indigo-500" />
                       <span className="text-lg font-black text-slate-900">{selectedMember.newAccounts}</span>
                    </div>
                 </div>
                 <div className="p-4 border border-slate-100 rounded-2xl">
                    <p className="text-[8px] font-black text-slate-400 uppercase mb-2">Meetings Logged</p>
                    <div className="flex items-center gap-2">
                       <Phone size={16} className="text-amber-500" />
                       <span className="text-lg font-black text-slate-900">{selectedMember.meetings}</span>
                    </div>
                 </div>
              </div>

              {/* Attention List */}
              <div>
                <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertCircle size={12} /> Needs Attention
                </h3>
                {selectedMember.attentionItems.length > 0 ? (
                  <ul className="space-y-2">
                    {selectedMember.attentionItems.map((item, idx) => (
                      <li key={idx} className="flex gap-2 text-[11px] font-medium text-slate-700 bg-amber-50 p-2 rounded-lg border border-amber-100">
                        <div className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-400 font-medium italic p-2">No critical flags detected.</p>
                )}
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Clock size={12} /> Recent Activity
                </h3>
                {selectedMember.recentActivity.length > 0 ? (
                  <div className="space-y-3">
                    {selectedMember.recentActivity.map((act, idx) => (
                      <div key={idx} className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm flex items-start gap-3">
                        <div className="mt-0.5">
                          {act.type === 'Meeting' && <Phone size={12} className="text-blue-500" />}
                          {act.type === 'Proposal' && <FileText size={12} className="text-indigo-500" />}
                          {act.type === 'DSR' && <Activity size={12} className="text-amber-500" />}
                          {act.type === 'Win' && <CheckCircle2 size={12} className="text-emerald-500" />}
                          {act.type === 'Login' && <Users size={12} className="text-slate-400" />}
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-800 leading-tight">{act.desc}</p>
                          <p className="text-[9px] font-medium text-slate-400 mt-0.5">{act.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 font-medium italic p-2">No recent activity captured.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SnapshotCard: React.FC<{ title: string; value: string; sub: string; icon: React.ReactNode }> = ({ title, value, sub, icon }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[110px]">
    <div className="flex justify-between items-start">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      {icon}
    </div>
    <div>
      <p className="text-xl font-black text-slate-900 tracking-tight">{value}</p>
      <p className="text-[9px] font-bold text-slate-500 uppercase mt-1 truncate">{sub}</p>
    </div>
  </div>
);

export default RSMMyTeamPage;