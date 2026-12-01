import React, { useState } from 'react';
import {
  ChevronRight,
  Edit3,
  Download,
  Mail,
  Phone,
  History,
  MapPin,
  Calendar,
  ShieldCheck,
  Zap,
  Tag,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
  Users,
  Clock,
  XCircle,
  Monitor,
  IndianRupee,
  PlayCircle,
  Eye,
  Percent,
  Phone as PhoneIcon,
  Video,
  UserRound,
  Target,
} from 'lucide-react';
import LongTermPitchQuotationDetail from './LongTermPitchQuotationDetail';
import AccountSignalLabels from './AccountSignalLabels';

interface AccountDetailsProps {
  onBack: () => void;
}

// --- Data model -------------------------------------------------------

interface Deadline {
  owner: 'AM' | 'Brand';
  description: string;
  dueDate: string;
}

interface InteractionEntry {
  id: string;
  date: string;
  type: 'Call' | 'Meeting';
  channel: string;
  l1Outcome: string;
  summary: string;
  details?: { label: string; value: string }[];
  deadlines?: Deadline[];
}

interface CampaignSummary {
  id: string;
  name: string;
  movie?: string;
  screens: number;
  budget: number;
  timeline: string;
  spotsPlayed?: number;
  // Campaign details — same fields asked in the quotation input form (Cinema Plan builder),
  // shown here at a per-campaign level.
  pitchType?: string;
  campaignObjective?: string;
  targetGroups?: string[];
  hasBrandAssets?: 'Yes' | 'No';
  sparqTag?: 'SparQ' | 'Non-SparQ';
  // Execution issues specific to this campaign (a subset of the brand's full execution log).
  issues?: IssueEntry[];
}

interface IssueEntry {
  id: string;
  title: string;
  ticketId: string;
  reportedAt: string;
  resolved: boolean;
  resolvedAt?: string;
  replacement?: string;
  outcome?: string;
}

interface POC {
  name: string;
  title: string;
  phone: string;
  email: string;
}

interface Brand {
  id: string;
  name: string;
  cumulativeRevenue: number;
  poc: POC;
  interactionLog: InteractionEntry[]; // [0] is the most recent / last meeting
  preferences: {
    theaterTG: string[];
    starCast: string[];
    // Actual season windows, at three levels, each a month range (e.g. "Aug-Nov").
    clientSeason: string;
    categorySeason: string;
    regionSeason: string;
    keyDate: string;
  };
  clientNotes: { note: string };
  suggestedNext: { movie: string; reason: string };
  campaignHistory: CampaignSummary[]; // [0] is the last / most recent campaign
  executionIssues: IssueEntry[]; // [0] is the current / latest issue
}

// Indian-style comma grouping (e.g. 11250000 -> "1,12,50,000")
const inr = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;
const num = (n: number) => n.toLocaleString('en-IN');

// Derives dashboard-only figures (playout run-rate, premium screens, spots, eyeballs)
// for a campaign from the history list. The most recent campaign uses the exact figures
// called out for it; older campaigns get plausible derived figures using the same ratios.
const deriveDashboardMetrics = (c: CampaignSummary, isLatest: boolean) => {
  if (isLatest) {
    return {
      playoutRunRate: 98,
      premiumScreens: Math.round(c.screens * 0.4),
      spotsPlayed: c.spotsPlayed ?? Math.round(c.screens * 630),
      estimatedEyeballs: 11250000,
    };
  }
  const spotsPlayed = c.spotsPlayed ?? Math.round(c.screens * 600);
  return {
    playoutRunRate: 92 + (c.screens % 7),
    premiumScreens: Math.round(c.screens * 0.4),
    spotsPlayed,
    estimatedEyeballs: Math.round(spotsPlayed * 85),
  };
};

// --- Mock data: Titan Company Ltd. — two brands, fully independent detail sets ---

// Extracted so each brand's execution issues can also be distributed, one per campaign,
// onto that campaign's own execution history (see CampaignDashboardView).
const SONATA_ISSUES: IssueEntry[] = [
  {
    id: 'e1',
    title: 'Screen closed - M2K Cinemas Screen 2',
    ticketId: 'ST-12345',
    reportedAt: '20 Oct, 10:00 AM',
    resolved: true,
    resolvedAt: '20 Oct, 03:00 PM',
    replacement: 'M2K Cinemas Screen 3',
  },
  {
    id: 'e2',
    title: 'Screen replacement - PVR Select Citywalk Screen 1',
    ticketId: 'ST-12290',
    reportedAt: '12 Oct, 11:20 AM',
    resolved: true,
    resolvedAt: '12 Oct, 02:15 PM',
    replacement: 'PVR Select Citywalk Screen 4 (projector fault)',
  },
  {
    id: 'e3',
    title: 'Screen closed - INOX Nehru Place Screen 3',
    ticketId: 'ST-12144',
    reportedAt: '05 Oct, 09:40 AM',
    resolved: true,
    resolvedAt: '06 Oct, 10:00 AM',
    replacement: 'INOX Nehru Place Screen 5 (fire-safety audit)',
  },
  {
    id: 'e4',
    title: 'Spot shortfall - Delite Cinema Main Screen',
    ticketId: 'ST-11987',
    reportedAt: '28 Sep, 06:10 PM',
    resolved: true,
    resolvedAt: '29 Sep, 09:00 AM',
    replacement: '40 make-good spots credited the following week',
  },
  {
    id: 'e5',
    title: 'Screen closed - Cinepolis DLF Screen 5',
    ticketId: 'ST-11820',
    reportedAt: '18 Sep, 04:00 PM',
    resolved: false,
    outcome: 'Client will not be billed for the affected spots.',
  },
];

const FASTRACK_ISSUES: IssueEntry[] = [
  {
    id: 'fe1',
    title: 'Screen replacement - PVR Ambience Screen 2',
    ticketId: 'ST-13012',
    reportedAt: '25 Sep, 05:30 PM',
    resolved: true,
    resolvedAt: '25 Sep, 08:00 PM',
    replacement: 'PVR Ambience Screen 6 (AV equipment fault)',
  },
  {
    id: 'fe2',
    title: 'Screen closed - Cinepolis Fun Republic Screen 1',
    ticketId: 'ST-12876',
    reportedAt: '10 Sep, 01:15 PM',
    resolved: true,
    resolvedAt: '10 Sep, 04:00 PM',
    replacement: 'Restored same day after power outage',
  },
  {
    id: 'fe3',
    title: 'Spot shortfall - Miraj Cinemas Screen 3',
    ticketId: 'ST-12701',
    reportedAt: '20 Aug, 09:00 AM',
    resolved: true,
    resolvedAt: '21 Aug, 09:00 AM',
    replacement: '25 make-good spots credited',
  },
  {
    id: 'fe4',
    title: 'Screen replacement - INOX Forum Mall Screen 4',
    ticketId: 'ST-12588',
    reportedAt: '05 Aug, 10:00 AM',
    resolved: true,
    resolvedAt: '05 Aug, 12:30 PM',
    replacement: 'INOX Forum Mall Screen 2 (scheduled maintenance)',
  },
];

const BRANDS: Brand[] = [
  {
    id: 'sonata',
    name: 'Sonata',
    cumulativeRevenue: 1500000,
    poc: {
      name: 'Anand Kumar',
      title: 'Brand Manager',
      phone: '+91 98765 43210',
      email: 'anand.k@titan.co.in',
    },
    interactionLog: [
      {
        id: 'i1',
        date: 'Oct 20, 2023',
        type: 'Meeting',
        channel: 'In-Person Meeting',
        l1Outcome: 'Interested',
        summary:
          'Met Anand to review final creative set. Sign-off complete for upcoming festive promos.',
        details: [
          { label: 'Objective', value: 'Awareness' },
          { label: 'Movie', value: 'Jawan' },
          { label: 'Pitch Type', value: 'Movie Collab + Cinema' },
        ],
        deadlines: [
          {
            owner: 'Brand',
            description: 'Share approved creative assets',
            dueDate: 'Oct 25, 2023',
          },
          {
            owner: 'AM',
            description: 'Share final screen plan for Diwali window',
            dueDate: 'Oct 27, 2023',
          },
        ],
      },
      {
        id: 'i2',
        date: 'Oct 12, 2023',
        type: 'Call',
        channel: 'Phone Call',
        l1Outcome: 'Requested Callback',
        summary:
          'Anand was heading into a client review; asked us to call back once creative review wraps up.',
        deadlines: [
          {
            owner: 'AM',
            description: 'Callback to confirm creative sign-off',
            dueDate: 'Oct 20, 2023',
          },
        ],
      },
      {
        id: 'i3',
        date: 'Oct 05, 2023',
        type: 'Call',
        channel: 'Phone Call',
        l1Outcome: 'Interested',
        summary: 'Discussed Diwali budget ask — confirmed at ₹5,00,000.',
        details: [
          { label: 'Objective', value: 'Awareness' },
          { label: 'Budget', value: '₹5,00,000' },
        ],
      },
      {
        id: 'i4',
        type: 'Call',
        date: 'Sep 28, 2023',
        channel: 'Phone Call',
        l1Outcome: 'Follow-up',
        summary: 'Waiting on legal sign-off for the festive campaign brief.',
        deadlines: [
          {
            owner: 'Brand',
            description: 'Legal sign-off on campaign brief',
            dueDate: 'Oct 05, 2023',
          },
        ],
      },
      {
        id: 'i5',
        date: 'Sep 15, 2023',
        type: 'Meeting',
        channel: 'Virtual Meeting',
        l1Outcome: 'Interested',
        summary:
          'Kickoff meeting for the festive season — walked through Qube inventory and premium screen options.',
        details: [
          { label: 'Objective', value: 'Awareness' },
          { label: 'Pitch Type', value: 'Long Term Pitch' },
        ],
      },
    ],
    preferences: {
      theaterTG: ['Premium Screens', 'Youth-heavy'],
      starCast: ['Shah Rukh Khan', 'Deepika Padukone'],
      clientSeason: 'Aug-Nov',
      categorySeason: 'Sep-Dec',
      regionSeason: 'Oct-Nov',
      keyDate: 'Nov 15 - Store Anniversary',
    },
    clientNotes: {
      note: 'Brand prefers campaigns with movie associations',
    },
    suggestedNext: { movie: 'Dunki', reason: 'Star cast - Shah Rukh Khan' },
    campaignHistory: [
      {
        id: 'c1',
        name: 'Festive Promo 2023',
        movie: 'Jawan',
        screens: 200,
        budget: 500000,
        timeline: 'Nov 01 - Dec 31, 2023',
        spotsPlayed: 126000,
        pitchType: 'Movie Collab + Cinema',
        campaignObjective: 'Awareness',
        targetGroups: ['Premium / Luxury'],
        hasBrandAssets: 'Yes',
        issues: [SONATA_ISSUES[0]],
      },
      {
        id: 'c2',
        name: 'Diwali Dhoom',
        movie: 'Tiger 3',
        screens: 350,
        budget: 720000,
        timeline: 'Aug 10 - Oct 10, 2023',
        pitchType: 'Long Term Pitch',
        campaignObjective: 'Awareness',
        targetGroups: ['Premium / Luxury'],
        hasBrandAssets: 'Yes',
        issues: [SONATA_ISSUES[1]],
      },
      {
        id: 'c3',
        name: 'Monsoon Mania',
        movie: 'Gadar 2',
        screens: 480,
        budget: 950000,
        timeline: 'Jun 01 - Aug 31, 2023',
        pitchType: 'Screen Category Pitch - Multi-City',
        campaignObjective: 'Offers',
        targetGroups: ['Upper Middle'],
        hasBrandAssets: 'No',
        sparqTag: 'SparQ',
        issues: [SONATA_ISSUES[2]],
      },
      {
        id: 'c4',
        name: 'Summer Splash',
        movie: 'Adipurush',
        screens: 610,
        budget: 1100000,
        timeline: 'Mar 15 - May 15, 2023',
        pitchType: 'Value Added Campaign',
        campaignObjective: 'New Product Launch',
        targetGroups: ['Premium / Luxury', 'Upper Middle'],
        hasBrandAssets: 'Yes',
        issues: [SONATA_ISSUES[3]],
      },
      {
        id: 'c5',
        name: 'New Year Countdown',
        movie: 'Pathaan',
        screens: 290,
        budget: 460000,
        timeline: 'Dec 01, 2022 - Jan 31, 2023',
        pitchType: 'Movie Collab + Cinema',
        campaignObjective: 'Tactical',
        targetGroups: ['Premium / Luxury'],
        hasBrandAssets: 'No',
        sparqTag: 'Non-SparQ',
        issues: [SONATA_ISSUES[4]],
      },
    ],
    executionIssues: SONATA_ISSUES,
  },
  {
    id: 'fastrack',
    name: 'Fastrack',
    cumulativeRevenue: 900000,
    poc: {
      name: 'Ritika Malhotra',
      title: 'Marketing Manager',
      phone: '+91 91234 56780',
      email: 'ritika.m@titan.co.in',
    },
    interactionLog: [
      {
        id: 'f1',
        date: 'Oct 18, 2023',
        type: 'Call',
        channel: 'Phone Call',
        l1Outcome: 'Requested Callback',
        summary:
          'Ritika stepped into a budget review; asked us to reconnect once FY24 marketing spends are finalized.',
        deadlines: [
          {
            owner: 'AM',
            description: 'Call back with revised media plan',
            dueDate: 'Oct 25, 2023',
          },
        ],
      },
      {
        id: 'f2',
        date: 'Oct 10, 2023',
        type: 'Meeting',
        channel: 'Virtual Meeting',
        l1Outcome: 'Interested',
        summary:
          'Walked through the Fastrack Youth Fest concept — team liked the multi-city angle.',
        details: [
          { label: 'Objective', value: 'Lead Generation' },
          { label: 'Pitch Type', value: 'Screen Category Pitch - Multi-City' },
        ],
        deadlines: [
          {
            owner: 'AM',
            description: 'Share proposal for Youth Fest activation',
            dueDate: 'Oct 17, 2023',
          },
        ],
      },
      {
        id: 'f3',
        date: 'Oct 02, 2023',
        type: 'Call',
        channel: 'Phone Call',
        l1Outcome: 'Could Not Connect / Retry',
        summary: 'Line was busy — will retry.',
      },
      {
        id: 'f4',
        date: 'Sep 20, 2023',
        type: 'Meeting',
        channel: 'In-Person Meeting',
        l1Outcome: 'Interested',
        summary:
          'Discussed a back-to-school tie-in campaign; budget confirmed at ₹6,50,000.',
        details: [
          { label: 'Objective', value: 'Offers' },
          { label: 'Budget', value: '₹6,50,000' },
        ],
      },
      {
        id: 'f5',
        date: 'Sep 05, 2023',
        type: 'Call',
        channel: 'Phone Call',
        l1Outcome: 'Not Interested - For Now',
        summary: 'Not prioritizing cinema this quarter — revisit post-Diwali.',
        details: [
          { label: 'Reason', value: "Waiting for festival's season" },
          { label: 'Re-engage', value: 'Oct 15, 2023' },
        ],
      },
    ],
    preferences: {
      theaterTG: ['Mass / Popular', 'College-goers'],
      starCast: ['Local Influencers'],
      clientSeason: 'Aug-Oct',
      categorySeason: 'Jul-Sep',
      regionSeason: 'Oct-Nov',
      keyDate: 'Sep Start - College Fest Season',
    },
    clientNotes: {
      note: 'Brand prefers long term cinema plans',
    },
    suggestedNext: {
      movie: 'Animal',
      reason: 'Strong youth/college TG overlap',
    },
    campaignHistory: [
      {
        id: 'fc1',
        name: 'Fastrack Youth Fest',
        movie: 'Rocky Aur Rani Kii Prem Kahaani',
        screens: 260,
        budget: 650000,
        timeline: 'Aug 01 - Sep 30, 2023',
        spotsPlayed: 98000,
        pitchType: 'Screen Category Pitch - Multi-City',
        campaignObjective: 'Lead Generation',
        targetGroups: ['Mass / Popular'],
        hasBrandAssets: 'No',
        sparqTag: 'SparQ',
        issues: [FASTRACK_ISSUES[0]],
      },
      {
        id: 'fc2',
        name: 'Monsoon Ride',
        movie: 'Gadar 2',
        screens: 410,
        budget: 880000,
        timeline: 'May 15 - Jul 15, 2023',
        pitchType: 'Long Term Pitch',
        campaignObjective: 'Awareness',
        targetGroups: ['Mass / Popular', 'Upper Middle'],
        hasBrandAssets: 'No',
        sparqTag: 'Non-SparQ',
        issues: [FASTRACK_ISSUES[1]],
      },
      {
        id: 'fc3',
        name: 'College Fest Blitz',
        movie: 'Pathaan',
        screens: 540,
        budget: 1020000,
        timeline: 'Feb 01 - Apr 30, 2023',
        pitchType: 'Value Added Campaign',
        campaignObjective: 'Offers',
        targetGroups: ['Mass / Popular'],
        hasBrandAssets: 'Yes',
        issues: [FASTRACK_ISSUES[2]],
      },
      {
        id: 'fc4',
        name: 'New Year Drop',
        movie: 'Cirkus',
        screens: 320,
        budget: 540000,
        timeline: 'Dec 01, 2022 - Jan 31, 2023',
        pitchType: 'Movie Collab + Cinema',
        campaignObjective: 'Tactical',
        targetGroups: ['Upper Middle'],
        hasBrandAssets: 'No',
        sparqTag: 'SparQ',
        issues: [FASTRACK_ISSUES[3]],
      },
      {
        id: 'fc5',
        name: 'Festive Countdown 2022',
        movie: 'Thank God',
        screens: 230,
        budget: 490000,
        timeline: 'Sep 15 - Nov 15, 2022',
        pitchType: 'Long Term Pitch',
        campaignObjective: 'Awareness',
        targetGroups: ['Mass / Popular'],
        hasBrandAssets: 'Yes',
        issues: [],
      },
    ],
    executionIssues: FASTRACK_ISSUES,
  },
];

// --- Small shared bits --------------------------------------------------

const ChannelIcon: React.FC<{
  channel: string;
  size?: number;
  className?: string;
}> = ({ channel, size = 12, className }) => {
  if (channel === 'Phone Call')
    return <PhoneIcon size={size} className={className} />;
  if (channel === 'Virtual Meeting')
    return <Video size={size} className={className} />;
  return <UserRound size={size} className={className} />;
};

const DeadlineChip: React.FC<{ d: Deadline }> = ({ d }) => (
  <div
    className={`px-3.5 py-3 rounded-xl border ${
      d.owner === 'AM'
        ? 'bg-blue-50 border-blue-100'
        : 'bg-violet-50 border-violet-100'
    }`}
  >
    <p
      className={`text-[12px] font-medium leading-snug ${d.owner === 'AM' ? 'text-blue-900' : 'text-violet-900'}`}
    >
      <span className="font-black">
        {d.owner === 'AM' ? 'To-dos for AM' : 'To-dos for Brand'}:
      </span>{' '}
      {d.description}
    </p>
    <p
      className={`text-[11px] font-bold mt-1 ${d.owner === 'AM' ? 'text-blue-700' : 'text-violet-700'}`}
    >
      Due {d.dueDate}
    </p>
  </div>
);

const LabeledField: React.FC<{
  label: string;
  value: string;
  valueClassName?: string;
}> = ({ label, value, valueClassName }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-bold text-slate-500">{label}</p>
    <p
      className={`text-[12px] font-black truncate ${valueClassName || 'text-slate-800'}`}
    >
      {value}
    </p>
  </div>
);

const OUTCOME_TEXT: Record<string, string> = {
  Interested: 'text-emerald-700',
  'Not Interested - For Now': 'text-rose-700',
  'Not Interested - Long Term': 'text-rose-700',
  'Requested Callback': 'text-blue-700',
  'Follow-up': 'text-blue-700',
  'Could Not Connect / Retry': 'text-amber-700',
  'Wrong Contact / Not Decision Maker': 'text-amber-700',
};

const InteractionCard: React.FC<{ entry: InteractionEntry; index: number }> = ({
  entry,
  index,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
    <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-black flex items-center justify-center shrink-0">
          {index}
        </span>
        <Calendar size={13} className="text-slate-500" />
        <span className="text-[11px] font-black text-slate-900">
          {entry.date}
        </span>
      </div>
    </div>
    <div className="flex flex-wrap gap-x-6 gap-y-2 mb-3">
      <LabeledField label="Type of Meeting" value={entry.channel} />
      <LabeledField
        label="Outcome"
        value={entry.l1Outcome}
        valueClassName={OUTCOME_TEXT[entry.l1Outcome]}
      />
      {entry.details &&
        entry.details.map((f) => (
          <LabeledField key={f.label} label={f.label} value={f.value} />
        ))}
    </div>
    <div className="mb-2">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">
        Remarks
      </p>
      <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
        {entry.summary}
      </p>
    </div>
    {entry.deadlines && entry.deadlines.length > 0 && (
      <div className="mt-3 space-y-1.5">
        {entry.deadlines.map((d, i) => (
          <DeadlineChip key={i} d={d} />
        ))}
      </div>
    )}
  </div>
);

// --- Sub-views ------------------------------------------------------------

const InteractionLogView: React.FC<{ brand: Brand; onBack: () => void }> = ({
  brand,
  onBack,
}) => (
  <div className="min-h-screen bg-slate-50 p-8 max-w-[1000px] mx-auto animate-in fade-in duration-500">
    <button
      onClick={onBack}
      className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
    >
      <ArrowLeft size={14} /> Back to {brand.name} overview
    </button>
    <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">
      Interaction Log
    </h2>
    <p className="text-sm text-slate-500 font-medium mb-8">
      {brand.name} — full call & meeting history, most recent first.
    </p>
    <div className="space-y-4">
      {brand.interactionLog.map((entry, idx) => (
        <InteractionCard key={entry.id} entry={entry} index={idx + 1} />
      ))}
    </div>
  </div>
);

const CampaignHistoryView: React.FC<{
  brand: Brand;
  onBack: () => void;
  onOpenCampaign: (c: CampaignSummary) => void;
}> = ({ brand, onBack, onOpenCampaign }) => (
  <div className="min-h-screen bg-slate-50 p-8 max-w-[1100px] mx-auto animate-in fade-in duration-500">
    <button
      onClick={onBack}
      className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
    >
      <ArrowLeft size={14} /> Back to {brand.name} overview
    </button>
    <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">
      Last 5 Campaigns
    </h2>
    <p className="text-sm text-slate-500 font-medium mb-8">
      {brand.name} — most recent campaigns, in reverse chronological order.
    </p>
    <div className="space-y-3">
      {brand.campaignHistory.map((c) => (
        <button
          key={c.id}
          onClick={() => onOpenCampaign(c)}
          className="w-full text-left bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between gap-4"
        >
          <div>
            <h3 className="text-base font-black text-slate-900">{c.name}</h3>
            <p className="text-[11px] font-bold text-slate-500">
              {c.timeline}
              {c.movie ? ` · ${c.movie}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[11px] font-black text-slate-400 tracking-widest">
                Screens
              </p>
              <p className="text-sm font-black text-slate-900">
                {num(c.screens)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-black text-slate-400 tracking-widest">
                Budget
              </p>
              <p className="text-sm font-black text-slate-900">
                {inr(c.budget)}
              </p>
            </div>
            <ChevronRight size={18} className="text-slate-300 shrink-0" />
          </div>
        </button>
      ))}
    </div>
  </div>
);

const CampaignDashboardView: React.FC<{
  brand: Brand;
  campaign: CampaignSummary;
  isLatest: boolean;
  onBack: () => void;
}> = ({ brand, campaign, isLatest, onBack }) => {
  const metrics = deriveDashboardMetrics(campaign, isLatest);
  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1200px] mx-auto animate-in fade-in duration-500">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft size={14} /> Back to campaign history
      </button>

      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {campaign.name}
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            {brand.name} · {campaign.timeline}
            {campaign.movie ? ` · ${campaign.movie}` : ''}
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-600 text-white text-[11px] font-black rounded-full tracking-widest">
          Campaign Dashboard
        </span>
      </div>

      {/* Key numbers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-slate-400">
            <Monitor size={14} />
            <p className="text-[11px] font-black tracking-widest">Screens</p>
          </div>
          <p className="text-xl font-black text-slate-900">
            {num(campaign.screens)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-slate-400">
            <IndianRupee size={14} />
            <p className="text-[11px] font-black tracking-widest">Budget</p>
          </div>
          <p className="text-xl font-black text-slate-900">
            {inr(campaign.budget)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm col-span-2 md:col-span-1">
          <div className="flex items-center gap-1.5 mb-2 text-slate-400">
            <Calendar size={14} />
            <p className="text-[11px] font-black tracking-widest">Timeline</p>
          </div>
          <p className="text-sm font-black text-slate-900">
            {campaign.timeline}
          </p>
        </div>
        <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-emerald-600">
            <Percent size={14} />
            <p className="text-[11px] font-black tracking-widest">
              Playout Run-Rate
            </p>
          </div>
          <p className="text-xl font-black text-emerald-700">
            {metrics.playoutRunRate}%
          </p>
        </div>
      </div>

      {/* Secondary metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-violet-500">
            <Monitor size={14} />
            <p className="text-[11px] font-black text-slate-400 tracking-widest">
              Premium Screens
            </p>
          </div>
          <p className="text-xl font-black text-slate-900">
            {num(metrics.premiumScreens)}
          </p>
          <p className="text-[11px] font-bold text-slate-500 mt-1">
            ~40% of total screens
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-blue-500">
            <PlayCircle size={14} />
            <p className="text-[11px] font-black text-slate-400 tracking-widest">
              Spots Played
            </p>
          </div>
          <p className="text-xl font-black text-slate-900">
            {num(metrics.spotsPlayed)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-amber-500">
            <Eye size={14} />
            <p className="text-[11px] font-black text-slate-400 tracking-widest">
              Estimated Eyeballs
            </p>
          </div>
          <p className="text-xl font-black text-slate-900">
            {num(metrics.estimatedEyeballs)}
          </p>
        </div>
      </div>

      {/* Campaign Details — same fields asked in the quotation input form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mt-6">
        <div className="flex items-center gap-2 mb-5">
          <Target size={16} className="text-blue-600" />
          <h3 className="text-[11px] font-black text-slate-500 tracking-widest">
            Campaign Details
          </h3>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          {campaign.pitchType && (
            <LabeledField label="Type of Pitch" value={campaign.pitchType} />
          )}
          {campaign.campaignObjective && (
            <LabeledField
              label="Campaign Objective"
              value={campaign.campaignObjective}
            />
          )}
          {campaign.targetGroups && campaign.targetGroups.length > 0 && (
            <LabeledField
              label="Target Groups"
              value={campaign.targetGroups.join(', ')}
            />
          )}
          {campaign.hasBrandAssets && (
            <LabeledField
              label="Does Brand Have Assets?"
              value={campaign.hasBrandAssets}
            />
          )}
          {campaign.hasBrandAssets && (
            <LabeledField
              label="SparQ / Non-SparQ"
              value={
                campaign.hasBrandAssets === 'Yes'
                  ? 'N/A'
                  : campaign.sparqTag || 'N/A'
              }
            />
          )}
        </div>
      </div>

      {/* Execution History — this campaign's own slice of the brand's execution log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mt-6">
        <div className="flex items-center gap-2 mb-5">
          <AlertTriangle size={16} className="text-rose-500" />
          <h3 className="text-[11px] font-black text-slate-500 tracking-widest">
            Execution History
          </h3>
        </div>
        {campaign.issues && campaign.issues.length > 0 ? (
          <div className="space-y-3">
            {campaign.issues.map((issue) => (
              <div
                key={issue.id}
                className="bg-slate-50/60 rounded-xl border border-slate-100 p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${issue.resolved ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-100 text-rose-500'}`}
                    >
                      {issue.resolved ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <AlertTriangle size={14} />
                      )}
                    </div>
                    <div>
                      <h4 className="text-[13px] font-black text-slate-900 leading-tight">
                        {issue.title}
                      </h4>
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                        {issue.ticketId} · Reported {issue.reportedAt}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-black rounded-full shrink-0 ${issue.resolved ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}
                  >
                    {issue.resolved ? 'Resolved' : 'Unresolved'}
                  </span>
                </div>
                {issue.resolved && issue.replacement && (
                  <p className="text-xs font-bold text-slate-700 bg-white rounded-lg p-2.5 border border-slate-100">
                    Resolved {issue.resolvedAt} —{' '}
                    <span className="text-blue-600">{issue.replacement}</span>
                  </p>
                )}
                {!issue.resolved && issue.outcome && (
                  <p className="text-xs font-bold text-rose-700 bg-rose-50 rounded-lg p-2.5 border border-rose-100">
                    {issue.outcome}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs font-bold text-slate-400 italic">
            No execution issues logged for this campaign.
          </p>
        )}
      </div>
    </div>
  );
};

const IssuesLogView: React.FC<{ brand: Brand; onBack: () => void }> = ({
  brand,
  onBack,
}) => (
  <div className="min-h-screen bg-slate-50 p-8 max-w-[1000px] mx-auto animate-in fade-in duration-500">
    <button
      onClick={onBack}
      className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
    >
      <ArrowLeft size={14} /> Back to {brand.name} overview
    </button>
    <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">
      Execution Issues Log
    </h2>
    <p className="text-sm text-slate-500 font-medium mb-8">
      {brand.name} — most recent issues, most resolved.
    </p>
    <div className="space-y-3">
      {brand.executionIssues.map((issue) => (
        <div
          key={issue.id}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${issue.resolved ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-100 text-rose-500'}`}
              >
                {issue.resolved ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertTriangle size={18} />
                )}
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 leading-tight">
                  {issue.title}
                </h4>
                <p className="text-[11px] font-bold text-slate-500 mt-1">
                  {issue.ticketId} · Reported {issue.reportedAt}
                </p>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 text-[11px] font-black rounded-full shrink-0 ${issue.resolved ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}
            >
              {issue.resolved ? 'Resolved' : 'Unresolved'}
            </span>
          </div>
          {issue.resolved && issue.replacement && (
            <p className="text-xs font-bold text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
              Resolved {issue.resolvedAt} —{' '}
              <span className="text-blue-600">{issue.replacement}</span>
            </p>
          )}
          {!issue.resolved && issue.outcome && (
            <p className="text-xs font-bold text-rose-700 bg-rose-50 rounded-xl p-3 border border-rose-100 flex items-center gap-2">
              <XCircle size={14} className="shrink-0" /> {issue.outcome}
            </p>
          )}
        </div>
      ))}
    </div>
  </div>
);

// --- Main component ---------------------------------------------------

type View =
  | { name: 'overview' }
  | { name: 'interactions' }
  | { name: 'campaigns' }
  | { name: 'campaign-dashboard'; campaign: CampaignSummary }
  | { name: 'issues' }
  | { name: 'proposal' };

const AccountDetails: React.FC<AccountDetailsProps> = ({ onBack }) => {
  const [selectedBrandId, setSelectedBrandId] = useState(BRANDS[0].id);
  const [view, setView] = useState<View>({ name: 'overview' });
  const brand = BRANDS.find((b) => b.id === selectedBrandId)!;
  const lastMeeting = brand.interactionLog[0];
  const lastCampaign = brand.campaignHistory[0];
  const lastCampaignMetrics = deriveDashboardMetrics(lastCampaign, true);
  const currentIssue = brand.executionIssues[0];

  // Proposal data (tied to Sonata's Diwali proposal — a Long Term Pitch)
  const PROPOSAL_DATA = {
    client: 'Titan Company Ltd.',
    brand: 'Sonata',
    quotationId: 'Q-2023-5678',
    status: 'RSM approval pending',
    pitchType: 'Long Term Pitch',
    objective: 'Diwali promotion',
    targetStates: ['Delhi & NCR'],
    targetGroups: ['Festive shoppers', 'Premium/urban audience'],
    hasBrandAssets: 'Yes' as const,
    screens: [
      {
        id: '1',
        state: 'Delhi & NCR',
        theatreCode: 'XQD0101',
        city: 'Delhi',
        district: 'Delhi NCR',
        theatreType: 'Multiplex' as const,
        chainName: 'PVR Cinemas',
        theatreName: 'PVR Select Citywalk',
        screenNumber: 1,
        location: 'Select Citywalk Mall, Saket',
        pincode: '110017',
        seats: 285,
        rating: 'A++',
        category: 'Premium',
        ratePer10SecWeek: 4300,
        googleUrl: 'https://goo.gl/maps/pvr-select-citywalk',
      },
      {
        id: '2',
        state: 'Delhi & NCR',
        theatreCode: 'XQD0102',
        city: 'Delhi',
        district: 'Delhi NCR',
        theatreType: 'Multiplex' as const,
        chainName: 'INOX',
        theatreName: 'INOX Nehru Place',
        screenNumber: 3,
        location: 'Nehru Place',
        pincode: '110019',
        seats: 210,
        rating: 'A+',
        category: 'Premium',
        ratePer10SecWeek: 3800,
        googleUrl: 'https://goo.gl/maps/inox-nehru-place',
      },
      {
        id: '3',
        state: 'Delhi & NCR',
        theatreCode: 'QCD0044',
        city: 'Delhi',
        district: 'Delhi NCR',
        theatreType: 'Single Screen' as const,
        chainName: 'Delite Cinema',
        theatreName: 'Delite Cinema',
        screenNumber: 1,
        location: 'Netaji Subhash Marg, Daryaganj',
        pincode: '110002',
        seats: 980,
        rating: 'A',
        category: 'Regular',
        ratePer10SecWeek: 1400,
        googleUrl: 'https://goo.gl/maps/delite-cinema',
      },
      {
        id: '4',
        state: 'Delhi & NCR',
        theatreCode: 'XQD0103',
        city: 'Delhi',
        district: 'Delhi NCR',
        theatreType: 'Multiplex' as const,
        chainName: 'PVR Cinemas',
        theatreName: 'PVR Promenade',
        screenNumber: 2,
        location: 'Promenade Mall, Vasant Kunj',
        pincode: '110070',
        seats: 310,
        rating: 'A+',
        category: 'Premium',
        ratePer10SecWeek: 4000,
        googleUrl: 'https://goo.gl/maps/pvr-promenade',
      },
      {
        id: '5',
        state: 'Delhi & NCR',
        theatreCode: 'XQD0104',
        city: 'Gurgaon',
        district: 'Gurugram',
        theatreType: 'Multiplex' as const,
        chainName: 'Cinepolis',
        theatreName: 'Cinepolis DLF Mega Mall',
        screenNumber: 5,
        location: 'DLF Mega Mall, DLF Phase 1',
        pincode: '122002',
        seats: 240,
        rating: 'A',
        category: 'Premium',
        ratePer10SecWeek: 3600,
        googleUrl: 'https://goo.gl/maps/cinepolis-dlf',
      },
    ],
  };

  if (view.name === 'proposal') {
    return (
      <LongTermPitchQuotationDetail
        onBack={() => setView({ name: 'overview' })}
        data={PROPOSAL_DATA}
      />
    );
  }
  if (view.name === 'interactions') {
    return (
      <InteractionLogView
        brand={brand}
        onBack={() => setView({ name: 'overview' })}
      />
    );
  }
  if (view.name === 'campaigns') {
    return (
      <CampaignHistoryView
        brand={brand}
        onBack={() => setView({ name: 'overview' })}
        onOpenCampaign={(c) =>
          setView({ name: 'campaign-dashboard', campaign: c })
        }
      />
    );
  }
  if (view.name === 'campaign-dashboard') {
    return (
      <CampaignDashboardView
        brand={brand}
        campaign={view.campaign}
        isLatest={view.campaign.id === lastCampaign.id}
        onBack={() => setView({ name: 'campaigns' })}
      />
    );
  }
  if (view.name === 'issues') {
    return (
      <IssuesLogView
        brand={brand}
        onBack={() => setView({ name: 'overview' })}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      {/* Top Header & Breadcrumbs Area */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <button
              onClick={onBack}
              className="hover:text-slate-600 transition-colors"
            >
              Overview
            </button>
            <ChevronRight size={14} />
            <span className="text-slate-900">Client details</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
            <Edit3 size={16} className="text-blue-500" />
            Edit Details
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
            <Download size={16} className="text-slate-500" />
            Export
          </button>
        </div>
      </div>

      {/* Account Summary Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_auto_1.2fr] items-start gap-12">
          {/* Left: Client Branding & Contact Info */}
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600 font-black text-xl shadow-sm shrink-0">
              TL
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight whitespace-nowrap">
                    Titan Company Ltd.
                  </h2>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[11px] font-black rounded border border-emerald-100 whitespace-nowrap shrink-0">
                    Campaign Active
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <AccountSignalLabels name="Titan Company Ltd" size="md" />
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500 font-bold mb-4">
                  <span className="flex items-center gap-1.5">
                    <Tag size={14} className="text-slate-500" />
                    Segment: <span className="text-slate-900">Retail</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-500" />
                    Territory: <span className="text-slate-900">Delhi</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-slate-500" />
                    Type:{' '}
                    <span className="text-slate-900">
                      National | New Client
                    </span>
                  </span>
                </div>

                {/* Brand switcher */}
                <div className="space-y-2 pt-2 border-t border-slate-50">
                  <p className="text-[11px] font-bold text-slate-500 tracking-widest">
                    Brands
                  </p>
                  <div className="flex items-center gap-2">
                    {BRANDS.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setSelectedBrandId(b.id)}
                        className={`px-4 py-1.5 rounded-xl text-[12px] font-black transition-all border ${
                          selectedBrandId === b.id
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300'
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>

                  {/* POC for selected brand */}
                  <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-x-8 gap-y-2">
                    <div className="flex flex-col">
                      <p className="text-[11px] font-bold text-slate-500 tracking-widest">
                        {brand.poc.name}
                      </p>
                      <p className="text-[11px] font-black text-slate-900 flex items-center gap-1.5">
                        <Users size={11} className="text-slate-500" />
                        {brand.poc.title} · {brand.name}
                      </p>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone size={12} className="text-slate-500" />
                        <span className="text-[11px] font-bold">
                          {brand.poc.phone}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail size={12} className="text-slate-500" />
                        <span className="text-[11px] font-bold">
                          {brand.poc.email}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle: Cumulative Revenue — advertiser-level (fixed) and brand-level (follows the brand switcher) */}
          <div className="bg-emerald-100/60 border border-emerald-200/50 rounded-2xl p-5 px-7 text-center min-w-[180px] self-center space-y-3">
            <div>
              <p className="text-[10px] font-bold text-slate-500 tracking-widest mb-0.5">
                Advertiser Revenue Till Date
              </p>
              <p className="text-xl font-black text-slate-900 tracking-tight">
                ₹ 24,00,000
              </p>
            </div>
            <div className="pt-3 border-t border-emerald-200/60">
              <p className="text-[10px] font-bold text-slate-500 tracking-widest mb-0.5">
                {brand.name} Revenue Till Date
              </p>
              <p className="text-xl font-black text-emerald-800 tracking-tight">
                {inr(brand.cumulativeRevenue)}
              </p>
            </div>
          </div>

          {/* Right: Ownership & Credit */}
          <div className="flex flex-col gap-6 lg:max-w-[300px] justify-self-end w-full">
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-500 tracking-widest">
                Account Ownership
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500">
                    Sales Exec
                  </span>
                  <span className="text-[11px] font-bold text-slate-900">
                    Arjun Kapoor
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500">
                    Sales Mgr
                  </span>
                  <span className="text-[11px] font-bold text-slate-900">
                    Priya Sharma
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500">
                    RSM
                  </span>
                  <span className="text-[11px] font-bold text-slate-900">
                    Rahul Singh
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col items-end">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold text-slate-500 tracking-widest">
                  Credit Status
                </span>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[11px] font-black rounded-full border border-amber-200">
                  Due
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-black text-slate-900">₹ 1,00,000</span>
                <span className="text-slate-500 font-bold">for 3 days</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => setView({ name: 'proposal' })}
        className="text-[11px] font-black text-blue-600 tracking-widest underline hover:text-blue-800 mb-6"
      >
        View Sonata Diwali Proposal
      </button>

      {/* Grid for Cards - Row 1 (Meeting Recap + Live Issue | Last Campaign + Suggested Next) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 items-stretch">
        {/* Left Side: Meeting Recap & Live Issue */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-6">
          {/* Last Meeting Recap */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <History size={18} className="text-emerald-500" />
                <h3 className="text-[11px] font-bold text-slate-500 tracking-widest">
                  Last Meeting Recap
                </h3>
              </div>
              <button
                onClick={() => setView({ name: 'interactions' })}
                className="text-[11px] font-bold text-blue-600 tracking-widest hover:underline"
              >
                View More
              </button>
            </div>
            <div
              className={`rounded-2xl border p-5 ${lastMeeting.l1Outcome === 'Interested' ? 'bg-emerald-50/40 border-emerald-100' : lastMeeting.l1Outcome.startsWith('Not Interested') ? 'bg-rose-50/40 border-rose-100' : 'bg-blue-50/40 border-blue-100'}`}
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={14} className="text-slate-500" />
                <span className="text-[11px] font-black text-slate-700 tracking-widest">
                  {lastMeeting.date}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mb-4">
                <LabeledField
                  label="Type of Meeting"
                  value={lastMeeting.channel}
                />
                <LabeledField
                  label="Outcome"
                  value={lastMeeting.l1Outcome}
                  valueClassName={OUTCOME_TEXT[lastMeeting.l1Outcome]}
                />
                {lastMeeting.details &&
                  lastMeeting.details.map((f) => (
                    <LabeledField key={f.label} label={f.label} value={f.value} />
                  ))}
              </div>
              <div className="mb-4">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">
                  Remarks
                </p>
                <p className="text-[11px] font-medium text-slate-700 leading-relaxed">
                  {lastMeeting.summary}
                </p>
              </div>
              {lastMeeting.deadlines && lastMeeting.deadlines.length > 0 && (
                <div className="space-y-1.5 pt-3 border-t border-slate-900/5">
                  <p className="text-[11px] font-black text-slate-500 tracking-widest mb-1">
                    Timelines from this meeting
                  </p>
                  {lastMeeting.deadlines.map((d, i) => (
                    <DeadlineChip key={i} d={d} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Last Campaign */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col gap-6">
          {/* Last Campaign */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-amber-500" />
                <h3 className="text-[11px] font-bold text-slate-500 tracking-widest">
                  Last Campaign
                </h3>
              </div>
              <button
                onClick={() => setView({ name: 'campaigns' })}
                className="text-[11px] font-bold text-blue-600 tracking-widest hover:underline"
              >
                View More
              </button>
            </div>
            <div className="bg-amber-50/20 rounded-2xl border border-amber-100 p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="text-lg font-black text-slate-900 tracking-tight">
                    {lastCampaign.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-bold tracking-widest">
                    ID: {lastCampaign.id.toUpperCase()}
                  </p>
                </div>
                <button
                  onClick={() =>
                    setView({
                      name: 'campaign-dashboard',
                      campaign: lastCampaign,
                    })
                  }
                  className="text-[11px] font-black text-amber-700 bg-white border border-amber-200 rounded-lg px-2 py-1 hover:bg-amber-50"
                >
                  Open Dashboard
                </button>
              </div>
              <div className="mb-6 pb-6 border-b border-amber-100/70">
                <span className="text-xs text-emerald-600 font-bold tracking-widest">
                  Playout Run-Rate
                </span>
                <p className="text-3xl font-black text-emerald-700">
                  {lastCampaignMetrics.playoutRunRate}%
                </p>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-y-6 gap-x-10 content-center">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 font-bold tracking-widest">
                    Screens
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {num(lastCampaign.screens)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 font-bold tracking-widest">
                    Budget
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {inr(lastCampaign.budget)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 font-bold tracking-widest">
                    Spots Played
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {lastCampaign.spotsPlayed
                      ? num(lastCampaign.spotsPlayed)
                      : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-xs text-slate-500 font-bold tracking-widest">
                    Timeline
                  </span>
                  <span className="text-xs font-black text-slate-900 whitespace-nowrap">
                    {lastCampaign.timeline}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid for Cards - Row 2 (Intelligence & Execution) — equal width and height */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {/* Intelligence Card — items flow one below another and wrap naturally, rather than
            being forced into fixed side-by-side columns. */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Zap size={20} className="text-indigo-500" />
              <h3 className="text-[11px] font-bold text-slate-500 tracking-widest">
                Intelligence
              </h3>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-bold text-slate-500 tracking-widest mb-2">
                Theater and TG Preferences
              </p>
              <div className="flex flex-wrap gap-2">
                {brand.preferences.theaterTG.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1.5 bg-violet-50 text-violet-600 text-[11px] font-black rounded-lg border border-violet-100"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-slate-500 tracking-widest mb-2">
                Star Cast / Ambassadors
              </p>
              <div className="flex flex-wrap gap-2">
                {brand.preferences.starCast.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[11px] font-black rounded-lg border border-blue-100"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-50">
              <p className="text-[11px] font-bold text-slate-500 tracking-widest mb-2">
                Seasonality, Key Dates
              </p>
              <div className="space-y-0.5">
                <p className="text-[12px] font-medium text-slate-700">
                  Client season:{' '}
                  <span className="font-bold text-slate-900">
                    {brand.preferences.clientSeason}
                  </span>
                  .
                </p>
                <p className="text-[12px] font-medium text-slate-700">
                  Category season:{' '}
                  <span className="font-bold text-slate-900">
                    {brand.preferences.categorySeason}
                  </span>
                  .
                </p>
                <p className="text-[12px] font-medium text-slate-700">
                  Region / Festive season:{' '}
                  <span className="font-bold text-slate-900">
                    {brand.preferences.regionSeason}
                  </span>
                  .
                </p>
                <p className="text-[12px] font-medium text-slate-700">
                  Key dates:{' '}
                  <span className="font-bold text-slate-900">
                    {brand.preferences.keyDate}
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-50">
              <p className="text-[11px] font-bold text-slate-500 tracking-widest mb-2">
                Client Notes
              </p>
              <p className="text-[12px] font-bold text-slate-800">
                {brand.clientNotes.note}
              </p>
            </div>
          </div>
        </div>

        {/* Execution Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between mb-8 px-1">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-rose-500" />
              <h3 className="text-[11px] font-black text-slate-500 tracking-[0.2em]">
                Execution
              </h3>
            </div>
            <button
              onClick={() => setView({ name: 'issues' })}
              className="text-[11px] font-black text-blue-600 tracking-widest hover:underline"
            >
              View More
            </button>
          </div>

          <div className="bg-slate-50/50 rounded-3xl p-6 border border-slate-100 flex flex-col flex-1">
            <div className="flex gap-4 items-start mb-6">
              <div
                className={`p-3 rounded-2xl ${currentIssue.resolved ? 'bg-emerald-100/60 text-emerald-500' : 'bg-rose-100/60 text-rose-500'}`}
              >
                {currentIssue.resolved ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <AlertTriangle size={24} />
                )}
              </div>
              <h4 className="text-base font-black text-slate-900 leading-[1.2] tracking-tight">
                {currentIssue.title}
              </h4>
            </div>

            <div className="mb-6">
              <p className="text-[11px] font-black text-slate-500 tracking-widest mb-1.5">
                Ticket Details
              </p>
              <p className="text-sm font-black text-slate-800">
                {currentIssue.ticketId}{' '}
                <span className="text-slate-300 font-medium px-1">|</span>{' '}
                {currentIssue.reportedAt}
              </p>
            </div>

            <div className="h-px bg-slate-200/60 w-full mb-6" />

            <div className="space-y-4">
              {currentIssue.resolved ? (
                <>
                  <div className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle2 size={18} />
                    <p className="text-[11px] font-black tracking-widest">
                      Resolved ({currentIssue.resolvedAt})
                    </p>
                  </div>
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                    <p className="text-xs font-bold text-slate-800">
                      Replacement:{' '}
                      <span className="text-blue-600 font-black">
                        {currentIssue.replacement}
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-rose-600">
                    <Clock size={18} />
                    <p className="text-[11px] font-black tracking-widest">
                      Still unresolved
                    </p>
                  </div>
                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2">
                    <XCircle
                      size={16}
                      className="text-rose-500 shrink-0 mt-0.5"
                    />
                    <p className="text-xs font-bold text-slate-800">
                      {currentIssue.outcome}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-12 text-center text-[11px] text-slate-500 font-medium tracking-widest pb-8">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default AccountDetails;
