import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, Search, UserCheck, XSquare, Save, 
  LayoutDashboard, Calendar, Users, CalendarDays, User, LogOut, Check, X, ShieldAlert,
  Menu, Cpu, ScanFace, CheckCircle2, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import * as volunteerService from '../../services/volunteerService';
import { deriveInitials } from '../../utils/integration';

export default function TeacherAttendance() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await eventService.getEvents();
        const available = (res.data || []).filter((event) => String(event.status || '').toUpperCase() !== 'UNVERIFIED');
        setEvents(available);
        if (available.length > 0) {
          setSelectedEventId(String(available[0].id));
        }
      } catch (err) {
        console.error('Failed to load events:', err);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchRoster = async () => {
      if (!selectedEventId) return;
      try {
        const res = await volunteerService.getEventAttendees(selectedEventId);
        const mapped = (res.data || []).map((student) => ({
          id: student.id,
          name: String(student.full_name || '').toUpperCase(),
          passkey: student.roll_number || student.id?.substring(0, 8) || 'NODE',
          status: String(student.attendance_status || student.registration_status || 'PENDING').toUpperCase() === 'PRESENT' ? 'Present' : String(student.attendance_status || 'PENDING').toUpperCase() === 'ABSENT' ? 'Absent' : 'Pending',
          initials: deriveInitials(student.full_name),
          timestamp: student.attendance_timestamp,
        }));
        setStudents(mapped);
      } catch (err) {
        console.error('Failed to load roster:', err);
      }
    };

    fetchRoster();
  }, [selectedEventId]);

  // ================= LOGIC =================
  const markAttendance = async (id, newStatus) => {
    if (newStatus !== 'Present') {
      setStudents(students.map(student => 
        student.id === id ? { ...student, status: newStatus } : student
      ));
      return;
    }

    try {
      await volunteerService.markAttendance({
        event_id: selectedEventId,
        user_id: id,
        status: 'PRESENT',
        marked_by_id: user?.id || 'system',
      });
      setStudents(students.map(student => 
        student.id === id ? { ...student, status: newStatus } : student
      ));
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to record attendance.');
    }
  };

  const handleSave = () => {
    alert(`SYS.MSG: Attendance data for [${events.find((event) => String(event.id) === String(selectedEventId))?.title || 'selected event'}] synced to mainframe.`);
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.passkey.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const presentCount = students.filter(s => s.status === 'Present').length;
  const absentCount = students.filter(s => s.status === 'Absent').length;
  const pendingCount = students.filter(s => s.status === 'Pending').length;

  // ================= SCANNER LOGIC =================
  const videoRef = useRef(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [stream, setStream] = useState(null);
  const [scanInput, setScanInput] = useState('');
  const [scanFlash, setScanFlash] = useState(false);

  const startCamera = async () => {
    setIsScannerOpen(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
    } catch (err) {
      alert("SYS.ERROR: Unable to access optical hardware.");
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
    setStream(null);
    setIsScannerOpen(false);
  };

  const handleSimulateScan = (e) => {
    e.preventDefault();
    const student = students.find(s => s.passkey.toUpperCase() === scanInput.toUpperCase());
    if (student) {
      setScanFlash(true);
      markAttendance(student.id, 'Present');
      setScanInput('');
      setTimeout(() => setScanFlash(false), 500);
    } else {
      alert("SYS.ERROR: Invalid Passkey.");
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden">
      
      {/* ================= SIDEBAR ================= */}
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
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><LayoutDashboard className="w-5 h-5" /> Dashboard</Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><Calendar className="w-5 h-5" /> Manage Events</Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold"><UserCheck className="w-5 h-5" /> Attendance</Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><Users className="w-5 h-5" /> Approvals & Heads</Link>
          <Link to="/teacher/schedule" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><CalendarDays className="w-5 h-5" /> My Schedule</Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold"><User className="w-5 h-5" /> Profile</Link>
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

        {/* HEADER */}
        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 text-gray-400 hover:bg-gray-800 rounded-sm" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-fuchsia-500" /> Attendance_Registry
              </h1>
              <p className="text-[10px] text-[#00d4ff] mt-1 uppercase font-bold tracking-[0.2em] opacity-70">AUTH_MODE: FACULTY OVERRIDE</p>
            </div>
          </div>
          <Link to="/teacher/profile" className="w-10 h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </Link>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar"><div className="max-w-6xl mx-auto space-y-8">
            
            {/* STATS & FILTERS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Event & Search Selector */}
              <div className="lg:col-span-2 bg-gray-900 p-6 rounded-sm border border-gray-800 flex flex-col gap-4 hover:border-cyan-500/30 transition-all group">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Target_Event_</label>
                    <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} className="w-full bg-gray-950 text-cyan-400 border border-gray-800 p-2.5 rounded-sm focus:outline-none focus:border-cyan-500 text-xs uppercase tracking-widest font-bold appearance-none cursor-pointer transition-all">
                      {events.map((event) => (
                        <option key={event.id} value={event.id}>{event.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                     <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Search_Registry_</label>
                     <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-600 group-hover:text-cyan-500 transition-colors" />
                        <input type="text" placeholder="PASSKEY OR NAME..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-gray-950 text-gray-200 border border-gray-800 pl-10 pr-4 py-2.5 rounded-sm focus:outline-none focus:border-fuchsia-500 text-xs placeholder-gray-700 uppercase tracking-widest transition-all" />
                     </div>
                  </div>
                </div>
              </div>

              {/* Stats Counters */}
              <div className="lg:col-span-2 grid grid-cols-3 gap-4">
                <div className="bg-gray-900 p-4 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center hover:border-emerald-500/50 transition-all">
                  <span className="text-3xl font-black text-emerald-400">{presentCount}</span>
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mt-1">Verified_Present</span>
                </div>
                <div className="bg-gray-900 p-4 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center hover:border-red-500/50 transition-all">
                  <span className="text-3xl font-black text-red-500">{absentCount}</span>
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mt-1">Marked_Absent</span>
                </div>
                <div className="bg-gray-900 p-4 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center hover:border-amber-500/50 transition-all">
                  <span className="text-3xl font-black text-amber-500">{pendingCount}</span>
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mt-1">Pending_Scan</span>
                </div>
              </div>
            </div>

            {/* TABLE SECTION */}
            <div className="bg-gray-900 border border-gray-800 rounded-sm overflow-hidden shadow-2xl relative">
              <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-gray-950/50">
                <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Live_Roster_Feed_
                </h2>
                <button onClick={startCamera} className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold bg-gray-950 hover:bg-cyan-500/10 px-4 py-2 rounded-sm border border-cyan-500/50 flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(0,212,255,0.1)]">
                  <ScanFace className="w-4 h-4" /> Initialize Optical Lens
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead className="bg-gray-950/80 border-b border-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Passkey_ID</th>
                      <th className="px-6 py-4 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Operative_Name</th>
                      <th className="px-6 py-4 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Current_Status</th>
                      <th className="px-6 py-4 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold text-right">Execute_Command</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="text-xs font-bold text-cyan-500 bg-cyan-900/20 px-2 py-1 rounded-sm border border-cyan-500/30">{student.passkey}</span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-gray-200 uppercase tracking-wider group-hover:text-white">{student.name}</p>
                        </td>
                        <td className="px-6 py-4">
                          {student.status === 'Present' && <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1.5 uppercase"><Check className="w-3.5 h-3.5" /> Logged_In</span>}
                          {student.status === 'Absent' && <span className="text-[10px] font-bold text-red-500 flex items-center gap-1.5 uppercase"><X className="w-3.5 h-3.5" /> No_Show</span>}
                          {student.status === 'Pending' && <span className="text-[10px] font-bold text-amber-500 flex items-center gap-1.5 uppercase animate-pulse tracking-tighter">Awaiting_Sync</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-3">
                            <button onClick={() => markAttendance(student.id, 'Present')} className={`px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all border ${student.status === 'Present' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : 'bg-gray-950 text-gray-600 border-gray-800 hover:border-emerald-500 hover:text-emerald-400'}`}>Present</button>
                            <button onClick={() => markAttendance(student.id, 'Absent')} className={`px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all border ${student.status === 'Absent' ? 'bg-red-500/20 text-red-500 border-red-500/50' : 'bg-gray-950 text-gray-600 border-gray-800 hover:border-red-500 hover:text-red-500'}`}>Absent</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SYNC BUTTON */}
            <div className="flex justify-end pb-12">
              <button onClick={handleSave} className="flex items-center gap-2 px-10 py-4 bg-gray-950 border border-cyan-500 text-cyan-400 text-xs font-black uppercase tracking-[0.2em] rounded-sm transition-all hover:bg-cyan-500 hover:text-black shadow-[0_0_20px_rgba(0,212,255,0.2)]">
                <Save className="w-4 h-4" /> Sync_Registry_Mainframe
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ================= OPTICAL SCANNER MODAL ================= */}
      {isScannerOpen && (
        <div className="fixed inset-0 bg-gray-950/95 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-cyan-500/50 w-full max-w-md shadow-[0_0_40px_rgba(0,212,255,0.2)] rounded-sm overflow-hidden flex flex-col relative">
            <div className="flex justify-between items-center px-5 py-4 border-b border-gray-800 bg-gray-950">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" /> OPTICAL_SCAN_INTERFACE
              </h3>
              <button onClick={stopCamera} className="text-gray-500 hover:text-fuchsia-500 transition-colors"><X className="w-6 h-6" /></button>
            </div>

            <div className="w-full aspect-square relative bg-black flex flex-col items-center justify-center overflow-hidden">
              {scanFlash && <div className="absolute inset-0 bg-emerald-500/40 z-50 flex items-center justify-center"><CheckCircle2 className="w-24 h-24 text-emerald-400 animate-ping" /></div>}
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover opacity-60 z-0" />
              <div className="absolute top-0 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_15px_#00d4ff] opacity-80 animate-scan z-10"></div>
              
              <div className="absolute bottom-0 left-0 w-full bg-gray-900/90 border-t border-cyan-500/30 p-4 z-20">
                <form onSubmit={handleSimulateScan} className="flex gap-2">
                  <input type="text" placeholder="DETECT_PASSKEY..." value={scanInput} onChange={(e) => setScanInput(e.target.value)} className="flex-1 bg-transparent border-b border-gray-700 focus:border-cyan-400 text-gray-200 text-[10px] font-bold uppercase tracking-widest py-2 outline-none" autoFocus />
                  <button type="submit" className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 border border-cyan-400/30 px-4 py-2 hover:bg-cyan-400 hover:text-black transition-all">SCAN</button>
                </form>
              </div>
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
        @keyframes scanline { 0% { transform: translateY(0); } 50% { transform: translateY(400px); } 100% { transform: translateY(0); } }
        .animate-scan { animation: scanline 3s linear infinite; }
      `}} />
    </div>
  );
}
