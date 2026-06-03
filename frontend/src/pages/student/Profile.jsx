import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { 
  Mail, Phone, Book, MapPin, ChevronRight, Key, 
  Clock, Award, Zap, Star, Shield, Ticket, Terminal, Cpu, CheckSquare
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as studentService from '../../services/studentService';

export default function Profile() {
  const user = JSON.parse(localStorage.getItem('user'));
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('') || 'UN';

  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [nextEvent, setNextEvent] = useState(null);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const res = await studentService.getMyTickets(user.id);
        const allTickets = res.data;
        setTickets(allTickets);

        // Find next upcoming event
        const now = new Date();
        const upcoming = allTickets
          .filter(t => new Date(t.date) > now)
          .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        
        if (upcoming) {
          setNextEvent(upcoming);
        }
      } catch (err) {
        console.error("Failed to fetch tickets for profile:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, [user?.id]);

  // Calculate countdown if nextEvent exists
  const [countdown, setCountdown] = useState({ days: 0, hrs: 0, mins: 0 });

  useEffect(() => {
    if (!nextEvent) return;

    const timer = setInterval(() => {
      const diff = new Date(nextEvent.date) - new Date();
      if (diff <= 0) {
        setCountdown({ days: 0, hrs: 0, mins: 0 });
        clearInterval(timer);
        return;
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [nextEvent]);

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      {/* Background Grid Pattern for texture */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      <Sidebar />

      <main className="flex-1 overflow-auto relative z-10 custom-scrollbar">
        
        <div className="bg-gray-900 px-8 py-6 border-b border-gray-800 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.PROFILE // ENTITY_DATA
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1 hidden sm:block">Manage personnel clearance and identity metrics.</p>
          </div>
          
          <div className="flex items-center gap-3 pl-4">
            <div className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:bg-cyan-900/20 shrink-0">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider leading-none">{user?.full_name || 'Guest User'}</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">{user?.role || 'STUDENT'}</p>
            </div>
          </div>
        </div>

        <div className="p-8 max-w-6xl mx-auto">
          
          <div className="bg-gray-900 rounded-sm border border-gray-800 overflow-hidden mb-8 relative group">
            
            <div className="h-32 bg-gray-950 border-b border-gray-800 relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:10px_10px]"></div>
            </div>
            
            <div className="px-8 pb-8 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-12 relative">
                
                <div className="relative">
                  <div className="w-28 h-28 bg-gray-950 rounded-sm p-1 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.2)] relative z-10">
                    <div className="w-full h-full bg-cyan-900/20 flex items-center justify-center text-cyan-400 text-3xl font-bold uppercase tracking-widest border border-cyan-500/30">
                      {initials}
                    </div>
                  </div>
                </div>
                
                <div className="text-center md:text-left mb-2">
                  <h2 className="text-2xl font-bold text-white uppercase tracking-widest drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">{user?.full_name || 'Anonymous'}</h2>
                  <p className="text-cyan-400/80 text-[10px] font-bold uppercase tracking-widest mt-1 flex items-center gap-2 justify-center md:justify-start">
                    <Cpu className="w-3 h-3" /> {user?.role || 'STUDENT'} // {user?.id?.substring(0, 8)}
                  </p>
                </div>
              </div>
              
              <div className="hidden md:block">
                <span className="border border-emerald-500/50 text-emerald-400 bg-emerald-900/20 px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest">
                  STATUS: {user?.status || 'VERIFIED'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 space-y-8">
              
              <div className="bg-gray-900 p-8 rounded-sm border border-gray-800 hover:border-gray-700 transition-colors relative">
                <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">BLK_01</div>
                
                <div className="flex items-center gap-2 mb-8 border-b border-gray-800 pb-4">
                  <Book className="w-4 h-4 text-cyan-500" />
                  <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest">Identity_Parameters</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-8">
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Legal_Name</p>
                    <p className="text-gray-200 font-bold uppercase tracking-wider text-sm">{user?.full_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">UID_Matrix (Roll No)</p>
                    <p className="text-cyan-400 font-bold uppercase tracking-wider text-sm">{user?.roll_number || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Comms_Link (Email)</p>
                    <div className="flex items-center gap-2 text-gray-200 font-bold tracking-wider text-sm">
                      <Mail className="w-4 h-4 text-gray-600" /> {user?.email || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Role_Protocol</p>
                    <div className="flex items-center gap-2 text-gray-200 font-bold tracking-wider text-sm">
                      <Shield className="w-4 h-4 text-gray-600" /> {user?.role || 'N/A'}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Academic_Directive (Course)</p>
                    <p className="text-gray-200 font-bold uppercase tracking-wider text-sm border-l-2 border-cyan-500 pl-3 py-1 bg-gray-950">
                      {user?.course || 'GENERAL_CLEARANCE'}
                    </p>
                  </div>
                </div>
              </div>

             {/* Security Card */}
              <div className="bg-gray-900 p-8 rounded-sm border border-gray-800 hover:border-gray-700 transition-colors relative">
                <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">BLK_02</div>

                <div className="flex items-center gap-2 mb-8 border-b border-gray-800 pb-4">
                  <Shield className="w-4 h-4 text-fuchsia-500" />
                  <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest">Encrypted_Vault</h3>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border border-gray-800 rounded-sm bg-gray-950">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-900 border border-gray-800 text-gray-500 rounded-sm flex items-center justify-center">
                      <Key className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-200 uppercase tracking-widest text-xs mb-1">Access_Key (Password)</p>
                      <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold">Modified: T-Minus 90 Days</p>
                    </div>
                  </div>
                  
                  <Link to="/forgot-password" className="text-[10px] font-bold uppercase tracking-widest text-fuchsia-400 border border-fuchsia-500/50 bg-fuchsia-900/20 px-4 py-2 hover:bg-fuchsia-900/40 hover:shadow-[0_0_10px_rgba(217,70,239,0.2)] transition-all rounded-sm text-center">
                    [ INITIATE_RESET ]
                  </Link>
                  
                </div>
              </div>
            </div>

            {/* ================= RIGHT COLUMN (Widgets) ================= */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* WIDGET 1: Next Event Countdown */}
              {nextEvent ? (
                <div className="bg-fuchsia-900/10 border border-fuchsia-500/30 p-6 rounded-sm text-gray-200 shadow-[0_0_15px_rgba(217,70,239,0.05)] relative overflow-hidden group hover:border-fuchsia-500/50 transition-colors cursor-default">
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-0"></div>
                  
                  <div className="absolute -right-6 -top-6 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-500 z-0">
                    <Clock className="w-40 h-40 text-fuchsia-500" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <span className="bg-fuchsia-900/40 border border-fuchsia-500/50 px-2 py-1 rounded-sm text-[9px] font-bold text-fuchsia-400 uppercase tracking-widest shadow-[0_0_10px_rgba(217,70,239,0.2)]">
                        NEXT_UPCOMING_EVENT
                      </span>
                      <Ticket className="w-4 h-4 text-fuchsia-500/50" />
                    </div>
                    
                    <h3 className="text-lg font-bold mb-2 uppercase tracking-widest text-white drop-shadow-[0_0_5px_rgba(217,70,239,0.5)] truncate">{nextEvent.title}</h3>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-fuchsia-500" /> {nextEvent.location}
                    </p>
                    
                    <div className="flex gap-2 mb-6">
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center flex-1">
                        <span className="block text-xl font-bold text-gray-200">{countdown.days}</span>
                        <span className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Days</span>
                      </div>
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center flex-1">
                        <span className="block text-xl font-bold text-gray-200">{String(countdown.hrs).padStart(2, '0')}</span>
                        <span className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Hrs</span>
                      </div>
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center flex-1">
                        <span className="block text-xl font-bold text-gray-200">{String(countdown.mins).padStart(2, '0')}</span>
                        <span className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Mins</span>
                      </div>
                    </div>

                    <Link to="/student/tickets" className="block text-center w-full bg-gray-950 border border-fuchsia-500/50 text-fuchsia-400 font-bold text-[10px] uppercase tracking-widest py-3 rounded-sm hover:bg-fuchsia-900/30 transition-colors shadow-[0_0_10px_rgba(217,70,239,0.1)]">
                      [ VIEW_TICKET ]
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 border-dashed text-center text-gray-600 uppercase tracking-widest text-[10px] py-12">
                   No upcoming operations scheduled.
                </div>
              )}

              {/* WIDGET 2: Gamification / Badges */}
              <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-3">
                  <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest">Clearance_Modules</h3>
                  <span className="text-[9px] font-bold text-cyan-400 bg-cyan-900/20 border border-cyan-500/30 px-2 py-0.5 rounded-sm uppercase tracking-widest">
                    LVL_5
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {/* Badge 1 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-emerald-500/50 transition-colors cursor-default group">
                    <div className="p-2 bg-emerald-900/20 text-emerald-400 border border-emerald-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(52,211,153,0.2)]"><Award className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-gray-200 uppercase tracking-wider">Top 10%</p>
                      <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Metrics</p>
                    </div>
                  </div>
                  {/* Badge 2 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-cyan-500/50 transition-colors cursor-default group">
                    <div className="p-2 bg-cyan-900/20 text-cyan-400 border border-cyan-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]"><Zap className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-gray-200 uppercase tracking-wider">Fast IO</p>
                      <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Early Bird</p>
                    </div>
                  </div>
                  {/* Badge 3 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-blue-500/50 transition-colors cursor-default group">
                    <div className="p-2 bg-blue-900/20 text-blue-400 border border-blue-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(59,130,246,0.2)]"><Star className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-gray-200 uppercase tracking-wider">5 Nodes</p>
                      <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Milestone</p>
                    </div>
                  </div>
                  {/* Badge 4 (Locked) */}
                  <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 border-dashed rounded-sm opacity-50 cursor-not-allowed">
                    <div className="p-2 bg-gray-900 text-gray-600 border border-gray-800 rounded-sm"><Shield className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Admin</p>
                      <p className="text-[8px] text-gray-700 uppercase font-bold tracking-widest">Locked</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* WIDGET 3: Event Stats */}
              <div className="bg-gray-900 border border-cyan-500/30 rounded-sm p-6 text-gray-300 shadow-[0_0_15px_rgba(34,211,238,0.05)] relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
                <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform duration-700">
                  <CheckSquare className="w-32 h-32 -mt-8 -mr-8 text-cyan-500" />
                </div>
                
                <div className="flex items-center gap-2 mb-6 relative z-10 border-b border-gray-800 pb-3">
                  <CheckSquare className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold text-gray-200 uppercase tracking-widest">Operation_Logs</h3>
                </div>
                
                <div className="flex gap-4 relative z-10 mb-6">
                  <div className="bg-gray-950 border border-gray-800 rounded-sm p-4 flex-1 text-center group-hover:border-gray-700 transition-colors">
                    <p className="text-2xl font-bold text-cyan-400 mb-1">{tickets.length}</p>
                    <p className="text-[9px] uppercase tracking-widest text-gray-600 font-bold">Total_Tickets</p>
                  </div>
                  <div className="bg-gray-950 border border-gray-800 rounded-sm p-4 flex-1 text-center group-hover:border-gray-700 transition-colors">
                    <p className="text-2xl font-bold text-cyan-400 mb-1">{tickets.filter(t => new Date(t.date) < new Date()).length}</p>
                    <p className="text-[9px] uppercase tracking-widest text-gray-600 font-bold">Completed</p>
                  </div>
                </div>
                
                <Link 
                  to="/student/tickets" 
                  state={{ activeTab: 'past' }} 
                  className="w-full text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:text-cyan-400 transition-colors flex items-center justify-center gap-2 mt-2 pt-2 border-t border-gray-800"
                >
                  [ ACCESS_DATA_ARCHIVES ] <ChevronRight className="w-3 h-3" />
                </Link>
              </div>

            </div>
          </div>
          
        </div>
      </main>

      {/* Basic Custom Scrollbar Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
      `}} />
    </div>
  );
}
