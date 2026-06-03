import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { 
  Calendar, 
  ExternalLink,
  Compass,
  Terminal,
  CalendarDays,
  Activity,
  Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as studentService from '../../services/studentService';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function StudentDashboard() {
  const [tickets, setTickets] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const user = JSON.parse(localStorage.getItem('user'));
  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        // Fetch My Tickets and Available Events in parallel
        const [ticketsRes, eventsRes] = await Promise.all([
          studentService.getMyTickets(user.id),
          studentService.getAvailableEvents()
        ]);
        
        setTickets(ticketsRes.data);

        // Filter out events already registered
        const regIds = new Set(ticketsRes.data.map(t => t.id));
        const filteredEvents = eventsRes.data.filter(e => !regIds.has(e.id)).slice(0, 2);
        setUpcomingEvents(filteredEvents);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user?.id]);

  const stats = [
    { label: "Attended", val: "0/0", color: "cyan", sub: "Optimal" }, // Future: integrate with attendance table
    { label: "Active", val: tickets.filter(t => new Date(t.date) > today).length, color: "fuchsia", sub: "In Queue" },
    { label: "Verified", val: tickets.length, color: "emerald", sub: "Tickets" },
    { label: "Credits", val: `${tickets.length * 2}`, color: "blue", sub: "Est. XP" }
  ];

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden">
      
      <Sidebar />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanlines"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 relative z-10">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.USER: {user?.full_name?.split(' ')[0] || 'GUEST'}
            </h1>
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-[0.3em] font-bold">{dateString}</p>
          </div>

          <div className="flex items-center gap-6">
            <Link 
              to="/student/profile" 
              className="flex items-center gap-3 cursor-pointer hover:bg-gray-800 p-1.5 rounded-sm border border-gray-800 transition-all group"
            >
              <div className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 group-hover:border-cyan-400 transition-colors">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-gray-200 group-hover:text-cyan-400 transition-colors uppercase tracking-wider">{user?.full_name || 'User Name'}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{user?.course || 'GENERAL CLEARANCE'}</p>
              </div>
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
            <div className="max-w-6xl mx-auto space-y-8">
              
              {/* GRID 1: Progress Metrics */}
              <section>
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-800 pb-2 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" /> System_Metrics_
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {stats.map((stat, i) => (
                    <div key={i} className={`bg-gray-900 p-5 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center hover:border-${stat.color}-500/50 transition-all group`}>
                      <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-3">{stat.label}</p>
                      <div className={`w-16 h-16 rounded-sm border border-gray-800 flex items-center justify-center mb-2 bg-gray-950 group-hover:border-${stat.color}-400 transition-colors`}>
                        <span className="font-bold text-white text-lg">{stat.val}</span>
                      </div>
                      <p className={`text-[9px] text-${stat.color}-400 uppercase tracking-widest font-bold`}>{stat.sub}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* GRID 2: Incoming Transmissions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-fuchsia-400" /> Incoming_Transmissions_
                    </h2>
                    <Link to="/student/events" className="text-[10px] text-cyan-400 uppercase tracking-widest hover:text-cyan-300 font-bold">View_All</Link>
                  </div>
                  <div className="grid gap-4">
                    {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                      <Link key={event.id} to={`/student/events/${event.id}`} className="flex items-center gap-4 p-4 bg-gray-900 border border-gray-800 rounded-sm hover:border-cyan-500/50 transition-all group relative overflow-hidden">
                        <div className={`p-3 bg-gray-950 border border-cyan-500/30 text-cyan-500 rounded-sm shrink-0`}>
                          <CalendarDays className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider group-hover:text-cyan-400 transition-colors">{event.title}</h3>
                          <p className="text-[10px] text-gray-500 font-mono mt-1">{new Date(event.date).toLocaleDateString('en-GB')} • {new Date(event.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-cyan-400 transition-colors" />
                      </Link>
                    )) : (
                      <div className="p-8 text-center border border-dashed border-gray-800 text-gray-600 uppercase tracking-widest text-[10px]">
                        No new transmissions detected.
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Schedule */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Schedule_</h2>
                  </div>
                  <div className="bg-gray-900 border border-gray-800 rounded-sm divide-y divide-gray-800">
                    {tickets.slice(0, 2).map((item, i) => (
                      <Link key={i} to="/student/tickets" className="block p-5 relative overflow-hidden group hover:bg-gray-800 transition-colors">
                        <div className={`absolute left-0 top-0 bottom-0 w-1 bg-cyan-500`}></div>
                        <div className="flex justify-between items-center relative z-10">
                          <span className={`text-2xl font-black text-cyan-500`}>{new Date(item.date).getDate()}</span>
                          <div className="text-right">
                            <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">{item.title.substring(0, 15)}...</p>
                            <p className="text-[10px] text-gray-500 mt-1 font-bold uppercase">{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                    {tickets.length === 0 && (
                      <div className="p-10 text-center text-[10px] text-gray-600 uppercase tracking-widest">Clear_Sky</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Active Protocol Vault */}
              <section>
                <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-2">
                  <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Active_Protocol_Vault</h2>
                  <Link to="/student/tickets" state={{ activeTab: 'active', tab: 'active' }} className="text-[10px] text-cyan-400 uppercase tracking-widest hover:text-cyan-300 font-bold">View_Wallet</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {tickets.slice(0, 3).map((item) => (
                    <Link 
                      key={item.id} 
                      to="/student/tickets" 
                      state={{ activeTab: 'registered', tab: 'registered', eventId: item.id }}
                      className={`block bg-gray-900 p-5 rounded-sm border border-gray-800 transition-all cursor-pointer group hover:border-cyan-500/50 relative overflow-hidden`}
                    >
                      <div className={`h-24 rounded-sm border border-cyan-500/30 bg-cyan-900/20 flex items-center justify-center text-gray-600 mb-4 group-hover:bg-gray-950 transition-all`}>
                          <Compass className={`w-10 h-10 group-hover:text-cyan-400 transition-colors`} />
                      </div>
                      <h3 className="font-bold text-gray-200 text-xs uppercase tracking-wider group-hover:text-white h-10">{item.title}</h3>
                      
                      <div className="mt-4">
                        <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-widest mb-2 font-bold">
                          <span>Status</span>
                          <span className={item.isPastEvent ? "text-gray-500" : "text-cyan-400"}>
                            {item.isPastEvent ? 'ENDED' : 'ACTIVE'}
                          </span>
                        </div>
                        <div className="w-full bg-gray-950 border border-gray-800 h-1.5 rounded-none">
                          <div className={`bg-cyan-400 h-full shadow-[0_0_8px_rgba(0,0,0,0.5)]`} style={{ width: `100%` }}></div>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {tickets.length === 0 && (
                     <div className="col-span-3 py-16 text-center border border-dashed border-gray-800 text-gray-600 uppercase tracking-widest text-xs">
                      Vault is currently empty.
                    </div>
                  )}
                </div>
              </section>

            </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .scanlines::before {
          content: " "; display: block; position: absolute;
          top: 0; left: 0; bottom: 0; right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%), 
                      linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
          z-index: 50; background-size: 100% 2px, 3px 100%; pointer-events: none;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
      `}} />
    </div>
  );
}