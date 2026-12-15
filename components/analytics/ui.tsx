import React from 'react';
import { ChevronDown } from 'lucide-react';
import { signedPct } from '../data/analytics';

export const Card: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col ${className}`}>
    <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
      <div>
        <h3 className="text-base font-black text-slate-900">{title}</h3>
        {subtitle && <p className="text-sm text-slate-600 font-medium mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

export function Seg<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex bg-slate-100 rounded-xl p-1 shrink-0">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
            value === o ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function SelectBox({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm">
      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-transparent font-bold text-slate-800 pr-5 focus:outline-none cursor-pointer"
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
      </span>
    </label>
  );
}

// Growth or decline chip. `invert` is for measures where a fall is good.
export const Delta: React.FC<{ v: number | null; digits?: number; invert?: boolean }> = ({ v, digits = 0, invert }) => {
  if (v === null || Number.isNaN(v)) return <span className="text-xs font-semibold text-slate-500">-</span>;
  const good = invert ? v <= 0 : v >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-xs font-bold whitespace-nowrap ${
        good ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
      }`}
    >
      {v >= 0 ? '▲' : '▼'} {signedPct(v, digits).slice(1)}
    </span>
  );
};

export const Tile: React.FC<{ label: string; value: string; delta?: number | null; sub?: string }> = ({ label, value, delta, sub }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col ${sub !== undefined || delta !== undefined ? 'justify-between min-h-[120px]' : 'gap-2'}`}>
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className="text-3xl font-black text-slate-900 tracking-tight my-1">{value}</p>
    {(sub !== undefined || delta !== undefined) && (
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        {delta !== undefined && <Delta v={delta} digits={1} />}
        {sub && <span>{sub}</span>}
      </div>
    )}
  </div>
);

export const attainmentTone = (a: number | null) =>
  a === null ? 'text-slate-700' : a >= 1 ? 'text-emerald-700' : a >= 0.85 ? 'text-amber-700' : 'text-rose-600';
