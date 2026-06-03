import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar as CalendarIcon, User, LogOut, 
  ClipboardCheck, MapPin, Clock, PlusCircle, FileText,
  Mail, Phone, Shield, Award, ChevronRight, Star, Hexagon, Terminal, Cpu, Key, CheckSquare
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function VolunteerProfile() {
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);
  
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
          
          <Link to="/volunteer/dashboard" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <LayoutDashboard className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Dashboard
          </Link>
          <Link to="/volunteer/manage-events" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all">
            <PlusCircle className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Manage Events
          </Link>
          <Link to="/volunteer/attendance" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <ClipboardCheck className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Mark Attendance
          </Link>
          <Link to="/volunteer/schedule" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <CalendarIcon className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> MY Schedule
          </Link>
          <Link to="/volunteer/reports" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <FileText className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Reports
          </Link>
          
          {/* ACTIVE TAB */}
          <Link to="/volunteer/profile" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all group">
            <User className="w-4 h-4 text-cyan-400" /> Profile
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
        
        <header className="h-20 bg-gray-900 flex items-center justify-between px-8 shrink-0 border-b border-gray-800 relative z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.VOLUNTEER // PROFILE
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Manage personnel clearance and identity metrics.</p>
          </div>
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{user.full_name || 'Volunteer'}</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <div className="w-10 h-10 bg-cyan-900/20 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)]"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
            
            {/* Top Banner & Profile Avatar Card */}
            <div className="bg-gray-900 rounded-sm border border-gray-800 overflow-hidden relative group shadow-[0_0_15px_rgba(0,0,0,0.5)]">
              
              {/* Decorative Tech Grid Banner */}
              <div className="h-32 bg-gray-950 border-b border-gray-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:10px_10px]"></div>
                <div className="absolute right-4 top-4 flex gap-2">
                  <span className="block w-2 h-2 bg-cyan-500 shadow-[0_0_5px_#00d4ff]"></span>
                  <span className="block w-2 h-2 bg-gray-700"></span>
                  <span className="block w-2 h-2 bg-gray-700"></span>
                </div>
              </div>
              
              <div className="px-8 pb-8 relative flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 -mt-12">
                
                {/* Tactical Avatar Square */}
                <div className="relative z-10 shrink-0">
                  <div className="w-28 h-28 bg-gray-950 rounded-sm p-1 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                    <div className="w-full h-full bg-cyan-900/20 flex items-center justify-center text-cyan-400 text-4xl font-bold uppercase tracking-widest border border-cyan-500/30"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </div>
                  </div>
                  <div className="absolute -inset-2 border border-cyan-500/20 rounded-sm pointer-events-none z-0"></div>
                  <div className="absolute bottom-2 right-2 w-3 h-3 bg-emerald-500 border-2 border-gray-950 rounded-full shadow-[0_0_5px_#10b981]"></div>
                </div>
                
                <div className="flex-1 text-center sm:text-left pt-16 sm:pt-0 pb-2">
                  <h2 className="text-3xl font-black text-white uppercase tracking-widest drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">{user.full_name || 'Volunteer'}</h2>
                  <p className="text-cyan-400/80 text-[10px] font-bold uppercase tracking-widest mt-2 flex items-center gap-2 justify-center sm:justify-start">
                    <Cpu className="w-3 h-3" /> BCA_FINAL_YEAR // 
                  </p>
                </div>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 space-y-8">
                
                {/* Personal Information */}
                <div className="bg-gray-900 rounded-sm p-8 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] relative hover:border-gray-700 transition-colors">
                  <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">BLK_01</div>
                  
                  <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2 mb-8 uppercase tracking-widest border-b border-gray-800 pb-4">
                    <User className="w-4 h-4 text-cyan-500" /> Identity_Parameters
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Legal_Name</p>
                      <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{user.full_name || 'Volunteer'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">UID_Matrix (Roll No)</p>
                      <p className="text-sm font-bold text-cyan-400 uppercase tracking-wider">{user.roll_number || 'QU-000000'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Comms_Link (Email)</p>
                      <p className="text-sm font-bold text-gray-200 flex items-center gap-2 tracking-wider">
                        <Mail className="w-4 h-4 text-gray-600" /> {user.email || 'volunteer@quantum.edu.in'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Voice_Terminal</p>
                      <p className="text-sm font-bold text-gray-200 flex items-center gap-2 tracking-wider">
                        <Phone className="w-4 h-4 text-gray-600" /> {user.phone || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Security Section */}
                <div className="bg-gray-900 rounded-sm p-8 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] relative hover:border-gray-700 transition-colors">
                  <div className="absolute top-0 right-0 p-2 text-[9px] text-gray-700 font-bold uppercase tracking-widest">BLK_02</div>

                  <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2 mb-8 uppercase tracking-widest border-b border-gray-800 pb-4">
                    <Shield className="w-4 h-4 text-fuchsia-500" /> Encrypted_Vault
                  </h3>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-sm border border-gray-800 bg-gray-950">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-sm bg-gray-900 border border-gray-800 flex items-center justify-center">
                        <Key className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-200 uppercase tracking-widest mb-1">Access_Key (Password)</p>
                        <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold">Modified: T-Minus 90 Days</p>
                      </div>
                    </div>
                    <Link to="/forgot-password" className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest border border-fuchsia-500/50 bg-fuchsia-900/20 px-4 py-2 hover:bg-fuchsia-900/40 hover:shadow-[0_0_10px_rgba(217,70,239,0.2)] transition-all rounded-sm text-center">
                      [ INITIATE_RESET ]
                    </Link>
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: Badges & Stats */}
              <div className="lg:col-span-1 space-y-6">
                
                {/* Next Shift Widget */}
                <div className="bg-fuchsia-900/10 border border-fuchsia-500/30 rounded-sm p-6 text-gray-200 shadow-[0_0_15px_rgba(217,70,239,0.05)] relative overflow-hidden group hover:border-fuchsia-500/50 transition-colors cursor-default">
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-0"></div>
                  
                  <div className="absolute -right-6 -top-6 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-500 z-0">
                    <Clock className="w-40 h-40 text-fuchsia-500" />
                  </div>
                  
                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <span className="bg-fuchsia-900/40 border border-fuchsia-500/50 px-2 py-1 rounded-sm text-[9px] font-bold text-fuchsia-400 uppercase tracking-widest shadow-[0_0_10px_rgba(217,70,239,0.2)]">
                      NEXT_SHIFT_PROTOCOL
                    </span>
                    <Clock className="w-4 h-4 text-fuchsia-500/50" />
                  </div>
                  
                  <div className="relative z-10">
                    <h3 className="text-lg font-bold mb-2 uppercase tracking-widest text-white drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]">Tech Fest 2026</h3>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-fuchsia-500" /> LOC: Registration Desk
                    </p>
                    
                    <div className="grid grid-cols-3 gap-2 mb-6">
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center">
                        <p className="text-xl font-bold text-gray-200">12</p>
                        <p className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Days</p>
                      </div>
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center">
                        <p className="text-xl font-bold text-gray-200">04</p>
                        <p className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Hrs</p>
                      </div>
                      <div className="bg-gray-950 border border-gray-800 p-2 rounded-sm text-center">
                        <p className="text-xl font-bold text-gray-200">30</p>
                        <p className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Mins</p>
                      </div>
                    </div>
                    
                    <Link to="/volunteer/schedule" className="block text-center w-full bg-gray-950 border border-fuchsia-500/50 text-fuchsia-400 font-bold text-[10px] uppercase tracking-widest py-3 rounded-sm hover:bg-fuchsia-900/30 transition-colors shadow-[0_0_10px_rgba(217,70,239,0.1)]">
                      [ VIEW_DUTY_DETAILS ]
                    </Link>
                  </div>
                </div>

                {/* Badges Widget */}
                <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:border-gray-700 transition-colors">
                  <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-3">
                    <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest">Clearance_Modules</h3>
                    <span className="text-[9px] font-bold text-cyan-400 bg-cyan-900/20 border border-cyan-500/30 px-2 py-0.5 rounded-sm uppercase tracking-widest">
                      LVL_5_LEAD
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-emerald-500/50 transition-colors cursor-default group">
                      <div className="p-2 bg-emerald-900/20 text-emerald-400 border border-emerald-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(52,211,153,0.2)]">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-gray-200 uppercase tracking-wider leading-tight">Top 10%</p>
                        <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Attendance</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-cyan-500/50 transition-colors cursor-default group">
                      <div className="p-2 bg-cyan-900/20 text-cyan-400 border border-cyan-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                        <Hexagon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-gray-200 uppercase tracking-wider leading-tight">Fast IO</p>
                        <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Early Bird</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 rounded-sm hover:border-blue-500/50 transition-colors cursor-default group">
                      <div className="p-2 bg-blue-900/20 text-blue-400 border border-blue-500/30 rounded-sm group-hover:shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                        <Star className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-gray-200 uppercase tracking-wider leading-tight">5 Shifts</p>
                        <p className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Milestone</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-950 border border-gray-800 border-dashed rounded-sm opacity-50 cursor-not-allowed">
                      <div className="p-2 bg-gray-900 text-gray-600 border border-gray-800 rounded-sm">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider leading-tight">Admin</p>
                        <p className="text-[8px] text-gray-700 uppercase font-bold tracking-widest">Locked</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dark Event Stats Widget */}
                <div className="bg-gray-900 border border-cyan-500/30 rounded-sm p-6 text-gray-300 shadow-[0_0_15px_rgba(34,211,238,0.05)] relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
                  <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform duration-700">
                    <CheckSquare className="w-32 h-32 -mt-8 -mr-8 text-cyan-500" />
                  </div>
                  
                  <h3 className="text-xs font-bold flex items-center gap-2 mb-6 text-gray-200 uppercase tracking-widest border-b border-gray-800 pb-3 relative z-10">
                    <CheckSquare className="w-4 h-4 text-cyan-400" /> Operation_Logs
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4 relative z-10 mb-6">
                    <div className="bg-gray-950 border border-gray-800 rounded-sm p-4 text-center group-hover:border-gray-700 transition-colors">
                      <p className="text-2xl font-bold text-cyan-400 mb-1">12</p>
                      <p className="text-[9px] uppercase tracking-widest text-gray-600 font-bold mt-1">Shifts Done</p>
                    </div>
                    <div className="bg-gray-950 border border-gray-800 rounded-sm p-4 text-center group-hover:border-gray-700 transition-colors">
                      <p className="text-2xl font-bold text-cyan-400 mb-1">5</p>
                      <p className="text-[9px] uppercase tracking-widest text-gray-600 font-bold mt-1">Certificates</p>
                    </div>
                  </div>
                  
                  <Link 
                    to="/volunteer/schedule" 
                    state={{ activeTab: 'achievements' }} 
                    className="w-full text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:text-cyan-400 transition-colors flex items-center justify-center gap-2 mt-2 pt-2 border-t border-gray-800"
                  >
                    [ EXTRACT_ALL_LOGS ] <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>

              </div>
            </div>

          </div>
          )}
        </div>
      </main>

      {/* Basic Custom Scrollbar Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}