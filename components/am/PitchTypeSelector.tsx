import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Film,
  Layers,
  MonitorOff,
  Tv,
  Building2,
  Sparkles,
  MapPinned,
  Gift,
  Lock,
} from 'lucide-react';
import { PITCH_TYPES } from './DispositionModal';

// Only "Long Term Pitch" has a built quotation form so far — the rest await the
// sample quotation formats for each pitch type before their forms can be built.
const BUILT_PITCH_TYPES = new Set(['Long Term Pitch']);

const PITCH_TYPE_ICONS: Record<string, React.ReactNode> = {
  'Screen Category Pitch - Multi-City': <MapPinned size={22} />,
  'Innovation + Cinema Plan': <Sparkles size={22} />,
  'Long Term Pitch': <Calendar size={22} />,
  'Movie Collab + Cinema': <Film size={22} />,
  'Multi-Movie Pitch': <Layers size={22} />,
  'Off-Screen Proposal': <MonitorOff size={22} />,
  'On-Screen + Off-Screen': <Tv size={22} />,
  'Qube + Other Multiplexes - Consultancy': <Building2 size={22} />,
  'Value Added Campaign': <Gift size={22} />,
};

interface PitchTypeSelectorProps {
  onBack: () => void;
  onSelect: (pitchType: string) => void;
}

const PitchTypeSelector: React.FC<PitchTypeSelectorProps> = ({
  onBack,
  onSelect,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[900px] mx-auto animate-in fade-in duration-500">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft size={14} /> Back to Quotations
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          What Type of Pitch Is This?
        </h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Choose the pitch type that fits the brand and deal — the quotation
          form will be tailored to it. These are the same options used when
          logging a call/meeting disposition.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PITCH_TYPES.map((type) => {
          const isBuilt = BUILT_PITCH_TYPES.has(type);
          return (
            <button
              key={type}
              disabled={!isBuilt}
              onClick={() => isBuilt && onSelect(type)}
              className={`flex items-center gap-4 p-5 bg-white border-2 rounded-2xl text-left transition-all ${
                isBuilt
                  ? 'border-slate-100 hover:border-blue-500 hover:bg-blue-50 cursor-pointer shadow-sm'
                  : 'border-slate-100 opacity-50 cursor-not-allowed'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isBuilt ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}
              >
                {PITCH_TYPE_ICONS[type] || <Calendar size={22} />}
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-black text-slate-900">{type}</p>
                {!isBuilt && (
                  <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-0.5">
                    <Lock size={10} /> Coming soon
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PitchTypeSelector;
