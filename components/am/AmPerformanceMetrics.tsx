import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  UserPlus,
  RefreshCw,
  Activity,
  BarChart3,
} from 'lucide-react';

type Period = 'MTD' | 'QTD' | 'YTD';
type AccountSort = 'revenue' | 'growth' | 'degrowth' | 'dormant';

interface PeriodStats {
  newClients: number;
  dormantReactivated: number;
  newExistingMix: { new: number; existing: number };
  meetingsDone: number;
}

// Placeholder mock — swap for real numbers once CSV data for this AM's book is available.
const PERIOD_STATS: Record<Period, PeriodStats> = {
  MTD: {
    newClients: 2,
    dormantReactivated: 1,
    newExistingMix: { new: 35, existing: 65 },
    meetingsDone: 14,
  },
  QTD: {
    newClients: 6,
    dormantReactivated: 3,
    newExistingMix: { new: 42, existing: 58 },
    meetingsDone: 47,
  },
  YTD: {
    newClients: 19,
    dormantReactivated: 8,
    newExistingMix: { new: 38, existing: 62 },
    meetingsDone: 168,
  },
};

interface AccountEntry {
  name: string;
  revenue: string;
  status: 'Active' | 'Dormant';
  trend: string;
}

// Placeholder — swap for this AM's real book of accounts once CSV data is available.
const ACCOUNT_LISTS: Record<AccountSort, AccountEntry[]> = {
  revenue: [
    {
      name: 'Titan Company Ltd.',
      revenue: '₹ 18.5L',
      status: 'Active',
      trend: '+8%',
    },
    {
      name: 'Coca-Cola India',
      revenue: '₹ 14.2L',
      status: 'Active',
      trend: '+3%',
    },
    { name: 'Zomato Ltd.', revenue: '₹ 11.0L', status: 'Active', trend: '-2%' },
    {
      name: 'Maruti Suzuki',
      revenue: '₹ 9.6L',
      status: 'Active',
      trend: '+5%',
    },
    {
      name: 'Hindustan Unilever',
      revenue: '₹ 7.8L',
      status: 'Active',
      trend: '+12%',
    },
  ],
  growth: [
    {
      name: 'Hindustan Unilever',
      revenue: '₹ 7.8L',
      status: 'Active',
      trend: '+12%',
    },
    {
      name: 'Titan Company Ltd.',
      revenue: '₹ 18.5L',
      status: 'Active',
      trend: '+8%',
    },
    {
      name: 'Maruti Suzuki',
      revenue: '₹ 9.6L',
      status: 'Active',
      trend: '+5%',
    },
    {
      name: 'Coca-Cola India',
      revenue: '₹ 14.2L',
      status: 'Active',
      trend: '+3%',
    },
  ],
  degrowth: [
    { name: 'Zomato Ltd.', revenue: '₹ 11.0L', status: 'Active', trend: '-2%' },
    {
      name: 'Samsung Electronics',
      revenue: '₹ 6.4L',
      status: 'Active',
      trend: '-6%',
    },
  ],
  dormant: [
    {
      name: 'Reliance Retail',
      revenue: '₹ 0L',
      status: 'Dormant',
      trend: 'LY: ₹22L',
    },
    { name: 'Pepsico', revenue: '₹ 0L', status: 'Dormant', trend: 'LY: ₹15L' },
    {
      name: 'Asian Paints Ltd',
      revenue: '₹ 0L',
      status: 'Dormant',
      trend: 'LY: ₹9L',
    },
  ],
};

const SORT_TABS: {
  key: AccountSort;
  label: string;
  icon: React.ReactNode;
  activeClasses: string;
}[] = [
  {
    key: 'revenue',
    label: 'Revenue',
    icon: <BarChart3 size={12} />,
    activeClasses: 'bg-blue-600 border-blue-600 text-white',
  },
  {
    key: 'growth',
    label: 'Growth',
    icon: <TrendingUp size={12} />,
    activeClasses: 'bg-emerald-600 border-emerald-600 text-white',
  },
  {
    key: 'degrowth',
    label: 'Degrowth',
    icon: <TrendingDown size={12} />,
    activeClasses: 'bg-rose-600 border-rose-600 text-white',
  },
  {
    key: 'dormant',
    label: 'Dormant',
    icon: <Clock size={12} />,
    activeClasses: 'bg-amber-600 border-amber-600 text-white',
  },
];

const MetricCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
}> = ({ label, value, sub, icon }) => (
  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
    <div className="flex justify-between items-start">
      <p className="text-[11px] font-bold text-slate-500">{label}</p>
      <div className="text-blue-500">{icon}</div>
    </div>
    <div>
      <p className="text-xl font-black text-slate-900 tracking-tight">
        {value}
      </p>
      {sub && (
        <p className="text-[10px] font-bold text-slate-500 mt-0.5 truncate">
          {sub}
        </p>
      )}
    </div>
  </div>
);

const AmPerformanceMetrics: React.FC = () => {
  const [period, setPeriod] = useState<Period>('MTD');
  const [accountSort, setAccountSort] = useState<AccountSort>('revenue');
  const stats = PERIOD_STATS[period];

  return (
    <div className="space-y-4">
      {/* Snapshot cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Activity className="text-blue-600" size={14} />
            <h2 className="text-[11px] font-black text-slate-900 tracking-widest">
              Highlights
            </h2>
          </div>
          <div className="bg-slate-100 p-1 rounded-xl inline-flex">
            {(['MTD', 'QTD', 'YTD'] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-[11px] font-black rounded-lg transition-all ${period === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-600'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard
            label="New Clients Added"
            value={`${stats.newClients}`}
            icon={<UserPlus size={16} />}
          />
          <MetricCard
            label="Dormant Reactivated"
            value={`${stats.dormantReactivated}`}
            icon={<RefreshCw size={16} />}
          />
          <MetricCard
            label="New vs Existing Mix"
            value={`${stats.newExistingMix.new}% / ${stats.newExistingMix.existing}%`}
            sub="By revenue"
            icon={<Users size={16} />}
          />
          <MetricCard
            label="Meetings Done"
            value={`${stats.meetingsDone}`}
            icon={<Activity size={16} />}
          />
        </div>
      </div>

      {/* Top accounts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="text-blue-600" size={14} />
            <h2 className="text-[11px] font-black text-slate-900 tracking-widest">
              Top Accounts
            </h2>
          </div>
          <div className="flex gap-1.5">
            {SORT_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setAccountSort(tab.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-black transition-all ${
                  accountSort === tab.key
                    ? tab.activeClasses + ' shadow-sm'
                    : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-slate-300'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
          {ACCOUNT_LISTS[accountSort].map((acc) => (
            <div
              key={acc.name}
              className="min-w-[160px] p-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl flex flex-col gap-2 transition-all shrink-0"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-blue-600 font-black text-[11px] shrink-0">
                  {acc.name[0]}
                </div>
                <p className="text-[12px] font-black text-slate-900 tracking-tight truncate">
                  {acc.name}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-black px-1.5 py-0.5 rounded ${acc.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}
                >
                  {acc.status}
                </span>
                <p className="text-[13px] font-black text-slate-900">
                  {acc.revenue}
                </p>
              </div>
              <p
                className={`text-[10px] font-black text-right ${acc.trend.startsWith('+') ? 'text-emerald-600' : acc.trend.startsWith('LY') ? 'text-slate-500' : 'text-rose-500'}`}
              >
                {acc.trend}
              </p>
            </div>
          ))}
          {ACCOUNT_LISTS[accountSort].length === 0 && (
            <div className="w-full py-6 text-center text-[11px] font-bold text-slate-500 italic">
              No accounts in this view
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AmPerformanceMetrics;
