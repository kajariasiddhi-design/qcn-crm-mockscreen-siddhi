import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  ChevronDown,
  ChevronRight,
  Calendar,
  Moon,
  Filter as FilterIcon,
  X,
  FileText,
  Video,
  Check,
} from 'lucide-react';
import LongTermPitchQuotationDetail from './LongTermPitchQuotationDetail';
import CinemaPlanBuilder, { CinemaPlanResult } from './CinemaPlanBuilder';

type QuotationStatus =
  | 'Draft'
  | 'RSM Approval Pending'
  | 'RSM Approved'
  | 'RSM Rejected'
  | 'Sent to Client'
  | 'Client Rejected'
  | 'Client Approved';

interface Quotation {
  id: string;
  client: string;
  leadId: string;
  quotationId: string;
  status: QuotationStatus;
  target: string;
  date: string;
  value: number;
  segment: string;
}

const QUOTATIONS_DATA: Quotation[] = [
  {
    id: '1',
    client: 'Asian Paints Ltd',
    status: 'Draft',
    leadId: 'LD-99210',
    quotationId: 'Q-2023-901',
    target: 'Tiger 3',
    date: 'Oct 30, 2023',
    value: 150000,
    segment: 'Industrial',
  },
  {
    id: '2',
    client: 'Maruti Suzuki India',
    status: 'Sent to Client',
    leadId: 'LD-88201',
    quotationId: 'Q-2023-895',
    target: 'Jawan',
    date: 'Oct 28, 2023',
    value: 520000,
    segment: 'Automotive',
  },
  {
    id: '3',
    client: 'Hindustan Unilever',
    status: 'Client Approved',
    leadId: 'CL-40291',
    quotationId: 'Q-2023-882',
    target: 'Animal',
    date: 'Oct 25, 2023',
    value: 300000,
    segment: 'FMCG',
  },
  {
    id: '4',
    client: 'Nestle India',
    status: 'Client Rejected',
    leadId: 'LD-77312',
    quotationId: 'Q-2023-774',
    target: 'Dunki',
    date: 'Oct 20, 2023',
    value: 450000,
    segment: 'FMCG',
  },
  {
    id: '5',
    client: 'ITC Limited',
    status: 'RSM Approved',
    leadId: 'LD-66102',
    quotationId: 'Q-2023-905',
    target: 'Fighter',
    date: 'Nov 01, 2023',
    value: 600000,
    segment: 'FMCG',
  },
  {
    id: '6',
    client: 'Samsung Electronics',
    status: 'RSM Approval Pending',
    leadId: 'LD-44201',
    quotationId: 'Q-2023-912',
    target: 'Leo',
    date: 'Nov 03, 2023',
    value: 875000,
    segment: 'Retail',
  },
  {
    id: '7',
    client: 'PepsiCo India',
    status: 'RSM Rejected',
    leadId: 'LD-33105',
    quotationId: 'Q-2023-855',
    target: 'Salaar',
    date: 'Oct 15, 2023',
    value: 240000,
    segment: 'FMCG',
  },
];

const FilterSection: React.FC<{
  title: string;
  children: React.ReactNode;
  hasSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onViewMore?: () => void;
}> = ({
  title,
  children,
  hasSearch,
  searchValue,
  onSearchChange,
  onViewMore,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left hover:bg-slate-50/50 transition-colors px-4"
      >
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
          {title}
        </span>
        {isOpen ? (
          <ChevronDown size={14} className="text-slate-400" />
        ) : (
          <ChevronRight size={14} className="text-slate-400" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-200">
          {hasSearch && (
            <div className="relative mb-3">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={12}
              />
              <input
                type="text"
                placeholder={`Search ${title}...`}
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs focus:outline-none focus:border-blue-400 transition-all"
              />
            </div>
          )}
          <div className="flex flex-wrap gap-2">{children}</div>
          {onViewMore && (
            <button
              onClick={onViewMore}
              className="mt-3 text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline block"
            >
              View more
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const FilterButton: React.FC<{
  label: string;
  active?: boolean;
  onClick?: () => void;
}> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
      active
        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const QuotationsPage: React.FC = () => {
  // Sales no longer wants a pitch-type picker in the quotation flow itself (per Yogesh &
  // Mayank — most pitch types are minor variations of one core cinema plan, and the
  // dedicated 9-option picker just adds a step; that vocabulary stays in the disposition
  // form for pipeline classification, see PITCH_TYPES in DispositionModal.tsx). Generate
  // New Quotation goes straight to the screens picker for the core plan.
  const [viewState, setViewState] = useState<'list' | 'proposed' | 'submitted'>('list');
  const [planResult, setPlanResult] = useState<CinemaPlanResult | null>(null);
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [valueFilter, setValueFilter] = useState(0);
  const [valueInput, setValueInput] = useState('0');

  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({
    status: [],
    segment: [],
  });

  const [segmentSearch, setSegmentSearch] = useState('');

  const toggleFilter = (category: string, value: string) => {
    setSelectedFilters((prev) => {
      const current = prev[category] || [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      status: [],
      segment: [],
    });
    setValueFilter(0);
    setValueInput('0');
  };

  const handleValueSliderChange = (val: number) => {
    setValueFilter(val);
    setValueInput(val.toString());
  };

  const handleValueInputChange = (val: string) => {
    setValueInput(val);
    const num = parseInt(val.replace(/,/g, ''), 10);
    if (!isNaN(num)) {
      setValueFilter(Math.min(num, 1000000));
    }
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const statusOptions: QuotationStatus[] = [
    'Draft',
    'RSM Approval Pending',
    'RSM Approved',
    'RSM Rejected',
    'Sent to Client',
    'Client Rejected',
    'Client Approved',
  ];

  const segmentOptions = [
    'FMCG',
    'Industrial',
    'Retail',
    'Tech/Startup',
    'Automotive',
    'BFSI',
  ];

  const filteredSegmentOptions = useMemo(
    () =>
      segmentOptions.filter((opt) =>
        opt.toLowerCase().includes(segmentSearch.toLowerCase()),
      ),
    [segmentSearch],
  );

  const getStatusStyle = (status: QuotationStatus) => {
    switch (status) {
      case 'Draft':
        return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'RSM Approval Pending':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'RSM Approved':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'RSM Rejected':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'Sent to Client':
        return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'Client Rejected':
        return 'bg-red-50 text-red-600 border-red-100';
      case 'Client Approved':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      default:
        return 'bg-slate-50 text-slate-400 border-slate-100';
    }
  };

  if (viewState === 'proposed') {
    return (
      <CinemaPlanBuilder
        onBack={() => setViewState('list')}
        onFinalise={(result) => {
          setPlanResult(result);
          setViewState('submitted');
        }}
      />
    );
  }

  if (viewState === 'submitted' && planResult) {
    return (
      <LongTermPitchQuotationDetail
        onBack={() => setViewState('list')}
        data={{
          client: 'Titan Company Ltd.',
          brand: 'Fastrack',
          quotationId: 'Q-2023-1044',
          status: 'RSM approval pending',
          pitchType: planResult.pitchType,
          objective: planResult.campaignObjective || undefined,
          targetStates: planResult.targetStates.length ? planResult.targetStates : undefined,
          targetGroups: planResult.targetGroups.length ? planResult.targetGroups : undefined,
          hasBrandAssets: planResult.hasBrandAssets || undefined,
          sparqTag: planResult.sparqTag || undefined,
          screens: planResult.screens,
          adDurationSec: planResult.adDurationSec,
          weeks: planResult.weeks,
          occupancyPct: planResult.occupancyPct,
          discountPct: planResult.discountPct,
          campaignWindows: planResult.campaignWindows,
          breakdownDimensions: planResult.breakdownDimensions,
          otherIntegratedOffers: planResult.otherIntegratedOffers,
        }}
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Main Content Area */}
      <div
        className={`flex-1 overflow-y-auto bg-slate-50 transition-all duration-300 ease-in-out ${isFilterPaneOpen ? 'mr-80' : 'mr-0'}`}
      >
        <div className="p-8 max-w-6xl mx-auto animate-in fade-in duration-500">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Quotations
              </h1>
              <p className="text-sm text-slate-500">
                Create, track, and manage all your client quotations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
                <Moon size={20} />
              </button>
              <button
                onClick={() => setIsFilterPaneOpen(!isFilterPaneOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all shadow-sm ${
                  isFilterPaneOpen
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FilterIcon
                  size={18}
                  className={
                    isFilterPaneOpen ? 'text-blue-600' : 'text-slate-400'
                  }
                />
                {isFilterPaneOpen ? 'Filters Active' : 'Show Filters'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                <Download size={18} className="text-slate-400" />
                Export
              </button>
              <button
                onClick={() => setViewState('proposed')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                <Plus size={18} />
                Generate New Quotation
              </button>
            </div>
          </div>

          {/* Search and Sort */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search by Client name, Lead ID, Client ID, or Quotation ID"
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[240px] px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                Sort by:
              </span>
              <select className="text-sm font-semibold text-slate-700 focus:outline-none bg-transparent flex-1 cursor-pointer">
                <option>Value (High to Low)</option>
                <option>Date modified (Earliest)</option>
                <option>Date modified (Latest)</option>
              </select>
            </div>
          </div>

          {/* Quotations List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {QUOTATIONS_DATA.map((quote, index) => (
              <div
                key={quote.id}
                className={`p-5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${index !== 0 ? 'border-t border-slate-100' : ''}`}
              >
                <div className="flex items-center gap-6 flex-1">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                    <FileText size={20} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {quote.client}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-[9px] font-black rounded border uppercase tracking-widest ${getStatusStyle(quote.status)}`}
                      >
                        {quote.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-8 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-400 font-mono">
                        <span>{quote.leadId}</span>
                        <span className="text-slate-200">•</span>
                        <span>{quote.quotationId}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-wider text-[10px] ml-4">
                        <Video size={14} className="text-slate-400" />
                        Target:{' '}
                        <span className="text-slate-900">{quote.target}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-12 shrink-0 pr-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                    <Calendar size={14} className="text-slate-300" />
                    {quote.date}
                  </div>
                  <div className="text-right min-w-[120px]">
                    <p
                      className={`text-lg font-black tracking-tight ${quote.status === 'Client Rejected' ? 'text-slate-300 line-through font-medium' : 'text-slate-900'}`}
                    >
                      {formatCurrency(quote.value)}
                    </p>
                  </div>
                  <ChevronDown
                    size={20}
                    className="text-slate-300 group-hover:text-slate-500 transition-colors"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Footer Info */}
          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400">
              Showing <span className="font-bold text-slate-700">1 to 7</span>{' '}
              of <span className="font-bold text-slate-700">42</span> quotations
            </p>
            <div className="flex items-center gap-1">
              <button className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-400">
                &lt;
              </button>
              <button className="w-9 h-9 flex items-center justify-center bg-blue-600 text-white rounded-lg font-bold text-sm shadow-sm">
                1
              </button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">
                2
              </button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-white text-slate-600 rounded-lg font-medium text-sm">
                3
              </button>
              <span className="px-2 text-slate-400">...</span>
              <button className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-400">
                &gt;
              </button>
            </div>
          </div>

          <div className="mt-12 text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-8">
            © 2024 Qube Cinema Network. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right-side Filters Sidebar */}
      <div
        className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-10 transition-transform duration-300 ease-in-out ${isFilterPaneOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}
      >
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFilterPaneOpen(false)}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <X size={16} />
            </button>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">
              Filters
            </h2>
          </div>
          <button
            onClick={clearAllFilters}
            className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline"
          >
            Clear all
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-8">
          <FilterSection title="Status">
            <div className="flex flex-wrap gap-2 w-full">
              {statusOptions.map((label) => (
                <FilterButton
                  key={label}
                  label={label}
                  active={selectedFilters.status.includes(label)}
                  onClick={() => toggleFilter('status', label)}
                />
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Value">
            <div className="space-y-4 pt-2 w-full px-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                <span>Min: ₹0</span>
                <span>Max: 10L+</span>
              </div>
              <input
                type="range"
                min="0"
                max="1000000"
                step="50000"
                value={valueFilter}
                onChange={(e) =>
                  handleValueSliderChange(parseInt(e.target.value))
                }
                className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
              />
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                  ₹
                </span>
                <input
                  type="text"
                  value={valueInput}
                  onChange={(e) => handleValueInputChange(e.target.value)}
                  placeholder="Min Value Amount"
                  className="w-full pl-7 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-inner"
                />
              </div>
              <p className="text-[10px] text-slate-400 italic">
                Filter by minimum quotation value
              </p>
            </div>
          </FilterSection>

          <FilterSection
            title="Segment"
            hasSearch
            searchValue={segmentSearch}
            onSearchChange={setSegmentSearch}
            onViewMore={() => {}}
          >
            {filteredSegmentOptions.map((label) => (
              <FilterButton
                key={label}
                label={label}
                active={selectedFilters.segment.includes(label)}
                onClick={() => toggleFilter('segment', label)}
              />
            ))}
          </FilterSection>
        </div>
      </div>
    </div>
  );
};

export default QuotationsPage;
