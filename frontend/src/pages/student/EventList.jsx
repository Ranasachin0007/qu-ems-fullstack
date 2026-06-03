import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { 
  Calendar as CalendarIcon, 
  Search,
  MapPin,
  Clock,
  Filter,
  ArrowRight,
  Terminal,
  Cpu,
  Compass
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import * as studentService from '../../services/studentService';
import { decodeEventMetadata } from '../../utils/integration';

const FALLBACK_IMAGES = {
  Technical: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
  Hackathon: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80",
  Workshop: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
  Cultural: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
  Business: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
  Event: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"
};

export default function EventList() {
  const location = useLocation();

  // State for events from backend
  const [allEvents, setAllEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await studentService.getAvailableEvents();
        setAllEvents(response.data);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // States for Search and Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Technical", "Workshop", "Cultural", "Business"];

  // Filter Logic
  const filteredEvents = allEvents.filter(event => {
    const metadata = decodeEventMetadata(event.description);
    const category = (event.category && event.category !== 'Event') ? event.category : (metadata.category || 'Technical');
    const matchesSearch = (event.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  // Helpers for formatting
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.');
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };

  // Helper for dynamic neon accents
  const getAccentStyles = (accent) => {
    const styles = {
      cyan: { text: "text-cyan-400", border: "border-cyan-500/30", bg: "bg-cyan-900/20", hover: "group-hover:border-cyan-500/60 group-hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]" },
      fuchsia: { text: "text-fuchsia-400", border: "border-fuchsia-500/30", bg: "bg-fuchsia-900/20", hover: "group-hover:border-fuchsia-500/60 group-hover:shadow-[0_0_15px_rgba(217,70,239,0.15)]" },
      emerald: { text: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-900/20", hover: "group-hover:border-emerald-500/60 group-hover:shadow-[0_0_15px_rgba(52,211,153,0.15)]" },
      blue: { text: "text-blue-400", border: "border-blue-500/30", bg: "bg-blue-900/20", hover: "group-hover:border-blue-500/60 group-hover:shadow-[0_0_15px_rgba(96,165,250,0.15)]" },
      orange: { text: "text-orange-400", border: "border-orange-500/30", bg: "bg-orange-900/20", hover: "group-hover:border-orange-500/60 group-hover:shadow-[0_0_15px_rgba(251,146,60,0.15)]" },
    };
    return styles[accent] || styles.cyan;
  };

  const user = JSON.parse(localStorage.getItem('user'));
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('') || 'UN';

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      {/* GLOBAL GRID PATTERN (Added to match Profile/Schedule) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      {/* ================= SIDEBAR ================= */}
      <Sidebar />
      
      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        
        {/* TOP HEADER */}
        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 relative z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.EVENTS // EXPLORE
            </h1>
            <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">Query active databanks for upcoming operations.</p>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/student/profile" className="flex items-center gap-3 cursor-pointer hover:bg-gray-800 p-1.5 rounded-sm border border-transparent hover:border-gray-700 transition-all group">
              <div className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 group-hover:border-cyan-400 transition-colors">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-gray-200 group-hover:text-cyan-400 transition-colors uppercase tracking-wider">{user?.full_name || 'Guest User'}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{user?.course || 'GENERAL CLEARANCE'}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* SCROLLABLE AREA */}
        <div className="flex-1 overflow-auto p-8 custom-scrollbar">
          {/* SEARCH & FILTERS SECTION */}
          <div className="bg-gray-900 p-4 border border-gray-800 rounded-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            
            {/* Search Bar (Terminal Style) */}
            <div className="relative w-full md:w-96 group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-cyan-400 font-bold">
                {'>'}
              </div>
              <input 
                type="text" 
                placeholder="EXECUTE_QUERY..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-10 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider placeholder-gray-600"
              />
              <Search className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600" />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar">
              <Filter className="w-4 h-4 text-cyan-400 mr-2 shrink-0" />
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-sm text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors border ${
                    selectedCategory === category 
                    ? "bg-cyan-900/30 text-cyan-400 border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)]" 
                    : "bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-600 hover:text-gray-300"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* EVENTS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full py-20 flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-500 animate-pulse">Synchronizing_Databanks...</p>
              </div>
            ) : filteredEvents.length > 0 ? (
              filteredEvents.map(event => {
                const metadata = decodeEventMetadata(event.description);
                const resolvedCategory = (event.category && event.category !== 'Event') ? event.category : (metadata.category || 'Technical');
                const eventUI = {
                  ...event,
                  accent: event.accent || metadata.accent || 'cyan',
                  seats: event.seats || metadata.capacity || 100,
                  type: event.type || metadata.type || 'Free',
                  category: resolvedCategory,
                  venue: event.location,
                  image: event.image || metadata.image || FALLBACK_IMAGES[resolvedCategory] || FALLBACK_IMAGES.Event
                };
                const style = getAccentStyles(eventUI.accent);
                
                return (
                  <div key={eventUI.id} className={`bg-gray-900 rounded-sm border border-gray-800 overflow-hidden transition-all group cursor-pointer ${style.hover} flex flex-col`}>
                    
                    {/* 👇 Event Image/Banner Area 👇 */}
                    <div className={`h-40 ${style.bg} border-b border-gray-800 relative p-4 flex flex-col justify-between overflow-hidden group/img`}>
                      
                      {/* Image Layer */}
                      {eventUI.image && (
                        <>
                          <div className={`absolute inset-0 ${style.bg} mix-blend-overlay z-0 group-hover/img:opacity-0 transition-opacity duration-500`}></div>
                          <img src={eventUI.image} alt={eventUI.title} className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover/img:opacity-100 group-hover/img:scale-105 transition-all duration-500 z-0" />
                        </>
                      )}

                      {/* Background Grid Pattern for texture */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:10px_10px] z-0 pointer-events-none"></div>
                      
                      <div className="relative z-10 flex justify-between items-start">
                        <span className={`bg-gray-950/90 backdrop-blur-md border ${style.border} ${style.text} text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm shadow-md`}>
                          {eventUI.category}
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm border backdrop-blur-md shadow-md ${eventUI.type === 'Free' ? 'bg-emerald-950/90 text-emerald-400 border-emerald-500/50' : 'bg-orange-950/90 text-orange-400 border-orange-500/50'}`}>
                          {eventUI.type}
                        </span>
                      </div>
                      
                      {/* Decorative Tech Icon (Hidden if there is a cover image to keep it clean) */}
                      {!eventUI.image && <Cpu className={`absolute -bottom-4 -right-4 w-24 h-24 ${style.text} opacity-10 group-hover:scale-110 transition-transform duration-500 z-0`} />}
                    </div>

                    {/* Event Details */}
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest mb-4 group-hover:text-white transition-colors">
                        {eventUI.title}
                      </h3>
                      
                      <div className="space-y-3 mb-6 flex-1">
                        <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500 gap-3">
                          <CalendarIcon className={`w-4 h-4 ${style.text}`} />
                          <span className="text-gray-300">{formatDate(eventUI.date)}</span>
                        </div>
                        <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500 gap-3">
                          <Clock className={`w-4 h-4 ${style.text}`} />
                          <span className="text-gray-300">{formatTime(eventUI.date)}</span>
                        </div>
                        <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500 gap-3">
                          <MapPin className={`w-4 h-4 ${style.text}`} />
                          <span className="text-gray-300 truncate">{eventUI.venue}</span>
                        </div>
                      </div>

                      {/* Footer / Action */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-800 shrink-0">
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold flex flex-col">
                          <span>CAPACITY_REMAINING:</span>
                          <span className="text-gray-300 mt-1">{eventUI.seats} UNITS</span>
                        </div>
                        <Link 
                          to={`/student/events/${eventUI.id}`}
                          className={`flex items-center gap-2 px-3 py-1.5 bg-gray-950 border ${style.border} ${style.text} text-[10px] font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors rounded-sm`}
                        >
                          INITIALIZE
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>

                  </div>
                )
              })
            ) : (
              /* Empty State (If search yields no results) */
              <div className="col-span-full py-16 flex flex-col items-center justify-center text-gray-600 border border-dashed border-gray-800 rounded-sm bg-gray-900/50">
                <Compass className="w-12 h-12 mb-4 text-gray-700" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-1">NO_DATABANKS_FOUND</h3>
                <p className="text-xs uppercase tracking-wider">Adjust query parameters or category filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Basic Custom Scrollbar Styles for the specific dark theme */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; } /* gray-950 */
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; } /* gray-800 */
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; } /* gray-700 */
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}