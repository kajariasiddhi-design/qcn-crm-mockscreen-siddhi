import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  X,
  Search,
  Check,
  Sparkles,
  Plus,
  Trash2,
  Loader2,
  Wand2,
  ArrowRight,
} from 'lucide-react';

// --- Reference data (placeholder — swap for real geography / movie-master data once available) ---

export const MEETING_CHANNELS = [
  'Phone Call',
  'Virtual Meeting',
  'In-Person Meeting',
] as const;

export const L1_OPTIONS = [
  'Interested',
  'Not Interested - For Now',
  'Not Interested - Long Term',
  'Requested Callback',
  'Follow-up',
  'Could Not Connect / Retry',
  'Wrong Contact / Not Decision Maker',
  'Other',
] as const;

export const CAMPAIGN_OBJECTIVES = [
  'Awareness',
  'New Product Launch',
  'Offers',
  'Tactical',
  'Lead Generation',
  'Others',
];
export const TARGET_GROUPS = ['Premium / Luxury', 'Upper Middle', 'Mass / Popular'];
export const PITCH_TYPES = [
  'Long Term Pitch',
  'Screen Category Pitch - Multi-City',
  'Innovation + Cinema Plan',
  'Movie Collab + Cinema',
  'Multi-Movie Pitch',
  'Off-Screen Proposal',
  'On-Screen + Off-Screen',
  'Qube + Other Multiplexes - Consultancy',
  'Value Added Campaign',
];
const NEXT_STEPS = ['Proposal to be shared', 'Movie collaterals to be shared'];
// Soft no — timing/circumstance-based, worth revisiting later.
const NOT_INTERESTED_FOR_NOW_REASONS = [
  "Waiting for industry's season",
  'Waiting for festivals',
  'Waiting for new product launch',
  'Other',
];
// Hard no — structural, worth deprioritizing for further outreach.
const NOT_INTERESTED_LONG_TERM_REASONS = [
  'Cinema not a priority',
  'Budget constraints',
  'Other',
];

// Placeholder geography — replace with real state/city master data once available.
const STATES_CITIES: Record<string, string[]> = {
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  'Delhi NCR': ['New Delhi', 'Gurugram', 'Noida', 'Faridabad'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  Telangana: ['Hyderabad', 'Warangal'],
  'West Bengal': ['Kolkata', 'Siliguri'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara'],
  Punjab: ['Chandigarh', 'Ludhiana', 'Amritsar'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi'],
  Rajasthan: ['Jaipur', 'Udaipur'],
};

// Placeholder upcoming-movie list — replace once real release-slate data is available.
const UPCOMING_MOVIES = [
  'Tiger 3',
  'Jawan',
  'Animal',
  'Dunki',
  'Fighter',
  'Leo',
  'Salaar',
  'Pushpa 2',
  'Singham Again',
  'Kalki 2898 AD',
];

export type MeetingChannel = (typeof MEETING_CHANNELS)[number];
export type L1Outcome = (typeof L1_OPTIONS)[number];

export interface CampaignWindow {
  start: string;
  end: string;
}

export interface DispositionFormData {
  meetingChannel: MeetingChannel | '';
  l1Outcome: L1Outcome | '';
  otherL1Text: string;
  summary: string;
  // Interested branch
  campaignObjective: string;
  campaignObjectiveOther: string;
  targetStates: string[];
  targetCities: string[];
  targetGroups: string[];
  campaignWindows: CampaignWindow[];
  clientBudget: string;
  hasBrandAssets: 'Yes' | 'No' | '';
  editDurationSeconds: string;
  sparqTag: 'SparQ' | 'Non-SparQ' | '';
  movieInFocus: string;
  pitchType: string;
  nextStep: string;
  additionalRemarks: string;
  // Not interested branch
  notInterestedReason: string;
  notInterestedReasonOther: string;
  reEngagementDate: string;
  notInterestedRemarks: string;
  // Callback / Follow-up branch
  callbackDate: string;
  callbackRemarks: string;
}

const EMPTY_FORM: DispositionFormData = {
  meetingChannel: '',
  l1Outcome: '',
  otherL1Text: '',
  summary: '',
  campaignObjective: '',
  campaignObjectiveOther: '',
  targetStates: [],
  targetCities: [],
  targetGroups: [],
  campaignWindows: [{ start: '', end: '' }],
  clientBudget: '',
  hasBrandAssets: '',
  editDurationSeconds: '',
  sparqTag: '',
  movieInFocus: '',
  pitchType: '',
  nextStep: '',
  additionalRemarks: '',
  notInterestedReason: '',
  notInterestedReasonOther: '',
  reEngagementDate: '',
  notInterestedRemarks: '',
  callbackDate: '',
  callbackRemarks: '',
};

export interface DispositionSubmitResult {
  client: string;
  data: DispositionFormData;
  /** Set when the L1 outcome implies a next touchpoint (Requested Callback / Follow-up) so the caller can spawn a follow-on task. */
  followUp?: { date: string; note: string };
}

type DispositionContext =
  { mode: 'task'; client: string; action: string } | { mode: 'standalone' };

interface DispositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: DispositionContext;
  clientOptions: string[];
  onSubmit: (result: DispositionSubmitResult) => void;
}

// --- Small shared building blocks ---

const FieldLabel: React.FC<{ label: string; optional?: boolean }> = ({
  label,
  optional,
}) => (
  <div className="flex items-center gap-2 mb-1.5">
    <label className="text-[11px] font-black text-slate-500 tracking-[0.15em]">
      {label}
    </label>
    {optional && (
      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[11px] font-black rounded tracking-widest">
        Optional
      </span>
    )}
  </div>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (
  props,
) => (
  <input
    {...props}
    className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${props.className || ''}`}
  />
);

const Select: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }
> = ({ children, className, ...props }) => (
  <select
    {...props}
    className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer ${className || ''}`}
  >
    {children}
  </select>
);

export const ChipToggleGroup: React.FC<{
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}> = ({ options, selected, onToggle }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((opt) => (
      <button
        type="button"
        key={opt}
        onClick={() => onToggle(opt)}
        className={`px-3 py-1.5 rounded-xl text-[11px] font-black tracking-tight border transition-all ${
          selected.includes(opt)
            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
            : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-300'
        }`}
      >
        {opt}
      </button>
    ))}
  </div>
);

export const SearchableMultiSelect: React.FC<{
  placeholder: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}> = ({ placeholder, options, selected, onToggle }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const filtered = useMemo(
    () => options.filter((o) => o.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  );

  // Close on an outside click/tap and on Escape — the dropdown otherwise had no way to
  // dismiss itself once opened.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {selected.map((s) => (
          <span
            key={s}
            className="flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-black rounded-lg"
          >
            {s}
            <button
              type="button"
              onClick={() => onToggle(s)}
              className="hover:text-blue-900"
            >
              <X size={10} />
            </button>
          </span>
        ))}
      </div>
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          size={14}
        />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[130] max-h-40 overflow-y-auto">
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-[11px] text-slate-500 font-bold">
                No matches
              </div>
            )}
            {filtered.map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => {
                  onToggle(opt);
                  setQuery('');
                }}
                className="w-full text-left px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-blue-50 flex items-center justify-between"
              >
                {opt}{' '}
                {selected.includes(opt) && (
                  <Check size={12} className="text-blue-600" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const DispositionModal: React.FC<DispositionModalProps> = ({
  isOpen,
  onClose,
  context,
  clientOptions,
  onSubmit,
}) => {
  const [form, setForm] = useState<DispositionFormData>(EMPTY_FORM);
  const [standaloneClient, setStandaloneClient] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [isClientSearchOpen, setIsClientSearchOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<L1Outcome | null>(null);

  const set = <K extends keyof DispositionFormData>(
    key: K,
    value: DispositionFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleInArray = (
    key: 'targetStates' | 'targetCities' | 'targetGroups',
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }));
  };

  const filteredClients = clientOptions.filter((c) =>
    c.toLowerCase().includes(clientSearch.toLowerCase()),
  );
  const client = context.mode === 'task' ? context.client : standaloneClient;

  const addCampaignWindow = () =>
    set('campaignWindows', [...form.campaignWindows, { start: '', end: '' }]);
  const removeCampaignWindow = (idx: number) =>
    set(
      'campaignWindows',
      form.campaignWindows.filter((_, i) => i !== idx),
    );
  const updateCampaignWindow = (
    idx: number,
    field: 'start' | 'end',
    value: string,
  ) => {
    set(
      'campaignWindows',
      form.campaignWindows.map((w, i) =>
        i === idx ? { ...w, [field]: value } : w,
      ),
    );
  };

  // --- Simulated "AI" auto-fill: deterministic keyword scan over the summary text.
  // This is a mock heuristic to demonstrate the intended UX, not a real model call.
  const runAiAutoFill = () => {
    if (!form.summary.trim()) return;
    setAiLoading(true);
    setAiSuggestion(null);
    setTimeout(() => {
      const text = form.summary.toLowerCase();
      let suggested: L1Outcome | null = null;
      if (/not right now|waiting for|festive|season/.test(text))
        suggested = 'Not Interested - For Now';
      else if (/not interested|no budget|declined|pass on this/.test(text))
        suggested = 'Not Interested - Long Term';
      else if (/call back|callback|call me later|busy right now/.test(text))
        suggested = 'Requested Callback';
      else if (
        /interested|budget confirmed|keen|proceed|shared proposal/.test(text)
      )
        suggested = 'Interested';

      if (suggested && suggested !== form.l1Outcome) setAiSuggestion(suggested);

      if (suggested === 'Interested' || form.l1Outcome === 'Interested') {
        const movieMatch = UPCOMING_MOVIES.find((m) =>
          text.includes(m.toLowerCase()),
        );
        if (movieMatch && !form.movieInFocus) set('movieInFocus', movieMatch);
        const budgetMatch = text.match(
          /(?:₹|rs\.?|inr)?\s?(\d+(?:\.\d+)?)\s?(l|lakh|lakhs|cr|crore)/i,
        );
        if (budgetMatch && !form.clientBudget) {
          const unit = budgetMatch[2].toLowerCase().startsWith('cr')
            ? 'Cr'
            : 'L';
          set('clientBudget', `${budgetMatch[1]} ${unit}`);
        }
      }
      setAiLoading(false);
    }, 700);
  };

  const acceptAiSuggestion = () => {
    if (aiSuggestion) set('l1Outcome', aiSuggestion);
    setAiSuggestion(null);
  };

  // --- Required-field validation per branch ---
  const isValid = useMemo(() => {
    if (
      !client ||
      !form.meetingChannel ||
      !form.l1Outcome ||
      !form.summary.trim()
    )
      return false;
    if (form.l1Outcome === 'Other' && !form.otherL1Text.trim()) return false;

    if (form.l1Outcome === 'Interested') {
      if (!form.campaignObjective) return false;
      if (
        form.campaignObjective === 'Others' &&
        !form.campaignObjectiveOther.trim()
      )
        return false;
      if (form.targetStates.length === 0) return false;
      if (form.targetGroups.length === 0) return false;
      if (!form.campaignWindows[0]?.start || !form.campaignWindows[0]?.end)
        return false;
      if (!form.hasBrandAssets) return false;
      if (form.hasBrandAssets === 'Yes' && !form.editDurationSeconds)
        return false;
      if (form.hasBrandAssets === 'No' && !form.sparqTag) return false;
      if (!form.movieInFocus.trim()) return false;
      if (!form.pitchType) return false;
      if (!form.nextStep) return false;
      if (!form.additionalRemarks.trim()) return false;
    }
    if (
      form.l1Outcome === 'Not Interested - For Now' ||
      form.l1Outcome === 'Not Interested - Long Term'
    ) {
      if (!form.notInterestedReason) return false;
      if (
        form.notInterestedReason === 'Other' &&
        !form.notInterestedReasonOther.trim()
      )
        return false;
      if (!form.notInterestedRemarks.trim()) return false;
    }
    if (
      form.l1Outcome === 'Requested Callback' ||
      form.l1Outcome === 'Follow-up'
    ) {
      if (!form.callbackDate || !form.callbackRemarks.trim()) return false;
    }
    return true;
  }, [form, client]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!isValid) return;
    let followUp: DispositionSubmitResult['followUp'];
    if (
      (form.l1Outcome === 'Requested Callback' ||
        form.l1Outcome === 'Follow-up') &&
      form.callbackDate
    ) {
      followUp = { date: form.callbackDate, note: form.callbackRemarks };
    }
    onSubmit({ client, data: form, followUp });
    setForm(EMPTY_FORM);
    setStandaloneClient('');
    setAiSuggestion(null);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              Log Disposition
            </h3>
            {context.mode === 'task' && (
              <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                {context.client} — {context.action}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-full text-slate-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {context.mode === 'standalone' && (
            <div className="space-y-1.5 relative">
              <FieldLabel label="Prospect / Client" />
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  size={16}
                />
                <input
                  type="text"
                  value={standaloneClient || clientSearch}
                  placeholder="Search leads or clients by name / ID"
                  onChange={(e) => {
                    setClientSearch(e.target.value);
                    setStandaloneClient('');
                  }}
                  onFocus={() => setIsClientSearchOpen(true)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {isClientSearchOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-[130] max-h-40 overflow-y-auto">
                    {filteredClients.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => {
                          setStandaloneClient(c.split(' - ')[0]);
                          setClientSearch('');
                          setIsClientSearchOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-[12px] font-bold text-slate-700 hover:bg-blue-50 border-b border-slate-50 last:border-0"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 1. Type of meeting */}
          <div>
            <FieldLabel label="1. Type of Meeting" />
            <ChipToggleGroup
              options={[...MEETING_CHANNELS]}
              selected={form.meetingChannel ? [form.meetingChannel] : []}
              onToggle={(v) => set('meetingChannel', v as MeetingChannel)}
            />
          </div>

          {/* 2. Meeting outcome L1 */}
          <div>
            <FieldLabel label="2. Meeting Outcome" />
            <div className="grid grid-cols-2 gap-2">
              {L1_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => set('l1Outcome', opt)}
                  className={`px-3 py-2 rounded-xl text-[11px] font-black tracking-tight border text-left transition-all ${
                    form.l1Outcome === opt
                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {form.l1Outcome === 'Other' && (
              <div className="mt-2">
                <TextInput
                  placeholder="Describe reason..."
                  value={form.otherL1Text}
                  onChange={(e) => set('otherL1Text', e.target.value)}
                />
              </div>
            )}
          </div>

          {/* 3. Meeting summary + AI */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <FieldLabel label="3. Meeting Summary" />
              <button
                type="button"
                onClick={runAiAutoFill}
                disabled={aiLoading || !form.summary.trim()}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg text-[11px] font-black tracking-widest hover:bg-indigo-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {aiLoading ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  <Sparkles size={11} />
                )}
                {aiLoading ? 'Reading...' : 'Auto-fill with AI'}
              </button>
            </div>
            <textarea
              value={form.summary}
              onChange={(e) => set('summary', e.target.value)}
              placeholder="Free text summary of what was discussed..."
              rows={3}
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {aiSuggestion && (
              <div className="mt-2 p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold text-indigo-800 leading-relaxed flex items-center gap-1.5">
                  <Wand2 size={12} className="shrink-0" /> AI read this as{' '}
                  <span className="font-black">{aiSuggestion}</span> — differs
                  from your selection.
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={acceptAiSuggestion}
                    className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-[11px] font-black whitespace-nowrap"
                  >
                    Use This
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiSuggestion(null)}
                    className="px-2 py-1 text-indigo-400 hover:text-indigo-600 text-[11px] font-black "
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4.1 Interested branch */}
          {form.l1Outcome === 'Interested' && (
            <div className="space-y-5 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
              <h4 className="text-[11px] font-black text-blue-600 tracking-widest">
                Campaign Details
              </h4>

              <div>
                <FieldLabel label="Campaign Objective" />
                <Select
                  value={form.campaignObjective}
                  onChange={(e) => set('campaignObjective', e.target.value)}
                >
                  <option value="">Select objective</option>
                  {CAMPAIGN_OBJECTIVES.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
                {form.campaignObjective === 'Others' && (
                  <div className="mt-2">
                    <TextInput
                      placeholder="Describe objective..."
                      value={form.campaignObjectiveOther}
                      onChange={(e) =>
                        set('campaignObjectiveOther', e.target.value)
                      }
                    />
                  </div>
                )}
              </div>

              <div>
                <FieldLabel label="Target Markets / Geographies (States)" />
                <SearchableMultiSelect
                  placeholder="Search states..."
                  options={Object.keys(STATES_CITIES)}
                  selected={form.targetStates}
                  onToggle={(v) => toggleInArray('targetStates', v)}
                />
              </div>

              {form.targetStates.length > 0 && (
                <div>
                  <FieldLabel label="Target Cities" optional />
                  <SearchableMultiSelect
                    placeholder="Search cities..."
                    options={form.targetStates.flatMap(
                      (s) => STATES_CITIES[s] || [],
                    )}
                    selected={form.targetCities}
                    onToggle={(v) => toggleInArray('targetCities', v)}
                  />
                </div>
              )}

              <div>
                <FieldLabel label="Target Groups" />
                <ChipToggleGroup
                  options={TARGET_GROUPS}
                  selected={form.targetGroups}
                  onToggle={(v) => toggleInArray('targetGroups', v)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <FieldLabel label="Planned Campaign Window(s)" />
                  <button
                    type="button"
                    onClick={addCampaignWindow}
                    className="flex items-center gap-1 text-[11px] font-black text-blue-600 tracking-widest hover:underline"
                  >
                    <Plus size={10} /> Add Window
                  </button>
                </div>
                <div className="space-y-2">
                  {form.campaignWindows.map((w, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="date"
                        value={w.start}
                        onChange={(e) =>
                          updateCampaignWindow(idx, 'start', e.target.value)
                        }
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold focus:outline-none"
                      />
                      <ArrowRight
                        size={12}
                        className="text-slate-500 shrink-0"
                      />
                      <input
                        type="date"
                        value={w.end}
                        onChange={(e) =>
                          updateCampaignWindow(idx, 'end', e.target.value)
                        }
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold focus:outline-none"
                      />
                      {form.campaignWindows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCampaignWindow(idx)}
                          className="p-2 text-slate-500 hover:text-rose-500 shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel label="Client's Budget" optional />
                <TextInput
                  placeholder="e.g. 25 L"
                  value={form.clientBudget}
                  onChange={(e) => set('clientBudget', e.target.value)}
                />
              </div>

              <div>
                <FieldLabel label="Does Brand Have Assets?" />
                <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
                  {(['Yes', 'No'] as const).map((v) => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => set('hasBrandAssets', v)}
                      className={`px-6 py-1.5 rounded-lg text-[11px] font-black tracking-widest transition-all ${form.hasBrandAssets === v ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                {form.hasBrandAssets === 'Yes' && (
                  <div className="mt-2">
                    <FieldLabel label="Edit Duration (seconds)" />
                    <TextInput
                      type="number"
                      placeholder="e.g. 30"
                      value={form.editDurationSeconds}
                      onChange={(e) =>
                        set('editDurationSeconds', e.target.value)
                      }
                    />
                  </div>
                )}
                {form.hasBrandAssets === 'No' && (
                  <div className="mt-2">
                    <FieldLabel label="SparQ Tag" />
                    <div className="flex gap-2">
                      {(['SparQ', 'Non-SparQ'] as const).map((v) => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => set('sparqTag', v)}
                          className={`px-4 py-1.5 rounded-lg text-[11px] font-black border transition-all ${form.sparqTag === v ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <FieldLabel label="Movie in Focus" />
                <input
                  list="movie-options"
                  value={form.movieInFocus}
                  onChange={(e) => set('movieInFocus', e.target.value)}
                  placeholder="Search or type a movie..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <datalist id="movie-options">
                  {UPCOMING_MOVIES.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>

              <div>
                <FieldLabel label="Type of Pitch" />
                <Select
                  value={form.pitchType}
                  onChange={(e) => set('pitchType', e.target.value)}
                >
                  <option value="">Select pitch type</option>
                  {PITCH_TYPES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel label="Next Step" />
                <Select
                  value={form.nextStep}
                  onChange={(e) => set('nextStep', e.target.value)}
                >
                  <option value="">Select next step</option>
                  {NEXT_STEPS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel label="Additional Remarks" />
                <textarea
                  value={form.additionalRemarks}
                  onChange={(e) => set('additionalRemarks', e.target.value)}
                  rows={2}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          )}

          {/* 4.2 Not interested branch — split into a soft no (worth revisiting) and a
              hard no (worth deprioritizing), each with its own reason list. */}
          {(form.l1Outcome === 'Not Interested - For Now' ||
            form.l1Outcome === 'Not Interested - Long Term') && (
            <div className="space-y-5 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
              <h4 className="text-[11px] font-black text-rose-600 tracking-widest">
                {form.l1Outcome} Details
              </h4>
              <div>
                <FieldLabel label="Reason" />
                <Select
                  value={form.notInterestedReason}
                  onChange={(e) => set('notInterestedReason', e.target.value)}
                >
                  <option value="">Select reason</option>
                  {(form.l1Outcome === 'Not Interested - For Now'
                    ? NOT_INTERESTED_FOR_NOW_REASONS
                    : NOT_INTERESTED_LONG_TERM_REASONS
                  ).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </Select>
                {form.notInterestedReason === 'Other' && (
                  <div className="mt-2">
                    <TextInput
                      placeholder="Describe reason..."
                      value={form.notInterestedReasonOther}
                      onChange={(e) =>
                        set('notInterestedReasonOther', e.target.value)
                      }
                    />
                  </div>
                )}
              </div>
              <div>
                <FieldLabel label="Re-engagement Date" optional />
                <TextInput
                  type="date"
                  value={form.reEngagementDate}
                  onChange={(e) => set('reEngagementDate', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="Remarks" />
                <textarea
                  value={form.notInterestedRemarks}
                  onChange={(e) => set('notInterestedRemarks', e.target.value)}
                  rows={2}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          )}

          {/* 4.3 Callback / Follow-up branch */}
          {(form.l1Outcome === 'Requested Callback' ||
            form.l1Outcome === 'Follow-up') && (
            <div className="space-y-5 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
              <h4 className="text-[11px] font-black text-blue-600 tracking-widest">
                {form.l1Outcome} Details
              </h4>
              <div>
                <FieldLabel
                  label={
                    form.l1Outcome === 'Requested Callback'
                      ? 'Date for Callback'
                      : 'Date for Follow-up'
                  }
                />
                <TextInput
                  type="date"
                  value={form.callbackDate}
                  onChange={(e) => set('callbackDate', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="Remarks" />
                <textarea
                  value={form.callbackRemarks}
                  onChange={(e) => set('callbackRemarks', e.target.value)}
                  rows={2}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 pt-4 border-t border-slate-100 shrink-0">
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="w-full py-3.5 bg-blue-600 text-white rounded-2xl text-xs font-black tracking-[0.2em] shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
          >
            Submit Disposition
          </button>
        </div>
      </div>
    </div>
  );
};

export default DispositionModal;
