import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Phone,
  Mail,
  Users,
  Plus,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  FileText,
  MoreVertical,
  Zap,
  ChevronDown,
  ChevronRight,
  Check,
  Target,
  History,
  RefreshCw,
  Square,
  CheckSquare,
  StickyNote,
  Search,
  BarChart3,
  MessageSquarePlus,
} from 'lucide-react';
import CalendarView from './CalendarView';
import DispositionModal, {
  DispositionSubmitResult,
  DispositionFormData,
} from './DispositionModal';
import AmPerformanceMetrics from './AmPerformanceMetrics';

// --- Types & Data ---
type TaskType = 'Call' | 'Email' | 'Meeting' | 'Proposal' | 'Service Task';

// Dispositions (per the L1/L2 outcome flow) apply to Call & Meeting engagements.
// Other task types keep the simpler complete/shift flow.
const DISPOSITION_TASK_TYPES: TaskType[] = ['Call', 'Meeting'];

interface Task {
  id: string;
  type: TaskType;
  client: string;
  action: string;
  dueDate: Date;
  /** The date this task was originally scheduled for — used to know which tasks belong to a given day's DSR, and stays fixed even if the task is later shifted. */
  originalDueDate: Date;
  isKeyAccount?: boolean;
  slaMinutes?: number;
  status: 'Pending' | 'Completed';
  outcome?: string;
  wasActedUpon?: boolean;
  actionType?: 'Completed' | 'Shifted';
  shiftedToDate?: string;
  /** True for tasks created ad hoc during the day (Create Task / Log Activity), outside the DSR-driven task flow. */
  isException?: boolean;
  disposition?: DispositionFormData;
}

interface DiaryItem {
  id: string;
  content: string;
  context: string;
  completed: boolean;
}

const CLIENT_OPTIONS = [
  'Titan Company Ltd. - LD-102',
  'Hindustan Unilever - CL-482',
  'Samsung Electronics - LD-442',
  'Zomato Ltd. - CL-771',
  'Maruti Suzuki - CL-443',
];

const now = new Date();
const hoursFromNow = (h: number) =>
  new Date(now.getTime() + h * 60 * 60 * 1000);

const seedTask = (t: Omit<Task, 'originalDueDate'>): Task => ({
  ...t,
  originalDueDate: t.dueDate,
});

const INITIAL_TASKS: Task[] = [
  seedTask({
    id: '1',
    type: 'Call',
    client: 'Titan Company Ltd.',
    action: 'Follow up on Sonata Diwali proposal',
    dueDate: hoursFromNow(-26),
    status: 'Pending',
  }),
  seedTask({
    id: '2',
    type: 'Service Task',
    client: 'Coca-Cola India',
    action: 'Screen closure: M2K Cinemas Screen 1',
    dueDate: hoursFromNow(1.5),
    slaMinutes: 45,
    status: 'Pending',
  }),
  seedTask({
    id: '3',
    type: 'Meeting',
    client: 'Zomato Ltd.',
    action: 'Brand presentation - Gold Membership',
    dueDate: hoursFromNow(4),
    status: 'Pending',
  }),
  seedTask({
    id: '5',
    type: 'Call',
    client: 'Reliance Retail',
    action: 'Proposal follow-up',
    dueDate: hoursFromNow(72),
    status: 'Pending',
  }),
];

// Accounts the CRM suggests reaching out to in the next 30-45 days, based on past campaign
// behaviour, seasonality, upcoming movies/star cast, etc. Mock/static for now — no real
// recommendation engine behind this yet.
interface ReachOutRecommendation {
  id: string;
  accountName: string;
  reason: string;
}

const REACH_OUT_RECOMMENDATIONS: ReachOutRecommendation[] = [
  { id: 'ro1', accountName: 'Tanishq', reason: "Client's peak season is Aug-Nov" },
  { id: 'ro2', accountName: 'Pantaloons', reason: 'Category season is Sep-Dec' },
  { id: 'ro3', accountName: 'Kalyan Jewellers', reason: 'Active last year in Oct' },
  { id: 'ro4', accountName: 'Chennai Silks', reason: "Region's festive season is in Aug" },
  { id: 'ro5', accountName: 'Manyavar', reason: 'Movie language / region match - Mandaadi' },
];

const INITIAL_DIARY: DiaryItem[] = [
  {
    id: 'd1',
    content: "Draft pitch ideas on Maruti Swift's new variant campaign",
    context: 'Strategic Planning',
    completed: false,
  },
  {
    id: 'd2',
    content: 'Discuss Reliance proposal changes with manager',
    context: 'Internal Follow-up',
    completed: false,
  },
  {
    id: 'd3',
    content: 'Check blockbuster rates for M2K Cinemas',
    context: 'Market Intelligence',
    completed: false,
  },
];

// --- Revenue Performance filters (Creative Ownership x Offering Type) ---
// Mock segmentation: each period's achieved/target total is split across these 6 segments
// by fixed weight. Filtering sums only the matching segments' weight — no filter selected
// on an axis means "all" for that axis.
type CreativeOwnership = 'Client Owned' | 'SparQ' | 'Non-SparQ';
type OfferingType = 'FCT' | 'Non-FCT';

const CREATIVE_OWNERSHIP_OPTIONS: CreativeOwnership[] = [
  'Client Owned',
  'SparQ',
  'Non-SparQ',
];
const OFFERING_TYPE_OPTIONS: OfferingType[] = ['FCT', 'Non-FCT'];

const REVENUE_SEGMENT_WEIGHTS: { co: CreativeOwnership; ot: OfferingType; weight: number }[] = [
  { co: 'Client Owned', ot: 'FCT', weight: 0.3 },
  { co: 'Client Owned', ot: 'Non-FCT', weight: 0.15 },
  { co: 'SparQ', ot: 'FCT', weight: 0.2 },
  { co: 'SparQ', ot: 'Non-FCT', weight: 0.15 },
  { co: 'Non-SparQ', ot: 'FCT', weight: 0.1 },
  { co: 'Non-SparQ', ot: 'Non-FCT', weight: 0.1 },
];

const getRevenueFilterFraction = (
  selectedCO: CreativeOwnership[],
  selectedOT: OfferingType[],
) =>
  REVENUE_SEGMENT_WEIGHTS.filter(
    (s) =>
      (selectedCO.length === 0 || selectedCO.includes(s.co)) &&
      (selectedOT.length === 0 || selectedOT.includes(s.ot)),
  ).reduce((sum, s) => sum + s.weight, 0);

// Formats a lakh-denominated value the same way the existing hardcoded figures read
// (e.g. "₹ 7.14L", "₹ 1.20 Cr").
const formatLakhs = (lakhs: number) => {
  if (lakhs >= 100) return `₹ ${(lakhs / 100).toFixed(2)} Cr`;
  return `₹ ${lakhs.toFixed(2)}L`;
};

interface RevenuePeriod {
  label: string;
  achievedLakhs: number;
  targetLakhs: number;
  color: string;
}

const REVENUE_PERIODS: RevenuePeriod[] = [
  { label: 'Oct 2025', achievedLakhs: 7.14, targetLakhs: 8.5, color: 'bg-blue-500' },
  { label: 'Q3 FY25', achievedLakhs: 18.0, targetLakhs: 25.0, color: 'bg-indigo-500' },
  { label: 'Annual', achievedLakhs: 81.6, targetLakhs: 120.0, color: 'bg-emerald-500' },
];

const BLANK_DISPOSITION: DispositionFormData = {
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

const daysFromNow = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date;
};

// Pre-seeded "last submitted" DSR so View Last DSR has something realistic to show
// before the AM has ever committed one in this session.
const INITIAL_LAST_DSR: { submittedAt: Date; tasks: Task[] } = {
  submittedAt: daysFromNow(-1),
  tasks: [
    seedTask({
      id: 'ld1',
      type: 'Call',
      client: 'Titan Company Ltd.',
      action: 'Follow-up call on Sonata Diwali proposal',
      dueDate: daysFromNow(-1),
      status: 'Completed',
      wasActedUpon: true,
      actionType: 'Completed',
      outcome:
        'Client confirmed budget and wants a Movie Collab + Cinema pitch around Tiger 3.',
      disposition: {
        ...BLANK_DISPOSITION,
        meetingChannel: 'Phone Call',
        l1Outcome: 'Interested',
        summary:
          'Client confirmed budget and wants a Movie Collab + Cinema pitch around Tiger 3.',
        campaignObjective: 'Awareness',
        movieInFocus: 'Tiger 3',
        clientBudget: '25 L',
        pitchType: 'Movie Collab + Cinema',
        hasBrandAssets: 'Yes',
        editDurationSeconds: '30',
        nextStep: 'Proposal to be shared',
        additionalRemarks: 'Share proposal by Friday.',
      },
    }),
    seedTask({
      id: 'ld2',
      type: 'Meeting',
      client: 'Coca-Cola India',
      action: 'Brand presentation — Gold Membership renewal',
      dueDate: daysFromNow(-1),
      status: 'Completed',
      wasActedUpon: true,
      actionType: 'Completed',
      outcome: 'Positive meeting, brand wants festive-window activation.',
      disposition: {
        ...BLANK_DISPOSITION,
        meetingChannel: 'In-Person Meeting',
        l1Outcome: 'Interested',
        summary: 'Positive meeting, brand wants festive-window activation.',
        campaignObjective: 'Offers',
        movieInFocus: 'Fighter',
        clientBudget: '40 L',
        pitchType: 'On-Screen + Off-Screen',
        hasBrandAssets: 'No',
        sparqTag: 'SparQ',
        nextStep: 'Movie collaterals to be shared',
        additionalRemarks: 'Loop in regional creative team.',
      },
    }),
    seedTask({
      id: 'ld3',
      type: 'Call',
      client: 'Zomato Ltd.',
      action: 'Check-in on Gold Membership campaign renewal',
      dueDate: daysFromNow(-1),
      status: 'Completed',
      wasActedUpon: true,
      actionType: 'Completed',
      outcome: 'Not renewing this quarter — budget pulled back.',
      disposition: {
        ...BLANK_DISPOSITION,
        meetingChannel: 'Phone Call',
        l1Outcome: 'Not Interested - Long Term',
        summary: 'Not renewing this quarter — budget pulled back.',
        notInterestedReason: 'Budget constraints',
        notInterestedRemarks:
          'Marketing budget frozen till next fiscal; re-engage in Q1.',
        reEngagementDate: daysFromNow(75).toISOString().split('T')[0],
      },
    }),
    seedTask({
      id: 'ld4',
      type: 'Call',
      client: 'Samsung Electronics',
      action: 'Pricing follow-up on Leo activation',
      dueDate: daysFromNow(-1),
      status: 'Completed',
      wasActedUpon: true,
      actionType: 'Completed',
      outcome: 'Line kept ringing, tried twice — will retry tomorrow.',
      disposition: {
        ...BLANK_DISPOSITION,
        meetingChannel: 'Phone Call',
        l1Outcome: 'Could Not Connect / Retry',
        summary: 'Line kept ringing, tried twice — will retry tomorrow.',
      },
    }),
    seedTask({
      id: 'ld5',
      type: 'Call',
      client: 'Maruti Suzuki',
      action: 'Follow-up: confirm creative timelines for Q4 push',
      dueDate: daysFromNow(2),
      status: 'Pending',
    }),
  ],
};

const isToday = (date: Date) => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const isOverdue = (task: Task) =>
  task.status === 'Pending' && task.dueDate.getTime() < Date.now();
const isDueSoon = (task: Task) =>
  task.status === 'Pending' &&
  !isOverdue(task) &&
  task.dueDate.getTime() - Date.now() <= 12 * 60 * 60 * 1000;

// --- Sub-components ---

const TaskRow: React.FC<{ task: Task; onUpdate: (task: Task) => void }> = ({
  task,
  onUpdate,
}) => {
  const overdue = isOverdue(task);
  const dueLabel = isToday(task.dueDate)
    ? task.dueDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : task.dueDate.toLocaleDateString([], { day: 'numeric', month: 'short' });

  return (
    <div
      className={`group flex items-center justify-between py-3 px-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors ${task.isKeyAccount ? 'bg-blue-50/20' : ''}`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${task.type === 'Service Task' ? 'text-amber-600 bg-amber-50' : 'text-slate-500 bg-slate-100/50'}`}
        >
          {task.type === 'Call' && <Phone size={14} />}
          {task.type === 'Email' && <Mail size={14} />}
          {task.type === 'Meeting' && <Users size={14} />}
          {task.type === 'Proposal' && <FileText size={14} />}
          {task.type === 'Service Task' && <Zap size={14} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <h4 className="text-[13px] font-black text-slate-900">
              {task.client}
            </h4>
            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[11px] font-bold rounded">
              {task.type}
            </span>
            {task.isKeyAccount && (
              <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[11px] font-black rounded shrink-0">
                Key
              </span>
            )}
            {task.isException && (
              <span className="px-1.5 py-0.5 bg-violet-100 text-violet-600 text-[11px] font-black rounded shrink-0">
                Exception
              </span>
            )}
            {overdue && (
              <span className="px-1.5 py-0.5 bg-rose-600 text-white text-[11px] font-black rounded shrink-0">
                Overdue
              </span>
            )}
          </div>
          <p className="text-[12px] text-slate-600 font-medium leading-relaxed whitespace-normal break-words">
            {task.action}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <div className="text-right">
          <span className="block text-[11px] font-bold text-slate-500">
            Due
          </span>
          <span
            className={`block text-[12px] font-black ${overdue ? 'text-rose-600' : 'text-slate-800'}`}
          >
            {dueLabel}
          </span>
        </div>
        <button
          onClick={() => onUpdate(task)}
          className="text-[11px] font-black text-blue-600 hover:underline px-2"
        >
          Update
        </button>
        <MoreVertical
          size={14}
          className="text-slate-500 group-hover:text-slate-600 cursor-pointer"
        />
      </div>
    </div>
  );
};

const AlertRow: React.FC<{ task: Task; onResolve: (task: Task) => void }> = ({
  task,
  onResolve,
}) => {
  const overdue = isOverdue(task);
  const dueLabel = isToday(task.dueDate)
    ? task.dueDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : task.dueDate.toLocaleDateString([], { day: 'numeric', month: 'short' });

  return (
    <div className="flex items-center justify-between py-2.5 px-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors group">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${overdue ? 'text-rose-500 bg-rose-50' : 'text-amber-500 bg-amber-50'}`}
        >
          <AlertTriangle size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-[13px] font-black text-slate-900 mb-0.5">
            {task.client}
          </h4>
          <p className="text-[12px] text-slate-600 font-medium leading-relaxed whitespace-normal break-words">
            {task.action}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <div className="text-right">
          <span className="block text-[11px] font-bold text-slate-500">
            {overdue ? 'Overdue since' : 'Due'}
          </span>
          <span
            className={`block text-[12px] font-black ${overdue ? 'text-rose-600' : 'text-slate-800'}`}
          >
            {dueLabel}
          </span>
        </div>
        <button
          onClick={() => onResolve(task)}
          className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-[11px] font-black rounded-lg hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shrink-0"
        >
          Update
        </button>
      </div>
    </div>
  );
};

// Compact multi-select dropdown — same visual language as the Territory/AM dropdowns on
// the Region Head's Overview page, extended to support multiple selections via checkboxes.
const MultiSelectDropdown: React.FC<{
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}> = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const toggleOption = (opt: string) => {
    onChange(
      selected.includes(opt)
        ? selected.filter((v) => v !== opt)
        : [...selected, opt],
    );
  };

  const buttonLabel =
    selected.length === 0
      ? label
      : selected.length === 1
        ? selected[0]
        : `${label} (${selected.length})`;

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 border rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wide outline-none transition-all ${
          selected.length > 0
            ? 'bg-blue-50 border-blue-300 text-blue-700'
            : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300'
        }`}
      >
        {buttonLabel}
        <ChevronDown size={11} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 min-w-[160px] py-1 animate-in fade-in slide-in-from-top-1 duration-150">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => toggleOption(opt)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 text-left"
            >
              <span
                className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                  selected.includes(opt)
                    ? 'bg-blue-600 border-blue-600'
                    : 'border-slate-300'
                }`}
              >
                {selected.includes(opt) && (
                  <Check size={9} className="text-white" strokeWidth={3} />
                )}
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ProgressBar: React.FC<{
  label: string;
  percentage: number;
  target: string;
  current: string;
  color: string;
}> = ({ label, percentage, target, current, color }) => (
  <div className="space-y-1">
    <div className="flex justify-between items-end">
      <div>
        <p className="text-[11px] font-black text-slate-500 leading-none mb-1.5">
          {label}
        </p>
        <p className="text-sm font-black text-slate-900">
          {current}{' '}
          <span className="text-slate-500 font-bold text-[11px]">achieved</span>
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-black text-slate-900">{percentage}%</p>
        <p className="text-[11px] font-bold text-slate-500">Target: {target}</p>
      </div>
    </div>
    <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-1000 ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  </div>
);

const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-3xl shadow-2xl w-full ${maxWidth} overflow-hidden animate-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 tracking-tight">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-full text-slate-500"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const DsrStatusPill: React.FC<{ task: Task }> = ({ task }) => {
  if (task.status === 'Completed')
    return (
      <span className="text-[11px] font-black px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-600 border-emerald-100">
        Completed
      </span>
    );
  if (task.wasActedUpon && task.actionType === 'Shifted')
    return (
      <span className="text-[11px] font-black px-2 py-0.5 rounded-full border bg-blue-50 text-blue-600 border-blue-100">
        Shifted
      </span>
    );
  return (
    <span className="text-[11px] font-black px-2 py-0.5 rounded-full border bg-amber-50 text-amber-600 border-amber-100">
      Pending
    </span>
  );
};

const LabeledField: React.FC<{
  label: string;
  value: string;
  valueClassName?: string;
}> = ({ label, value, valueClassName }) => (
  <div className="min-w-0">
    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
      {label}
    </p>
    <p
      className={`text-[12px] font-black truncate ${valueClassName || 'text-slate-800'}`}
    >
      {value}
    </p>
  </div>
);

const OUTCOME_TEXT_CLASSES: Record<string, string> = {
  Interested: 'text-emerald-700',
  'Not Interested - For Now': 'text-rose-700',
  'Not Interested - Long Term': 'text-rose-700',
  'Requested Callback': 'text-blue-700',
  'Follow-up': 'text-blue-700',
  'Could Not Connect / Retry': 'text-amber-700',
  'Wrong Contact / Not Decision Maker': 'text-amber-700',
  Other: 'text-slate-700',
};

const DispositionSummary: React.FC<{ d: DispositionFormData }> = ({ d }) => {
  const fields: { label: string; value: string; valueClassName?: string }[] =
    [];
  if (d.meetingChannel)
    fields.push({ label: 'Type of Meeting', value: d.meetingChannel });
  if (d.l1Outcome)
    fields.push({
      label: 'Outcome',
      value: d.l1Outcome,
      valueClassName: OUTCOME_TEXT_CLASSES[d.l1Outcome],
    });
  if (d.l1Outcome === 'Interested') {
    if (d.campaignObjective)
      fields.push({ label: 'Objective', value: d.campaignObjective });
    if (d.movieInFocus) fields.push({ label: 'Movie', value: d.movieInFocus });
    if (d.clientBudget)
      fields.push({ label: 'Budget', value: `₹${d.clientBudget}` });
    if (d.pitchType) fields.push({ label: 'Pitch Type', value: d.pitchType });
  }
  if (d.l1Outcome.startsWith('Not Interested') && d.notInterestedReason)
    fields.push({ label: 'Reason', value: d.notInterestedReason });
  if (
    (d.l1Outcome === 'Requested Callback' || d.l1Outcome === 'Follow-up') &&
    d.callbackDate
  )
    fields.push({
      label: 'Next Contact',
      value: new Date(d.callbackDate).toLocaleDateString([], {
        day: 'numeric',
        month: 'short',
      }),
    });

  if (fields.length === 0) return null;

  return (
    <div className="mt-2.5 pt-2.5 border-t border-slate-200/70">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {fields.map((f) => (
          <LabeledField key={f.label} {...f} />
        ))}
      </div>
    </div>
  );
};

const DsrTaskCard: React.FC<{ task: Task; index: number }> = ({
  task,
  index,
}) => (
  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
    <div className="flex justify-between items-start mb-2 gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-black flex items-center justify-center shrink-0">
          {index}
        </span>
        <h5 className="text-[13px] font-black text-slate-900 leading-tight truncate">
          {task.client}
        </h5>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {task.isException && (
          <span className="px-2 py-0.5 bg-violet-100 text-violet-600 text-[11px] font-black rounded-full">
            Exception
          </span>
        )}
        <DsrStatusPill task={task} />
      </div>
    </div>
    <p className="text-[12px] text-slate-600 leading-relaxed mb-2">
      {task.action}
    </p>
    {(task.outcome || task.shiftedToDate) && (
      <div className="mb-2">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">
          Remarks
        </p>
        <p className="text-[12px] text-slate-700 font-medium leading-relaxed">
          {task.wasActedUpon && task.actionType === 'Shifted'
            ? `Rescheduled: ${task.shiftedToDate}`
            : task.outcome}
        </p>
      </div>
    )}
    {!task.wasActedUpon && task.status === 'Pending' && (
      <p className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
        <Clock size={11} /> Due{' '}
        {isToday(task.dueDate)
          ? task.dueDate.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })
          : task.dueDate.toLocaleDateString([], {
              day: 'numeric',
              month: 'short',
            })}
      </p>
    )}
    {task.disposition && <DispositionSummary d={task.disposition} />}
  </div>
);

const TasksActivityPage: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'calendar'>('dashboard');
  const [activeModal, setActiveModal] = useState<
    'create' | 'status' | 'dsr' | 'dsr-last' | null
  >(null);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [diary, setDiary] = useState<DiaryItem[]>(INITIAL_DIARY);
  // The last DSR that was actually submitted — an immutable snapshot taken at commit time,
  // distinct from `todaysDsrTasks` (which reflects the live, currently-evolving state of today's tasks).
  const [lastDsr, setLastDsr] = useState<{
    submittedAt: Date;
    tasks: Task[];
  } | null>(INITIAL_LAST_DSR);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskTypeFilters, setTaskTypeFilters] = useState<TaskType[]>([]);
  // Revenue Performance filters — empty selection means "all" for that axis.
  const [creativeOwnershipFilters, setCreativeOwnershipFilters] = useState<
    CreativeOwnership[]
  >([]);
  const [offeringTypeFilters, setOfferingTypeFilters] = useState<
    OfferingType[]
  >([]);
  const revenueFraction = getRevenueFilterFraction(
    creativeOwnershipFilters,
    offeringTypeFilters,
  );
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Disposition modal state (Call / Meeting engagements)
  const [dispositionContext, setDispositionContext] = useState<
    { mode: 'task'; task: Task } | { mode: 'standalone' } | null
  >(null);

  // Status Form States (non-disposition task types)
  const [isCompleted, setIsCompleted] = useState(false);
  const [outcomeRemarks, setOutcomeRemarks] = useState('');
  const [shiftDate, setShiftDate] = useState<string>('');

  // Create Task Form States
  const [createForm, setCreateForm] = useState({
    client: '',
    clientSearch: '',
    taskType: '' as TaskType | '',
    detail: '',
    dueDate: '',
    dueTime: '',
    meetingDate: '',
    mode: 'ONLINE' as 'ONLINE' | 'IN-PERSON',
    startTime: '',
    endTime: '',
  });
  const [isClientSearchOpen, setIsClientSearchOpen] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const clientSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node))
        setIsFilterDropdownOpen(false);
      if (
        clientSearchRef.current &&
        !clientSearchRef.current.contains(e.target as Node)
      )
        setIsClientSearchOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // My Tasks: all pending tasks (today's, overdue carry-forwards, and future), closest deadline first.
  const filteredTasks = useMemo(() => {
    let t = tasks.filter((task) => task.status === 'Pending');
    if (taskTypeFilters.length > 0)
      t = t.filter((task) => taskTypeFilters.includes(task.type));
    return [...t].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }, [tasks, taskTypeFilters]);

  // Alerts: pending tasks overdue, or due within the next 12 hours.
  const alerts = useMemo(() => {
    return tasks
      .filter((task) => isOverdue(task) || isDueSoon(task))
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }, [tasks]);

  // DSR is built from tasks whose original schedule was today — completed, shifted, still pending, or logged as an exception.
  const todaysDsrTasks = useMemo(
    () => tasks.filter((task) => isToday(task.originalDueDate)),
    [tasks],
  );

  const filteredClients = useMemo(() => {
    return CLIENT_OPTIONS.filter((c) =>
      c.toLowerCase().includes(createForm.clientSearch.toLowerCase()),
    );
  }, [createForm.clientSearch]);

  const openUpdateFlow = (task: Task) => {
    if (DISPOSITION_TASK_TYPES.includes(task.type)) {
      setDispositionContext({ mode: 'task', task });
    } else {
      setSelectedTask(task);
      setActiveModal('status');
    }
  };

  const handleUpdateStatus = () => {
    if (!selectedTask || !outcomeRemarks.trim()) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === selectedTask.id) {
          let updatedDate = t.dueDate;
          let actionType: 'Completed' | 'Shifted' = isCompleted
            ? 'Completed'
            : 'Shifted';
          if (shiftDate) {
            updatedDate = new Date(shiftDate);
            updatedDate.setHours(t.dueDate.getHours());
            updatedDate.setMinutes(t.dueDate.getMinutes());
            actionType = 'Shifted';
          }
          return {
            ...t,
            status: isCompleted ? 'Completed' : 'Pending',
            outcome: outcomeRemarks,
            dueDate: updatedDate,
            wasActedUpon: true,
            actionType,
            shiftedToDate: shiftDate,
          };
        }
        return t;
      }),
    );
    closeModals();
  };

  const handleDispositionSubmit = (result: DispositionSubmitResult) => {
    if (dispositionContext?.mode === 'task') {
      const taskId = dispositionContext.task.id;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Completed',
                wasActedUpon: true,
                actionType: 'Completed',
                outcome: result.data.summary,
                disposition: result.data,
              }
            : t,
        ),
      );
    } else {
      const loggedTask: Task = seedTask({
        id: Math.random().toString(36).substr(2, 9),
        type: result.data.meetingChannel === 'Phone Call' ? 'Call' : 'Meeting',
        client: result.client,
        action: `${result.data.meetingChannel || 'Engagement'} logged — ${result.data.l1Outcome}`,
        dueDate: new Date(),
        status: 'Completed',
        wasActedUpon: true,
        actionType: 'Completed',
        outcome: result.data.summary,
        disposition: result.data,
        isException: true,
      });
      setTasks((prev) => [loggedTask, ...prev]);
    }

    if (result.followUp) {
      const followUpTask: Task = seedTask({
        id: Math.random().toString(36).substr(2, 9),
        type: 'Call',
        client: result.client,
        action: result.followUp.note
          ? `Follow-up: ${result.followUp.note}`
          : 'Scheduled follow-up',
        dueDate: new Date(result.followUp.date),
        status: 'Pending',
      });
      setTasks((prev) => [followUpTask, ...prev]);
    }

    setDispositionContext(null);
  };

  const handleCreateTask = () => {
    const dueDate =
      createForm.taskType === 'Meeting'
        ? new Date(createForm.meetingDate)
        : new Date(createForm.dueDate);
    const newTask: Task = seedTask({
      id: Math.random().toString(36).substr(2, 9),
      type: createForm.taskType as TaskType,
      client: createForm.client.split(' - ')[0],
      action: createForm.detail,
      dueDate,
      status: 'Pending',
      isException: true,
    });
    setTasks((prev) => [newTask, ...prev]);
    closeModals();
  };

  // Commit today's DSR: takes an immutable snapshot of today's task set as it stands right now,
  // so "View Last DSR" always shows what was true at submission time, not a live-updating view.
  const handleSubmitDsr = () => {
    setLastDsr({ submittedAt: new Date(), tasks: todaysDsrTasks });
    closeModals();
  };

  const closeModals = () => {
    setActiveModal(null);
    setSelectedTask(null);
    setIsCompleted(false);
    setOutcomeRemarks('');
    setShiftDate('');
    setCreateForm({
      client: '',
      clientSearch: '',
      taskType: '',
      detail: '',
      dueDate: '',
      dueTime: '',
      meetingDate: '',
      mode: 'ONLINE',
      startTime: '',
      endTime: '',
    });
  };

  const quickShift = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setShiftDate(d.toISOString().split('T')[0]);
  };

  if (view === 'calendar')
    return <CalendarView onBack={() => setView('dashboard')} />;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 overflow-y-auto">
      <div className="px-6 py-4 max-w-[1400px] mx-auto w-full space-y-4 animate-in fade-in duration-500">
        {/* Compact Header */}
        <div className="flex justify-between items-center px-1">
          <h1 className="text-xl font-black text-slate-900 tracking-tighter">
            Tasks & Activity
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('calendar')}
              className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-black text-slate-600 hover:bg-slate-50 transition-all tracking-widest shadow-sm"
            >
              <Calendar size={12} className="text-blue-500" /> Calendar
            </button>
            <button
              onClick={() => setDispositionContext({ mode: 'standalone' })}
              className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-black text-slate-600 hover:bg-slate-50 transition-all tracking-widest shadow-sm"
            >
              <MessageSquarePlus size={12} className="text-blue-500" /> Log
              Activity
            </button>
            <button
              onClick={() => setActiveModal('create')}
              className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 text-white rounded-lg text-[11px] font-black hover:bg-blue-700 transition-all tracking-widest shadow-md"
            >
              <Plus size={12} /> Create Task
            </button>
          </div>
        </div>

        {/* Row 1: Revenue Achievement (Full Width) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div className="flex items-center gap-1.5">
              <Target className="text-blue-600" size={14} />
              <h2 className="text-[11px] font-black text-slate-900 tracking-[0.2em]">
                Revenue Performance
              </h2>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <MultiSelectDropdown
                label="Creative Ownership"
                options={CREATIVE_OWNERSHIP_OPTIONS}
                selected={creativeOwnershipFilters}
                onChange={(next) =>
                  setCreativeOwnershipFilters(next as CreativeOwnership[])
                }
              />
              <MultiSelectDropdown
                label="Offering Type"
                options={OFFERING_TYPE_OPTIONS}
                selected={offeringTypeFilters}
                onChange={(next) => setOfferingTypeFilters(next as OfferingType[])}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {REVENUE_PERIODS.map((period) => {
              const achieved = period.achievedLakhs * revenueFraction;
              const target = period.targetLakhs * revenueFraction;
              const percentage =
                target > 0 ? Math.round((achieved / target) * 100) : 0;
              return (
                <ProgressBar
                  key={period.label}
                  label={period.label}
                  percentage={percentage}
                  target={formatLakhs(target)}
                  current={formatLakhs(achieved)}
                  color={period.color}
                />
              );
            })}
          </div>
        </div>

        {/* Row 2: Snapshot metrics + Top Accounts (pareto view) */}
        <AmPerformanceMetrics />

        {/* 12-Column Grid Split: 6 (Tasks & Alerts) | 6 (Funnel + Diary) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* My Tasks & Alerts (Cols 1-6 = 50% width) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* My Tasks List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-visible shadow-sm flex-1">
              <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-600" />
                  <h2 className="text-[11px] font-black text-slate-900 tracking-widest">
                    My Tasks
                  </h2>
                </div>
                <div className="relative" ref={filterRef}>
                  <button
                    onClick={() =>
                      setIsFilterDropdownOpen(!isFilterDropdownOpen)
                    }
                    className="flex items-center gap-1 text-[11px] font-black text-slate-500 tracking-widest p-1"
                  >
                    {taskTypeFilters.length === 0
                      ? 'All Types'
                      : `${taskTypeFilters.length} Active`}{' '}
                    <ChevronDown size={10} />
                  </button>
                  {isFilterDropdownOpen && (
                    <div className="absolute top-full right-0 mt-1 w-40 bg-white border border-slate-200 rounded-lg shadow-xl z-[60] py-1 animate-in fade-in slide-in-from-top-1 duration-200">
                      {[
                        'Call',
                        'Email',
                        'Meeting',
                        'Proposal',
                        'Service Task',
                      ].map((t) => (
                        <button
                          key={t}
                          onClick={() =>
                            setTaskTypeFilters((prev) =>
                              prev.includes(t as TaskType)
                                ? prev.filter((x) => x !== t)
                                : [...prev, t as TaskType],
                            )
                          }
                          className="w-full text-left px-3 py-2 text-[11px] font-bold hover:bg-slate-50 flex items-center justify-between"
                        >
                          {t}{' '}
                          {taskTypeFilters.includes(t as TaskType) && (
                            <Check size={10} className="text-blue-600" />
                          )}
                        </button>
                      ))}
                      {taskTypeFilters.length > 0 && (
                        <button
                          onClick={() => setTaskTypeFilters([])}
                          className="w-full text-left px-3 py-1.5 text-[11px] font-black text-rose-600 border-t border-slate-50 mt-1 hover:bg-rose-50 "
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col max-h-[420px] overflow-y-auto custom-scrollbar">
                {filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onUpdate={openUpdateFlow}
                    />
                  ))
                ) : (
                  <div className="py-12 text-center text-[11px] font-bold text-slate-500 tracking-widest italic">
                    Workflow clear — nothing pending
                  </div>
                )}
              </div>
              <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 tracking-wide">
                  {lastDsr
                    ? `Last DSR: ${lastDsr.submittedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : 'No DSR submitted yet'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveModal('dsr-last')}
                    disabled={!lastDsr}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-[11px] font-black tracking-widest hover:bg-slate-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    View Last DSR
                  </button>
                  <button
                    onClick={() => setActiveModal('dsr')}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[11px] font-black tracking-widest hover:bg-emerald-700 shadow shadow-emerald-100"
                  >
                    Commit DSR
                  </button>
                </div>
              </div>
            </div>

            {/* Alerts List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-4 py-2 bg-amber-50/30 border-b border-amber-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-600">
                  <AlertCircle size={14} />
                  <h2 className="text-[11px] font-black tracking-widest">
                    Alerts
                  </h2>
                </div>
                <span className="text-[11px] font-black text-amber-500 tracking-widest">
                  {alerts.length} Detected
                </span>
              </div>
              <div className="flex flex-col">
                {alerts.length > 0 ? (
                  alerts.map((task) => (
                    <AlertRow
                      key={task.id}
                      task={task}
                      onResolve={openUpdateFlow}
                    />
                  ))
                ) : (
                  <div className="py-8 text-center text-[11px] font-bold text-slate-500 italic">
                    Nothing overdue or due soon
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: horizontal Funnel on top, Daily Diary below (Cols 7-12) */}
          <div className="lg:col-span-6 space-y-4 flex flex-col">
            {/* Funnel — horizontal */}
            <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 mb-4">
                <BarChart3 className="text-indigo-600" size={14} />
                <h2 className="text-[11px] font-black text-slate-900 tracking-widest">
                  Funnel
                </h2>
              </div>

              <div className="flex items-center w-full gap-3">
                {/* Stage: Opportunity */}
                <div className="flex-1 bg-slate-50 border border-slate-200 p-4 rounded-3xl flex flex-col items-center shadow-sm">
                  <span className="text-[11px] font-black text-slate-500 tracking-widest mb-1">
                    Opportunity
                  </span>
                  <span className="text-2xl font-black text-slate-900">72</span>
                </div>

                {/* Conversion Arrow 1 */}
                <div className="flex flex-col items-center gap-1 px-1 shrink-0">
                  <span className="text-[11px] font-black text-indigo-600 whitespace-nowrap">
                    70%
                  </span>
                  <ChevronRight size={16} className="text-slate-300" />
                </div>

                {/* Stage: Proposal */}
                <div className="flex-1 bg-indigo-50 border border-indigo-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
                  <span className="text-[11px] font-black text-indigo-400 tracking-widest mb-1">
                    Proposal
                  </span>
                  <span className="text-2xl font-black text-indigo-900">
                    50
                  </span>
                </div>

                {/* Conversion Arrow 2 */}
                <div className="flex flex-col items-center gap-1 px-1 shrink-0">
                  <span className="text-[11px] font-black text-emerald-600 whitespace-nowrap">
                    14%
                  </span>
                  <ChevronRight size={16} className="text-slate-300" />
                </div>

                {/* Stage: Campaign */}
                <div className="flex-1 bg-emerald-50 border border-emerald-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
                  <span className="text-[11px] font-black text-emerald-400 tracking-widest mb-1">
                    Campaign
                  </span>
                  <span className="text-2xl font-black text-emerald-900">
                    7
                  </span>
                </div>
              </div>
            </div>

            {/* Potential Outreach — accounts worth reaching out to in the next 45 days */}
            <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 mb-3">
                <Target className="text-blue-600" size={14} />
                <h2 className="text-[11px] font-black text-slate-900 tracking-widest">
                  Potential Outreach - Next 45 Days
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="py-2 pr-2 text-[10px] font-black text-slate-400 uppercase tracking-widest w-6">
                        #
                      </th>
                      <th className="py-2 pr-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Account
                      </th>
                      <th className="py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Recommendation Reason
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {REACH_OUT_RECOMMENDATIONS.map((r, idx) => (
                      <tr key={r.id} className="border-b border-slate-50 last:border-0">
                        <td className="py-2 pr-2 text-xs font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2 pr-4 text-xs font-black text-slate-900 whitespace-nowrap">
                          {r.accountName}
                        </td>
                        <td className="py-2 text-xs text-slate-600 font-medium">{r.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Notepad My Diary — sized to its own content, not stretched */}
            <div className="bg-[#fffcf0] rounded-2xl border border-amber-200 shadow shadow-amber-100/50 flex flex-col overflow-hidden">
              <div className="h-4 bg-[#f7edca] border-b border-amber-200 flex items-center justify-center gap-1.5">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 h-1 bg-slate-300/60 rounded-full border border-slate-400/10"
                  />
                ))}
              </div>
              <div className="p-4 relative">
                <div
                  className="absolute inset-0 opacity-[0.03] pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(0,0,0,1) 1px, transparent 1px)',
                    backgroundSize: '100% 1.8rem',
                  }}
                />
                <div className="flex items-center justify-between mb-3 relative">
                  <div className="flex items-center gap-1">
                    <StickyNote className="text-amber-700" size={14} />
                    <h2 className="text-[11px] font-black text-amber-900 tracking-widest">
                      Daily Diary
                    </h2>
                  </div>
                  <button className="p-0.5 bg-amber-200/50 rounded text-amber-800">
                    <Plus size={10} />
                  </button>
                </div>
                <div className="flex flex-col relative space-y-2.5">
                  {diary.map((item) => (
                    <div
                      key={item.id}
                      onClick={() =>
                        setDiary((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, completed: !x.completed }
                              : x,
                          ),
                        )
                      }
                      className={`group flex items-start gap-2 cursor-pointer transition-all ${item.completed ? 'opacity-30' : ''}`}
                    >
                      <div
                        className={`mt-0.5 shrink-0 ${item.completed ? 'text-emerald-600' : 'text-amber-400 group-hover:text-amber-600'}`}
                      >
                        {item.completed ? (
                          <CheckSquare size={13} />
                        ) : (
                          <Square size={13} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[11px] font-bold leading-tight ${item.completed ? 'line-through text-slate-500' : 'text-amber-950'}`}
                        >
                          {item.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- Functional Modals --- */}

        {/* Create Task Modal */}
        <Modal
          isOpen={activeModal === 'create'}
          onClose={closeModals}
          title="Create New Task"
          maxWidth="max-w-md"
        >
          <div className="space-y-6">
            <div className="space-y-2 relative" ref={clientSearchRef}>
              <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                Lead / Client
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  size={16}
                />
                <input
                  type="text"
                  value={createForm.client || createForm.clientSearch}
                  placeholder="Search leads or clients by name / ID"
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      clientSearch: e.target.value,
                      client: '',
                    }))
                  }
                  onFocus={() => setIsClientSearchOpen(true)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                {createForm.client && (
                  <button
                    onClick={() =>
                      setCreateForm((prev) => ({
                        ...prev,
                        client: '',
                        clientSearch: '',
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                )}
                {isClientSearchOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl z-[110] max-h-48 overflow-y-auto animate-in slide-in-from-top-1 duration-200">
                    <button
                      onClick={() => {
                        setCreateForm((p) => ({
                          ...p,
                          client: '',
                          clientSearch: '',
                        }));
                        setIsClientSearchOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-[11px] font-black text-slate-500 border-b border-slate-50 hover:bg-slate-50"
                    >
                      Select Client (None)
                    </button>
                    {filteredClients.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setCreateForm((prev) => ({
                            ...prev,
                            client: c,
                            clientSearch: '',
                          }));
                          setIsClientSearchOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-sm font-bold text-slate-700 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                Task Type
              </label>
              <select
                value={createForm.taskType}
                onChange={(e) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    taskType: e.target.value as TaskType,
                  }))
                }
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer"
              >
                <option value="">Select task type</option>
                <option value="Call">Call</option>
                <option value="Email">Email</option>
                <option value="Meeting">Meeting</option>
                <option value="Proposal">Proposal</option>
                <option value="Service Task">Service Task</option>
              </select>
            </div>

            {createForm.taskType === 'Meeting' ? (
              <div className="grid grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      size={16}
                    />
                    <input
                      type="date"
                      value={createForm.meetingDate}
                      onChange={(e) =>
                        setCreateForm((p) => ({
                          ...p,
                          meetingDate: e.target.value,
                        }))
                      }
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    Mode
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() =>
                        setCreateForm((p) => ({ ...p, mode: 'ONLINE' }))
                      }
                      className={`flex-1 py-2 rounded-lg text-[11px] font-black tracking-widest transition-all ${createForm.mode === 'ONLINE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                    >
                      Online
                    </button>
                    <button
                      onClick={() =>
                        setCreateForm((p) => ({ ...p, mode: 'IN-PERSON' }))
                      }
                      className={`flex-1 py-2 rounded-lg text-[11px] font-black tracking-widest transition-all ${createForm.mode === 'IN-PERSON' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                    >
                      In-Person
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    Start Time
                  </label>
                  <div className="relative">
                    <Clock
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      size={16}
                    />
                    <input
                      type="time"
                      value={createForm.startTime}
                      onChange={(e) =>
                        setCreateForm((p) => ({
                          ...p,
                          startTime: e.target.value,
                        }))
                      }
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    End Time
                  </label>
                  <div className="relative">
                    <Clock
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      size={16}
                    />
                    <input
                      type="time"
                      value={createForm.endTime}
                      onChange={(e) =>
                        setCreateForm((p) => ({
                          ...p,
                          endTime: e.target.value,
                        }))
                      }
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    Due Date
                  </label>
                  <div className="relative">
                    <Calendar
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      size={16}
                    />
                    <input
                      type="date"
                      value={createForm.dueDate}
                      onChange={(e) =>
                        setCreateForm((p) => ({
                          ...p,
                          dueDate: e.target.value,
                        }))
                      }
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                    Due Time
                  </label>
                  <div className="relative">
                    <Clock
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      size={16}
                    />
                    <input
                      type="time"
                      value={createForm.dueTime}
                      onChange={(e) =>
                        setCreateForm((p) => ({
                          ...p,
                          dueTime: e.target.value,
                        }))
                      }
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                Detail
              </label>
              <textarea
                value={createForm.detail}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, detail: e.target.value }))
                }
                placeholder="Task description..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                rows={3}
              />
            </div>

            <button
              onClick={handleCreateTask}
              disabled={
                !createForm.client || !createForm.taskType || !createForm.detail
              }
              className="w-full py-4 bg-blue-600 text-white rounded-2xl text-xs font-black tracking-[0.2em] shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
            >
              Create Task
            </button>
          </div>
        </Modal>

        {/* Update Status Modal — non-disposition task types (Email, Proposal, Service Task) */}
        <Modal
          isOpen={activeModal === 'status'}
          onClose={closeModals}
          title="Update Task Status"
        >
          <div className="space-y-5">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <h4 className="text-xs font-black text-slate-900 leading-tight mb-1">
                {selectedTask?.client}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {selectedTask?.action}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-black text-slate-500 tracking-widest">
                  Execution Update
                </label>
                <span className="text-[11px] font-black text-amber-600 tracking-widest">
                  * Remarks Required
                </span>
              </div>
              <div
                onClick={() => setIsCompleted(!isCompleted)}
                className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer ${isCompleted ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-100 hover:border-slate-200'}`}
              >
                <span
                  className={`text-[11px] font-black ${isCompleted ? 'text-emerald-700' : 'text-slate-500'}`}
                >
                  Mark as Completed Today
                </span>
                <div
                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}
                >
                  <Check size={12} strokeWidth={4} />
                </div>
              </div>
              <textarea
                className={`w-full p-4 bg-slate-50 border rounded-2xl text-[11px] text-slate-900 focus:outline-none transition-all placeholder:text-slate-500 ${!outcomeRemarks.trim() && outcomeRemarks !== '' ? 'border-amber-300 shadow-sm shadow-amber-50' : 'border-slate-200'}`}
                placeholder="Briefly state the outcome / next steps..."
                rows={3}
                value={outcomeRemarks}
                onChange={(e) => setOutcomeRemarks(e.target.value)}
              />
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <label className="text-[11px] font-black text-slate-500 tracking-widest">
                Or Shift Engagement
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => quickShift(1)}
                  className="py-2 bg-slate-100 text-slate-600 text-[11px] font-black rounded-lg tracking-wider hover:bg-blue-600 hover:text-white transition-all"
                >
                  Tomorrow
                </button>
                <button
                  onClick={() => quickShift(7)}
                  className="py-2 bg-slate-100 text-slate-600 text-[11px] font-black rounded-lg tracking-wider hover:bg-blue-600 hover:text-white transition-all"
                >
                  Next Week
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={shiftDate}
                  onChange={(e) => setShiftDate(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:border-blue-400"
                />
                <button
                  onClick={() => setShiftDate('')}
                  className="p-2 text-slate-500 hover:text-rose-500"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <button
              onClick={handleUpdateStatus}
              disabled={!outcomeRemarks.trim()}
              className={`w-full py-3.5 rounded-2xl text-[11px] font-black tracking-widest transition-all ${!outcomeRemarks.trim() ? 'bg-slate-200 text-slate-500 cursor-not-allowed grayscale' : 'bg-slate-900 text-white shadow-xl shadow-slate-200 hover:bg-blue-600'}`}
            >
              Commit Updates
            </button>
          </div>
        </Modal>

        {/* Disposition Modal — Call / Meeting engagements (from a task, or logged ad hoc) */}
        <DispositionModal
          isOpen={dispositionContext !== null}
          onClose={() => setDispositionContext(null)}
          context={
            dispositionContext?.mode === 'task'
              ? {
                  mode: 'task',
                  client: dispositionContext.task.client,
                  action: dispositionContext.task.action,
                }
              : { mode: 'standalone' }
          }
          clientOptions={CLIENT_OPTIONS}
          onSubmit={handleDispositionSubmit}
        />

        {/* DSR Modal — preview of today's schedule before committing */}
        <Modal
          isOpen={activeModal === 'dsr'}
          onClose={closeModals}
          title="Commit DSR"
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3">
              <div className="p-1.5 bg-emerald-500 text-white rounded-lg shadow-sm">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <p className="text-[11px] font-black text-emerald-900 tracking-widest leading-none mb-1">
                  Today's Report
                </p>
                <p className="text-[11px] font-medium text-emerald-700">
                  {todaysDsrTasks.length} task
                  {todaysDsrTasks.length !== 1 ? 's' : ''} on today's schedule,
                  tracked below — completed, shifted, and still pending.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
              {todaysDsrTasks.length > 0 ? (
                todaysDsrTasks.map((task, idx) => (
                  <DsrTaskCard key={task.id} task={task} index={idx + 1} />
                ))
              ) : (
                <div className="py-12 text-center text-[11px] font-bold text-slate-500 ">
                  No tasks scheduled for today
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={handleSubmitDsr}
                className="w-full py-3 bg-slate-900 text-white rounded-xl text-[11px] font-black tracking-widest shadow-lg hover:bg-blue-600 transition-colors"
              >
                Verify & Submit Final DSR
              </button>
              <p className="text-center text-[11px] font-black text-slate-500 tracking-widest mt-4">
                Manual override will notify territory manager
              </p>
            </div>
          </div>
        </Modal>

        {/* View Last DSR — read-only snapshot of the last submitted report */}
        <Modal
          isOpen={activeModal === 'dsr-last'}
          onClose={closeModals}
          title="Last Submitted DSR"
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4">
            {lastDsr ? (
              <>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                  <div className="p-1.5 bg-slate-900 text-white rounded-lg shadow-sm">
                    <History size={16} />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-900 tracking-widest leading-none mb-1">
                      Submitted{' '}
                      {lastDsr.submittedAt.toLocaleDateString([], {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      At{' '}
                      {lastDsr.submittedAt.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      — {lastDsr.tasks.length} task
                      {lastDsr.tasks.length !== 1 ? 's' : ''} on record.
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                  {lastDsr.tasks.map((task, idx) => (
                    <DsrTaskCard key={task.id} task={task} index={idx + 1} />
                  ))}
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-[11px] font-bold text-slate-500 ">
                No DSR has been submitted yet
              </div>
            )}
          </div>
        </Modal>

        <div className="py-8 text-center text-[11px] text-slate-500 font-black tracking-[0.4em] ">
          © 2024 Qube Cinema Network • Proprietary CRM
        </div>
      </div>
    </div>
  );
};

export default TasksActivityPage;
