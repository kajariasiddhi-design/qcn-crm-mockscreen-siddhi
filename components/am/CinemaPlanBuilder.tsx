import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  Check,
  Monitor,
  IndianRupee,
  Calendar,
  Plus,
  Trash2,
  Sparkles,
  Film,
  Layers,
  Building2,
} from 'lucide-react';
import { QuoteScreen } from './types/quoteScreen';
import { ALL_LTP_SCREENS } from './data/longTermPitchScreenPool';
import {
  PITCH_TYPES,
  CAMPAIGN_OBJECTIVES,
  TARGET_GROUPS,
  SearchableMultiSelect,
  ChipToggleGroup,
} from './DispositionModal';

// The Cinema Plan builder — inputs for the core cinema-plan engine (the one quotation
// engine sales actually wants; see the pitch-types scope decision memory note). Collects
// campaign windows, plan assumptions, disposition-mirrored campaign fields, a screens
// list fetched from the real inventory pool, breakdown preferences, and the handful of
// genuinely-different offerings sales still wants logged manually (off-screen, movie
// associations, consultancy) rather than computed.

export interface PlanCampaignWindow {
  id: string;
  start: string;
  end: string;
  hasBonus: boolean;
  bonusStart: string;
  bonusEnd: string;
  movieInFocus: string;
}

export interface MovieAssociationRow {
  id: string;
  movie: string;
  releaseDate: string;
  starcast: string;
  language: string;
  typeOfAssociation: string;
  estimatedCOA: string;
  opportunities: string;
}

export interface OtherIntegratedOffers {
  offScreenValue?: string;
  consultancyValue?: string;
  movieAssociations?: MovieAssociationRow[];
}

export interface CinemaPlanResult {
  screens: QuoteScreen[];
  adDurationSec: number;
  weeks: number;
  occupancyPct: number;
  discountPct: number;
  pitchType: string;
  campaignObjective: string;
  targetStates: string[];
  targetGroups: string[];
  hasBrandAssets: 'Yes' | 'No' | '';
  sparqTag: 'SparQ' | 'Non-SparQ' | '';
  campaignWindows: PlanCampaignWindow[];
  breakdownDimensions: string[];
  otherIntegratedOffers: OtherIntegratedOffers;
}

interface CinemaPlanBuilderProps {
  onBack: () => void;
  onFinalise: (result: CinemaPlanResult) => void;
}

const num = (n: number) => Math.round(n).toLocaleString('en-IN');
const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;
const uid = () => Math.random().toString(36).slice(2, 10);

const BREAKDOWN_OPTIONS = ['State', 'City', 'Theatre Type', 'Category'];
const THEATRE_TYPE_OPTIONS = ['Multiplex', 'Single Screen'];

const emptyWindow = (): PlanCampaignWindow => ({
  id: uid(),
  start: '',
  end: '',
  hasBonus: false,
  bonusStart: '',
  bonusEnd: '',
  movieInFocus: '',
});

const emptyMovieAssociationRow = (): MovieAssociationRow => ({
  id: uid(),
  movie: '',
  releaseDate: '',
  starcast: '',
  language: '',
  typeOfAssociation: '',
  estimatedCOA: '',
  opportunities: '',
});

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  children,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-4">
    <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
      {icon}
      <h3 className="text-sm font-black text-slate-900">{title}</h3>
    </div>
    {children}
  </div>
);

const FieldLabel: React.FC<{ label: string; optional?: boolean }> = ({ label, optional }) => (
  <div className="flex items-center gap-2 mb-1.5">
    <label className="text-[11px] font-bold text-slate-500">{label}</label>
    {optional && (
      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-black rounded">Optional</span>
    )}
  </div>
);

const DateField: React.FC<{ label: string; value: string; onChange: (v: string) => void; optional?: boolean }> = ({
  label,
  value,
  onChange,
  optional,
}) => (
  <div>
    <FieldLabel label={label} optional={optional} />
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
    />
  </div>
);

const NumberField: React.FC<{ label: string; value: number; onChange: (v: number) => void; suffix?: string }> = ({
  label,
  value,
  onChange,
  suffix,
}) => (
  <div>
    <FieldLabel label={label} />
    <div className="relative">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />
      {suffix && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">{suffix}</span>}
    </div>
  </div>
);

const FilterPill: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${
      active
        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full transition-all relative shrink-0 ${checked ? 'bg-blue-600' : 'bg-slate-200'}`}
  >
    <span
      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`}
    />
  </button>
);

const CinemaPlanBuilder: React.FC<CinemaPlanBuilderProps> = ({ onBack, onFinalise }) => {
  // --- Campaign windows ---
  const [windows, setWindows] = useState<PlanCampaignWindow[]>([emptyWindow()]);

  const updateWindow = (id: string, patch: Partial<PlanCampaignWindow>) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };
  const addWindow = () => setWindows((prev) => [...prev, emptyWindow()]);
  const removeWindow = (id: string) => setWindows((prev) => prev.filter((w) => w.id !== id));

  const hasValidWindow = windows.some((w) => w.start && w.end);

  // --- Plan assumptions ---
  const [adDurationSec, setAdDurationSec] = useState(30);
  const [weeks, setWeeks] = useState(6);
  const [occupancyPct, setOccupancyPct] = useState(70);
  const [discountPct, setDiscountPct] = useState(35);

  // --- Screen filters (pre-fetch — determine what gets fetched) ---
  const [preStates, setPreStates] = useState<string[]>([]);
  const [preCities, setPreCities] = useState<string[]>([]);
  const [preTypes, setPreTypes] = useState<string[]>([]);
  const [preCategories, setPreCategories] = useState<string[]>([]);

  const distinctStates = useMemo(() => Array.from(new Set(ALL_LTP_SCREENS.map((s) => s.state))).sort(), []);
  const cityOptions = useMemo(() => {
    const pool = preStates.length ? ALL_LTP_SCREENS.filter((s) => preStates.includes(s.state)) : ALL_LTP_SCREENS;
    return Array.from(new Set(pool.map((s) => s.city))).sort();
  }, [preStates]);
  const categoryOptions = useMemo(() => {
    const real = Array.from(new Set(ALL_LTP_SCREENS.map((s) => s.category))).sort();
    return Array.from(new Set([...real, 'Ultra-Premium']));
  }, []);

  const togglePre = (list: string[], setList: (v: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  // --- Campaign fields (mirrors the disposition form) ---
  const [pitchType, setPitchType] = useState(PITCH_TYPES[0]);
  const [campaignObjective, setCampaignObjective] = useState('');
  const [campaignObjectiveOther, setCampaignObjectiveOther] = useState('');
  const [hasBrandAssets, setHasBrandAssets] = useState<'Yes' | 'No' | ''>('');
  const [sparqTag, setSparqTag] = useState<'SparQ' | 'Non-SparQ' | ''>('');
  const [targetGroups, setTargetGroups] = useState<string[]>([]);

  // --- Fetched screens list ---
  const [hasFetched, setHasFetched] = useState(false);
  const [fetchedScreens, setFetchedScreens] = useState<QuoteScreen[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewingFullPool, setViewingFullPool] = useState(false);

  // Filters that narrow the currently displayed results list (separate from the pre-fetch
  // filters above, so re-filtering here doesn't silently change what was "fetched").
  const [resultSearch, setResultSearch] = useState('');
  const [resultStates, setResultStates] = useState<string[]>([]);
  const [resultCities, setResultCities] = useState<string[]>([]);
  const [resultTypes, setResultTypes] = useState<string[]>([]);
  const [resultCategories, setResultCategories] = useState<string[]>([]);
  const resultCityOptions = useMemo(() => {
    const pool = resultStates.length ? ALL_LTP_SCREENS.filter((s) => resultStates.includes(s.state)) : ALL_LTP_SCREENS;
    return Array.from(new Set(pool.map((s) => s.city))).sort();
  }, [resultStates]);

  const preFilteredPool = useMemo(
    () =>
      ALL_LTP_SCREENS.filter((s) => {
        if (preStates.length && !preStates.includes(s.state)) return false;
        if (preCities.length && !preCities.includes(s.city)) return false;
        if (preTypes.length && !preTypes.includes(s.theatreType)) return false;
        if (preCategories.length && !preCategories.includes(s.category)) return false;
        return true;
      }),
    [preStates, preCities, preTypes, preCategories],
  );

  const handleFetch = () => {
    setFetchedScreens(preFilteredPool);
    setSelectedIds(new Set(preFilteredPool.map((s) => s.id)));
    setHasFetched(true);
    setViewingFullPool(false);
  };

  const displayPool = viewingFullPool ? ALL_LTP_SCREENS : fetchedScreens;
  const displayedScreens = useMemo(() => {
    const q = resultSearch.trim().toLowerCase();
    return displayPool.filter((s) => {
      if (resultStates.length && !resultStates.includes(s.state)) return false;
      if (resultCities.length && !resultCities.includes(s.city)) return false;
      if (resultTypes.length && !resultTypes.includes(s.theatreType)) return false;
      if (resultCategories.length && !resultCategories.includes(s.category)) return false;
      if (q && !`${s.theatreName} ${s.chainName} ${s.city}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [displayPool, resultSearch, resultStates, resultCities, resultTypes, resultCategories]);

  const selectedScreens = useMemo(() => ALL_LTP_SCREENS.filter((s) => selectedIds.has(s.id)), [selectedIds]);

  const toggleScreen = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectAllDisplayed = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      displayedScreens.forEach((s) => next.add(s.id));
      return next;
    });
  };
  const clearDisplayedSelection = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      displayedScreens.forEach((s) => next.delete(s.id));
      return next;
    });
  };

  // --- Breakdown preferences ---
  const [breakdownDims, setBreakdownDims] = useState<string[]>([]);
  const toggleBreakdown = (v: string) =>
    setBreakdownDims((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));

  // --- Other integrated offers (genuinely different, kept manual per sales' scope decision) ---
  const [offScreenEnabled, setOffScreenEnabled] = useState(false);
  const [offScreenValue, setOffScreenValue] = useState('');
  const [consultancyEnabled, setConsultancyEnabled] = useState(false);
  const [consultancyValue, setConsultancyValue] = useState('');
  const [movieAssocEnabled, setMovieAssocEnabled] = useState(false);
  const [movieAssocRows, setMovieAssocRows] = useState<MovieAssociationRow[]>([emptyMovieAssociationRow()]);

  const updateMovieAssocRow = (id: string, patch: Partial<MovieAssociationRow>) => {
    setMovieAssocRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };
  const addMovieAssocRow = () => setMovieAssocRows((prev) => [...prev, emptyMovieAssociationRow()]);
  const removeMovieAssocRow = (id: string) => setMovieAssocRows((prev) => prev.filter((r) => r.id !== id));

  // Save Draft is visual-only here, matching the same no-op convention used by the older
  // generator form's "Save Draft" button — there's no draft persistence layer yet.
  const [draftSaved, setDraftSaved] = useState(false);
  const handleSaveDraft = () => {
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2500);
  };

  const handleContinue = () => {
    onFinalise({
      screens: selectedScreens,
      adDurationSec,
      weeks,
      occupancyPct,
      discountPct,
      pitchType,
      campaignObjective: campaignObjective === 'Others' ? campaignObjectiveOther || 'Others' : campaignObjective,
      targetStates: preStates,
      targetGroups,
      hasBrandAssets,
      sparqTag: hasBrandAssets === 'No' ? sparqTag : '',
      campaignWindows: windows.filter((w) => w.start && w.end),
      breakdownDimensions: breakdownDims,
      otherIntegratedOffers: {
        offScreenValue: offScreenEnabled ? offScreenValue : undefined,
        consultancyValue: consultancyEnabled ? consultancyValue : undefined,
        movieAssociations: movieAssocEnabled ? movieAssocRows.filter((r) => r.movie.trim()) : undefined,
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="p-8 pb-4 max-w-[1200px] mx-auto w-full flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-4">
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Quotations</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">Cinema Plan</span>
        </div>

        <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-6">Cinema Plan</h1>

        {/* Campaign windows */}
        <SectionCard title="Campaign windows" icon={<Calendar size={18} className="text-blue-600" />}>
          <div className="space-y-4">
            {windows.map((w, idx) => (
              <div key={w.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-black text-slate-700">Window {idx + 1}</p>
                  {windows.length > 1 && (
                    <button
                      onClick={() => removeWindow(w.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  <DateField label="Start date" value={w.start} onChange={(v) => updateWindow(w.id, { start: v })} />
                  <DateField label="End date" value={w.end} onChange={(v) => updateWindow(w.id, { end: v })} />
                  <div className="md:col-span-2">
                    <FieldLabel label="Movie in focus" optional />
                    <input
                      type="text"
                      value={w.movieInFocus}
                      onChange={(e) => updateWindow(w.id, { movieInFocus: e.target.value })}
                      placeholder="e.g. War 2 — for this campaign window"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Toggle checked={w.hasBonus} onChange={(v) => updateWindow(w.id, { hasBonus: v })} />
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-amber-500" />
                    Mark part of this window as bonus (free)
                  </span>
                </div>
                {w.hasBonus && (
                  <div className="grid grid-cols-2 gap-3 mt-3 pl-4 border-l-2 border-amber-200">
                    <DateField
                      label="Bonus period start"
                      value={w.bonusStart}
                      onChange={(v) => updateWindow(w.id, { bonusStart: v })}
                    />
                    <DateField
                      label="Bonus period end"
                      value={w.bonusEnd}
                      onChange={(v) => updateWindow(w.id, { bonusEnd: v })}
                    />
                  </div>
                )}
              </div>
            ))}
            <button
              onClick={addWindow}
              className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
            >
              <Plus size={14} /> Add another campaign window
            </button>
            {!hasValidWindow && (
              <p className="text-[11px] text-amber-600 font-semibold">
                Fill at least one campaign window's start and end date to fetch screens.
              </p>
            )}
          </div>
        </SectionCard>

        {/* Plan assumptions */}
        <SectionCard title="Plan assumptions" icon={<IndianRupee size={18} className="text-emerald-600" />}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <NumberField label="Ad duration (sec)" value={adDurationSec} onChange={setAdDurationSec} />
            <NumberField label="Total weeks" value={weeks} onChange={setWeeks} />
            <NumberField label="Avg occupancy" value={occupancyPct} onChange={setOccupancyPct} suffix="%" />
            <NumberField label="Discount" value={discountPct} onChange={setDiscountPct} suffix="%" />
          </div>
        </SectionCard>

        {/* Screen filters */}
        <SectionCard title="Where should we look for screens?" icon={<Building2 size={18} className="text-blue-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <FieldLabel label="State" />
              <SearchableMultiSelect
                placeholder="Search and select states"
                options={distinctStates}
                selected={preStates}
                onToggle={(v) => togglePre(preStates, setPreStates, v)}
              />
            </div>
            <div>
              <FieldLabel label="City" />
              <SearchableMultiSelect
                placeholder="Search and select cities"
                options={cityOptions}
                selected={preCities}
                onToggle={(v) => togglePre(preCities, setPreCities, v)}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <FieldLabel label="Theatre type" />
              <div className="flex flex-wrap gap-2">
                {THEATRE_TYPE_OPTIONS.map((t) => (
                  <FilterPill key={t} label={t} active={preTypes.includes(t)} onClick={() => togglePre(preTypes, setPreTypes, t)} />
                ))}
              </div>
            </div>
            <div>
              <FieldLabel label="Category" />
              <div className="flex flex-wrap gap-2">
                {categoryOptions.map((c) => (
                  <FilterPill
                    key={c}
                    label={c}
                    active={preCategories.includes(c)}
                    onClick={() => togglePre(preCategories, setPreCategories, c)}
                  />
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Campaign details (disposition-mirrored) */}
        <SectionCard title="Campaign details" icon={<Film size={18} className="text-blue-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <FieldLabel label="Type of pitch" />
              <select
                value={pitchType}
                onChange={(e) => setPitchType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer"
              >
                {PITCH_TYPES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel label="Campaign objective" />
              <select
                value={campaignObjective}
                onChange={(e) => setCampaignObjective(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer"
              >
                <option value="">Select objective</option>
                {CAMPAIGN_OBJECTIVES.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
              {campaignObjective === 'Others' && (
                <input
                  type="text"
                  value={campaignObjectiveOther}
                  onChange={(e) => setCampaignObjectiveOther(e.target.value)}
                  placeholder="Describe the objective"
                  className="w-full mt-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              )}
            </div>
          </div>

          <div className="mb-4">
            <FieldLabel label="Target groups" />
            <ChipToggleGroup
              options={TARGET_GROUPS}
              selected={targetGroups}
              onToggle={(v) => setTargetGroups((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]))}
            />
          </div>

          <div>
            <FieldLabel label="Does brand have assets?" />
            <div className="inline-flex bg-slate-100 rounded-xl p-1">
              {(['Yes', 'No'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setHasBrandAssets(v)}
                  className={`px-6 py-1.5 rounded-lg text-[11px] font-black tracking-widest transition-all ${
                    hasBrandAssets === v ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
            {hasBrandAssets === 'No' && (
              <div className="mt-3">
                <FieldLabel label="SparQ / Non-SparQ" />
                <div className="flex gap-2">
                  {(['SparQ', 'Non-SparQ'] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => setSparqTag(v)}
                      className={`px-4 py-1.5 rounded-lg text-[11px] font-black border transition-all ${
                        sparqTag === v ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Fetch screens list */}
        {!hasFetched && (
          <div className="flex justify-center mb-4">
            <button
              onClick={handleFetch}
              disabled={!hasValidWindow}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              Fetch screens list
            </button>
          </div>
        )}

        {/* Screens list results */}
        {hasFetched && (
          <SectionCard title="Proposed screens list" icon={<Monitor size={18} className="text-blue-600" />}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-2">
                  <Monitor size={13} className="text-blue-500" />
                  <span className="text-sm font-black text-slate-900">{selectedScreens.length}</span>
                  <span className="text-xs font-semibold text-slate-500">screens selected</span>
                </div>
              </div>
              <button
                onClick={() => setViewingFullPool((v) => !v)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  viewingFullPool
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {viewingFullPool ? 'Viewing full inventory' : 'Modify screens list'}
              </button>
            </div>

            {/* Search + filters over the currently displayed pool */}
            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={resultSearch}
                onChange={(e) => setResultSearch(e.target.value)}
                placeholder="Search by theatre, chain, or city"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            {viewingFullPool && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <FieldLabel label="State" />
                  <SearchableMultiSelect
                    placeholder="Search and select states"
                    options={distinctStates}
                    selected={resultStates}
                    onToggle={(v) => togglePre(resultStates, setResultStates, v)}
                  />
                </div>
                <div>
                  <FieldLabel label="City" />
                  <SearchableMultiSelect
                    placeholder="Search and select cities"
                    options={resultCityOptions}
                    selected={resultCities}
                    onToggle={(v) => togglePre(resultCities, setResultCities, v)}
                  />
                </div>
              </div>
            )}
            {viewingFullPool && (
              <div className="flex flex-wrap gap-6 mb-4">
                <div>
                  <FieldLabel label="Theatre type" />
                  <div className="flex flex-wrap gap-2">
                    {THEATRE_TYPE_OPTIONS.map((t) => (
                      <FilterPill key={t} label={t} active={resultTypes.includes(t)} onClick={() => togglePre(resultTypes, setResultTypes, t)} />
                    ))}
                  </div>
                </div>
                <div>
                  <FieldLabel label="Category" />
                  <div className="flex flex-wrap gap-2">
                    {categoryOptions.map((c) => (
                      <FilterPill key={c} label={c} active={resultCategories.includes(c)} onClick={() => togglePre(resultCategories, setResultCategories, c)} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-500">
                Showing <span className="text-slate-900 font-black">{displayedScreens.length}</span> screens
              </p>
              <div className="flex items-center gap-3">
                <button onClick={selectAllDisplayed} className="text-xs font-bold text-blue-600 hover:underline">
                  Select all shown
                </button>
                <button onClick={clearDisplayedSelection} className="text-xs font-bold text-slate-500 hover:underline">
                  Clear shown selection
                </button>
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-auto max-h-[420px]">
                {/* table-fixed alone isn't enough here: a <table> with width:auto still
                    stretches to fill its container like a block box, which then forces
                    table-fixed to inflate every column proportionally beyond what the
                    colgroup specifies. Pinning an explicit width (the exact colgroup sum)
                    stops that stretch and makes the columns render at their real sizes. */}
                <table className="text-left border-collapse table-fixed w-[956px]">
                  <colgroup>
                    <col className="w-8" />
                    <col className="w-[190px]" />
                    <col className="w-[145px]" />
                    <col className="w-[44px]" />
                    <col className="w-[85px]" />
                    <col className="w-[95px]" />
                    <col className="w-[85px]" />
                    <col className="w-[85px]" />
                    <col className="w-[55px]" />
                    <col className="w-[55px]" />
                    <col className="w-[85px]" />
                  </colgroup>
                  <thead className="sticky top-0 bg-white z-10 shadow-sm">
                    <tr className="border-b border-slate-100">
                      <th className="px-2 py-2"></th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500">Theatre</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500">Network</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-center">Scr.</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500">City</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500">State</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-center">Type</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-center">Category</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-center">Rating</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-center">Seats</th>
                      <th className="px-2 py-2 text-[10px] font-bold text-slate-500 text-right">Rate/10s</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedScreens.map((screen) => {
                      const isSelected = selectedIds.has(screen.id);
                      return (
                        <tr
                          key={screen.id}
                          onClick={() => toggleScreen(screen.id)}
                          className={`border-b border-slate-50 cursor-pointer transition-colors text-[12px] ${
                            isSelected ? 'bg-blue-50/60 hover:bg-blue-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-2 py-1.5">
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border ${
                                isSelected ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'
                              }`}
                            >
                              {isSelected && <Check size={10} className="text-white" strokeWidth={3} />}
                            </span>
                          </td>
                          <td className="px-2 py-1.5 font-bold text-slate-800 truncate" title={screen.theatreName}>{screen.theatreName}</td>
                          <td className="px-2 py-1.5 text-slate-500 font-medium truncate" title={screen.chainName}>{screen.chainName}</td>
                          <td className="px-2 py-1.5 text-center text-slate-500 font-semibold">{screen.screenNumber}</td>
                          <td className="px-2 py-1.5 text-slate-700 font-bold truncate" title={screen.city}>{screen.city}</td>
                          <td className="px-2 py-1.5 text-slate-500 font-medium truncate" title={screen.state}>{screen.state}</td>
                          <td className="px-2 py-1.5 text-center text-slate-500 font-medium text-[11px] truncate" title={screen.theatreType}>{screen.theatreType}</td>
                          <td className="px-2 py-1.5 text-center text-slate-500 font-medium text-[11px] truncate" title={screen.category}>{screen.category}</td>
                          <td className="px-2 py-1.5 text-center">
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black rounded border border-slate-200">{screen.rating}</span>
                          </td>
                          <td className="px-2 py-1.5 text-center text-slate-700 font-bold">{num(screen.seats)}</td>
                          <td className="px-2 py-1.5 text-right font-black text-slate-900 text-[11px]">{inr(screen.ratePer10SecWeek)}</td>
                        </tr>
                      );
                    })}
                    {displayedScreens.length === 0 && (
                      <tr>
                        <td colSpan={11} className="px-4 py-8 text-center text-sm text-slate-400 font-medium">
                          No screens match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </SectionCard>
        )}

        {/* Breakdown preferences */}
        {hasFetched && (
          <SectionCard title="Include breakdown by:" icon={<Layers size={18} className="text-blue-600" />}>
            <ChipToggleGroup options={BREAKDOWN_OPTIONS} selected={breakdownDims} onToggle={toggleBreakdown} />
            <p className="text-[11px] text-slate-400 font-medium mt-3">
              The summary on the final quotation will show these figures broken down by the dimensions selected here, in addition to the overall total.
            </p>
          </SectionCard>
        )}

        {/* Other integrated offers */}
        {hasFetched && (
          <SectionCard title="Other integrated offers" icon={<Sparkles size={18} className="text-amber-500" />}>
            <p className="text-[11px] text-slate-400 font-medium mb-4">
              These are logged for reference, not computed by the cinema plan engine — enter the pitched value manually.
            </p>
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Off-screen advertising</span>
                  <Toggle checked={offScreenEnabled} onChange={setOffScreenEnabled} />
                </div>
                {offScreenEnabled && (
                  <div className="mt-3">
                    <FieldLabel label="Off-screen pitch value" />
                    <div className="relative max-w-xs">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                      <input
                        type="text"
                        value={offScreenValue}
                        onChange={(e) => setOffScreenValue(e.target.value)}
                        placeholder="0"
                        className="w-full pl-7 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Movie associations</span>
                  <Toggle checked={movieAssocEnabled} onChange={setMovieAssocEnabled} />
                </div>
                {movieAssocEnabled && (
                  <div className="mt-4 space-y-4">
                    {movieAssocRows.map((row, idx) => (
                      <div key={row.id} className="bg-slate-50/60 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[11px] font-black text-slate-500">Association {idx + 1}</p>
                          {movieAssocRows.length > 1 && (
                            <button onClick={() => removeMovieAssocRow(row.id)} className="text-slate-400 hover:text-rose-600">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          <div>
                            <FieldLabel label="Movie" />
                            <input type="text" value={row.movie} onChange={(e) => updateMovieAssocRow(row.id, { movie: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                          </div>
                          <DateField label="Release date" value={row.releaseDate} onChange={(v) => updateMovieAssocRow(row.id, { releaseDate: v })} />
                          <div>
                            <FieldLabel label="Starcast" />
                            <input type="text" value={row.starcast} onChange={(e) => updateMovieAssocRow(row.id, { starcast: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                          </div>
                          <div>
                            <FieldLabel label="Language" />
                            <input type="text" value={row.language} onChange={(e) => updateMovieAssocRow(row.id, { language: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                          </div>
                          <div>
                            <FieldLabel label="Type of association" />
                            <input type="text" value={row.typeOfAssociation} onChange={(e) => updateMovieAssocRow(row.id, { typeOfAssociation: e.target.value })} placeholder="e.g. celebrity byte" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                          </div>
                          <div>
                            <FieldLabel label="Estimated COA" />
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[11px]">₹</span>
                              <input type="text" value={row.estimatedCOA} onChange={(e) => updateMovieAssocRow(row.id, { estimatedCOA: e.target.value })} className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                            </div>
                          </div>
                          <div className="md:col-span-3">
                            <FieldLabel label="Opportunities" />
                            <input type="text" value={row.opportunities} onChange={(e) => updateMovieAssocRow(row.id, { opportunities: e.target.value })} placeholder="e.g. media byte + on-ground meet & greet" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button onClick={addMovieAssocRow} className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline">
                      <Plus size={14} /> Add another movie association
                    </button>
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Consultancy — other networks</span>
                  <Toggle checked={consultancyEnabled} onChange={setConsultancyEnabled} />
                </div>
                {consultancyEnabled && (
                  <div className="mt-3">
                    <FieldLabel label="Consultancy pitch value" />
                    <div className="relative max-w-xs">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                      <input
                        type="text"
                        value={consultancyValue}
                        onChange={(e) => setConsultancyValue(e.target.value)}
                        placeholder="0"
                        className="w-full pl-7 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </SectionCard>
        )}
      </div>

      {/* Footer actions */}
      <div className="sticky bottom-0 bg-white border-t border-slate-200 px-8 py-4 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        <button
          onClick={onBack}
          className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Back
        </button>
        <div className="flex items-center gap-3">
          {draftSaved && <span className="text-xs font-bold text-emerald-600">Draft saved</span>}
          <button
            onClick={handleSaveDraft}
            className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Save draft
          </button>
          <button
            onClick={handleContinue}
            disabled={!hasFetched || selectedScreens.length === 0}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            Create quotation ({selectedScreens.length} screens)
          </button>
        </div>
      </div>
    </div>
  );
};

export default CinemaPlanBuilder;
