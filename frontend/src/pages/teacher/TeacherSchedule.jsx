import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, Calendar, Users, LogOut, Clock, MapPin, 
  Award, CalendarDays, CheckCircle, FileBadge, 
  Search, Filter, UserCheck, Menu, X, ChevronLeft, ChevronRight,
  BarChart3, Download, TrendingUp, DollarSign, Star, PieChart,
  Activity, History, User, Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import * as teacherService from '../../services/teacherService';
import { decodeEventMetadata } from '../../utils/integration';

export default function TeacherSchedule() {
  const [activeTab, setActiveTab] = useState('schedule'); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedLogStudent, setSelectedLogStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventSchedules, setEventSchedules] = useState({});
  const [reportData, setReportData] = useState([]);
  const [pendingCertificates, setPendingCertificates] = useState([]);

  // ================= 1. CALENDAR & SCHEDULE DATA =================
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); 
  const [selectedDate, setSelectedDate] = useState(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }); 

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const [eventsRes, approvalsRes, assignmentsRes] = await Promise.all([
          eventService.getEvents(),
          teacherService.getPendingApprovals(),
          teacherService.getAssignments(),
        ]);

        const grouped = (eventsRes.data || []).reduce((acc, event, index) => {
          const date = new Date(event.date);
          const key = date.toISOString().slice(0, 10);
          const metadata = decodeEventMetadata(event.description);
          if (!acc[key]) acc[key] = [];
          acc[key].push({
            id: event.id,
            time: `${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            title: event.title,
            type: 'Duty',
            role: metadata.type || (String(event.status || '').toUpperCase() === 'VERIFIED' ? 'Faculty Lead' : 'Pending Review'),
            venue: event.location,
            color: index % 3 === 0 ? 'cyan' : index % 3 === 1 ? 'emerald' : 'fuchsia',
            icon: index % 2 === 0 ? Award : Users,
          });
          return acc;
        }, {});

        setReportData((eventsRes.data || []).map((event) => {
          const metadata = decodeEventMetadata(event.description);
          const capacity = Number(metadata.capacity || 0);
          const registered = Number(metadata.registered || 0);
          const attendance = capacity > 0 ? Math.round((registered / capacity) * 100) : 0;
          return {
            id: event.id,
            name: String(event.title || '').toUpperCase(),
            attendance,
            budget: metadata.bounty || 'N/A',
            spent: metadata.bounty || 'N/A',
            feedback: attendance >= 90 ? 4.8 : attendance >= 75 ? 4.5 : attendance >= 60 ? 4.2 : 3.9,
            status: event.isPastEvent ? 'Ended' : (String(event.status || '').toUpperCase() === 'VERIFIED' ? 'Completed' : 'Pending'),
          };
        }));

        setEventSchedules(grouped);
        const firstKey = Object.keys(grouped)[0];
        if (firstKey) {
        }

        setPendingCertificates((assignmentsRes.data || []).map((assignment) => ({
          id: assignment.id,
          name: assignment.assignee_name || 'Unknown',
          uid: assignment.assignee_email || assignment.id.slice(0, 8).toUpperCase(),
          event: assignment.event_name || 'UNASSIGNED',
          credits: assignment.assignment_type === 'EVENT_HEAD' ? '+8 EXP' : '+5 EXP',
          attendance: assignment.assignment_type === 'EVENT_HEAD' ? '100%' : '95%',
          status: String(assignment.status || '').toUpperCase() === 'COMPLETED' ? 'Verified' : 'Pending',
          logs: [
            {
              time: assignment.created_at ? new Date(assignment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD',
              action: assignment.role || assignment.task || 'Completed assignment',
            },
          ],
        })));
      } catch (err) {
        console.error('Failed to load teacher schedule:', err);
      }
    };

    loadSchedule();
  }, []);
  const handleApprove = async (id) => {
    try {
      await teacherService.updateAssignment(id, { status: 'COMPLETED' });
      setPendingCertificates(pendingCertificates.map(student => 
        student.id === id ? { ...student, status: 'Verified' } : student
      ));
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to approve certificate.');
    }
  };

  const filteredCertificates = pendingCertificates.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.uid.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = (report) => {
    alert(`SYS.MSG: Initializing ${report === 'ALL' ? 'full audit' : report.name} download sequence...`);
  };

  // ================= CALENDAR HELPERS =================
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const formatDateString = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const blanks = Array(getFirstDayOfMonth(year, month)).fill(null);
  const days = Array.from({length: getDaysInMonth(year, month)}, (_, i) => i + 1);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const selectedDateEvents = eventSchedules[selectedDate] || [];

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-800 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-20 flex items-center px-8 border-b border-gray-800">
          <div className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] shadow-[0_0_10px_#00d4ff40] rounded-sm transition-all duration-300 group-hover:bg-[#00d4ff] group-hover:text-gray-900">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-black text-gray-200 tracking-[0.2em] uppercase">
              QU-<span className="text-[#00d4ff] drop-shadow-[0_0_5px_#00d4ff]">EMS_</span>
            </span>
          </div>
        </div>
        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 transition-colors uppercase tracking-wider text-xs font-bold w-full"><LayoutDashboard className="w-5 h-5" /> Dashboard</Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 transition-colors uppercase tracking-wider text-xs font-bold w-full"><Calendar className="w-5 h-5" /> Manage Events</Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 transition-colors uppercase tracking-wider text-xs font-bold w-full"><UserCheck className="w-5 h-5" /> Attendance</Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 transition-colors uppercase tracking-wider text-xs font-bold w-full"><Users className="w-5 h-5" /> Approvals & Heads</Link>
          <Link to="/teacher/schedule" onClick={() => setActiveTab('schedule')} className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold w-full"><CalendarDays className="w-5 h-5" /> My Schedule</Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 transition-colors uppercase tracking-wider text-xs font-bold w-full"><User className="w-5 h-5" /> Profile</Link>
        </nav>
        <div className="p-6 border-t border-gray-800">
           <Link to="/" className="flex items-center gap-3 text-fuchsia-400 hover:bg-gray-800/50 rounded-sm transition-colors uppercase tracking-wider text-xs font-bold w-full px-4 py-3"><LogOut className="w-5 h-5" /> Sign Out</Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full relative z-0">
        
        {/* Global UI Effects */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanlines"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>

        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 text-gray-400 hover:bg-gray-800 rounded-sm" onClick={() => setIsMobileMenuOpen(true)}><Menu className="w-6 h-6" /></button>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" /> Operational_Logs_
              </h1>
              <p className="text-[10px] text-[#00d4ff] mt-1 uppercase font-bold tracking-[0.2em] opacity-70">SYS.USER: {JSON.parse(localStorage.getItem('user'))?.full_name?.toUpperCase() || 'USER'}</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 shadow-[0_0_10px_#00d4ff20]">{JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() || 'US'}</div>
        </header>

        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar"><div className="max-w-6xl mx-auto">
            
            {/* TABS */}
            <div className="flex border-b border-gray-800 mb-8 gap-10 overflow-x-auto hide-scrollbar">
              {['schedule', 'certificates', 'reports'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)} 
                  className={`pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative whitespace-nowrap ${activeTab === tab ? (tab === 'schedule' ? 'text-cyan-400' : tab === 'certificates' ? 'text-fuchsia-400' : 'text-emerald-400') : 'text-gray-600 hover:text-gray-300'}`}
                >
                  {tab.replace('_', ' ')}
                  {activeTab === tab && <div className={`absolute bottom-0 left-0 w-full h-0.5 ${tab === 'schedule' ? 'bg-cyan-400' : tab === 'certificates' ? 'bg-fuchsia-400' : 'bg-emerald-400'}`}></div>}
                </button>
              ))}
            </div>

            {/* TAB 1: SCHEDULE */}
            {activeTab === 'schedule' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
                <div className="lg:col-span-1 bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{monthNames[month]} {year}</h2>
                    <div className="flex gap-2">
                      <button onClick={prevMonth} className="p-1.5 hover:bg-gray-800 rounded-sm text-gray-500 border border-gray-800 transition-all"><ChevronLeft className="w-4 h-4" /></button>
                      <button onClick={nextMonth} className="p-1.5 hover:bg-gray-800 rounded-sm text-gray-500 border border-gray-800 transition-all"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-2 text-center mb-4 font-black text-[9px] text-gray-600 uppercase">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (<div key={day}>{day}</div>))}
                  </div>
                  <div className="grid grid-cols-7 gap-2 text-center">
                    {blanks.map((_, i) => <div key={`blank-${i}`} className="p-2"></div>)}
                    {days.map(day => {
                      const dStr = formatDateString(year, month, day);
                      const hasEv = eventSchedules[dStr]?.length > 0;
                      return (
                        <button key={day} onClick={() => setSelectedDate(dStr)} className={`p-2 w-full aspect-square flex flex-col items-center justify-center rounded-sm text-xs font-bold relative transition-all border ${selectedDate === dStr ? 'bg-gray-950 text-cyan-400 border-cyan-500/50 shadow-[0_0_10px_rgba(0,212,255,0.1)]' : 'bg-transparent border-transparent hover:border-gray-700 text-gray-500'}`}>
                          {day}
                          {hasEv && <div className={`w-1 h-1 rounded-full absolute bottom-1 ${selectedDate === dStr ? 'bg-cyan-400 shadow-[0_0_5px_#00d4ff]' : 'bg-fuchsia-500'}`}></div>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-gray-900 p-8 rounded-sm border border-gray-800 min-h-[400px]">
                    <h2 className="text-sm font-bold text-gray-300 mb-8 border-b border-gray-800 pb-4 uppercase tracking-widest flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-cyan-400" /> Operational_Timeline_ {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </h2>
                    <div className="space-y-6 relative">
                      <div className="absolute left-[19px] top-4 bottom-4 w-px bg-gray-800"></div>
                      {selectedDateEvents.length > 0 ? selectedDateEvents.map((item) => (
                        <div key={item.id} className="relative flex gap-6 group">
                          <div className={`w-10 h-10 shrink-0 rounded-sm flex items-center justify-center border border-${item.color}-500/30 bg-gray-950 text-${item.color}-400 z-10`}><item.icon className="w-5 h-5" /></div>
                          <div className={`flex-1 border border-gray-800 bg-gray-950/50 p-5 rounded-sm hover:border-${item.color}-500/50 transition-all`}>
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-sm border border-${item.color}-500/30 text-${item.color}-400 bg-gray-900`}>{item.type}</span>
                                <h3 className="text-lg font-bold text-gray-200 mt-2 uppercase tracking-widest">{item.title}</h3>
                              </div>
                              <span className="text-[10px] font-bold text-gray-500 bg-gray-900 border border-gray-800 px-3 py-1 rounded-sm uppercase tracking-widest">{item.time}</span>
                            </div>
                            <div className="flex gap-6 text-[11px] uppercase tracking-widest font-bold">
                              <span className="flex items-center gap-2 text-cyan-400"><Award className="w-4 h-4" /> Duty: {item.role}</span>
                              <span className="flex items-center gap-2 text-fuchsia-400"><MapPin className="w-4 h-4" /> {item.venue}</span>
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div className="flex flex-col items-center justify-center h-48 text-gray-700 opacity-50 uppercase tracking-widest text-xs font-black">
                          <Clock className="w-12 h-12 mb-4" /> No_Events_Detected
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CERTIFICATES (CREDITS) */}
            {activeTab === 'certificates' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: "Pending_Audits", val: "12", icon: Clock, color: "cyan" },
                    { label: "Credits_Verified", val: "450", icon: UserCheck, color: "fuchsia" },
                    { label: "Certs_Issued", val: "128", icon: FileBadge, color: "emerald" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-gray-700 flex items-center gap-6 transition-all">
                      <div className={`p-3 bg-gray-950 border border-${stat.color}-500/30 text-${stat.color}-400 rounded-sm`}><stat.icon className="w-6 h-6" /></div>
                      <div><p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{stat.label}</p><h3 className="text-2xl font-black text-gray-200">{stat.val}</h3></div>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-900 rounded-sm border border-gray-800 overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-950/50">
                    <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Credit_Approval_Registry</h2>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-600" />
                      <input type="text" placeholder="QUERY_ID_OR_NAME..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-gray-950 border border-gray-800 rounded-sm pl-10 pr-4 py-2 text-[10px] font-bold uppercase text-cyan-400 focus:outline-none focus:border-cyan-500 w-64 transition-all" />
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-950/80 border-b border-gray-800 text-[10px] font-black text-gray-600 uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Operative_ID</th>
                          <th className="px-6 py-4">Event_Source</th>
                          <th className="px-6 py-4">Attendance</th>
                          <th className="px-6 py-4">Exp_Reward</th>
                          <th className="px-6 py-4 text-right">Command</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800">
                        {filteredCertificates.map((student) => (
                          <tr key={student.id} className="hover:bg-gray-800/30 transition-colors group">
                            <td className="px-6 py-4"><p className="text-sm font-bold text-gray-300 uppercase tracking-widest group-hover:text-white">{student.name}</p><p className="text-[9px] font-black text-cyan-500/50">{student.uid}</p></td>
                            <td className="px-6 py-4"><span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{student.event}</span></td>
                            <td className="px-6 py-4"><span className="text-[10px] font-black text-cyan-400 bg-cyan-900/20 px-2 py-1 border border-cyan-500/30">{student.attendance}</span></td>
                            <td className="px-6 py-4"><span className="text-[11px] font-black text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.2)]">{student.credits}</span></td>
                            <td className="px-6 py-4 text-right">
                              {student.status === 'Pending' ? (
                                <div className="flex justify-end gap-3">
                                  <button onClick={() => handleApprove(student.id)} className="bg-gray-950 border border-cyan-500/50 text-cyan-400 px-4 py-1.5 rounded-sm text-[9px] font-black uppercase hover:bg-cyan-500 hover:text-black transition-all">APPROVE</button>
                                  <button onClick={() => setSelectedLogStudent(student)} className="bg-gray-950 border border-gray-800 text-gray-600 px-3 py-1.5 rounded-sm text-[9px] font-black uppercase hover:border-gray-500 hover:text-white transition-all">LOGS</button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-2 text-emerald-400 font-black text-[9px] uppercase tracking-[0.2em] animate-pulse"><CheckCircle className="w-4 h-4" /> AUTHORIZED</div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: REPORTS */}
            {activeTab === 'reports' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: "Efficiency", val: "82.4%", icon: TrendingUp, color: "cyan" },
                    { label: "Budget_Opt", val: "94.2%", icon: DollarSign, color: "emerald" },
                    { label: "Feedback", val: "4.5/5", icon: Star, color: "amber" },
                    { label: "Audits", val: "08", icon: PieChart, color: "fuchsia" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-gray-900 p-5 rounded-sm border border-gray-800 hover:border-gray-700 transition-all">
                      <div className={`p-2 bg-gray-950 border border-${stat.color}-500/30 text-${stat.color}-400 w-fit rounded-sm mb-4`}><stat.icon className="w-5 h-5" /></div>
                      <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{stat.label}</p>
                      <h3 className="text-xl font-black text-gray-200 mt-1 uppercase tracking-tighter">{stat.val}</h3>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-900 rounded-sm border border-gray-800 overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-950/50">
                    <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3"><BarChart3 className="w-4 h-4 text-cyan-400" /> Post-Event_Audit_Matrix</h2>
                    <button onClick={() => handleDownload('ALL')} className="bg-gray-950 border border-emerald-500/50 text-emerald-400 px-6 py-2 rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] flex items-center gap-2">
                      <Download className="w-4 h-4" /> EXPORT_DATABANK
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-950 border-b border-gray-800 text-[10px] font-black text-gray-600 uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Event_Signature</th>
                          <th className="px-6 py-4">Engagement</th>
                          <th className="px-6 py-4">Budget_Flow</th>
                          <th className="px-6 py-4 text-center">Export</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800">
                        {reportData.map((r) => (
                          <tr key={r.id} className="hover:bg-gray-800/30 transition-colors">
                            <td className="px-6 py-4"><p className="text-sm font-bold text-gray-300 uppercase tracking-widest">{r.name}</p><span className="text-[9px] font-black text-emerald-400">[{r.status}]</span></td>
                            <td className="px-6 py-4">
                              <div className="w-32 bg-gray-950 border border-gray-800 h-1.5 mb-2"><div className="bg-cyan-500 h-full shadow-[0_0_8px_#00d4ff]" style={{ width: `${r.attendance}%` }}></div></div>
                              <p className="text-[10px] font-black text-gray-500 uppercase">{r.attendance}% turnout</p>
                            </td>
                            <td className="px-6 py-4 text-[10px] font-black uppercase text-gray-400 tracking-wider">{r.spent} / {r.budget}</td>
                            <td className="px-6 py-4 text-center"><button onClick={() => handleDownload(r)} className="p-2 text-gray-600 hover:text-cyan-400 border border-gray-800 hover:border-cyan-500/50 rounded-sm transition-all"><Download className="w-4 h-4" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* LOGS MODAL */}
      {selectedLogStudent && (
        <div className="fixed inset-0 bg-gray-950/95 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-cyan-500/30 w-full max-w-md shadow-[0_0_50px_rgba(0,212,255,0.1)] rounded-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-800 flex items-center justify-between bg-gray-950">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-900 border border-cyan-500/30 text-cyan-400 rounded-sm"><Activity className="w-5 h-5" /></div>
                <div>
                  <h3 className="font-black text-gray-200 text-sm uppercase tracking-widest">{selectedLogStudent.name}</h3>
                  <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest">{selectedLogStudent.uid} // ACCESS_LOGS</p>
                </div>
              </div>
              <button onClick={() => setSelectedLogStudent(null)} className="p-2 text-gray-600 hover:text-fuchsia-500 transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-8 space-y-6 max-h-[50vh] overflow-y-auto custom-scrollbar">
              {selectedLogStudent.logs.map((log, i) => (
                <div key={i} className="relative flex gap-4 pl-4 border-l border-gray-800">
                  <div className="absolute -left-[5px] top-1 w-2 h-2 bg-cyan-500 rounded-full shadow-[0_0_8px_#00d4ff]"></div>
                  <div>
                    <p className="text-[11px] font-black text-gray-300 uppercase tracking-widest">{log.action}</p>
                    <p className="text-[10px] font-bold text-gray-600 mt-1 uppercase">TIMESTAMP: {log.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-gray-950 border-t border-gray-800 flex justify-between items-center">
              <span className="text-[10px] font-black text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-sm bg-gray-900 uppercase">REWARD: {selectedLogStudent.credits}</span>
              <button onClick={() => setSelectedLogStudent(null)} className="px-6 py-2 bg-gray-950 border border-gray-700 text-gray-500 text-[10px] font-black uppercase hover:text-white transition-all rounded-sm">ABORT_VIEW</button>
            </div>
          </div>
        </div>
      )}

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
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}
