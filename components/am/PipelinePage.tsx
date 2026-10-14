import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Filter as FilterIcon,
  BarChart3,
  Moon,
  X,
  ArrowRight,
  Info,
  Zap,
  ArrowDown,
  Activity,
  Lock,
  Send
} from 'lucide-react';
import PipelineStageAccounts from './PipelineStageAccounts';

interface PipelineStageData {
  id: string;
  label: string;
  count: number;
  dormantCount?: number;
  benchmarkLastYear?: number;
  benchmarkTeam?: number;
  conversionRate: string;
}

const PIPELINE_DATA: PipelineStageData[] = [
  { id: 'adex', label: 'Adex', count: 340, benchmarkLastYear: 310, benchmarkTeam: 325, conversionRate: '35%' },
  { id: 'prospect', label: 'Prospect', count: 120, benchmarkLastYear: 110, benchmarkTeam: 115, conversionRate: '96%' },
  { id: 'opportunity', label: 'Opportunity', count: 115, dormantCount: 35, benchmarkLastYear: 105, benchmarkTeam: 110, conversionRate: '63%' },
  { id: 'proposal', label: 'Proposal', count: 72, benchmarkLastYear: 65, benchmarkTeam: 68, conversionRate: '70%' },
  { id: 'negotiation', label: 'Negotiation', count: 50, benchmarkLastYear: 42, benchmarkTeam: 45, conversionRate: '14%' },
  { id: 'campaign', label: 'Campaign', count: 7, benchmarkLastYear: 5, benchmarkTeam: 6, conversionRate: '' },
];

const FilterButton: React.FC<{ label: string; active?: boolean; onClick?: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={(e) => { e.stopPropagation(); onClick?.(); }}
    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
      active 
      ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
    }`}
  >
    {label}
  </button>
);

const PipelinePage: React.FC = () => {
  const [isPaneOpen, setIsPaneOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  
  // Filter States
  const [creatives, setCreatives] = useState<string[]>(['SPARQ', 'Non-SPARQ']);
  const [offering, setOffering] = useState<string[]>(['FCT', 'Non-FCT']);
  
  // Benchmark States — on by default
  const [benchLastYear, setBenchLastYear] = useState(true);
  const [benchTeam, setBenchTeam] = useState(true);

  // Revenue Projections — Committed is the AM's own manual entry, lockable once finalised.
  const contractedValue = 12.0;
  const [committedValue, setCommittedValue] = useState('5.0');
  const [committedLocked, setCommittedLocked] = useState(false);
  const projectedValue = contractedValue + (parseFloat(committedValue) || 0);

  const toggleFilter = (list: string[], set: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    set(prev => prev.includes(val) ? prev.filter(i => i !== val) : [...prev, val]);
  };

  const getBenchmarkDelta = (current: number, bench: number) => {
    const diff = current - bench;
    const sign = diff >= 0 ? '+' : '';
    return `${sign}${diff}`;
  };

  if (selectedStage === 'opportunity' || selectedStage === 'negotiation') {
    return (
      <PipelineStageAccounts
        stage={selectedStage === 'opportunity' ? 'Opportunity' : 'Negotiation'}
        onBack={() => setSelectedStage(null)}
        isNegotiation={selectedStage === 'negotiation'}
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 relative">
      <div className={`flex-1 overflow-y-auto p-8 transition-all duration-300 ${isPaneOpen ? 'mr-80' : 'mr-0'}`}>
        <div className="max-w-[1200px] mx-auto animate-in fade-in duration-500">
          
          {/* Header */}
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Pipeline</h1>
              <p className="text-sm text-slate-500 font-medium">Monitor your deal flow and conversion analytics.</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
                <Moon size={20} />
              </button>
              <button 
                onClick={() => setIsPaneOpen(!isPaneOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-bold transition-all shadow-sm ${
                  isPaneOpen 
                  ? 'bg-blue-50 border-blue-200 text-blue-700' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FilterIcon size={18} className={isPaneOpen ? 'text-blue-600' : 'text-slate-400'} />
                Filters & Benchmarks
              </button>
            </div>
          </div>

          {/* Stages Visual */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm mb-8 overflow-visible">
            <div className="flex items-center justify-between mb-16">
              <div className="flex items-center gap-2">
                <BarChart3 className="text-blue-600" size={20} />
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Pipeline Health</h3>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-1 w-full overflow-visible">
              {PIPELINE_DATA.map((stage, idx) => {
                return (
                  <React.Fragment key={stage.id}>
                    {/* Stage Card */}
                    <div 
                      onClick={() => setSelectedStage(stage.id)}
                      className="flex flex-col items-center flex-1 min-w-[100px] group cursor-pointer"
                    >
                      <div className="w-full relative">
                        {/* Dormant Header — now above Opportunity */}
                        {stage.id === 'opportunity' && stage.dormantCount && (
                          <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest whitespace-nowrap">Dormant: {stage.dormantCount}</span>
                            <ArrowDown size={14} className="text-indigo-300 mt-0.5" />
                          </div>
                        )}

                        <div className={`p-4 md:p-5 rounded-[1.75rem] border transition-all flex flex-col items-center justify-center min-h-[110px] md:min-h-[120px] ${
                          stage.id === 'adex'
                            ? 'bg-indigo-900 border-indigo-900 shadow-sm group-hover:bg-indigo-800'
                            : stage.id === 'campaign'
                            ? 'bg-emerald-50 border-emerald-200 shadow-sm group-hover:bg-emerald-100'
                            : stage.id === 'negotiation'
                            ? 'bg-amber-50 border-amber-200 group-hover:bg-amber-100'
                            : 'bg-slate-50/50 border-slate-200 group-hover:bg-slate-50 group-hover:border-slate-400'
                        }`}>
                          <p className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest mb-2 text-center ${stage.id === 'adex' ? 'text-indigo-300' : 'text-slate-500'}`}>{stage.label}</p>
                          <div className="flex flex-col items-center">
                            <span className={`text-2xl md:text-3xl font-black tracking-tight ${stage.id === 'adex' ? 'text-white' : 'text-slate-900'}`}>{stage.count}</span>
                          </div>

                          {(benchLastYear || benchTeam) && (
                            <div className="mt-3 flex flex-col items-center gap-0.5">
                              {benchLastYear && (
                                <span className={`text-[7px] md:text-[8px] font-black uppercase tracking-tighter ${stage.id === 'adex' ? 'text-indigo-300' : 'text-slate-400'}`}>
                                  LY: <span className={stage.count >= (stage.benchmarkLastYear || 0) ? 'text-emerald-500' : 'text-rose-500'}>
                                    {getBenchmarkDelta(stage.count, stage.benchmarkLastYear || 0)}
                                  </span>
                                </span>
                              )}
                              {benchTeam && (
                                <span className={`text-[7px] md:text-[8px] font-black uppercase tracking-tighter ${stage.id === 'adex' ? 'text-indigo-300' : 'text-slate-400'}`}>
                                  AVG: <span className={stage.count >= (stage.benchmarkTeam || 0) ? 'text-emerald-500' : 'text-rose-500'}>
                                    {getBenchmarkDelta(stage.count, stage.benchmarkTeam || 0)}
                                  </span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Conversion Arrow */}
                    {idx < PIPELINE_DATA.length - 1 && (
                      <div className="flex flex-col items-center px-0 shrink-0">
                        <div className="flex items-center gap-0.5 mb-0.5">
                           <span className="text-[8px] md:text-[10px] font-black text-blue-600">{stage.conversionRate}</span>
                           <ArrowRight size={12} className="text-slate-300" />
                        </div>
                        
                        {(benchLastYear || benchTeam) && (
                          <div className="flex flex-col items-center text-[6px] md:text-[7px] font-black leading-tight tracking-tighter">
                             {benchLastYear && <span className="text-slate-400">LY: {Math.max(0, parseInt(stage.conversionRate) - 2)}%</span>}
                             {benchTeam && <span className="text-slate-400">AVG: {Math.max(0, parseInt(stage.conversionRate) + 1)}%</span>}
                          </div>
                        )}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Revenue Projections — same figures as the Region Head's pipeline page (Contracted /
              Expected / Committed / Projected), submitted up to the Region Head instead of
              Leadership. No "Request Clarification" button here — there's no one below an AM
              to direct that at. */}
          <div className="mb-2 bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity size={16} className="text-indigo-600" /> This Month's Revenue Projections
              </h2>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
                <Send size={12} /> Submit to Region Head
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm flex flex-col">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Contracted</p>
                <p className="text-2xl font-black text-slate-900 mb-1">{contractedValue.toFixed(1)} L</p>
                <div className="flex items-center gap-1.5 opacity-60">
                  <p className="text-[7px] font-bold uppercase">vs Target</p>
                  <p className="text-[9px] font-black uppercase">10.0 L</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm flex flex-col">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Expected</p>
                <p className="text-2xl font-black text-slate-900 mb-1">8.0 L</p>
                <p className="text-[7px] font-bold uppercase text-indigo-500">From Nov Hot Leads</p>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border-2 border-indigo-200 shadow-sm flex flex-col relative group">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Committed</p>
                {committedLocked ? (
                  <p className="text-2xl font-black text-slate-900 mb-4">{parseFloat(committedValue || '0').toFixed(1)} L</p>
                ) : (
                  <div className="flex items-baseline gap-1 mb-4">
                    <input
                      type="number"
                      value={committedValue}
                      onChange={(e) => setCommittedValue(e.target.value)}
                      placeholder="0.0"
                      className="w-16 text-2xl font-black text-slate-900 bg-transparent border-b-2 border-indigo-200 focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-2xl font-black text-slate-900">L</span>
                  </div>
                )}
                <button
                  onClick={() => setCommittedLocked((v) => !v)}
                  className={`mt-auto py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                    committedLocked
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-600 hover:text-white'
                  }`}
                >
                  <Lock size={10} /> {committedLocked ? 'Locked' : 'Lock Value'}
                </button>
              </div>

              <div className="bg-indigo-900 p-6 rounded-[2rem] shadow-xl flex flex-col text-white">
                <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-3">Projected</p>
                <p className="text-3xl font-black mb-1">{projectedValue.toFixed(1)} L</p>
                <p className="text-[7px] font-bold uppercase text-indigo-400">Contracted + Commitment</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className={`w-80 h-screen bg-white border-l border-slate-200 flex flex-col fixed right-0 top-0 z-50 transition-transform duration-300 ease-in-out ${isPaneOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsPaneOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
              <X size={16} />
            </button>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Filters & Benchmarks</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <CollapsibleSection title="Creative Filters" defaultOpen={true}>
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Creatives</p>
                <div className="flex gap-2">
                  <FilterButton 
                    label="SPARQ" 
                    active={creatives.includes('SPARQ')} 
                    onClick={() => toggleFilter(creatives, setCreatives, 'SPARQ')}
                  />
                  <FilterButton 
                    label="Non-SPARQ" 
                    active={creatives.includes('Non-SPARQ')} 
                    onClick={() => toggleFilter(creatives, setCreatives, 'Non-SPARQ')}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Offering Type</p>
                <div className="flex gap-2">
                  <FilterButton 
                    label="FCT" 
                    active={offering.includes('FCT')} 
                    onClick={() => toggleFilter(offering, setOffering, 'FCT')}
                  />
                  <FilterButton 
                    label="Non-FCT" 
                    active={offering.includes('Non-FCT')} 
                    onClick={() => toggleFilter(offering, setOffering, 'Non-FCT')}
                  />
                </div>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Benchmarks" defaultOpen={true}>
            <div className="space-y-4">
               <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => setBenchLastYear(!benchLastYear)}
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-xl border text-sm font-bold transition-all ${
                      benchLastYear ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm shadow-blue-100' : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>vs. Last Year</span>
                    {benchLastYear && <Zap size={14} fill="currentColor" />}
                  </button>
                  <button 
                    onClick={() => setBenchTeam(!benchTeam)}
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-xl border text-sm font-bold transition-all ${
                      benchTeam ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm shadow-blue-100' : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>vs. Team Average</span>
                    {benchTeam && <Zap size={14} fill="currentColor" />}
                  </button>
               </div>
               <p className="text-[10px] text-slate-400 font-medium italic p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <Info size={12} className="inline mr-1.5 text-slate-400" />
                Select benchmarks to compare metrics against previous periods or team average performance.
               </p>
            </div>
          </CollapsibleSection>
        </div>
      </div>
    </div>
  );
};

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode, defaultOpen?: boolean }> = ({ title, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">{title}</span>
        {isOpen ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
      </button>
      {isOpen && (
        <div className="px-5 pb-8 animate-in slide-in-from-top-2 duration-200">
          {children}
        </div>
      )}
    </div>
  );
};

export default PipelinePage;