import React, { useState } from 'react';
import { 
  LayoutDashboard, Calendar, Users, LogOut, CalendarDays, User,
  Mail, Phone, MapPin, Briefcase, Shield, Key, Eye, EyeOff, Check, X, Menu, Cpu, UserCheck, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TeacherProfile() {
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // ================= DUMMY TEACHER DATA =================
  const [profileData, setProfileData] = useState({
    name: user.full_name || 'Prof. Teacher',
    email: user.email || 'teacher@quantum.edu.in',
    phone: '+91 98765 43210',
    department: 'Computer Applications (BCA)',
    designation: 'Senior Assistant Professor',
    joinDate: 'AUGUST 2022',
    officeLocation: 'BLOCK A, ROOM 302'
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsEditing(false);
    alert("SYS.MSG: Profile updated successfully.");
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    alert("SYS.MSG: Password change protocol initiated.");
  };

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
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full"><LayoutDashboard className="w-5 h-5" /> Dashboard</Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full"><Calendar className="w-5 h-5" /> Manage Events</Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full"><UserCheck className="w-5 h-5" /> Attendance</Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full"><Users className="w-5 h-5" /> Approvals & Heads</Link>
          <Link to="/teacher/schedule" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full"><CalendarDays className="w-5 h-5" /> My Schedule</Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold w-full"><User className="w-5 h-5" /> Profile</Link>
        </nav>

        <div className="p-6 border-t border-gray-800 shrink-0">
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
                 <Cpu className="w-5 h-5 text-cyan-400" /> System_Profile_
              </h1>
              <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-[0.2em]">SYS.USER: {user.full_name ? `PROF. ${user.full_name.toUpperCase()}` : 'PROF. TEACHER'}</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 shadow-[0_0_10px_#00d4ff20]"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar">
          <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
            
            {/* PROFILE HEADER CARD */}
            <div className="bg-gray-900 rounded-sm border border-gray-800 shadow-2xl overflow-hidden group">
               <div className="h-32 bg-gray-950 border-b border-gray-800 flex items-center justify-center relative overflow-hidden">
                 <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.03)_1px,transparent_1px)] bg-[size:10px_10px]"></div>
                 <div className="absolute right-4 bottom-2 text-[10px] text-gray-800 font-black tracking-widest group-hover:text-cyan-900/50 transition-colors">DEPT_FACULTY_AUTH_01</div>
               </div>
               <div className="px-8 pb-8">
                  <div className="-mt-16 mb-4 border-4 border-gray-900 w-32 h-32 rounded-sm bg-gray-950 flex items-center justify-center shadow-2xl relative z-10 text-cyan-400 border-cyan-500/50">
                     <span className="text-5xl font-black drop-shadow-[0_0_8px_#00d4ff]">{user.full_name?.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() || 'US'}</span>
                     <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-4 h-4 rounded-full border-4 border-gray-950 shadow-[0_0_10px_#10b981]"></div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                     <div>
                        <h2 className="text-2xl font-black text-gray-200 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">{profileData.name}</h2>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
                           <Activity className="w-3.5 h-3.5 text-fuchsia-500" /> {profileData.designation}
                        </p>
                     </div>
                     <div className="flex gap-4">
                        <span className="px-4 py-1.5 bg-gray-950 text-cyan-400 text-[10px] font-black rounded-sm border border-cyan-500/50 uppercase tracking-[0.2em] shadow-[0_0_15px_rgba(0,212,255,0.1)]">
                          Verified_Faculty
                        </span>
                        <span className="px-4 py-1.5 bg-gray-950 text-fuchsia-400 text-[10px] font-black rounded-sm border border-fuchsia-500/50 uppercase tracking-[0.2em]">
                          Level_Admin
                        </span>
                     </div>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               
               {/* LEFT COLUMN: Personal Info */}
               <div className="lg:col-span-2 space-y-6">
                  <div className="bg-gray-900 rounded-sm border border-gray-800 p-8 hover:border-gray-700 transition-all shadow-xl">
                     <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-4">
                        <h3 className="text-sm font-bold text-gray-300 flex items-center gap-3 uppercase tracking-widest">
                           <User className="w-5 h-5 text-cyan-400" /> Personal_Database_
                        </h3>
                        <button 
                            onClick={() => setIsEditing(!isEditing)}
                            className="text-[10px] font-black text-cyan-400 hover:text-white transition-all uppercase tracking-widest border border-cyan-500/50 px-4 py-1.5 rounded-sm hover:bg-cyan-500 shadow-[0_0_10px_#00d4ff20]"
                        >
                           {isEditing ? 'ABORT_EDIT' : 'MODIFY_RECORDS'}
                        </button>
                     </div>

                     <form onSubmit={handleSaveProfile} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Full_Name</label>
                              <input type="text" disabled={!isEditing} value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} className="w-full px-4 py-2.5 border border-gray-800 rounded-sm text-xs font-bold text-gray-300 bg-gray-950 disabled:opacity-50 focus:outline-none focus:border-cyan-500 transition-all uppercase" />
                            </div>
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Auth_Email</label>
                              <div className="relative">
                                 <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-700" />
                                 <input type="email" disabled value={profileData.email} className="w-full pl-10 pr-4 py-2.5 border border-gray-800 rounded-sm text-xs text-gray-600 bg-gray-900 cursor-not-allowed font-bold" />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Phone_Comm</label>
                              <div className="relative">
                                 <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-700" />
                                 <input type="tel" disabled={!isEditing} value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} className="w-full pl-10 pr-4 py-2.5 border border-gray-800 rounded-sm text-xs font-bold text-gray-300 bg-gray-950 disabled:opacity-50 focus:outline-none focus:border-cyan-500 transition-all" />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Sector_Dept</label>
                              <div className="relative">
                                 <Briefcase className="absolute left-3 top-3 w-4 h-4 text-gray-700" />
                                 <input type="text" disabled value={profileData.department} className="w-full pl-10 pr-4 py-2.5 border border-gray-800 rounded-sm text-xs text-gray-600 bg-gray-900 cursor-not-allowed font-bold uppercase" />
                              </div>
                            </div>
                            <div className="sm:col-span-2 space-y-2">
                              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Station_Location</label>
                              <div className="relative">
                                 <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-700" />
                                 <input type="text" disabled={!isEditing} value={profileData.officeLocation} onChange={(e) => setProfileData({...profileData, officeLocation: e.target.value.toUpperCase()})} className="w-full pl-10 pr-4 py-2.5 border border-gray-800 rounded-sm text-xs font-bold text-gray-300 bg-gray-950 disabled:opacity-50 focus:outline-none focus:border-cyan-500 transition-all uppercase" />
                              </div>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="pt-4 flex justify-end">
                              <button type="submit" className="flex items-center gap-2 px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-sm transition-all shadow-[0_0_20px_#00d4ff40]">
                                 <Check className="w-4 h-4" /> COMMIT_CHANGES
                              </button>
                            </div>
                        )}
                     </form>
                  </div>
               </div>

               {/* RIGHT COLUMN: Security */}
               <div className="lg:col-span-1 space-y-8">
                  <div className="bg-gray-900 rounded-sm border border-gray-800 p-8 shadow-xl hover:border-gray-700 transition-all">
                     <h3 className="text-sm font-bold text-gray-300 flex items-center gap-3 mb-8 uppercase tracking-widest">
                        <Shield className="w-5 h-5 text-emerald-400" /> Security_Override
                     </h3>
                     
                     <form onSubmit={handlePasswordChange} className="space-y-6">
                        <div className="space-y-2">
                           <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Old_Passkey</label>
                           <div className="relative">
                              <input type={showCurrentPassword ? "text" : "password"} required placeholder="********" className="w-full px-4 py-2.5 border border-gray-800 rounded-sm text-xs font-bold text-gray-300 bg-gray-950 focus:outline-none focus:border-cyan-500 transition-all" />
                              <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-3 text-gray-700 hover:text-cyan-400">
                                 {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">New_Passkey</label>
                           <div className="relative">
                              <input type={showNewPassword ? "text" : "password"} required placeholder="********" className="w-full px-4 py-2.5 border border-gray-800 rounded-sm text-xs font-bold text-gray-300 bg-gray-950 focus:outline-none focus:border-cyan-500 transition-all" />
                              <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-3 text-gray-700 hover:text-cyan-400">
                                 {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                           </div>
                           <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">Min_Length: 08_Octets</p>
                        </div>

                        <button type="submit" className="w-full flex justify-center items-center gap-3 px-6 py-3 bg-gray-950 border border-emerald-500/50 text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-sm hover:bg-emerald-500 hover:text-black transition-all shadow-[0_0_15px_#10b98120]">
                           <Key className="w-4 h-4" /> SYNC_NEW_PASS
                        </button>
                     </form>
                  </div>

                  {/* Member Stats */}
                  <div className="bg-gray-900 rounded-sm border border-gray-800 p-8 flex flex-col items-center text-center group hover:border-fuchsia-500/50 transition-all">
                     <div className="w-16 h-16 bg-gray-950 border border-fuchsia-500/30 rounded-sm flex items-center justify-center text-fuchsia-500 mb-4 group-hover:shadow-[0_0_15px_#d946ef40] transition-all">
                        <CalendarDays className="w-8 h-8" />
                     </div>
                     <h4 className="text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Temporal_Membership</h4>
                     <p className="text-lg font-black text-fuchsia-400 uppercase tracking-widest">{profileData.joinDate}</p>
                     <div className="w-full h-1 bg-gray-950 mt-4 rounded-full overflow-hidden">
                        <div className="w-3/4 h-full bg-fuchsia-500 shadow-[0_0_8px_#d946ef]"></div>
                     </div>
                  </div>

               </div>
            </div>

          </div>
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