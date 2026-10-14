
import React from 'react';
import { StatCardProps } from '../types';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const StatCard: React.FC<StatCardProps> = ({ label, value, change, trend, icon }) => {
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-slate-400';
  const TrendIcon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        </div>
        <div className="p-2.5 bg-slate-50 rounded-xl text-slate-500">
          {icon}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span className={`flex items-center text-xs font-bold ${trendColor}`}>
          <TrendIcon size={14} className="mr-0.5" />
          {change}
        </span>
        <span className="text-[11px] text-slate-400">vs last month</span>
      </div>
    </div>
  );
};

export default StatCard;
