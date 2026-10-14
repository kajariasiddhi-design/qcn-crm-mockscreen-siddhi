
import React, { useState } from 'react';
import {
  Film,
  MapPin,
  Calendar,
  TrendingUp,
  Mail,
  FileText,
  ChevronRight,
  Sparkles,
  Building2,
  Monitor,
  ShieldAlert,
  Lightbulb,
  MessageSquareText,
  Package,
  BookOpen,
  Zap,
  Search,
  Megaphone,
  X,
  CheckCircle2,
  ArrowRight,
  User,
  Users,
  Clapperboard,
  ThumbsUp
} from 'lucide-react';
import { UPCOMING_MOVIES, UpcomingMovie } from '../data/upcomingMovies';

// Only these movies get the full cinemaip.ai-style detail profile (director, cast &
// crew, social buzz) — everything else on the calendar shows basic list details only,
// per an explicit scope call to keep the deep-dive to the highest-value titles.
const FEATURED_MOVIE_IDS = ['mirzapur-the-movie', 'mandaadi'];

const OpportunityModal: React.FC<{
  movie: UpcomingMovie | null;
  onClose: () => void
}> = ({ movie, onClose }) => {
  if (!movie) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Opportunities: {movie.title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full text-slate-400"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-3 max-h-[50vh] overflow-y-auto">
          {movie.relevantClients.map((client, idx) => (
            <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
              <CheckCircle2 size={14} className="text-emerald-500 mt-0.5" />
              <div>
                <p className="text-xs font-black text-slate-900">{client.name}</p>
                <p className="text-[10px] text-slate-500 italic leading-relaxed">"{client.reason}"</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 bg-slate-50 flex justify-center">
          <button onClick={onClose} className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Generate Proposal</button>
        </div>
      </div>
    </div>
  );
};

const FeatureTile: React.FC<{
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  colorClass: string;
  iconColorClass: string;
  onClick?: () => void;
}> = ({ title, subtitle, icon, colorClass, iconColorClass, onClick }) => (
  <button
    onClick={onClick}
    className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-4 text-left hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all group"
  >
    <div className="flex items-center justify-between">
      <div className={`p-2.5 rounded-xl ${colorClass} ${iconColorClass} transition-transform group-hover:scale-110`}>
        {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 20 }) : icon}
      </div>
      <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
    </div>
    <div>
      <h3 className="text-sm font-black text-slate-900 tracking-tight">{title}</h3>
      {subtitle && (
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{subtitle}</p>
      )}
    </div>
  </button>
);

// Full-screen profile for a featured movie: film details, cast & crew, and social buzz
// pulled from cinemaip.ai, plus our own Relevant Clients panel layered on top as the CRM's
// value-add over the raw movie data.
const MovieDetailView: React.FC<{ movie: UpcomingMovie; onBack: () => void }> = ({ movie, onBack }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col flex-1">
      <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 hover:text-blue-600 uppercase tracking-widest transition-colors"
        >
          <ChevronRight size={14} className="rotate-180" /> Back
        </button>
        <div className="h-4 w-px bg-slate-200" />
        <div className="flex items-center gap-2">
          <Clapperboard className="text-blue-600" size={16} />
          <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">Movie Profile</h2>
        </div>
      </div>

      <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left / main column */}
        <div className="lg:col-span-2 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-1.5 py-0.5 border border-slate-300 rounded text-[9px] font-black text-slate-600">{movie.certification}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{movie.genres.join(' · ')}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{movie.title}</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
              Releases {movie.releaseDate} · {movie.languages.join(' · ')}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed mt-3">{movie.synopsis}</p>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-1.5"><FileText size={12} className="text-blue-600" /> Film Details</h3>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              {movie.director && <LabeledField label="Director" value={movie.director} />}
              {movie.producers && <LabeledField label="Producers" value={movie.producers} />}
              {movie.writtenBy && <LabeledField label="Written By" value={movie.writtenBy} />}
              {movie.music && <LabeledField label="Music" value={movie.music} />}
              <LabeledField label="Runtime" value={movie.runtime || 'N/A'} />
              <LabeledField label="Certification" value={`${movie.certification} (${movie.certificationNote})`} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Users size={12} className="text-blue-600" /> Cast & Crew</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {movie.cast.map((c, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-[10px] font-black text-slate-900 truncate">{c.name}</p>
                  <p className="text-[9px] text-slate-500 font-medium truncate">{c.character || 'Actor'}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4">
              {movie.crew.map((c, idx) => (
                <div key={idx} className="text-[10px]"><span className="font-black text-slate-900">{c.name}</span> <span className="text-slate-400 font-bold uppercase tracking-widest">— {c.role}</span></div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: our CRM value-add */}
        <div className="space-y-4">
          {movie.social && (
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><ThumbsUp size={11} className="text-blue-600" /> Audience Buzz</h3>
                <span className={`text-[9px] font-black ${movie.social.positivePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{movie.social.positivePct}% Positive</span>
              </div>
              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mb-3">Data as of {movie.social.asOf}</p>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-white rounded-xl border border-slate-100 p-2.5">
                  <p className="text-sm font-black text-slate-900">{movie.social.totalMentions}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Total Mentions</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-100 p-2.5">
                  <p className="text-sm font-black text-slate-900">{movie.social.totalEngagement}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Total Engagement</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-100 p-2.5">
                  <p className="text-sm font-black text-slate-900">{movie.social.uniqueAuthors}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Unique Authors</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-100 p-2.5">
                  <p className="text-sm font-black text-slate-900">{movie.social.avgEngagement}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Avg Engagement</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-bold text-slate-600">Positive sentiment</span>
                  <span className={`font-black ${movie.social.positivePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{movie.social.positivePct}%</span>
                </div>
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-bold text-slate-600">Neutral mentions</span>
                  <span className="font-black text-slate-500">{movie.social.neutralPct}%</span>
                </div>
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-bold text-slate-600">Negative sentiment</span>
                  <span className="font-black text-rose-600">{movie.social.negativePct}%</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50/50 rounded-2xl border border-blue-100 p-4">
            <h3 className="text-[9px] font-black text-blue-700 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Sparkles size={11} /> Relevant Clients</h3>
            <div className="space-y-2.5">
              {movie.relevantClients.map((client, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-900">{client.name}</p>
                  <p className="text-[9px] text-slate-500 italic leading-relaxed">"{client.reason}"</p>
                </div>
              ))}
            </div>
            <button className="w-full mt-3 py-2 bg-blue-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Generate Proposal</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const LabeledField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    <p className="text-[11px] font-bold text-slate-700">{value}</p>
  </div>
);

const MarketingEnablementPage: React.FC = () => {
  const [selectedMovieForModal, setSelectedMovieForModal] = useState<UpcomingMovie | null>(null);
  // 'hub' = the 7-tile landing view; 'movie-insights' = the release calendar taking the
  // full screen; 'movie-detail' = the full profile for a featured movie.
  const [activeView, setActiveView] = useState<'hub' | 'movie-insights' | 'movie-detail'>('hub');
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);

  const featureTiles = [
    {
      title: 'Movie Insights',
      subtitle: `${UPCOMING_MOVIES.length} Upcoming Releases`,
      icon: <Film />,
      colorClass: 'bg-sky-50',
      iconColorClass: 'text-sky-600',
      onClick: () => setActiveView('movie-insights'),
    },
    { title: "AdEx Intelligence", icon: <ShieldAlert />, colorClass: "bg-rose-50", iconColorClass: "text-rose-600" },
    { title: "Cinema Insights", icon: <Lightbulb />, colorClass: "bg-amber-50", iconColorClass: "text-amber-600" },
    { title: "Standardized Comms", icon: <MessageSquareText />, colorClass: "bg-blue-50", iconColorClass: "text-blue-600" },
    { title: "Product Catalog", icon: <Package />, colorClass: "bg-emerald-50", iconColorClass: "text-emerald-600" },
    { title: "Sales Playbooks", icon: <BookOpen />, colorClass: "bg-violet-50", iconColorClass: "text-violet-600" },
    { title: "SPARQ Examples", icon: <Zap />, colorClass: "bg-indigo-50", iconColorClass: "text-indigo-600" }
  ];

  const selectedMovie = selectedMovieId ? UPCOMING_MOVIES.find(m => m.id === selectedMovieId) || null : null;

  return (
    <div className="p-6 max-w-[1400px] mx-auto animate-in fade-in duration-300 min-h-screen flex flex-col gap-6">

      {/* Header */}
      <div className="flex justify-between items-end px-1">
        <div className="flex items-center gap-2">
          <Megaphone className="text-blue-600" size={20} />
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter">Market Intelligence</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Outreach & Enablement</p>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input type="text" placeholder="Search library..." className="pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-medium w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/10 shadow-sm transition-all" />
        </div>
      </div>

      {activeView === 'hub' ? (
        <>
          {/* 7 tiles: Movie Insights first, then the 6 enablement categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featureTiles.map((tile, idx) => (
              <FeatureTile key={idx} {...tile} />
            ))}
          </div>

          {/* Second Row: Theater Updates & Seasonality (Side by Side) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Theater Updates */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2">
                <Building2 className="text-blue-600" size={14} />
                <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Theater Updates</h2>
              </div>
              <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl flex items-center justify-between group hover:bg-emerald-50 transition-all">
                  <div className="flex gap-3 items-start">
                    <MapPin size={16} className="text-emerald-600 mt-0.5" />
                    <div className="min-w-0">
                      <h4 className="text-[10px] font-black text-slate-900 uppercase truncate">M2K Cinemas</h4>
                  <p className="text-[9px] text-slate-500 font-medium truncate">Sec 9, Rohini, Delhi</p>
                  <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest mt-1 block">Matches 03 Clients</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                 <button className="p-1.5 bg-white text-blue-600 rounded-lg shadow-sm border border-slate-100 hover:bg-blue-600 hover:text-white transition-all"><Mail size={12} /></button>
                 <button className="p-1.5 bg-white text-slate-400 rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50"><FileText size={12} /></button>
              </div>
            </div>
            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between group hover:bg-indigo-50 transition-all">
              <div className="flex gap-3 items-start">
                <Monitor size={16} className="text-indigo-600 mt-0.5" />
                <div className="min-w-0">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase truncate">Wave Cinemas</h4>
                  <p className="text-[9px] text-slate-500 font-medium truncate">Sec 18, Noida, NCR</p>
                  <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest mt-1 block">Matches 05 Clients</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                 <button className="p-1.5 bg-white text-blue-600 rounded-lg shadow-sm border border-slate-100 hover:bg-blue-600 hover:text-white transition-all"><Mail size={12} /></button>
                 <button className="p-1.5 bg-white text-slate-400 rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50"><FileText size={12} /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Seasonality */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2">
            <Calendar className="text-blue-600" size={14} />
            <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Seasonality Insights</h2>
          </div>
          <div className="p-3 flex items-center gap-3">
             <div className="flex-1 p-3 bg-amber-50/50 border border-amber-100 rounded-xl flex items-center justify-between hover:bg-amber-50 transition-all">
                <div className="flex items-start gap-3">
                   <TrendingUp size={16} className="text-amber-600 mt-0.5" />
                   <div>
                      <h4 className="text-[10px] font-black text-slate-900 uppercase">Fashion & Retail Peak</h4>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Upcoming peak period</p>
                      <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest mt-1 block">Matches 08 Clients</span>
                   </div>
                </div>
                <button className="p-2 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-100 hover:bg-blue-700 transition-all"><ChevronRight size={16} /></button>
             </div>
             <div className="w-1/3 bg-blue-600 rounded-xl p-3 text-white flex flex-col justify-center items-center shadow-lg shadow-blue-100 cursor-pointer hover:bg-blue-700 transition-all">
                <p className="text-[8px] font-black uppercase tracking-widest opacity-80 mb-1">New Assets</p>
                <p className="text-xl font-black">+05</p>
             </div>
          </div>
        </div>
      </div>
        </>
      ) : activeView === 'movie-detail' && selectedMovie ? (
        <MovieDetailView movie={selectedMovie} onBack={() => setActiveView('movie-insights')} />
      ) : (
        /* Movie Insights: the release calendar, full screen */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col flex-1">
          <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveView('hub')}
                className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 hover:text-blue-600 uppercase tracking-widest transition-colors"
              >
                <ChevronRight size={14} className="rotate-180" /> Back
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <Film className="text-blue-600" size={16} />
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">Movie Release Calendar</h2>
              </div>
            </div>
            <span className="text-[8px] font-black text-slate-400 uppercase">Sept 2026 Releases</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/20">
                  <th className="px-4 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Movie</th>
                  <th className="px-4 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Genres</th>
                  <th className="px-4 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Languages</th>
                  <th className="px-4 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Release Date</th>
                  <th className="px-4 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Potential</th>
                </tr>
              </thead>
              <tbody>
                {UPCOMING_MOVIES.map((movie) => {
                  const isFeatured = FEATURED_MOVIE_IDS.includes(movie.id);
                  return (
                    <tr key={movie.id} className="group hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1 rounded bg-slate-100 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all"><Film size={12} /></div>
                          {isFeatured ? (
                            <button
                              onClick={() => { setSelectedMovieId(movie.id); setActiveView('movie-detail'); }}
                              className="text-xs font-black text-slate-900 truncate hover:text-blue-600 hover:underline text-left"
                            >
                              {movie.title}
                            </button>
                          ) : (
                            <span className="text-xs font-black text-slate-900 truncate">{movie.title}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[10px] font-bold text-slate-500 truncate">{movie.genres.join(' · ')}</td>
                      <td className="px-4 py-3 text-[10px] font-bold text-slate-500 truncate">{movie.languages.join(' · ')}</td>
                      <td className="px-4 py-3 text-[10px] font-black text-blue-600 text-center whitespace-nowrap">{movie.releaseDate}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedMovieForModal(movie)}
                          className="px-2 py-1 bg-blue-50 text-blue-600 text-[9px] font-black rounded-lg border border-blue-100 hover:bg-blue-600 hover:text-white transition-all whitespace-nowrap"
                        >
                          {movie.relevantClients.length} Matches
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OpportunityModal
        movie={selectedMovieForModal}
        onClose={() => setSelectedMovieForModal(null)}
      />

      <div className="mt-auto py-4 text-center text-[8px] text-slate-300 font-black tracking-[0.4em] uppercase">
        © 2024 Qube Cinema Network • Proprietary CRM
      </div>
    </div>
  );
};

export default MarketingEnablementPage;
