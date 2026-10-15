import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import PlaceholderPage from './components/PlaceholderPage';
import { AppSection } from './types';
import { User, Briefcase, Users, Building2, ClipboardList, Settings2, Megaphone, Lock } from 'lucide-react';

// AM (Account Manager) role components — carried over unchanged from qcn-sales-crm---am-view
import AMAccountsPage from './components/am/AccountsPage';
import AMCampaignsPage from './components/campaigns/CampaignsPage';
import AMQuotationsPage from './components/am/QuotationsPage';
import AMPipelinePage from './components/am/PipelinePage';
import AMTasksActivityPage from './components/am/TasksActivityPage';
import AMMarketingEnablementPage from './components/am/MarketingEnablementPage';
import AMAnalyticsPerformancePage from './components/am/AnalyticsPerformancePage';

// RSM (Regional Sales Manager) role components — carried over unchanged from qcn-sales-crm---rm-view
import RSMTasksPage from './components/rsm/RSMTasksPage';
import RSMAccountsPage from './components/rsm/RSMAccountsPage';
import RSMPipelinePage from './components/rsm/RSMPipelinePage';
import RSMQuotationsCampaignsPage from './components/rsm/RSMQuotationsCampaignsPage';
import RSMMarketingPage from './components/rsm/RSMMarketingPage';
import RSMAnalyticsPage from './components/rsm/RSMAnalyticsPage';
import RSMActionCenter from './components/rsm/RSMActionCenter';
import RSMMyTeamPage from './components/rsm/RSMMyTeamPage';

export type UserRole = 'AM' | 'RSM';

// Full org role list for the profile picker. Only AM and RSM have built screens today;
// the rest are placeholders so the picker reflects the real 7-role structure — wire each
// one up to its own view as those screens get built.
interface RoleOption {
  role: UserRole | null;
  label: string;
  icon: React.ReactNode;
  accent: 'blue' | 'indigo';
}

const ROLE_OPTIONS: RoleOption[] = [
  { role: 'AM', label: 'Account Manager', icon: <User size={24} />, accent: 'blue' },
  { role: null, label: 'Team Lead', icon: <Users size={24} />, accent: 'blue' },
  { role: 'RSM', label: 'Region Head', icon: <Briefcase size={24} />, accent: 'indigo' },
  { role: null, label: 'National Sales Head', icon: <Building2 size={24} />, accent: 'indigo' },
  { role: null, label: 'Sales Coordinator', icon: <ClipboardList size={24} />, accent: 'blue' },
  { role: null, label: 'Tech-Ops', icon: <Settings2 size={24} />, accent: 'indigo' },
  { role: null, label: 'Marcom', icon: <Megaphone size={24} />, accent: 'blue' },
];

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.TasksActivity);
  const [isActionCenterOpen, setIsActionCenterOpen] = useState(false);

  // RSM-only in-app navigation state (account deep-linking from pipeline/action center)
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const handleSwitchUser = () => {
    setUserRole(null);
    setIsActionCenterOpen(false);
    setActiveSection(AppSection.TasksActivity);
    setSelectedAccountId(null);
  };

  const handleActionNavigation = (section: AppSection, targetId?: string) => {
    if (userRole === 'RSM' && (section === AppSection.Quotations || section === AppSection.Campaigns)) {
      setActiveSection(AppSection.QuotationsCampaigns);
    } else {
      setActiveSection(section);
    }

    if (section === AppSection.Accounts && targetId) {
      setSelectedAccountId(targetId);
    }

    setIsActionCenterOpen(false);
  };

  const handleNavigateToAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
    setActiveSection(AppSection.Accounts);
  };

  if (!userRole) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-[2.5rem] p-10 shadow-2xl text-center animate-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-4xl mx-auto mb-8 shadow-xl shadow-blue-500/20">
            Q
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2 uppercase">Welcome to Qube CRM</h1>
          <p className="text-slate-500 font-medium mb-10">Please select your profile to continue</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ROLE_OPTIONS.map((option) => {
              const isActive = option.role !== null;
              const hoverClasses = option.accent === 'indigo'
                ? 'hover:border-indigo-500 hover:bg-indigo-50'
                : 'hover:border-blue-500 hover:bg-blue-50';
              const iconClasses = option.accent === 'indigo' ? 'text-indigo-600' : 'text-blue-600';

              return (
                <button
                  key={option.label}
                  disabled={!isActive}
                  onClick={() => {
                    if (option.role) {
                      setUserRole(option.role);
                      setActiveSection(AppSection.TasksActivity);
                    }
                  }}
                  className={`group flex items-center gap-4 p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl transition-all text-left ${
                    isActive ? `${hoverClasses} cursor-pointer` : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className={`w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0 transition-transform ${iconClasses} ${isActive ? 'group-hover:scale-110' : ''}`}>
                    {option.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900 uppercase tracking-tight truncate">{option.label}</p>
                    {!isActive && (
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                        <Lock size={10} /> Coming soon
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-10 text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">
            Qube Cinema Network • Proprietary
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (userRole === 'AM') {
      switch (activeSection) {
        case AppSection.TasksActivity: return <AMTasksActivityPage />;
        case AppSection.Accounts: return <AMAccountsPage />;
        case AppSection.Pipeline: return <AMPipelinePage />;
        case AppSection.Quotations: return <AMQuotationsPage />;
        case AppSection.Campaigns: return <AMCampaignsPage />;
        case AppSection.MarketingEnablement: return <AMMarketingEnablementPage />;
        case AppSection.AnalyticsPerformance: return <AMAnalyticsPerformancePage />;
        default: return <PlaceholderPage title={activeSection} />;
      }
    } else {
      switch (activeSection) {
        case AppSection.TasksActivity: return <RSMTasksPage />;
        case AppSection.Accounts: return (
          <RSMAccountsPage
            initialAccountId={selectedAccountId}
            onClearSelection={() => setSelectedAccountId(null)}
          />
        );
        case AppSection.Pipeline: return <RSMPipelinePage onNavigateToAccount={handleNavigateToAccount} />;
        case AppSection.MyTeam: return <RSMMyTeamPage />;
        case AppSection.QuotationsCampaigns: return <RSMQuotationsCampaignsPage />;
        case AppSection.MarketingEnablement: return <RSMMarketingPage />;
        case AppSection.AnalyticsPerformance: return <RSMAnalyticsPage />;
        default: return <PlaceholderPage title={activeSection} />;
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        userRole={userRole}
        onSwitchUser={handleSwitchUser}
      />

      <main
        className="flex-1 min-h-screen flex flex-col overflow-x-hidden"
        style={{ marginLeft: 'var(--qcn-sidebar-width, 20rem)' }}
      >
        {userRole === 'RSM' && (
          <header className="sticky top-0 z-[50] bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Regional Dashboard</span>
            </div>
          </header>
        )}

        <div className="flex-1">
          {renderContent()}
        </div>
      </main>

      {userRole === 'RSM' && (
        <RSMActionCenter
          isOpen={isActionCenterOpen}
          onClose={() => setIsActionCenterOpen(false)}
          onNavigate={handleActionNavigation}
        />
      )}
    </div>
  );
};

export default App;
