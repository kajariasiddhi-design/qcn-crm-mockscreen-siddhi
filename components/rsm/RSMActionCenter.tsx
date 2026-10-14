
import React from 'react';
import { 
  X, CheckCircle2, AlertTriangle, FileText, UserPlus, Clock, ChevronRight, BellRing, ShieldAlert
} from 'lucide-react';
import { AppSection } from '../../types';

interface Notification {
  id: string;
  category: 'Approval' | 'Review' | 'Intervention' | 'Hygiene';
  title: string;
  subtitle: string;
  timeAgo: string;
  targetSection: AppSection;
  targetId?: string;
  priority: 'High' | 'Medium';
}

const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    category: 'Approval',
    title: 'Samsung India - Q4 Promo',
    subtitle: 'Arjun K. submitted a V3 proposal with 4% discount exception.',
    timeAgo: '12m ago',
    targetSection: AppSection.Quotations,
    targetId: '3',
    priority: 'High'
  },
  {
    id: 'n2',
    category: 'Intervention',
    title: 'Maruti Suzuki - Delivery Risk',
    subtitle: 'Playout under-delivery flagged in North 1 multiplexes (>15% deviation).',
    timeAgo: '45m ago',
    targetSection: AppSection.Campaigns,
    targetId: 'CMP-9102',
    priority: 'High'
  },
  {
    id: 'n3',
    category: 'Review',
    title: 'DSR: Arjun Kapoor',
    subtitle: 'Daily Sales Report submitted with 2 escalation requests.',
    timeAgo: '1h ago',
    targetSection: AppSection.TasksActivity,
    priority: 'Medium'
  },
  {
    id: 'n4',
    category: 'Hygiene',
    title: 'HUL - Lead Validation',
    subtitle: 'New lead added by Rahul K. requires regional category verification.',
    timeAgo: '2h ago',
    targetSection: AppSection.Accounts,
    targetId: '1',
    priority: 'Medium'
  },
  {
    id: 'n5',
    category: 'Approval',
    title: 'New Account: Jindal Steel',
    subtitle: 'Rahul K. requesting addition of a High-LTV dormant prospect.',
    timeAgo: '3h ago',
    targetSection: AppSection.Accounts,
    targetId: '4',
    priority: 'Medium'
  }
];

interface RSMActionCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: AppSection, id?: string) => void;
}

const RSMActionCenter: React.FC<RSMActionCenterProps> = ({ isOpen, onClose, onNavigate }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex justify-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BellRing size={18} className="text-indigo-600" />
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Decision Inbox</h2>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Regional Command Center</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Section: High Priority Approvals & Interventions */}
          <div>
            <h3 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldAlert size={14} /> Critical Attention
            </h3>
            <div className="space-y-3">
              {NOTIFICATIONS.filter(n => n.priority === 'High').map(n => (
                <NotificationItem key={n.id} notification={n} onClick={() => onNavigate(n.targetSection, n.targetId)} />
              ))}
            </div>
          </div>

          {/* Section: Standard Reviews & Hygiene */}
          <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Clock size={14} /> Workflow Queue
            </h3>
            <div className="space-y-3">
              {NOTIFICATIONS.filter(n => n.priority === 'Medium').map(n => (
                <NotificationItem key={n.id} notification={n} onClick={() => onNavigate(n.targetSection, n.targetId)} />
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            All items resolved automatically upon RSM action within respective modules.
          </p>
        </div>
      </div>
    </div>
  );
};

const NotificationItem: React.FC<{ notification: Notification; onClick: () => void }> = ({ notification, onClick }) => {
  const getIcon = () => {
    switch (notification.category) {
      case 'Approval': return <CheckCircle2 size={18} className="text-emerald-500" />;
      case 'Intervention': return <AlertTriangle size={18} className="text-rose-500" />;
      case 'Review': return <FileText size={18} className="text-indigo-500" />;
      case 'Hygiene': return <UserPlus size={18} className="text-blue-500" />;
    }
  };

  return (
    <button 
      onClick={onClick}
      className="w-full group text-left p-5 bg-white border border-slate-100 rounded-3xl hover:border-indigo-500 hover:shadow-md transition-all flex gap-4 items-start"
    >
      <div className="shrink-0 mt-1">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{notification.category}</span>
          <span className="text-[9px] font-bold text-slate-300">{notification.timeAgo}</span>
        </div>
        <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight leading-none mb-1 group-hover:text-indigo-600 transition-colors">
          {notification.title}
        </h4>
        <p className="text-[11px] text-slate-500 font-medium leading-snug line-clamp-2">
          {notification.subtitle}
        </p>
      </div>
      <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight size={16} className="text-indigo-500" />
      </div>
    </button>
  );
};

export default RSMActionCenter;
