import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Download, Search, CheckCircle, XCircle,
  Users, Calendar as CalendarIcon, Clock, ChevronRight,
  LayoutDashboard, PlusCircle, ClipboardCheck,
  FileText, User, LogOut, Check, X, Terminal, Cpu, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as adminService from '../../services/adminService';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'SA';
  const name = user?.full_name || 'Overlord_01';

  const [isLoaded, setIsLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  const [stats, setStats] = useState({ users: 0, events: 0, pending: 0 });
  const [users, setUsers] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const normalizeStatus = (status) => (status || '').toString().toUpperCase();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [statsRes, usersRes, eventsRes] = await Promise.all([
          adminService.getSystemStats(),
          adminService.getAllUsers(),
          adminService.getAdminEvents()
        ]);

        setStats({
          users: statsRes.data.total_users || 0,
          events: statsRes.data.total_events || 0,
          pending: statsRes.data.pending_directives || 0
        });
        setUsers(usersRes.data);
        setAllocations(eventsRes.data.filter(e => normalizeStatus(e.status) === 'PENDING'));
        setIsLoaded(true);
      } catch (err) {
        console.error("Admin dashboard fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const metricCards = [
    { label: 'Registered Entities', val: stats.users.toLocaleString(), icon: Users, border: 'border-[#00d4ff]', text: 'text-[#00d4ff]', bg: 'bg-[#00d4ff]/10' },
    { label: 'Network Iterations', val: stats.events.toLocaleString(), icon: CalendarIcon, border: 'border-[#ff00ff]', text: 'text-[#ff00ff]', bg: 'bg-[#ff00ff]/10' },
    { label: 'Pending Directives', val: stats.pending.toLocaleString(), icon: Clock, border: 'border-[#f59e0b]', text: 'text-[#f59e0b]', bg: 'bg-[#f59e0b]/10' },
  ];

  const quickLinks = [
    { label: 'Module Config', icon: PlusCircle, path: '/admin/manage-events', color: 'text-[#00d4ff]', borderHover: 'hover:border-[#00d4ff]' },
    { label: 'Entity DB', icon: Users, path: '/admin/manage-users', color: 'text-[#ff00ff]', borderHover: 'hover:border-[#ff00ff]' },
    { label: 'Network Logs', icon: ClipboardCheck, path: '/admin/attendance', color: 'text-[#00ff88]', borderHover: 'hover:border-[#00ff88]' },
    { label: 'Timeline', icon: CalendarIcon, path: '/admin/schedule', color: 'text-[#f59e0b]', borderHover: 'hover:border-[#f59e0b]' },
    { label: 'Analytics', icon: FileText, path: '/admin/reports', color: 'text-[#ef4444]', borderHover: 'hover:border-[#ef4444]' },
  ];

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.course?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayedUsers = filteredUsers.slice(0, 5);

  const handleExtractDump = () => {
    setIsExtracting(true);
    setTimeout(() => {
      const printWindow = window.open('', '_blank');
      const htmlContent = `\
          <html>
            <head>
              <title>SYSTEM_DUMP_${new Date().toISOString().split('T')[0]}</title>
              <style>
                body { font-family: monospace; background: #0a0a0f; color: #e0e0e0; padding: 20px; }
                h1 { color: #00d4ff; border-bottom: 1px solid #2a2a3a; padding-bottom: 10px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #2a2a3a; padding: 10px; text-align: left; }
                th { color: #ff00ff; }
              </style>
            </head>
            <body>
              <h1>SYSTEM OVERRIDE DUMP</h1>
              <p>GENERATED: ${new Date().toLocaleString()}</p>
              <p>TOTAL ENTITIES: ${stats.users}</p>
              <p>TOTAL NETWORK ITERATIONS: ${stats.events}</p>
              <p>PENDING DIRECTIVES: ${stats.pending}</p>
              <hr/>
              <h2>TOP ENTITIES</h2>
              <table>
                <tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th></tr>
                ${users.slice(0, 10).map(u => `<tr><td>${u.full_name || 'N/A'}</td><td>${u.email}</td><td>${u.role}</td><td>${u.status}</td></tr>`).join('')}
              </table>
            </body>
          </html>
        `;
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
      setIsExtracting(false);
    }, 1500);
  };

  const handleCommit = async (id) => {
    try {
      await adminService.approveEvent(id, 'VERIFIED');
      setAllocations(prev => prev.filter(e => e.id !== id));
      setStats(prev => ({ ...prev, pending: prev.pending - 1, events: prev.events + 1 }));
    } catch (err) {
      alert("Failed to approve event.");
    }
  };

  const handleDrop = async (id) => {
    try {
      await adminService.approveEvent(id, 'UNVERIFIED');
      setAllocations(prev => prev.filter(e => e.id !== id));
      setStats(prev => ({ ...prev, pending: prev.pending - 1 }));
    } catch (err) {
      alert("Failed to reject event.");
    }
  };

  const handleAuthorizeUser = async (id) => {
    try {
      await adminService.updateUserStatus(id, 'VERIFIED');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'VERIFIED' } : u));
    } catch (err) {
      alert("Failed to authorize user.");
    }
  };

  const handleBanUser = async (id) => {
    try {
      await adminService.updateUserStatus(id, 'BANNED');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'BANNED' } : u));
    } catch (err) {
      alert("Failed to ban user.");
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f] font-mono text-[#e0e0e0] selection:bg-[#00d4ff] selection:text-[#0a0a0f]">

      {/* ================= SIDEBAR ================= */}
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
          <Link to="/admin/dashboard" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <LayoutDashboard className="w-4 h-4 text-[#00d4ff]" /> Override Panel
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
          <Link to="/admin/profile" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <User className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Sys.ID
          </Link>
        </nav>

        <div className="p-6 border-t border-[#2a2a3a] shrink-0 relative z-10">
          <Link to="/" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#ef4444] border border-transparent hover:border-[#ef4444]/50 hover:bg-[#ef4444]/10 hover:shadow-[0_0_15px_#ef444420] transition-all group">
            <LogOut className="w-4 h-4 text-[#ef4444] group-hover:animate-pulse" /> Terminate Session
          </Link>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.1),rgba(255,255,255,0))] z-0"></div>

        {/* ================= HEADER ================= */}
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">System Admin Terminal</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <Link to="/" className="hover:text-[#00d4ff] transition-colors">Core</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Command_Center</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 hidden sm:flex">
            <div className="text-right">
              <p className="text-xs font-bold text-[#e0e0e0] uppercase tracking-wider">{name}</p>
              <p className="text-[10px] text-[#ff00ff] font-bold uppercase tracking-widest mt-0.5">Level 5 Clearance</p>
            </div>
            <Link to="/admin/profile" className="w-10 h-10 bg-[#12121a] text-[#ff00ff] flex items-center justify-center font-bold border border-[#ff00ff]/30 shadow-[0_0_10px_#ff00ff20] hover:bg-[#ff00ff]/10 hover:border-[#ff00ff] transition-all cursor-pointer">
              {initials}
            </Link>
          </div>
        </header>

        {/* ================= BODY ================= */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative z-10">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className={`max-w-7xl mx-auto space-y-8 transition-all duration-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

            {/* TOP BAR */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#12121a] border border-[#2a2a3a] p-5 shadow-lg relative">

              <div className="absolute top-0 right-0 w-8 h-8 border-r border-t border-[#00d4ff] pointer-events-none"></div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 border border-[#00ff88] bg-[#00ff88]/10 flex items-center justify-center text-[#00ff88] shadow-[0_0_10px_#00ff8840]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#e0e0e0] uppercase tracking-widest">Network Vitality</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-sm bg-[#00ff88] opacity-75"></span>
                      <span className="relative inline-flex rounded-sm h-2 w-2 bg-[#00ff88]"></span>
                    </span>
                    <span className="text-[10px] font-bold text-[#00ff88] uppercase tracking-[0.2em] shadow-[0_0_5px_currentColor]">System: Nominal</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleExtractDump}
                disabled={isExtracting}
                className="flex items-center gap-2 px-6 py-3 border border-[#00d4ff] bg-[#00d4ff]/10 hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-[#00d4ff] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_10px_#00d4ff20] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExtracting ? (
                  <><Activity className="w-4 h-4 animate-spin" /> [ EXTRACTING... ]</>
                ) : (
                  <><Download className="w-4 h-4" /> [ EXTRACT_DUMP ]</>
                )}
              </button>
            </div>

            {/* CLICKABLE MINI-STATS */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {quickLinks.map((link, i) => (
                <Link
                  key={i}
                  to={link.path}
                  className={`bg-[#12121a] border border-[#2a2a3a] p-4 flex flex-col items-center justify-center gap-3 transition-all duration-300 ${link.borderHover} hover:bg-[#1f1f2e] group cursor-pointer shadow-sm`}
                >
                  <link.icon className={`w-5 h-5 ${link.color} opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all`} />
                  <span className="text-[9px] font-bold text-[#e0e0e0] uppercase tracking-widest text-center">
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* METRICS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {metricCards.map((stat, i) => (
                <div key={i} className="bg-[#12121a] p-6 border border-[#2a2a3a] hover:border-white/20 transition-all flex items-center justify-between group relative overflow-hidden">
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(0,212,255,0.05)_50%,transparent_100%)] h-[200%] -top-[100%] group-hover:animate-[scan_2s_linear_infinite] pointer-events-none"></div>

                  <div>
                    <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                    <h3 className={`text-4xl font-black ${stat.text}`}>{stat.val}</h3>
                  </div>
                  <div className={`w-12 h-12 ${stat.bg} border ${stat.border} flex items-center justify-center ${stat.text} shadow-[0_0_10px_currentColor] opacity-50 group-hover:opacity-100 transition-opacity`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              ))}
            </div>

            {/* TWO COLUMN LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

              {/* COLUMN 1: USER MANAGEMENT (60%) */}
              <div className="lg:col-span-3 bg-[#12121a] border border-[#2a2a3a] flex flex-col h-[500px] relative">

                {/* Decorative corners */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#ff00ff]"></div>
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#ff00ff]"></div>
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#ff00ff]"></div>
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#ff00ff]"></div>

                <div className="p-6 border-b border-[#2a2a3a] bg-[#0a0a0f] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
                  <h2 className="text-sm font-bold text-[#e0e0e0] flex items-center gap-3 uppercase tracking-widest">
                    <Terminal className="w-4 h-4 text-[#ff00ff]" /> Entity Audit Log
                  </h2>
                  <div className="relative w-full sm:w-64 group">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280] group-hover:text-[#00d4ff] transition-colors" />
                    <input
                      type="text"
                      placeholder="SEARCH_DB..."
                      className="w-full pl-10 pr-4 py-2 bg-[#0a0a0f] border border-[#2a2a3a] text-xs uppercase tracking-widest focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-[#e0e0e0]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#0a0a0f]/90 sticky top-0 z-10 backdrop-blur-md border-b border-[#2a2a3a]">
                      <tr>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em]">Node Info</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em]">Sector</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em]">Status</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] text-right">Interrupts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2a3a]">
                      {displayedUsers.length > 0 ? displayedUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-[#00d4ff]/5 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] flex items-center justify-center font-bold text-xs shrink-0">
                                {user.full_name?.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#e0e0e0] leading-tight uppercase tracking-wider group-hover:text-[#00d4ff] transition-colors">{user.full_name}</p>
                                <p className="text-[10px] text-[#6b7280] font-medium tracking-wider mb-1">{user.email}</p>
                                <span className={`inline-block text-[9px] font-bold uppercase border px-1.5 py-0.5 ${user.role === 'TEACHER' ? 'border-[#ff00ff]/30 text-[#ff00ff] bg-[#ff00ff]/5' :
                                    'border-[#00d4ff]/30 text-[#00d4ff] bg-[#00d4ff]/5'
                                  }`}>
                                  ROLE: {user.role}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[11px] text-[#a1a1aa] font-medium uppercase tracking-wider align-top pt-6">
                            {user.course || 'N/A'}
                          </td>
                          <td className="px-6 py-4 align-top pt-6">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest border
                                ${normalizeStatus(user.status) === 'VERIFIED' ? 'border-[#00ff88]/50 text-[#00ff88] bg-[#00ff88]/10' :
                                normalizeStatus(user.status) === 'PENDING' ? 'border-[#f59e0b]/50 text-[#f59e0b] bg-[#f59e0b]/10' :
                                  'border-[#ef4444]/50 text-[#ef4444] bg-[#ef4444]/10'}`}>
                              {normalizeStatus(user.status) === 'VERIFIED' && <CheckCircle className="w-3 h-3" />}
                              {normalizeStatus(user.status) === 'PENDING' && <Clock className="w-3 h-3 animate-pulse" />}
                              {normalizeStatus(user.status) === 'BANNED' && <XCircle className="w-3 h-3" />}
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 align-top pt-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {normalizeStatus(user.status) !== 'VERIFIED' && (
                                <button 
                                  onClick={() => handleAuthorizeUser(user.id)}
                                  className="p-1 border border-[#00ff88]/30 bg-[#00ff88]/10 text-[#00ff88] hover:bg-[#00ff88] hover:text-[#0a0a0f] transition-colors" title="Authorize">
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              {normalizeStatus(user.status) !== 'BANNED' && (
                                <button 
                                  onClick={() => handleBanUser(user.id)}
                                  className="p-1 border border-[#ef4444]/30 bg-[#ef4444]/10 text-[#ef4444] hover:bg-[#ef4444] hover:text-[#0a0a0f] transition-colors" title="Delete">
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center text-[#6b7280] text-xs uppercase tracking-widest">
                            <div className="flex flex-col items-center gap-3">
                              <Search className="w-8 h-8 opacity-20" />
                              ERR: NO_RECORDS_FOUND FOR "{searchQuery}"
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t border-[#2a2a3a] bg-[#0a0a0f] shrink-0">
                  <Link to="/admin/manage-users" className="block text-center w-full py-3 border border-[#2a2a3a] text-[#6b7280] font-bold uppercase tracking-widest text-[10px] hover:bg-[#12121a] hover:text-[#e0e0e0] hover:border-white/20 transition-all">
                    View All Entities //
                  </Link>
                </div>

              </div>

              {/* COLUMN 2: PENDING EVENT APPROVALS (40%) */}
              <div className="lg:col-span-2 bg-[#12121a] border border-[#2a2a3a] flex flex-col h-[500px] relative">

                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#f59e0b]"></div>
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#f59e0b]"></div>

                <div className="p-6 border-b border-[#2a2a3a] bg-[#0a0a0f] shrink-0">
                  <h2 className="text-sm font-bold text-[#e0e0e0] flex items-center gap-3 uppercase tracking-widest">
                    <Clock className="w-4 h-4 text-[#f59e0b] animate-pulse" /> Pending Allocations
                  </h2>
                </div>

                <div className="flex-1 overflow-auto custom-scrollbar p-6 space-y-4">
                  {allocations.map(event => {

                    // Determine Dynamic Colors based on Status
                    let statusStyles = 'border-[#f59e0b]/50 text-[#f59e0b] bg-[#f59e0b]/10'; // Default Pending
                    let eventStatus = normalizeStatus(event.status);
                    
                    if (event.isPastEvent) {
                      eventStatus = 'ENDED';
                      statusStyles = 'border-[#ef4444]/50 text-[#ef4444] bg-[#ef4444]/10'; // Ended (Red)
                    } else if (eventStatus === 'VERIFIED') {
                      statusStyles = 'border-[#00ff88]/50 text-[#00ff88] bg-[#00ff88]/10';
                    } else if (eventStatus === 'UNVERIFIED') {
                      statusStyles = 'border-[#ef4444]/50 text-[#ef4444] bg-[#ef4444]/10';
                    }

                    let cardStyles = 'border-[#f59e0b]/30 bg-[#f59e0b]/5'; // Default Pending Card
                    if (eventStatus === 'ENDED' || eventStatus === 'UNVERIFIED') {
                      cardStyles = 'border-[#ef4444]/30 bg-[#ef4444]/5';
                    } else if (eventStatus === 'VERIFIED') {
                      cardStyles = 'border-[#00ff88]/30 bg-[#00ff88]/5';
                    }

                    return (
                      <div key={event.id} className={`p-4 border transition-colors duration-300 ${cardStyles}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-[#e0e0e0] uppercase tracking-wider text-sm">{event.title}</h3>
                            <p className="text-[10px] text-[#6b7280] uppercase tracking-widest mt-1">Location: <span className="text-[#00d4ff]">{event.location}</span></p>
                          </div>
                          <span className={`border text-[9px] font-bold px-2 py-1 uppercase tracking-widest ${statusStyles}`}>
                            {eventStatus}
                          </span>
                        </div>

                        {/* Only show Commit/Drop buttons if still Pending */}
                        {eventStatus === 'PENDING' && (
                          <div className="flex items-center gap-3 pt-3 border-t border-[#f59e0b]/20">
                            <button
                              onClick={() => handleCommit(event.id)}
                              className="flex-1 flex items-center justify-center gap-2 border border-[#00ff88]/50 bg-[#00ff88]/10 hover:bg-[#00ff88] text-[#00ff88] hover:text-[#0a0a0f] py-2 text-[10px] uppercase tracking-widest font-bold transition-all shadow-[0_0_10px_#00ff8820]"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Commit
                            </button>
                            <button
                              onClick={() => handleDrop(event.id)}
                              className="flex-1 flex items-center justify-center gap-2 border border-[#ef4444]/50 bg-[#ef4444]/10 hover:bg-[#ef4444] text-[#ef4444] hover:text-[#0a0a0f] py-2 text-[10px] uppercase tracking-widest font-bold transition-all shadow-[0_0_10px_#ef444420]"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Drop
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {allocations.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-[#6b7280]">
                      <CheckCircle className="w-8 h-8 mb-3 text-[#00ff88] opacity-50" />
                      <p className="text-[10px] uppercase tracking-widest font-bold text-[#00ff88]">Queue is empty.</p>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-[#2a2a3a] bg-[#0a0a0f] shrink-0">
                  <Link to="/admin/manage-events" className="block text-center w-full py-3 border border-[#2a2a3a] text-[#6b7280] font-bold uppercase tracking-widest text-[10px] hover:bg-[#12121a] hover:text-[#e0e0e0] hover:border-white/20 transition-all">
                    Query Full History //
                  </Link>
                </div>

              </div>

            </div>
          </div>
          )}
          </div>
      </main>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes scan {
            0% { transform: translateY(0); }
            100% { transform: translateY(50%); }
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #0a0a0f;
            border-left: 1px solid #2a2a3a;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #2a2a3a;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #00d4ff;
          }
        `}} />
    </div>
  );
}
