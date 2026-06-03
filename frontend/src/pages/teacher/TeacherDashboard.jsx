import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, Calendar, Users, LogOut, CalendarDays, User,
  Menu, X, TrendingUp, DollarSign, Clock, UserCheck, ArrowRight, Activity, Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import * as teacherService from '../../services/teacherService';
import { decodeEventMetadata } from '../../utils/integration';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function TeacherDashboard() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [upcomingDuties, setUpcomingDuties] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'TC';
  const name = user?.full_name || 'Faculty Node';

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        const [eventsRes, approvalsRes] = await Promise.all([
          eventService.getEvents(),
          teacherService.getPendingApprovals(),
        ]);

        const duties = (eventsRes.data || [])
          .filter((event) => String(event.status || '').toUpperCase() !== 'UNVERIFIED')
          .slice(0, 3)
          .map((event, index) => {
            const metadata = decodeEventMetadata(event.description);
            return {
              id: event.id || index,
              time: new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              title: event.title,
              role: metadata.type || (event.isPastEvent ? 'Ended' : (String(event.status || '').toUpperCase() === 'PENDING' ? 'Pending Review' : 'Faculty Support')),
              color: index === 0 ? 'cyan' : index === 1 ? 'fuchsia' : 'emerald',
            };
          });

        setUpcomingDuties(duties);
        setPendingApprovals(approvalsRes.data || []);
      } catch (err) {
        console.error('Failed to load teacher dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden">
      
      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-gray-900/80 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-800 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-gray-800">
          <div className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] shadow-[0_0_10px_#00d4ff40] rounded-sm transition-all duration-300 group-hover:bg-[#00d4ff] group-hover:text-gray-900">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-black text-gray-200 tracking-[0.2em] uppercase">
              QU-<span className="text-[#00d4ff] drop-shadow-[0_0_5px_#00d4ff]">EMS_</span>
            </span>
          </div>
          <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}><X className="w-6 h-6" /></button>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold"><LayoutDashboard className="w-5 h-5" /> Dashboard</Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><Calendar className="w-5 h-5" /> Manage Events</Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><UserCheck className="w-5 h-5" /> Attendance</Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><Users className="w-5 h-5" /> Approvals & Heads</Link>
          <Link to="/teacher/schedule" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><CalendarDays className="w-5 h-5" /> My Schedule</Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><User className="w-5 h-5" /> Profile</Link>
        </nav>

        <div className="p-6 border-t border-gray-800">
          <Link to="/" className="flex items-center gap-3 w-full px-4 py-3 text-fuchsia-400 hover:bg-gray-800/50 rounded-sm transition-colors uppercase tracking-wider text-xs font-bold"><LogOut className="w-5 h-5" /> Sign Out</Link>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full relative z-0">
        
        {/* Global UI Effects (Theme Match) */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanlines"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>

        {/* TOP HEADER */}
        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-gray-400 hover:bg-gray-800 rounded-sm" onClick={() => setIsMobileMenuOpen(true)}><Menu className="w-6 h-6" /></button>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" /> SYS.OVERVIEW_
              </h1>
              <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-[0.3em] font-bold">{dateString}</p>
            </div>
          </div>
          
          <Link to="/teacher/profile" className="flex items-center gap-3 cursor-pointer hover:bg-gray-800 p-1.5 rounded-sm border border-gray-800 transition-all group">
            <div className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 group-hover:border-cyan-400 transition-colors">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-bold text-gray-200 group-hover:text-cyan-400 transition-colors uppercase tracking-wider">{name}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Faculty_Override</p>
            </div>
          </Link>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
            
            {/* ================= METRICS GRID ================= */}
            <section>
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-800 pb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" /> System_Metrics_
              </h2>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "Pending Audits", val: `${pendingApprovals.length}`, sub: "Events", color: "cyan", icon: Clock },
                  { label: "Credits Issued", val: `${upcomingDuties.length}`, sub: "Scheduled", color: "fuchsia", icon: UserCheck },
                  { label: "Avg Attendance", val: "Live", sub: "Backend", color: "emerald", icon: TrendingUp },
                  { label: "Efficiency", val: "Realtime", sub: "Synced", color: "blue", icon: DollarSign }
                ].map((stat, i) => (
                  <div key={i} className={`bg-gray-900 p-5 rounded-sm border border-gray-800 hover:border-${stat.color}-500/50 transition-all group relative overflow-hidden`}>
                    <div className={`p-2 bg-gray-950 border border-${stat.color}-500/30 text-${stat.color}-400 w-fit rounded-sm mb-3 group-hover:border-${stat.color}-400 transition-colors`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
                    <h3 className="text-xl font-black text-white mt-1 uppercase tracking-tighter">
                      {stat.val} <span className="text-[10px] text-gray-400 font-bold ml-1">{stat.sub}</span>
                    </h3>
                  </div>
                ))}
              </div>
            </section>

            {/* ================= TIMELINE & ACTIONS ================= */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left: Active Tasks */}
                <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-sm p-6 sm:p-8 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400" /> Active_Tasks_
                    </h2>
                    <Link to="/teacher/schedule" className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-widest flex items-center gap-1 transition-colors">
                      Expand <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {upcomingDuties.map((duty) => (
                      <div key={duty.id} className="p-5 border border-gray-800 bg-gray-950 rounded-sm hover:border-cyan-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest border border-gray-800 px-2 py-0.5 rounded-sm bg-gray-900">{duty.time}</span>
                            <span className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded-sm bg-gray-950 border-${duty.color}-500/50 text-${duty.color}-400`}>{duty.role}</span>
                          </div>
                          <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest group-hover:text-white transition-colors">{duty.title}</h3>
                        </div>
                        <ArrowRight className={`w-4 h-4 text-gray-700 group-hover:text-${duty.color}-400 transition-colors hidden sm:block`} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Quick Actions */}
                <div className="lg:col-span-1 space-y-6">
                   
                   {/* Appoint Head Card */}
                   <div className="bg-gray-900 border border-fuchsia-500/30 p-6 sm:p-8 rounded-sm relative overflow-hidden group hover:border-fuchsia-500/60 transition-all">
                      <div className="relative z-10">
                        <h3 className="text-sm font-bold text-fuchsia-400 uppercase tracking-widest mb-2 flex items-center gap-2">Appoint_Head_ <span className="w-2 h-2 rounded-full bg-fuchsia-400 animate-pulse"></span></h3>
                        <p className="text-[10px] text-gray-500 mb-6 font-bold uppercase leading-relaxed tracking-wider">Unassigned leadership roles detected. Protocol initialization required.</p>
                        <Link 
                          to="/teacher/approvals" 
                          state={{ activeTab: 'assign_heads' }} 
                          className="inline-block px-5 py-2.5 bg-gray-950 border border-fuchsia-500/50 text-fuchsia-400 text-[10px] uppercase tracking-[0.2em] font-black rounded-sm hover:bg-fuchsia-500 hover:text-black transition-all shadow-[0_0_15px_rgba(255,0,255,0.1)]"
                        >
                          INITIALIZE_NOW
                        </Link>
                      </div>
                      <Users className="absolute right-[-10px] bottom-[-10px] w-28 h-28 text-fuchsia-500/5 rotate-12 group-hover:scale-110 transition-transform duration-700" />
                   </div>

                   {/* Fast Access Nav */}
                   <div className="bg-gray-900 rounded-sm border border-gray-800 p-6">
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-800 pb-2">Fast_Access_</h3>
                      <div className="space-y-3">
                         {[
                           { to: "/teacher/manage-events", label: "Create Event", icon: Calendar, color: "cyan" },
                           { to: "/teacher/attendance", label: "Attendance", icon: UserCheck, color: "fuchsia" },
                           { to: "/teacher/approvals", label: "Manage Heads", icon: Users, color: "emerald" }
                         ].map((link, i) => (
                           <Link key={i} to={link.to} className={`flex items-center justify-between p-3 rounded-sm bg-gray-950 border border-gray-800 hover:border-${link.color}-500/50 transition-all group`}>
                             <div className="flex items-center gap-3">
                               <div className={`p-2 border border-gray-800 text-gray-600 rounded-sm group-hover:border-${link.color}-500/50 group-hover:text-${link.color}-400 transition-colors`}><link.icon className="w-4 h-4" /></div>
                               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest group-hover:text-white transition-colors">{link.label}</span>
                             </div>
                             <ArrowRight className={`w-3 h-3 text-gray-700 group-hover:text-${link.color}-400 transition-all`} />
                           </Link>
                         ))}
                      </div>
                   </div>
                </div>
            </div>
          </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .scanlines::before {
          content: " "; display: block; position: absolute; top: 0; left: 0; bottom: 0; right: 0;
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
