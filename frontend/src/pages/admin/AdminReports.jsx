import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut,
  ChevronRight, LayoutDashboard, BarChart3, TrendingUp, Target,
  Activity, Terminal, Download
} from 'lucide-react';
import * as adminService from '../../services/adminService';
import { decodeEventMetadata } from '../../utils/integration';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total_users: 0,
    total_events: 0,
    pending_directives: 0,
    system_status: 'UNKNOWN',
  });

  useEffect(() => {
    const loadReports = async () => {
      try {
        const [statsRes, eventsRes] = await Promise.all([
          adminService.getSystemStats(),
          adminService.getAdminEvents(),
        ]);

        setStats(statsRes.data || stats);
        setReports((eventsRes.data || []).map((event) => {
          const metadata = decodeEventMetadata(event.description);
          const expected = Number(metadata.capacity || 0);
          const attended = Number(metadata.registered || 0);
          const percent = expected > 0 ? Math.round((attended / expected) * 100) : 0;

          return {
            event: event.title,
            date: new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
            expected,
            attended,
            percent,
          };
        }));
      } catch (err) {
        console.error('Failed to load report data:', err);
      }
    };

    loadReports();
  }, []);

  const downloadThemedReport = () => {
    const headers = ["Event", "Date", "Expected", "Attended", "Percent"];
    const rows = reports.map(r => `${r.event},${r.date},${r.expected},${r.attended},${r.percent}%`);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\\n" + rows.join("\\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `QU_EMS_REPORT_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono selection:bg-[#ff00ff] selection:text-white">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0a0a0f] border-r border-[#2a2a3a] flex flex-col hidden md:flex shrink-0 relative z-20">
        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-[#00d4ff]/50 to-transparent"></div>
        
        <div className="h-20 flex items-center px-8 border-b border-[#2a2a3a] bg-[#0a0a0f] shrink-0 relative z-10">
          <Link to="/admin/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-[#ff00ff] bg-[#ff00ff]/10 flex items-center justify-center text-[#ff00ff] shadow-[0_0_10px_#ff00ff40] group-hover:bg-[#ff00ff] group-hover:text-black transition-all">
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
          <Link to="/admin/reports" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <FileText className="w-4 h-4 text-[#00d4ff]" /> Analytics
          </Link>
          <Link to="/admin/profile" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <UserIcon className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Sys.ID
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
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.1),rgba(255,255,255,0))] z-0"></div>
        
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Analytics Console</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <Link to="/admin/dashboard" className="hover:text-[#00d4ff] transition-colors">Command_Center</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Data_Vis</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
             <div className="text-right">
               <p className="text-xs font-bold text-[#e0e0e0] uppercase tracking-wider">Overlord_01</p>
               <p className="text-[10px] text-[#ff00ff] font-bold uppercase tracking-widest mt-0.5">Sys.Admin</p>
             </div>
             <Link to="/admin/profile" className="w-10 h-10 bg-[#12121a] text-[#ff00ff] flex items-center justify-center font-bold border border-[#ff00ff]/30 shadow-[0_0_10px_#ff00ff20] hover:bg-[#ff00ff]/10 hover:border-[#ff00ff] transition-all">
                SA
             </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 custom-scrollbar">

          <div className="max-w-7xl mx-auto space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Overall Bandwidth', val: `${stats.total_events || 0}`, icon: TrendingUp, bg: 'bg-[#00ff88]/10', txt: 'text-[#00ff88]', border: 'border-[#00ff88]/30' },
                { label: 'Active Nodes', val: `${stats.total_users || 0}`, icon: Users, bg: 'bg-[#00d4ff]/10', txt: 'text-[#00d4ff]', border: 'border-[#00d4ff]/30' },
                { label: 'Procedures Executed', val: `${stats.pending_directives || 0}`, icon: Target, bg: 'bg-[#ff00ff]/10', txt: 'text-[#ff00ff]', border: 'border-[#ff00ff]/30' },
              ].map((stat, i) => (
                <div key={i} className={`bg-[#12121a] p-6 border ${stat.border} shadow-sm flex items-center gap-5 relative overflow-hidden group`}>
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(255,255,255,0.02)_50%,transparent_100%)] h-[200%] -top-[100%] group-hover:animate-[scan_2s_linear_infinite] pointer-events-none"></div>
                  <div className={`w-14 h-14 border ${stat.border} ${stat.bg} ${stat.txt} flex items-center justify-center shrink-0`}>
                    <stat.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em]">{stat.label}</p>
                    <h3 className={`text-3xl font-black ${stat.txt}`}>{stat.val}</h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#12121a] border border-[#2a2a3a] shadow-sm overflow-hidden relative">
               <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#00d4ff] opacity-50 pointer-events-none"></div>
               
               {/* 👇 UPDATED HEADER WITH EXPORT BUTTON 👇 */}
               <div className="p-6 border-b border-[#2a2a3a] bg-[#0a0a0f] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <Terminal className="w-5 h-5 text-[#ff00ff]" /> 
                    <h3 className="font-bold text-[#e0e0e0] uppercase tracking-widest text-sm">Node Participation Metrics</h3>
                  </div>
                  
                  <button 
                    onClick={downloadThemedReport}
                    className="flex items-center gap-2 px-4 py-2 border border-[#00d4ff]/50 bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-[10px] font-bold uppercase tracking-widest transition-all shadow-[0_0_10px_rgba(0,212,255,0.1)] rounded-sm"
                  >
                    <Download className="w-4 h-4" /> [ EXPORT_DATA ]
                  </button>
               </div>
               
               <div className="overflow-x-auto custom-scrollbar">
                 <table className="w-full text-left">
                   <thead className="bg-[#0a0a0f]/90 text-[10px] font-bold uppercase text-[#6b7280] tracking-[0.2em] border-b border-[#2a2a3a]">
                     <tr>
                       <th className="px-6 py-4">Event Params</th>
                       <th className="px-6 py-4 text-center">Projected</th>
                       <th className="px-6 py-4 text-center">Actuals</th>
                       <th className="px-6 py-4 w-1/3">Bandwidth Utilization</th>
                       <th className="px-6 py-4 text-right">Sys Status</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-[#2a2a3a]">
                     {reports.map((r, i) => (
                       <tr key={i} className="hover:bg-[#00d4ff]/5 transition-colors group">
                         <td className="px-6 py-4">
                           <p className="font-bold text-sm text-[#e0e0e0] uppercase tracking-wider group-hover:text-[#00d4ff] transition-colors">{r.event}</p>
                           <p className="text-[10px] text-[#6b7280] font-medium tracking-widest uppercase mt-1">{r.date}</p>
                         </td>
                         <td className="px-6 py-4 text-center text-sm font-bold text-[#6b7280]">{r.expected}</td>
                         <td className="px-6 py-4 text-center text-sm font-black text-[#00d4ff]">{r.attended}</td>
                         <td className="px-6 py-4 w-1/3">
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black min-w-[32px] text-[#e0e0e0]">{r.percent}%</span>
                              <div className="flex-1 bg-[#0a0a0f] border border-[#2a2a3a] h-2 relative overflow-hidden">
                                 <div className={`absolute top-0 left-0 h-full ${r.percent > 80 ? 'bg-[#00ff88]' : r.percent > 60 ? 'bg-[#00d4ff]' : 'bg-[#f59e0b]'}`} style={{ width: `${r.percent}%` }}></div>
                              </div>
                            </div>
                         </td>
                         <td className="px-6 py-4 text-right">
                            <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-widest border ${
                               r.percent > 80 ? 'border-[#00ff88]/30 bg-[#00ff88]/10 text-[#00ff88]' : 
                               r.percent > 60 ? 'border-[#00d4ff]/30 bg-[#00d4ff]/10 text-[#00d4ff]' : 
                               'border-[#f59e0b]/30 bg-[#f59e0b]/10 text-[#f59e0b]'
                            }`}>
                               {r.percent > 80 ? 'OPTIMAL' : r.percent > 60 ? 'STABLE' : 'DEGRADED'}
                            </span>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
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
