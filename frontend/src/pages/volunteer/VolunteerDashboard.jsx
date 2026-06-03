import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar, User, LogOut, 
  ListTodo, ClipboardCheck, Clock, BarChart3, Users, 
  PlusCircle, Star, ChevronRight, FileText, Terminal, Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import { decodeEventMetadata } from '../../utils/integration';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function VolunteerDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState([]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'VL';
  const name = user?.full_name || 'Volunteer Node';
  const firstName = name.split(' ')[0];

  useEffect(() => {
    setIsLoaded(true);
    const loadEvents = async () => {
      try {
        const res = await eventService.getEvents();
        setEvents((res.data || []).filter((event) => String(event.status || '').toUpperCase() !== 'UNVERIFIED'));
      } catch (err) {
        console.error('Failed to load volunteer events:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, []);

  const syncEvents = events.slice(0, 5).map((event, index) => {
    const metadata = decodeEventMetadata(event.description);
    const capacity = Number(metadata.capacity || 1);
    const registered = Number(metadata.registered || 0);
    return {
      id: event.id,
      name: event.title,
      date: new Date(event.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' }),
      time: new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      percent: capacity > 0 ? Math.round((registered / capacity) * 100) : 0,
      students: `${registered}/${capacity}`,
      color: index % 4 === 0 ? 'bg-cyan-500' : index % 4 === 1 ? 'bg-fuchsia-500' : index % 4 === 2 ? 'bg-blue-500' : 'bg-emerald-500',
      status: event.isPastEvent ? 'ENDED' : (String(event.status || '').toUpperCase() === 'VERIFIED' ? 'ACTIVE_DUTY' : 'PENDING'),
    };
  });

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col hidden md:flex shrink-0 z-20 relative">
        <div className="h-20 flex items-center px-8 border-b border-gray-800 bg-gray-900 shrink-0">
          <Link to="/volunteer/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-cyan-500/50 bg-cyan-900/20 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)] group-hover:bg-cyan-400 group-hover:text-gray-950 transition-all duration-300 rounded-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-black uppercase tracking-[0.2em] text-gray-200">
              QU-EMS<span className="text-cyan-400 animate-pulse">_</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-4 px-4"></div>
          
          <Link to="/volunteer/dashboard" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all group">
            <LayoutDashboard className="w-4 h-4 text-cyan-400" /> Dashboard
          </Link>
          <Link to="/volunteer/manage-events" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all">
            <PlusCircle className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Manage Events
          </Link>
          <Link to="/volunteer/attendance" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <ClipboardCheck className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Mark Attendance
          </Link>
          <Link to="/volunteer/schedule" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <Calendar className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> MY Schedule
          </Link>
          <Link to="/volunteer/reports" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <FileText className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Reports
          </Link>
          <Link to="/volunteer/profile" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <User className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Profile
          </Link>
          <Link to="/student/dashboard" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-emerald-500 border border-emerald-500/20 bg-emerald-900/10 hover:border-emerald-500/50 hover:bg-emerald-900/30 transition-all group mt-4">
            <User className="w-4 h-4 text-emerald-400 group-hover:text-emerald-300" /> Student View
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <Link to="/" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-fuchsia-500/50 hover:text-fuchsia-400 hover:bg-fuchsia-900/10 transition-all group">
            <LogOut className="w-4 h-4 text-gray-600 group-hover:text-fuchsia-400" /> SYS.LOGOUT
          </Link>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        {/* TOP HEADER */}
        <header className="h-20 bg-gray-900 flex items-center justify-between px-8 shrink-0 border-b border-gray-800 relative z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.VOLUNTEER // DASHBOARD
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Hello {firstName}, tracking your synchronized events.</p>
          </div>
          
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{name}</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <Link to="/volunteer/profile" className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.1)]">
              {initials}
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className={`max-w-7xl mx-auto space-y-8 transition-all duration-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

            {/* STATS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'EVENTS_CREATED', val: `${events.length}`, icon: PlusCircle, bg: 'bg-cyan-900/20', border: 'border-cyan-500/50', txt: 'text-cyan-400' },
                { label: 'PARTICIPANTS', val: `${syncEvents.reduce((sum, event) => sum + Number(event.students.split('/')[0] || 0), 0)}`, icon: Users, bg: 'bg-fuchsia-900/20', border: 'border-fuchsia-500/50', txt: 'text-fuchsia-400' },
                { label: 'ATTENDANCE_RATE', val: syncEvents.length ? `${Math.round(syncEvents.reduce((sum, event) => sum + event.percent, 0) / syncEvents.length)}%` : '0%', icon: ClipboardCheck, bg: 'bg-blue-900/20', border: 'border-blue-500/50', txt: 'text-blue-400' },
                { label: 'ACTIVE_EVENTS', val: `${syncEvents.filter((event) => event.status === 'ACTIVE_DUTY').length}`, icon: Star, bg: 'bg-emerald-900/20', border: 'border-emerald-500/50', txt: 'text-emerald-400' },
              ].map((stat, i) => (
                <div key={i} className="bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-gray-700 transition-colors relative group overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <div className="absolute top-0 right-0 p-1.5 text-[8px] text-gray-700 font-bold uppercase tracking-widest">NODE_{i+1}</div>
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`w-12 h-12 rounded-sm border flex items-center justify-center ${stat.bg} ${stat.border} ${stat.txt} group-hover:scale-110 transition-transform`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1">{stat.label}</p>
                      <h3 className="text-2xl font-black text-gray-200 tracking-wider">{stat.val}</h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* GRAPH & SCHEDULE ROW */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* GRAPH */}
              <div className="lg:col-span-2 bg-gray-900 rounded-sm border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] p-6 relative">
                <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">PORT_8080</div>
                
                <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
                  <h2 className="text-sm font-bold text-gray-200 uppercase tracking-widest flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-500" /> PARTICIPATION_ANALYSIS (%)
                  </h2>
                  <Link 
                    to="/volunteer/reports" 
                    state={{ activeTab: 'participation' }} 
                    className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest hover:text-cyan-300 flex items-center gap-1 border border-cyan-500/30 bg-cyan-900/20 px-3 py-1.5 rounded-sm hover:shadow-[0_0_10px_rgba(34,211,238,0.2)] transition-all"
                  >
                    VIEW_FULL_LOG <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="h-64 flex items-end justify-between gap-2 px-2 sm:px-8 pt-4">
                  {syncEvents.map((event) => (
                    <div key={event.id} className="flex flex-col items-center flex-1 group relative">
                      <div className="absolute -top-10 bg-gray-950 border border-gray-700 text-gray-300 text-[9px] font-bold px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 uppercase tracking-widest">
                        {event.students} SCANNED
                      </div>
                      <span className="text-[10px] font-bold text-gray-500 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{event.percent}%</span>
                      <div className="w-full max-w-[40px] bg-gray-950 border border-gray-800 h-48 rounded-t-sm relative overflow-hidden">
                        <div 
                          className={`absolute bottom-0 w-full ${event.color} shadow-[0_0_10px_currentColor] transition-all duration-1000 ease-out`} 
                          style={{ height: isLoaded ? `${event.percent}%` : '0%' }}
                        ></div>
                      </div>
                      <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-4 text-center truncate w-full">{event.name.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* MINI SCHEDULE - LINKED TO ACTUAL SCHEDULE */}
              <div className="bg-gray-900 rounded-sm border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] p-6 relative flex flex-col">
                <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">PORT_443</div>
                
                <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2 mb-6 border-b border-gray-800 pb-4 uppercase tracking-widest">
                  <Calendar className="w-4 h-4 text-fuchsia-500" /> DUTY_TIMELINE
                </h2>
                
                {/* Timeline Items - Converted to Clickable Links with State */}
                <div className="flex-1 space-y-4">
                  {syncEvents.slice(0, 3).map((event) => {
                    // Extracting the date number from "14 Apr", "18 May", etc.
                    const dateNum = parseInt(event.date.split(' ')[0], 10);
                    
                    return (
                      <Link 
                        to="/volunteer/schedule" 
                        state={{ selectedDate: dateNum }} // Passing the selected date to the schedule page
                        key={event.id} 
                        className="flex gap-4 group cursor-pointer border border-gray-800 p-3 rounded-sm hover:border-fuchsia-500/50 hover:bg-fuchsia-900/10 transition-all"
                      >
                        <div className={`w-12 h-14 rounded-sm flex flex-col items-center justify-center shrink-0 border transition-colors ${event.status === 'ACTIVE_DUTY' ? 'bg-cyan-900/20 border-cyan-500/50 text-cyan-400' : event.status === 'ENDED' ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-gray-950 border-gray-800 text-gray-500 group-hover:border-fuchsia-500/30 group-hover:text-fuchsia-400'}`}>
                          <span className="text-[8px] font-bold uppercase tracking-widest">{event.date.split(' ')[1]}</span>
                          <span className="text-lg font-black leading-none">{event.date.split(' ')[0]}</span>
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                          <h4 className="font-bold text-xs uppercase tracking-widest text-gray-300 group-hover:text-white transition-colors">{event.name}</h4>
                          <div className="flex justify-between items-center mt-3">
                            <span className="text-[10px] text-gray-500 font-mono">{event.time}</span>
                            {event.status === 'ACTIVE_DUTY' && <span className="inline-block mt-2 text-[8px] font-bold uppercase tracking-widest bg-cyan-900/30 border border-cyan-500/50 text-cyan-400 px-2 py-0.5 rounded-sm w-fit shadow-[0_0_5px_rgba(34,211,238,0.2)]">ACTIVE_DUTY</span>}
                            {event.status === 'ENDED' && <span className="inline-block mt-2 text-[8px] font-bold uppercase tracking-widest bg-red-900/30 border border-red-500/50 text-red-400 px-2 py-0.5 rounded-sm w-fit shadow-[0_0_5px_rgba(239,68,68,0.2)]">ENDED</span>}
                          </div>
                        </div>
                        <div className="flex items-center">
                           <ChevronRight className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100 group-hover:text-fuchsia-400 transition-all transform group-hover:translate-x-1" />
                        </div>
                      </Link>
                    )
                  })}
                </div>
                
                <Link to="/volunteer/schedule" className="block text-center w-full mt-6 py-3 border border-gray-800 text-gray-400 text-[10px] font-bold uppercase tracking-widest hover:border-cyan-500/50 hover:text-cyan-400 hover:bg-cyan-900/10 rounded-sm transition-colors">
                  [ VIEW_FULL_ROSTER ]
                </Link>
              </div>

            </div>

            {/* CURRENT TASKS */}
            <div className="bg-gray-900 rounded-sm border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] p-6 relative">
              <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2 uppercase tracking-widest">
                  <ListTodo className="w-4 h-4 text-emerald-500" /> ACTIVE_TASKS // TECH_FEST_2026
                </h2>
                <Link 
                  to="/volunteer/manage-events" 
                  state={{ activeTab: 'tasks' }} 
                  className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest hover:text-emerald-300 flex items-center gap-1 border border-emerald-500/30 bg-emerald-900/20 px-3 py-1.5 rounded-sm hover:shadow-[0_0_10px_rgba(52,211,153,0.2)] transition-all"
                >
                  VIEW_ALL_TASKS <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-sm border border-gray-800 bg-gray-950 flex justify-between items-center hover:border-cyan-500/30 transition-colors group border-l-2 hover:border-l-cyan-500">
                   <div>
                     <p className="text-xs font-bold text-gray-300 uppercase tracking-widest group-hover:text-white transition-colors">Registration Desk Setup</p>
                     <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest mt-1">Hall A • 09:00 AM</p>
                   </div>
                   <span className="bg-cyan-900/20 border border-cyan-500/50 text-cyan-400 px-2 py-1 rounded-sm text-[8px] font-bold uppercase tracking-widest shadow-[0_0_5px_rgba(34,211,238,0.2)]">IN_PROGRESS</span>
                </div>
                <div className="p-4 rounded-sm border border-gray-800 bg-gray-950 flex justify-between items-center hover:border-gray-600 transition-colors group">
                   <div>
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover:text-gray-200 transition-colors">Marking Initial Attendance</p>
                     <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest mt-1">Entrance • 10:30 AM</p>
                   </div>
                   <span className="bg-gray-800 border border-gray-700 text-gray-500 px-2 py-1 rounded-sm text-[8px] font-bold uppercase tracking-widest">PENDING</span>
                </div>
              </div>
            </div>

          </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
      `}} />
    </div>
  );
}
