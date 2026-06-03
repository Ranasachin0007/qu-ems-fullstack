import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut,
  ChevronRight, LayoutDashboard, Terminal, Award, Key, Activity,
  Cpu, Zap, Database
} from 'lucide-react';

export default function AdminProfile() {
  const [isRotating, setIsRotating] = useState(false);
  const [passkeyHash, setPasskeyHash] = useState('0x7A9B...F42D');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const adminEmail = user.email || 'admin@campussync.edu';
  const adminName = user.full_name || 'System Admin';
  const courseSector = user.course || 'IT Governance';

  const handleRotate = () => {
    setIsRotating(true);
    // Simulate network delay for cryptographic rotation
    setTimeout(() => {
      const newHash = '0x' + Array.from({length: 12}, () => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase();
      setPasskeyHash(newHash);
      setIsRotating(false);
    }, 1500);
  };

  return (
    <div className="flex h-screen bg-[#050505] font-mono text-[#e0e0e0] selection:bg-[#00d4ff] selection:text-[#0a0a0f]">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0a0a0f] flex flex-col hidden md:flex shrink-0 border-r border-[#2a2a3a] z-50 h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] z-0 pointer-events-none"></div>
        
        <div className="h-20 flex items-center px-8 border-b border-[#2a2a3a] shrink-0 relative z-10">
          <Link to="/admin/dashboard" className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 border border-[#ff00ff] bg-[#ff00ff]/10 flex items-center justify-center text-[#ff00ff] shadow-[0_0_10px_#ff00ff40] group-hover:bg-[#ff00ff] group-hover:text-[#0a0a0f] transition-all duration-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xl font-black uppercase tracking-[0.2em]">
              QU-EMS<span className="text-[#ff00ff] animate-pulse">_</span>
            </span>
          </Link>
        </div>
        
        <nav className="flex-1 py-8 px-6 space-y-3 overflow-y-auto relative z-10 custom-scrollbar">
          <Link to="/admin/dashboard" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <LayoutDashboard className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Override Panel
          </Link>
          <Link to="/admin/manage-events" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <PlusCircle className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Module Config
          </Link>
          <Link to="/admin/manage-users" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <Users className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Entity DB
          </Link>
          <Link to="/admin/attendance" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <ClipboardCheck className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Network Logs
          </Link>
          <Link to="/admin/schedule" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <CalendarIcon className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Timeline
          </Link>
          <Link to="/admin/reports" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <FileText className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Analytics
          </Link>
          <Link to="/admin/profile" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <UserIcon className="w-4 h-4 text-[#00d4ff]" /> Sys.ID
          </Link>
        </nav>

        <div className="p-6 border-t border-[#2a2a3a] shrink-0 relative z-10">
          <Link to="/" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#ef4444] border border-transparent hover:border-[#ef4444]/50 hover:bg-[#ef4444]/10 hover:shadow-[0_0_15px_#ef444420] transition-all group">
                     <LogOut className="w-4 h-4 text-[#ef4444] group-hover:animate-pulse" /> Terminate Session
                   </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.05),rgba(255,255,255,0))] z-0"></div>
        
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff]">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">System Identity</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <Link to="/admin/dashboard" className="hover:text-[#00d4ff] transition-colors">Sys_Root</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Entity_Config</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
             <div className="text-right">
               <p className="text-xs font-bold text-[#e0e0e0] uppercase tracking-wider">{adminName}</p>
               <p className="text-[10px] text-[#00ff88] font-bold uppercase tracking-widest mt-0.5 flex items-center justify-end gap-1">
                 <span className="w-1.5 h-1.5 bg-[#00ff88] rounded-full animate-pulse"></span> ONLINE
               </p>
             </div>
            <Link 
   to="/admin/profile" 
   className="w-10 h-10 bg-[#12121a] text-[#ff00ff] flex items-center justify-center font-bold border border-[#ff00ff]/30 shadow-[0_0_10px_#ff00ff20] hover:bg-[#ff00ff]/10 hover:border-[#ff00ff] transition-all cursor-pointer"
>
   {adminName.split(' ').map(n=>n[0]).join('').toUpperCase().substring(0,2)}
</Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
             
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               
               {/* LEFT COLUMN: Main Admin Profile Data */}
               <div className="md:col-span-2 flex flex-col gap-6">
                  
                  {/* Banner & Avatar Container */}
                  <div className="relative mb-8">
                     
                     {/* The Banner Background */}
                     <div className="absolute inset-0 border border-[#2a2a3a] bg-[#0a0a0f] overflow-hidden group shadow-[0_0_30px_rgba(0,0,0,0.8)]">
                        {/* Background Cyberpunk Watermark */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-8xl font-black text-[#ffffff] opacity-[0.02] whitespace-nowrap pointer-events-none select-none">
                           SYS_ROOT
                        </div>
                        
                        <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(0,212,255,0.05)_50%,transparent_100%)] h-[200%] -top-[100%] animate-[scan_4s_linear_infinite] pointer-events-none"></div>
                        
                        {/* Diagonal Caution Stripes in corner */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,0,255,0.1)_10px,rgba(255,0,255,0.1)_20px)] pointer-events-none"></div>
                        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-[#ff00ff]/10 to-transparent pointer-events-none"></div>
                        
                        {/* Terminal typing effect overlay */}
                        <div className="absolute inset-0 p-8 opacity-60 text-[#00d4ff] text-xs font-mono leading-relaxed">
                           <p className="text-[#00ff88] font-bold mb-2">{'//'} CONNECTION ESTABLISHED</p>
                           <p>{'>'} SYSTEM_BOOT_SEQUENCE_INITIALIZED</p>
                           <p>{'>'} VERIFYING_ADMINISTRATOR_CLEARANCE...</p>
                           <p>{'>'} AUTHENTICATION_KEY_ACCEPTED</p>
                           <p className="text-[#ff00ff] font-bold mt-2">{'>'} CLEARANCE_LEVEL_5_GRANTED [ROOT]</p>
                           <p className="animate-pulse mt-1">{'>'} _</p>
                        </div>
                     </div>

                     {/* Placeholder to give the banner a fixed height */}
                     <div className="h-56 w-full"></div>

                     {/* 👇 MOVED AVATAR TO UNDER STRIPES 👇 */}
                     {/* Upgraded SA Avatar Box */}
                     <div className="absolute -bottom-10 right-0 w-32 h-32 bg-[#050505] p-2 shadow-[0_0_30px_rgba(255,0,255,0.15)] border border-[#2a2a3a] z-10 group/avatar">
                        <div className="w-full h-full border border-[#ff00ff]/50 flex flex-col items-center justify-center relative overflow-hidden bg-[#12121a]">
                           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(255,0,255,0.15),transparent)]"></div>
                           {/* Scanning Laser inside Avatar */}
                           <div className="absolute top-0 left-0 w-full h-[2px] bg-[#ff00ff] opacity-80 group-hover/avatar:animate-[scan_2s_linear_infinite] shadow-[0_0_10px_#ff00ff] pointer-events-none"></div>
                           <span className="text-[#ff00ff] text-4xl font-black drop-shadow-[0_0_10px_rgba(255,0,255,0.5)]">{adminName.split(' ').map(n=>n[0]).join('').toUpperCase().substring(0,2)}</span>
                           <span className="absolute bottom-2 text-[8px] text-[#ff00ff] font-bold uppercase tracking-[0.3em]">ROOT_ACCESS</span>
                        </div>
                     </div>
                  </div>

                  {/* Entity Parameters (Upgraded to HUD style) */}
                  <div className="bg-[#12121a] p-8 border border-[#2a2a3a] relative group overflow-hidden">
                     {/* Tech corner accents */}
                     <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[#00d4ff]"></div>
                     <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[#00d4ff]"></div>
                     <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[#00d4ff]"></div>
                     <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[#00d4ff]"></div>
                     
                     <div className="flex items-center justify-between mb-8 border-b border-[#2a2a3a] pb-4">
                        <div className="flex items-center gap-3">
                           <Database className="w-5 h-5 text-[#00d4ff]" />
                           <h2 className="text-sm font-bold text-[#e0e0e0] uppercase tracking-widest">Entity Parameters</h2>
                        </div>
                        <span className="px-2 py-1 bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[9px] font-bold uppercase tracking-widest">
                           [ VERIFIED ]
                        </span>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="border-l-2 border-[#2a2a3a] pl-4">
                           <p className="text-[9px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-1">Designation_ID</p>
                           <p className="font-bold text-[#e0e0e0] text-lg uppercase tracking-wider">{adminName}</p>
                        </div>
                        <div className="border-l-2 border-[#2a2a3a] pl-4">
                           <p className="text-[9px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-1">Comms_Uplink</p>
                           <p className="font-bold text-[#00d4ff] text-sm tracking-wider">{adminEmail}</p>
                        </div>
                        <div className="border-l-2 border-[#ff00ff]/50 pl-4 bg-[#ff00ff]/5 py-1">
                           <p className="text-[9px] font-bold text-[#ff00ff]/70 uppercase tracking-[0.2em] mb-1">Clearance_Level</p>
                           <p className="font-bold text-[#ff00ff] text-sm uppercase tracking-wider flex items-center gap-2 drop-shadow-[0_0_5px_rgba(255,0,255,0.4)]">
                             <ShieldCheck className="w-4 h-4" /> Root / Level 5
                           </p>
                        </div>
                        <div className="border-l-2 border-[#2a2a3a] pl-4">
                           <p className="text-[9px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-1">Assigned_Sector</p>
                           <p className="font-bold text-[#e0e0e0] text-sm uppercase tracking-wider">{courseSector}</p>
                        </div>
                     </div>
                  </div>

                  {/* Security Box with Working Passkey Rotation */}
                  <div className="bg-[#12121a] p-8 border border-[#2a2a3a] relative group overflow-hidden">
                     {/* Cyberpunk warning tape border top */}
                     <div className="absolute top-0 left-0 w-full h-1 bg-[repeating-linear-gradient(45deg,#00ff88,#00ff88_10px,transparent_10px,transparent_20px)] opacity-50"></div>
                     
                     <div className="flex items-center justify-between mb-6 border-b border-[#2a2a3a] pb-4 mt-2">
                        <div className="flex items-center gap-3">
                           <Key className="w-5 h-5 text-[#00ff88]" />
                           <h2 className="text-sm font-bold text-[#e0e0e0] uppercase tracking-widest">Encryption Protocols</h2>
                        </div>
                        <span className="text-[9px] text-[#6b7280] font-bold uppercase tracking-widest">
                           Last Rotated: <span className="text-[#e0e0e0]">12h 4m ago</span>
                        </span>
                     </div>
                     
                     <div className="mb-6 bg-[#050505] p-4 border border-[#2a2a3a] flex justify-between items-center">
                        <div>
                           <p className="text-[9px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-1">Active Hash Signature</p>
                           <p className="font-mono text-base text-[#00ff88] font-bold tracking-widest drop-shadow-[0_0_5px_rgba(0,255,136,0.3)]">{passkeyHash}</p>
                        </div>
                        <ShieldCheck className="w-6 h-6 text-[#00ff88]/30" />
                     </div>

                     <button 
                       onClick={handleRotate}
                       disabled={isRotating}
                       className={`w-full py-4 border text-xs uppercase tracking-widest font-black transition-all flex items-center justify-center gap-3 shadow-[0_0_15px_rgba(0,255,136,0.1)] 
                       ${isRotating 
                         ? 'border-[#f59e0b] bg-[#f59e0b]/10 text-[#f59e0b] opacity-80 cursor-wait' 
                         : 'border-[#00ff88]/50 bg-[#00ff88]/10 hover:bg-[#00ff88] text-[#00ff88] hover:text-[#050505] cursor-pointer'}`}
                     >
                        {isRotating ? (
                          <><Cpu className="w-4 h-4 animate-pulse" /> RE-GENERATING_CRYPTOGRAPHIC_KEYS...</>
                        ) : (
                          <><Zap className="w-4 h-4" /> [ OVERRIDE & ROTATE_PASSKEY ]</>
                        )}
                     </button>
                  </div>

               </div>

               {/* RIGHT COLUMN: Badges and Stats */}
               <div className="space-y-6">
                  
                  {/* System Overlord Badge Box */}
                  <div className="bg-gradient-to-b from-[#ff00ff]/10 to-[#12121a] p-8 border border-[#ff00ff]/30 text-[#e0e0e0] flex flex-col justify-center items-center text-center relative overflow-hidden group">
                     {/* Radar circle decoration */}
                     <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-[#ff00ff]/10 rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700"></div>
                     <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-[#ff00ff]/20 rounded-full pointer-events-none group-hover:scale-125 transition-transform duration-700"></div>
                     
                     <div className="relative z-10 p-4 bg-[#050505] border border-[#ff00ff]/50 rotate-45 mb-8 shadow-[0_0_20px_rgba(255,0,255,0.3)]">
                        <Award className="w-10 h-10 text-[#ff00ff] -rotate-45 drop-shadow-[0_0_10px_#ff00ff]" />
                     </div>
                     <h3 className="text-lg font-black uppercase tracking-[0.2em] mb-2 text-[#ffffff] drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">System Overlord</h3>
                     <p className="text-[10px] text-[#ff00ff] font-bold uppercase tracking-widest bg-[#ff00ff]/10 px-3 py-1 rounded-sm border border-[#ff00ff]/20">Rank: Omega</p>
                     
                     <div className="mt-6 w-full text-left">
                        <div className="flex justify-between text-[9px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">
                           <span>Control Level</span>
                           <span className="text-[#00d4ff]">100%</span>
                        </div>
                        <div className="w-full h-1 bg-[#2a2a3a] overflow-hidden">
                           <div className="h-full bg-gradient-to-r from-[#00d4ff] to-[#ff00ff] w-full shadow-[0_0_5px_#ff00ff]"></div>
                        </div>
                     </div>
                  </div>

                  {/* Vital Stats Box */}
                  <div className="bg-[#12121a] p-6 border border-[#2a2a3a]">
                     <div className="flex items-center gap-3 mb-6 border-b border-[#2a2a3a] pb-4">
                        <Activity className="w-4 h-4 text-[#00d4ff]" />
                        <h3 className="font-bold text-[#e0e0e0] uppercase tracking-widest text-xs">Vital Statistics</h3>
                     </div>
                     <div className="space-y-3">
                       
                       <div className="group bg-[#0a0a0f] border border-[#2a2a3a] p-4 hover:border-[#00d4ff]/50 transition-colors relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00d4ff]"></div>
                          <div className="flex justify-between items-center ml-2">
                             <div>
                                <span className="text-[9px] font-bold text-[#6b7280] uppercase tracking-widest block mb-1">Events Processed</span>
                                <span className="text-xl font-black text-[#e0e0e0] group-hover:text-[#00d4ff] transition-colors">342</span>
                             </div>
                             <div className="flex gap-1 h-6 items-end">
                                {/* Decorative mini bar chart */}
                                <div className="w-1.5 h-3 bg-[#00d4ff]/40"></div>
                                <div className="w-1.5 h-4 bg-[#00d4ff]/60"></div>
                                <div className="w-1.5 h-6 bg-[#00d4ff]"></div>
                             </div>
                          </div>
                       </div>

                       <div className="group bg-[#0a0a0f] border border-[#2a2a3a] p-4 hover:border-[#00ff88]/50 transition-colors relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00ff88]"></div>
                          <div className="flex justify-between items-center ml-2">
                             <div>
                                <span className="text-[9px] font-bold text-[#6b7280] uppercase tracking-widest block mb-1">Nodes Verified</span>
                                <span className="text-xl font-black text-[#e0e0e0] group-hover:text-[#00ff88] transition-colors">1,840</span>
                             </div>
                             <div className="flex gap-1 h-6 items-end">
                                {/* Decorative mini bar chart */}
                                <div className="w-1.5 h-2 bg-[#00ff88]/40"></div>
                                <div className="w-1.5 h-5 bg-[#00ff88]/60"></div>
                                <div className="w-1.5 h-6 bg-[#00ff88]"></div>
                             </div>
                          </div>
                       </div>

                       <div className="group bg-[#0a0a0f] border border-[#2a2a3a] p-4 hover:border-[#f59e0b]/50 transition-colors relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#f59e0b]"></div>
                          <div className="flex justify-between items-center ml-2">
                             <div>
                                <span className="text-[9px] font-bold text-[#6b7280] uppercase tracking-widest block mb-1">System Uptime</span>
                                <span className="text-xl font-black text-[#e0e0e0] group-hover:text-[#f59e0b] transition-colors">99.9%</span>
                             </div>
                             <Activity className="w-5 h-5 text-[#f59e0b] opacity-50 group-hover:opacity-100 group-hover:animate-pulse" />
                          </div>
                       </div>

                     </div>
                  </div>
                  
               </div>
            </div>

          </div>
        </div>
      </main>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(50%); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; border-left: 1px solid #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
      `}} />
    </div>
  );
}