
import React from 'react';
import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
  return (
    <div className="p-8 h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
        <Construction size={40} className="text-blue-600" />
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">{title}</h1>
      <p className="text-slate-500 max-w-md">
        We're currently building the {title} module. This section will feature advanced 
        CRM tools tailored for cinema advertising campaigns.
      </p>
    </div>
  );
};

export default PlaceholderPage;
