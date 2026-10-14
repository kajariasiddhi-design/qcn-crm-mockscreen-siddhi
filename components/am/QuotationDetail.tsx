import React, { useState } from 'react';
import {
  ChevronRight,
  Download,
  Moon,
  MapPin,
  FileText,
  Calendar,
  Zap,
  Tag,
  Video,
  X,
  Edit2,
  Film,
  History,
  ChevronLeft,
} from 'lucide-react';

interface QuotationDetailProps {
  onBack: () => void;
  data?: {
    client: string;
    brand: string;
    quotationId: string;
    status: string;
    value: string;
    objective: string;
    movie: string;
    screens: any[];
  };
}

const DEFAULT_SCREENS = [
  {
    id: '1',
    theater: 'PVR Select Citywalk',
    screen: 'Screen 1',
    dates: 'Nov 01 - Dec 31',
    movie: 'Jawan',
    occupancy: 'Interval Full',
    seats: 285,
    theaterType: 'Multiplex',
    category: 'Premium',
    pricing: '₹ 1,500',
    rating: 'A++',
  },
  {
    id: '2',
    theater: 'INOX Nehru Place',
    screen: 'Screen 3',
    dates: 'Nov 01 - Dec 31',
    movie: 'Jawan',
    occupancy: 'Both Available',
    seats: 210,
    theaterType: 'Multiplex',
    category: 'Premium',
    pricing: '₹ 1,100',
    rating: 'A+',
  },
  {
    id: '3',
    theater: 'Delite Cinema',
    screen: 'Main Screen',
    dates: 'Nov 01 - Dec 31',
    movie: 'Jawan',
    occupancy: 'Both Available',
    seats: 980,
    theaterType: 'Single Screen',
    category: 'Normal',
    pricing: '₹ 750',
    rating: 'A',
  },
  {
    id: '4',
    theater: 'PVR Promenade',
    screen: 'Screen 2',
    dates: 'Nov 01 - Dec 31',
    movie: 'Jawan',
    occupancy: 'Preshow Full',
    seats: 310,
    theaterType: 'Multiplex',
    category: 'Premium',
    pricing: '₹ 1,350',
    rating: 'A+',
  },
  {
    id: '5',
    theater: 'Cinepolis DLF',
    screen: 'Screen 5',
    dates: 'Nov 01 - Dec 31',
    movie: 'Jawan',
    occupancy: 'Both Available',
    seats: 240,
    theaterType: 'Multiplex',
    category: 'Premium',
    pricing: '₹ 1,200',
    rating: 'A',
  },
];

const ScreenModal: React.FC<{ onClose: () => void; screens: any[] }> = ({
  onClose,
  screens,
}) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
    <div
      className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
    />
    <div className="relative bg-white w-full max-w-[95vw] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quotation screen list
          </h2>
          <p className="text-sm text-slate-500">
            {screens.length} screens included in this proposal
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50">
            <Download size={16} />
            Download List
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
          >
            <X size={20} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse table-auto">
          <thead className="sticky top-0 bg-white z-10 shadow-sm">
            <tr className="border-b border-slate-100">
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                Theater
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                Screen
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Dates
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Movies
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Occupancy
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Seats
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Type
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Cat.
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right">
                Pricing
              </th>
              <th className="px-4 py-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Ratings
              </th>
            </tr>
          </thead>
          <tbody>
            {screens.map((screen: any) => (
              <tr
                key={screen.id}
                className="border-b border-slate-50 hover:bg-slate-50 transition-colors group text-xs"
              >
                <td className="px-4 py-5 font-bold text-slate-800 whitespace-nowrap">
                  {screen.theater}
                </td>
                <td className="px-4 py-5 text-slate-500 font-medium whitespace-nowrap">
                  {screen.screen}
                </td>
                <td className="px-4 py-5 text-center text-slate-500 font-semibold whitespace-nowrap">
                  {screen.dates}
                </td>
                <td className="px-4 py-5 text-center font-bold text-slate-800">
                  {screen.movie}
                </td>
                <td className="px-4 py-5 text-center">
                  <span className="inline-block px-2 py-0.5 bg-slate-50 text-slate-600 text-[9px] font-bold rounded border border-slate-100">
                    {screen.occupancy}
                  </span>
                </td>
                <td className="px-4 py-5 text-center text-slate-700 font-bold">
                  {screen.seats}
                </td>
                <td className="px-4 py-5 text-center text-slate-500 font-medium whitespace-nowrap">
                  {screen.theaterType}
                </td>
                <td className="px-4 py-5 text-center text-slate-500 font-medium">
                  {screen.category}
                </td>
                <td className="px-4 py-5 text-right font-black text-slate-900 whitespace-nowrap">
                  {screen.pricing}
                </td>
                <td className="px-4 py-5 text-center">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[9px] font-black rounded border border-slate-200">
                    {screen.rating}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const QuotationDetail: React.FC<QuotationDetailProps> = ({ onBack, data }) => {
  const [showModal, setShowModal] = useState(false);
  const [activeVersion, setActiveVersion] = useState('V3');

  const client = data?.client || 'Titan Company Ltd.';
  const brand = data?.brand || 'Fastrack';
  const qId = data?.quotationId || 'Q-2023-1044';
  const status = data?.status || 'RSM approval pending';
  const value = data?.value || '₹ 5,90,000';
  const movie = data?.movie || 'Jawan';
  const objective = data?.objective || 'Brand Awareness';
  const screens = data?.screens || DEFAULT_SCREENS;

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-24 relative">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <button
            onClick={onBack}
            className="hover:text-slate-600 transition-colors"
          >
            Overview
          </button>
          <ChevronRight size={14} />
          <button
            onClick={onBack}
            className="hover:text-slate-600 transition-colors"
          >
            Quotations
          </button>
          <ChevronRight size={14} />
          <span className="text-slate-900">Quotation details</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
            <Moon size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all">
            <Edit2 size={16} className="text-blue-500" />
            Edit
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all">
            <Download size={16} className="text-slate-400" />
            Download
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
          >
            <Video size={18} />
            View Screens List
          </button>
        </div>
      </div>

      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {client}
            </h1>
            <span
              className={`px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-widest border ${
                status.toLowerCase().includes('pending')
                  ? 'bg-amber-50 text-amber-600 border-amber-100'
                  : 'bg-blue-50 text-blue-600 border-blue-100'
              }`}
            >
              {status}
            </span>
          </div>
          <p className="text-sm font-bold text-slate-700 mb-0.5">
            Brand: <span className="text-blue-600">{brand}</span>
          </p>
          <p className="text-xs text-slate-500 font-medium">
            Quotation ID: {qId} • Lead ID: LD-102
          </p>
        </div>
        <div className="flex items-end gap-12">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Target Movie
            </p>
            <span className="flex items-center justify-end gap-1.5 text-lg font-black text-slate-900">
              <Film size={18} className="text-blue-500" />
              {movie}
            </span>
          </div>
          <div className="bg-emerald-50 px-8 py-3 rounded-3xl border border-emerald-100 shadow-sm text-right min-w-[240px]">
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-0.5">
              Value
            </p>
            <p className="text-5xl font-black tracking-tight text-emerald-900">
              {value}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-50 pb-2">
              <MapPin size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Targeting
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-x-12 gap-y-4">
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    States
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Delhi', 'Haryana'].map((l) => (
                      <span
                        key={l}
                        className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg border border-slate-100"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Cities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Core Delhi', 'Gurgaon'].map((l) => (
                      <span
                        key={l}
                        className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg border border-slate-100"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Pincodes
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['110001', '110017', '122001', '122018'].map((p) => (
                      <span
                        key={p}
                        className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg border border-slate-100"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Target Groups
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Youth-heavy', 'Corporate crowd'].map((tg) => (
                      <span
                        key={tg}
                        className="px-3 py-1 bg-violet-50 text-violet-600 text-xs font-bold rounded-lg border border-violet-100"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-50 pb-2">
              <Zap size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Campaign
              </h3>
            </div>
            <div className="grid grid-cols-4 gap-4 items-start">
              <div className="flex flex-col flex-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Objective
                </p>
                <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-lg border border-emerald-100 block text-center whitespace-nowrap">
                  {objective}
                </span>
              </div>
              <div className="flex flex-col flex-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Creative Ownership
                </p>
                <p className="text-sm font-black text-slate-900">Client</p>
              </div>
              <div className="flex flex-col flex-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  SPARQ Usage
                </p>
                <p className="text-sm font-black text-slate-900">No</p>
              </div>
              <div className="flex flex-col flex-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Offering Type
                </p>
                <p className="text-sm font-black text-slate-900">FCT</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm h-fit">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-50 pb-2">
              <Calendar size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Timeline
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                  Proposed Start
                </p>
                <p className="text-base font-black text-slate-900">
                  Nov 01, 2023
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                  Proposed End
                </p>
                <p className="text-base font-black text-slate-900">
                  Dec 31, 2023
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm h-fit">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-50 pb-2">
              <Film size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Cinema Preferences
              </h3>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Theater Type
                  </p>
                  <p className="text-sm font-black text-slate-900">Multiplex</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Category
                  </p>
                  <p className="text-sm font-black text-slate-900">Premium</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-50">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Min Seats
                  </p>
                  <p className="text-sm font-black text-slate-900">100</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Genres
                  </p>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded uppercase border border-blue-100">
                    Action
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm mt-auto overflow-hidden">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-2">
              <History size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Version History
              </h3>
            </div>
            <div className="flex flex-row gap-3 overflow-x-auto pb-2 scrollbar-hide">
              <div className="flex flex-col justify-between p-3 bg-blue-50 rounded-xl border border-blue-100 group min-w-[160px] shrink-0">
                <div className="mb-3">
                  <p className="text-[10px] font-black text-blue-700">
                    VERSION 3
                  </p>
                  <p className="text-[9px] text-blue-500 font-medium whitespace-nowrap">
                    Oct 29, 2023 • Latest
                  </p>
                </div>
                <button className="w-full py-1 bg-white border border-blue-200 rounded-lg text-[10px] font-black text-blue-600 uppercase tracking-widest shadow-sm">
                  Viewing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <ScreenModal onClose={() => setShowModal(false)} screens={screens} />
      )}
    </div>
  );
};

export default QuotationDetail;
