import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
  ArrowLeft,
  Plane,
  FileText,
  Phone,
} from 'lucide-react';

interface CalendarViewProps {
  onBack: () => void;
}

interface CalendarEvent {
  id: string;
  type: 'Meeting' | 'Travel' | 'Task';
  title: string;
  client?: string;
  time: string;
  mode?: 'Online' | 'In-person';
  icon: React.ReactNode;
  color: string;
}

// Local Helper Component for Meeting Icon
const Monitor = ({ size, className }: { size: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="14" x="2" y="3" rx="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const WEEK_DAYS = [
  { date: '27 Oct', day: 'MON', events: [] },
  {
    date: '28 Oct',
    day: 'TUE',
    events: [
      {
        id: '1',
        type: 'Travel',
        title: 'In-person meeting: Pepsico India (Chandigarh)',
        time: '08:00 AM - 11:00 AM',
        icon: <Plane size={14} />,
        color: 'bg-blue-50 border-blue-100 text-blue-600',
      },
      {
        id: '2',
        type: 'Meeting',
        title: 'Strategy Review',
        client: 'Reliance Retail',
        time: '02:00 PM - 03:00 PM',
        mode: 'Online',
        icon: <Monitor size={14} />,
        color: 'bg-indigo-50 border-indigo-100 text-indigo-600',
      },
    ],
  },
  {
    date: '29 Oct',
    day: 'WED',
    events: [
      {
        id: '3',
        type: 'Meeting',
        title: 'Creative Sign-off',
        client: 'Titan Company Ltd.',
        time: '10:00 AM - 11:00 AM',
        mode: 'In-person',
        icon: <Users size={14} />,
        color: 'bg-emerald-50 border-emerald-100 text-emerald-600',
      },
    ],
  },
  {
    date: '30 Oct',
    day: 'THU',
    events: [
      {
        id: '4',
        type: 'Task',
        title: 'Proposal Submission',
        client: 'Hindustan Unilever',
        time: '11:00 AM',
        icon: <FileText size={14} />,
        color: 'bg-blue-50 border-blue-100 text-blue-600',
      },
      {
        id: '5',
        type: 'Meeting',
        title: 'Review with Manager',
        time: '03:00 PM - 04:00 PM',
        mode: 'In-person',
        icon: <Users size={14} />,
        color: 'bg-indigo-50 border-indigo-100 text-indigo-600',
      },
    ],
  },
  {
    date: '31 Oct',
    day: 'FRI',
    events: [
      {
        id: '6',
        type: 'Meeting',
        title: 'Monthly Recap',
        client: 'Samsung Electronics',
        time: '04:00 PM',
        mode: 'Online',
        icon: <Phone size={14} />,
        color: 'bg-amber-50 border-amber-100 text-amber-600',
      },
    ],
  },
  { date: '01 Nov', day: 'SAT', events: [] },
  { date: '02 Nov', day: 'SUN', events: [] },
];

const CalendarView: React.FC<CalendarViewProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-screen bg-slate-50 animate-in slide-in-from-right duration-500">
      <div className="p-8 max-w-[1400px] mx-auto w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight ">
                Calendar View
              </h1>
              <p className="text-xs text-slate-500 font-bold tracking-widest">
                October 27 — November 02, 2025
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
            <button className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <span className="text-xs font-black text-slate-900 px-2">
              THIS WEEK
            </span>
            <button className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Weekly Day-wise Grid */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {WEEK_DAYS.map((day) => (
            <div
              key={day.date}
              className="flex flex-col min-h-[500px] bg-slate-100/30 rounded-3xl border border-slate-100/50 p-4"
            >
              <div className="text-center mb-6">
                <p className="text-[10px] font-black text-slate-500 tracking-widest mb-1">
                  {day.day}
                </p>
                <p
                  className={`text-lg font-black tracking-tight ${day.day === 'WED' ? 'text-blue-600' : 'text-slate-900'}`}
                >
                  {day.date}
                </p>
              </div>

              <div className="space-y-3">
                {day.events.length > 0 ? (
                  day.events.map((event) => (
                    <div
                      key={event.id}
                      className={`p-4 rounded-2xl border ${event.color} flex flex-col gap-2 shadow-sm animate-in fade-in duration-300`}
                    >
                      <div className="flex items-center gap-1.5">
                        {event.icon}
                        <span className="text-[9px] font-black tracking-widest">
                          {event.type}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xs font-black leading-tight mb-1">
                          {event.title}
                        </h4>
                        {event.client && (
                          <p className="text-[10px] font-bold opacity-80">
                            {event.client}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 opacity-70">
                        <Clock size={10} />
                        <span className="text-[9px] font-bold ">
                          {event.time}
                        </span>
                      </div>
                      {event.mode && (
                        <div className="mt-1">
                          <span className="px-2 py-0.5 bg-white/40 rounded-lg text-[8px] font-black border border-white/20 ">
                            {event.mode}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 opacity-30">
                    <div className="w-8 h-8 rounded-full border-2 border-dashed border-slate-300 mb-2" />
                    <span className="text-[8px] font-black text-slate-500 tracking-widest">
                      No Events
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Branding */}
      <div className="mt-auto py-8 text-center text-[10px] text-slate-500 font-medium tracking-widest ">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default CalendarView;
