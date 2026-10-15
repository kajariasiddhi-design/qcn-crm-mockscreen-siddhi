import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Filter, Search } from 'lucide-react';

// Excel-style column filter: a header label with a funnel button that opens a searchable
// checkbox list of the column's values. `selected` undefined means "no filter on this column".
interface ColumnFilterProps {
  label: string;
  values: string[]; // every value in the column (duplicates fine)
  selected: string[] | undefined;
  onChange: (selected: string[] | undefined) => void;
  align?: 'left' | 'right' | 'center';
}

const ColumnFilter: React.FC<ColumnFilterProps> = ({ label, values, selected, onChange, align = 'left' }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const distinct = useMemo(() => Array.from(new Set<string>(values)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), [values]);
  const shown = distinct.filter((v) => v.toLowerCase().includes(query.trim().toLowerCase()));
  const active = selected !== undefined;
  const isChecked = (v: string) => (selected === undefined ? true : selected.includes(v));

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (popRef.current?.contains(e.target as Node) || btnRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const closeOnScroll = (e: Event) => {
      if (popRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - 280)) });
      setQuery('');
    }
    setOpen(!open);
  };

  const toggleValue = (v: string) => {
    const current = selected === undefined ? distinct : selected;
    const next = current.includes(v) ? current.filter((x) => x !== v) : [...current, v];
    onChange(next.length === distinct.length ? undefined : next);
  };

  const selectShown = () => {
    const next = Array.from(new Set([...(selected === undefined ? distinct : selected), ...shown]));
    onChange(next.length === distinct.length ? undefined : next);
  };
  const clearShown = () => {
    const current = selected === undefined ? distinct : selected;
    onChange(current.filter((v) => !shown.includes(v)));
  };

  const justify = align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start';

  return (
    <div className={`flex items-center gap-1.5 ${justify}`}>
      <span>{label}</span>
      <button
        ref={btnRef}
        onClick={toggleOpen}
        title={`Filter ${label}`}
        className={`p-1 rounded-md transition-colors ${active ? 'bg-blue-100 text-blue-700' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
      >
        <Filter size={12} fill={active ? 'currentColor' : 'none'} />
      </button>
      {open && (
        <div
          ref={popRef}
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 w-64 bg-white border border-slate-200 rounded-xl shadow-2xl p-3 text-left font-normal whitespace-normal"
        >
          <div className="relative mb-2">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}`}
              className="w-full pl-8 pr-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex justify-between text-xs font-bold text-blue-600 mb-2 px-0.5">
            <button onClick={selectShown} className="hover:underline">Select all{query ? ' shown' : ''}</button>
            <button onClick={clearShown} className="hover:underline">Clear{query ? ' shown' : ''}</button>
          </div>
          <div className="max-h-56 overflow-y-auto border-t border-slate-100 pt-1">
            {shown.map((v) => (
              <label key={v} className="flex items-center gap-2 px-1 py-1.5 text-sm text-slate-800 font-medium rounded hover:bg-slate-50 cursor-pointer">
                <input type="checkbox" checked={isChecked(v)} onChange={() => toggleValue(v)} className="accent-blue-600" />
                <span className="truncate">{v || '(Blank)'}</span>
              </label>
            ))}
            {shown.length === 0 && <p className="text-sm text-slate-600 px-1 py-3">No matching values.</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColumnFilter;
