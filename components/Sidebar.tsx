import React, { useEffect, useRef, useState } from 'react';
import { AppSection } from '../types';
import {
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Users,
  GitBranch,
  UserPlus,
  FileStack,
  Mail,
  BarChart3,
  CheckCircle2,
  FileText,
  Megaphone,
} from 'lucide-react';
import { UserRole } from '../App';

interface SidebarProps {
  activeSection: AppSection;
  onSectionChange: (section: AppSection) => void;
  userRole: UserRole;
  onSwitchUser: () => void;
}

const DEFAULT_WIDTH = 320;
const MIN_WIDTH = 220;
const MAX_WIDTH = 440;
const STORAGE_KEY = 'qcn-sidebar-width';
const CSS_VAR = '--qcn-sidebar-width';

const clampWidth = (w: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, w));

const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
  userRole,
  onSwitchUser,
}) => {
  const isRSM = userRole === 'RSM';
  const [width, setWidth] = useState<number>(() => {
    const saved =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(STORAGE_KEY)
        : null;
    return saved ? clampWidth(Number(saved)) : DEFAULT_WIDTH;
  });
  const [isDragging, setIsDragging] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  // Publish the current width as a CSS variable so the main content's margin can track it
  // without needing this width lifted into App's own state.
  useEffect(() => {
    document.documentElement.style.setProperty(CSS_VAR, `${width}px`);
  }, [width]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      setWidth(clampWidth(e.clientX));
    };
    const handleMouseUp = () => {
      setIsDragging(false);
      setWidth((w) => {
        window.localStorage.setItem(STORAGE_KEY, String(w));
        return w;
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  const resetWidth = () => {
    setWidth(DEFAULT_WIDTH);
    window.localStorage.setItem(STORAGE_KEY, String(DEFAULT_WIDTH));
  };

  const RSM_NAV_ITEMS = [
    {
      id: AppSection.TasksActivity,
      label: 'Overview',
      icon: <LayoutDashboard size={20} />,
    },
    { id: AppSection.Accounts, label: 'Accounts', icon: <Users size={20} /> },
    {
      id: AppSection.Pipeline,
      label: 'Pipeline',
      icon: <GitBranch size={20} />,
    },
    { id: AppSection.MyTeam, label: 'My Team', icon: <UserPlus size={20} /> },
    {
      id: AppSection.QuotationsCampaigns,
      label: 'Quotations & Campaigns',
      icon: <FileStack size={20} />,
    },
    {
      id: AppSection.MarketingEnablement,
      label: 'Marketing & Enablement',
      icon: <Mail size={20} />,
    },
    {
      id: AppSection.AnalyticsPerformance,
      label: 'Analytics & Performance',
      icon: <BarChart3 size={20} />,
    },
  ];

  const AM_NAV_ITEMS = [
    {
      id: AppSection.TasksActivity,
      label: 'Tasks & Activity',
      icon: <CheckCircle2 size={20} />,
    },
    { id: AppSection.Accounts, label: 'Accounts', icon: <Users size={20} /> },
    {
      id: AppSection.Pipeline,
      label: 'Pipeline',
      icon: <GitBranch size={20} />,
    },
    {
      id: AppSection.Quotations,
      label: 'Quotations',
      icon: <FileText size={20} />,
    },
    {
      id: AppSection.Campaigns,
      label: 'Campaigns',
      icon: <Megaphone size={20} />,
    },
    {
      id: AppSection.MarketingEnablement,
      label: 'Marketing & Enablement',
      icon: <Mail size={20} />,
    },
    {
      id: AppSection.AnalyticsPerformance,
      label: 'Analytics & Performance',
      icon: <BarChart3 size={20} />,
    },
  ];

  const currentNavItems = isRSM ? RSM_NAV_ITEMS : AM_NAV_ITEMS;

  return (
    <aside
      ref={asideRef}
      style={{ width }}
      className="h-screen bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-50 shadow-sm"
    >
      <div className="p-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/10 shrink-0">
            Q
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 leading-none truncate">
              QUBE Sales
            </h1>
            <p className="text-[10px] text-slate-500 tracking-wider font-semibold truncate">
              Cinema Advertising
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 overflow-y-auto overflow-x-hidden">
        <div className="mb-4">
          <p className="px-3 text-[10px] font-bold text-slate-500 tracking-widest mb-4">
            Menu
          </p>
          <ul className="space-y-1">
            {currentNavItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onSectionChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-[13px] font-medium whitespace-nowrap overflow-hidden ${
                    activeSection === item.id
                      ? 'bg-blue-50 text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`shrink-0 ${activeSection === item.id ? 'text-blue-600' : 'text-slate-500'}`}
                  >
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="p-6 border-t border-slate-100 bg-slate-50/50">
        <button
          onClick={onSwitchUser}
          className="mb-4 flex items-center gap-2 px-3 py-1.5 text-[11px] font-black text-slate-500 tracking-widest hover:text-blue-600 hover:bg-white rounded-lg transition-all w-fit"
        >
          <LogOut size={12} />
          Switch User
        </button>
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center border shrink-0 ${isRSM ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-blue-50 border-blue-100 text-blue-600'}`}
          >
            <UserIcon size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {isRSM ? 'Anil Kumar' : 'Arjun Kapoor'}
            </p>
            <p className="text-[10px] text-slate-500 truncate font-black capitalize tracking-tight">
              {isRSM ? 'Regional Sales Manager' : 'Account Manager'}
            </p>
          </div>
        </div>
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={() => setIsDragging(true)}
        onDoubleClick={resetWidth}
        title="Drag to resize · double-click to reset"
        className={`absolute top-0 right-0 h-full w-1.5 cursor-col-resize group ${isDragging ? 'bg-blue-400' : 'hover:bg-blue-300'} transition-colors`}
      >
        <div
          className={`absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-1 h-10 rounded-full ${isDragging ? 'bg-blue-500' : 'bg-slate-300 group-hover:bg-blue-400'} transition-colors`}
        />
      </div>
    </aside>
  );
};

export default Sidebar;
