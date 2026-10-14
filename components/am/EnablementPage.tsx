
import React from 'react';
import { 
  ShieldAlert, 
  Lightbulb, 
  MessageSquareText, 
  Package, 
  BookOpen, 
  Zap, 
  ChevronRight,
  Search,
  BookMarked
} from 'lucide-react';

interface EnablementCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
  iconColorClass: string;
}

const EnablementCard: React.FC<EnablementCardProps> = ({ title, description, icon, colorClass, iconColorClass }) => (
  <button className="group relative bg-white border border-slate-200 p-6 rounded-[2rem] text-left transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10 flex flex-col h-full overflow-hidden min-h-[220px]">
    <div className={`p-3 rounded-xl ${colorClass} ${iconColorClass} w-fit mb-4 transition-transform group-hover:scale-110 duration-300`}>
      {/* Fix: Ensure the icon is a valid React element and cast to any to allow passing the 'size' prop to Lucide icons */}
      {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 24 }) : icon}
    </div>
    <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight uppercase">{title}</h3>
    <p className="text-xs text-slate-500 font-medium leading-relaxed flex-1">
      {description}
    </p>
    <div className="mt-4 flex items-center gap-2 text-[9px] font-black text-blue-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
      Access Library
      <ChevronRight size={12} />
    </div>
    
    {/* Subtle decorative background element */}
    <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full opacity-[0.03] ${colorClass} transition-transform group-hover:scale-150 duration-500`} />
  </button>
);

const EnablementPage: React.FC = () => {
  const sections = [
    {
      title: "AdEx Intelligence",
      description: "Access detailed AdEx data for clients and competitors. Compare industry benchmarks on advertising spends to strengthen your pitches.",
      icon: <ShieldAlert />,
      colorClass: "bg-rose-50",
      iconColorClass: "text-rose-600"
    },
    {
      title: "Cinema Insights",
      description: "Explore Qube's latest cinema insights and innovations. Find creative ways for brands to maximise impact through cinema advertising.",
      icon: <Lightbulb />,
      colorClass: "bg-amber-50",
      iconColorClass: "text-amber-600"
    },
    {
      title: "Communication",
      description: "Standardised templates for email drafts, high-impact proposal decks, and client messaging strategies that have proven success rates.",
      icon: <MessageSquareText />,
      colorClass: "bg-blue-50",
      iconColorClass: "text-blue-600"
    },
    {
      title: "Products",
      description: "Comprehensive product notes, latest rate cards, and detailed case studies across all of Qube's cinema advertising product offerings.",
      icon: <Package />,
      colorClass: "bg-emerald-50",
      iconColorClass: "text-emerald-600"
    },
    {
      title: "Playbooks",
      description: "Knowledge cards, success caselets, and peer-contributed best practices to guide your sales process from lead to campaign closure.",
      icon: <BookOpen />,
      colorClass: "bg-violet-50",
      iconColorClass: "text-violet-600"
    },
    {
      title: "SPARQ",
      description: "A repository of high-performing SPARQ outputs from past successful campaigns to use as compelling examples in your pitches.",
      icon: <Zap />,
      colorClass: "bg-indigo-50",
      iconColorClass: "text-indigo-600"
    }
  ];

  return (
    <div className="p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 min-h-screen">
      {/* Header Section */}
      <div className="flex justify-between items-end mb-8 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <BookMarked className="text-blue-600" size={24} />
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Enablement</h1>
          </div>
          <p className="text-sm text-slate-500 font-medium max-w-2xl">
            Access data, knowledge, and assets contributed by team members.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search library..." 
              className="pl-12 pr-6 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-72 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Grid Section - Natural flow */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {sections.map((section, idx) => (
          <div key={idx} className="h-full">
            <EnablementCard 
              title={section.title}
              description={section.description}
              icon={section.icon}
              colorClass={section.colorClass}
              iconColorClass={section.iconColorClass}
            />
          </div>
        ))}
      </div>

      {/* Stats/Footer Section - Part of the flow */}
      <div className="bg-blue-600 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-2xl shadow-blue-500/20 mb-8">
        <div className="mb-4 md:mb-0">
          <h4 className="text-xl font-black tracking-tight mb-1 uppercase">Team Contributions</h4>
          <p className="text-blue-100 text-xs font-medium">5 new assets added this week across all playbooks.</p>
        </div>
        <div className="flex gap-16 items-center">
          <div className="text-center">
            <p className="text-[9px] font-bold text-blue-200 uppercase tracking-widest mb-1">Total Assets</p>
            <p className="text-2xl font-black tracking-tight">132</p>
          </div>
          <button className="bg-white text-blue-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-colors shadow-lg">
            Upload Asset
          </button>
        </div>
      </div>

      <div className="text-center text-[10px] text-slate-400 font-medium tracking-widest uppercase pb-12">
        © 2024 Qube Cinema Network. All rights reserved.
      </div>
    </div>
  );
};

export default EnablementPage;
