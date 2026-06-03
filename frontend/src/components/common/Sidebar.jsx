import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Compass, 
  Ticket, 
  Calendar, 
  User, 
  LogOut,
  Cpu
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user?.role?.toLowerCase();
  
  const getManagementPath = () => {
    if (userRole === 'admin') return '/admin/dashboard';
    if (userRole === 'teacher') return '/teacher/dashboard';
    if (userRole === 'volunteer' || userRole === 'event_head') return '/volunteer/dashboard';
    return null;
  };
  const managementPath = getManagementPath();

  // Navigation Links
  const navLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Explore Events', path: '/student/events', icon: Compass },
    { name: 'My Tickets', path: '/student/tickets', icon: Ticket },
    { name: 'My Schedule ', path: '/student/schedule', icon: Calendar },
    { name: 'My Profile', path: '/student/profile', icon: User },
  ];

  return (
    // Dark void background, thin technical border
    <aside className="w-64 bg-[#0a0a0f] text-[#e0e0e0] flex flex-col hidden md:flex shrink-0 border-r border-[#2a2a3a] z-50 h-screen font-mono relative overflow-hidden">
      
      {/* Optional subtle background grid for the sidebar */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] z-0 pointer-events-none"></div>

      {/* ================= TERMINAL LOGO AREA ================= */}
      {/* h-20 matches the standard cyberpunk header height */}
      <div className="h-20 flex items-center px-8 border-b border-[#2a2a3a] bg-[#0a0a0f] shrink-0 relative z-10">
        <Link to="/student/dashboard" className="flex items-center gap-3 group cursor-pointer">
          {/* Cyberpunk Node Icon (Replaced GraduationCap with Cpu for tech vibe) */}
          <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] shadow-[0_0_10px_#00d4ff40] cyber-chamfer-sm group-hover:bg-[#00d4ff] group-hover:text-[#0a0a0f] transition-all duration-300 shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          {/* Logo Text */}
          <span className="text-xl font-black uppercase tracking-[0.2em] text-[#e0e0e0]">
            QU-EMS<span className="text-[#00d4ff] animate-pulse">_</span>
          </span>
        </Link>
      </div>

      {/* ================= NAVIGATION LINKS ================= */}
      <nav className="flex-1 py-8 px-6 space-y-3 overflow-y-auto custom-scrollbar relative z-10">
        <div className="text-[10px] font-bold text-[#2a2a3a] uppercase tracking-widest mb-4"></div>
        
        {navLinks.map((link) => {
          const Icon = link.icon;
          // Check if current page matches this link
          const isActive = location.pathname.includes(link.path);

          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center gap-4 px-4 py-3.5 cyber-chamfer-sm text-xs font-bold uppercase tracking-widest transition-all duration-200 group ${
                isActive
                  ? 'bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/50 shadow-[0_0_15px_#00d4ff20]'
                  : 'bg-transparent text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#00d4ff]' : 'text-[#6b7280] group-hover:text-[#00d4ff]'}`} /> 
              {link.name}
            </Link>
          );
        })}

        {managementPath && (
          <Link
            to={managementPath}
            className="flex items-center gap-4 px-4 py-3.5 cyber-chamfer-sm text-xs font-bold uppercase tracking-widest transition-all duration-200 group bg-[#ff00ff]/10 text-[#ff00ff] border border-[#ff00ff]/20 hover:border-[#ff00ff]/50 hover:bg-[#ff00ff]/30 mt-4"
          >
            <Cpu className="w-4 h-4 shrink-0 text-[#ff00ff] group-hover:text-white" /> 
            Mgmt View
          </Link>
        )}
      </nav>

      {/* ================= BOTTOM LOGOUT BUTTON ================= */}
      <div className="p-6 border-t border-[#2a2a3a] bg-[#0a0a0f] shrink-0 relative z-10">
        <button 
          onClick={() => {
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = '/';
          }}
          className="w-full flex items-center gap-4 px-4 py-3 cyber-chamfer-sm text-xs font-bold uppercase tracking-widest border border-transparent text-[#6b7280] hover:bg-[#ff00ff]/10 hover:text-[#ff00ff] hover:border-[#ff00ff]/50 hover:shadow-[0_0_15px_#ff00ff20] transition-all duration-200 group"
        >
          <LogOut className="w-4 h-4 text-[#6b7280] group-hover:text-[#ff00ff] transition-colors" /> 
          SYS.LOGOUT
        </button>
      </div>

    </aside>
  );
}