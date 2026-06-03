import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Calendar as CalendarIcon, User, LogOut,
  ClipboardCheck, MapPin, Clock, PlusCircle, FileText,
  BarChart3, TrendingUp, Users, Terminal, Cpu, Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as adminService from '../../services/adminService';
import { decodeEventMetadata } from '../../utils/integration';
import { DashboardSkeleton } from '../../components/common/Skeletons';

function buildReportRow(event) {
  const metadata = decodeEventMetadata(event.description);
  const expected = Number(metadata.capacity || 0);
  const attended = Number(metadata.registered || 0);
  const percent = expected > 0 ? Math.round((attended / expected) * 100) : 0;
  const status = percent >= 80 ? 'EXCELLENT' : percent >= 60 ? 'GOOD' : percent >= 40 ? 'AVERAGE' : 'CRITICAL_WARNING';
  const date = event.date ? new Date(event.date) : null;

  return {
    id: event.id,
    event: String(event.title || '').toUpperCase(),
    date: date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'TBD',
    sortDate: date ? date.getTime() : 0,
    expected,
    attended,
    percent,
    status,
    statusClass: percent >= 80 ? 'emerald' : percent >= 60 ? 'cyan' : 'fuchsia',
  };
}

export default function VolunteerReports() {
  const [reportData, setReportData] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      try {
        setIsLoading(true);
        setError('');
        const [eventsRes, statsRes] = await Promise.all([
          adminService.getAdminEvents(),
          adminService.getSystemStats(),
        ]);
        const rows = (eventsRes.data || [])
          .map(buildReportRow)
          .sort((a, b) => b.sortDate - a.sortDate);
        setReportData(rows);
        setStats(statsRes.data || null);
      } catch (err) {
        setError(err?.response?.data?.detail || 'Failed to load report data.');
      } finally {
        setIsLoading(false);
      }
    };

    loadReports();
  }, []);

  const totalExpected = reportData.reduce((sum, row) => sum + row.expected, 0);
  const totalAttended = reportData.reduce((sum, row) => sum + row.attended, 0);
  const averagePercent = reportData.length ? Math.round(reportData.reduce((sum, row) => sum + row.percent, 0) / reportData.length) : 0;
  const verifiedCount = reportData.length ? reportData.filter((row) => row.percent >= 60).length : 0;

  const downloadThemedReport = () => {
    const printWindow = window.open('', '_blank');

    const htmlContent = `
      <html>
        <head>
          <title>SYS_REPORT_${new Date().toISOString().split('T')[0]}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
            @page { size: landscape; margin: 20mm; }
            body {
              background-color: #030712;
              color: #d1d5db;
              font-family: 'Space Mono', monospace;
              padding: 20px;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .header { border-bottom: 1px solid #1f2937; padding-bottom: 20px; margin-bottom: 30px; }
            h1 {
              color: #22d3ee;
              font-size: 24px;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin: 0 0 10px 0;
            }
            .meta { font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th {
              background-color: #111827;
              color: #9ca3af;
              text-align: left;
              padding: 16px;
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 2px;
              border-bottom: 2px solid #1f2937;
            }
            td { padding: 16px; border-bottom: 1px solid #1f2937; font-size: 12px; }
            .text-white { color: #f3f4f6; font-weight: bold; }
            .text-cyan { color: #22d3ee; font-weight: bold; }
            .badge {
              display: inline-block;
              border: 1px solid currentColor;
              padding: 4px 8px;
              font-size: 10px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .badge.emerald { background-color: rgba(52, 211, 153, 0.1); color: #34d399; border-color: rgba(52, 211, 153, 0.5); }
            .badge.cyan { background-color: rgba(34, 211, 238, 0.1); color: #22d3ee; border-color: rgba(34, 211, 238, 0.5); }
            .badge.fuchsia { background-color: rgba(217, 70, 239, 0.1); color: #d946ef; border-color: rgba(217, 70, 239, 0.5); }
            .footer {
              margin-top: 50px;
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              border-top: 1px solid #1f2937;
              padding-top: 20px;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>SYS.DETAILED_PARTICIPATION_LOG</h1>
            <div class="meta">GENERATED: ${new Date().toLocaleString()} // PORT: 8080 // AUTHORIZED_BY: SYS.VOLUNTEER</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Operation_Name</th>
                <th>Timestamp</th>
                <th>Expected_Load</th>
                <th>Actual_Load</th>
                <th>Turnout_Rate</th>
                <th>System_Status</th>
              </tr>
            </thead>
            <tbody>
              ${reportData.map((row) => `
                <tr>
                  <td class="text-white">${row.event}</td>
                  <td style="color: #6b7280; font-size: 10px;">${row.date}</td>
                  <td style="color: #9ca3af;">${row.expected}</td>
                  <td class="text-cyan">${row.attended}</td>
                  <td style="font-weight: bold;">${row.percent}%</td>
                  <td><span class="badge ${row.statusClass}">[ ${row.status} ]</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            END OF REPORT // QU-EMS SYSTEM // DO NOT DISTRIBUTE UNLESS AUTHORIZED
          </div>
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
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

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
            <CalendarIcon className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> My Schedule
          </Link>
          <Link to="/volunteer/reports" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all group">
            <FileText className="w-4 h-4 text-cyan-400" /> Reports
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

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <header className="h-20 bg-gray-900 flex items-center justify-between px-8 shrink-0 border-b border-gray-800 relative z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.VOLUNTEER // ANALYTICS
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Download and analyze live operation metrics.</p>
          </div>
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{JSON.parse(localStorage.getItem('user'))?.full_name || 'User'}</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <Link to="/volunteer/profile" className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.1)]"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            <div className="flex justify-between items-center border-b border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-200 uppercase tracking-widest flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-500" /> SEMESTER_OVERVIEW
              </h2>
              <div className="flex items-center gap-4">
                <div className="hidden sm:block text-[9px] text-gray-600 font-bold uppercase tracking-widest">
                  PORT_8080
                </div>
                <button
                  onClick={downloadThemedReport}
                  className="flex items-center gap-2 px-4 py-2 border border-cyan-500/50 bg-cyan-900/10 text-cyan-400 hover:bg-cyan-500 hover:text-black text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all shadow-[0_0_10px_rgba(34,211,238,0.1)]"
                >
                  <Download className="w-4 h-4" /> [ EXPORT_PDF ]
                </button>
              </div>
            </div>

            {error && (
              <div className="border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-xs uppercase tracking-widest font-bold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-fuchsia-900/10 rounded-sm p-6 text-gray-200 border border-fuchsia-500/30 shadow-[0_0_15px_rgba(217,70,239,0.05)] relative overflow-hidden group hover:border-fuchsia-500/50 transition-colors cursor-default">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-0"></div>
                <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform duration-500 z-0">
                  <TrendingUp className="w-32 h-32 text-fuchsia-500" />
                </div>
                <h3 className="text-xs font-bold text-fuchsia-400 mb-2 relative z-10 uppercase tracking-widest drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]">Total Engagement</h3>
                <p className="text-4xl font-black relative z-10 text-white">{averagePercent}%</p>
                <p className="text-[10px] text-fuchsia-400/80 uppercase font-bold tracking-widest mt-2 relative z-10">FROM LIVE EVENT TURNOUT</p>
              </div>

              <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex flex-col justify-center hover:border-gray-700 transition-colors relative">
                <div className="absolute top-0 right-0 p-1.5 text-[8px] text-gray-700 font-bold uppercase tracking-widest">METRIC_01</div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="p-3 bg-cyan-900/20 text-cyan-400 border border-cyan-500/30 rounded-sm"><Users className="w-5 h-5" /></div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1">TOTAL_NODES_REACHED</p>
                    <h4 className="text-2xl font-black text-gray-200">{totalAttended}</h4>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex flex-col justify-center hover:border-gray-700 transition-colors relative">
                <div className="absolute top-0 right-0 p-1.5 text-[8px] text-gray-700 font-bold uppercase tracking-widest">METRIC_02</div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="p-3 bg-emerald-900/20 text-emerald-400 border border-emerald-500/30 rounded-sm"><ClipboardCheck className="w-5 h-5" /></div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1">OPS_SUCCESSFULLY_CLOSED</p>
                    <h4 className="text-2xl font-black text-gray-200">{verifiedCount}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-sm border border-gray-800 px-6 py-4 flex flex-wrap gap-6 text-[10px] font-bold uppercase tracking-widest text-gray-500">
              <span>SYSTEM_STATUS: {stats?.system_status || (isLoading ? 'SYNCING' : 'NOMINAL')}</span>
              <span>TOTAL_EVENTS: {stats?.total_events ?? reportData.length}</span>
              <span>TOTAL_USERS: {stats?.total_users ?? 'N/A'}</span>
              <span>PENDING_REVIEWS: {stats?.pending_directives ?? 0}</span>
            </div>

            <div className="bg-gray-900 rounded-sm border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] overflow-hidden">
              <div className="p-6 border-b border-gray-800 bg-gray-900 flex justify-between items-center">
                <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2 uppercase tracking-widest">
                  <Terminal className="w-4 h-4 text-cyan-500" /> SYS.DETAILED_PARTICIPATION_LOG
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  DISPLAYING {reportData.length} DATABLOCKS
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-950 text-[10px] font-bold text-gray-600 uppercase tracking-widest border-b border-gray-800">
                    <tr>
                      <th className="px-6 py-4">Operation_Name</th>
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4 text-center">Expected_Load</th>
                      <th className="px-6 py-4 text-center">Actual_Load</th>
                      <th className="px-6 py-4 text-center">Turnout_Rate</th>
                      <th className="px-6 py-4">System_Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {isLoading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-10 text-center text-gray-500 text-xs uppercase tracking-widest font-bold">
                          Loading live report data...
                        </td>
                      </tr>
                    ) : reportData.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-10 text-center text-gray-500 text-xs uppercase tracking-widest font-bold">
                          No live events found.
                        </td>
                      </tr>
                    ) : (
                      reportData.map((row) => (
                        <tr key={row.id} className="hover:bg-gray-800/50 transition-colors group">
                          <td className="px-6 py-4 font-bold text-gray-300 uppercase tracking-wider group-hover:text-white transition-colors">{row.event}</td>
                          <td className="px-6 py-4 text-gray-500 text-[10px] uppercase font-bold tracking-widest">{row.date}</td>
                          <td className="px-6 py-4 text-center text-gray-500 font-bold">{row.expected}</td>
                          <td className="px-6 py-4 text-center font-bold text-cyan-400 drop-shadow-[0_0_2px_rgba(34,211,238,0.5)]">{row.attended}</td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center gap-3 justify-center">
                              <span className="font-bold text-gray-300 text-xs w-8">{row.percent}%</span>
                              <div className="w-20 bg-gray-950 border border-gray-800 h-2 rounded-none">
                                <div className={`h-full rounded-none shadow-[0_0_5px_currentColor] ${row.statusClass === 'emerald' ? 'bg-emerald-500 text-emerald-500' : row.statusClass === 'cyan' ? 'bg-cyan-500 text-cyan-500' : 'bg-fuchsia-500 text-fuchsia-500'}`} style={{ width: `${row.percent}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-sm text-[9px] font-bold uppercase tracking-widest border ${
                              row.statusClass === 'emerald'
                                ? 'bg-emerald-900/20 text-emerald-400 border-emerald-500/50'
                                : row.statusClass === 'cyan'
                                  ? 'bg-cyan-900/20 text-cyan-400 border-cyan-500/50'
                                  : 'bg-fuchsia-900/20 text-fuchsia-400 border-fuchsia-500/50'
                            }`}>
                              [ {row.status} ]
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}
