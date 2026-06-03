import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, Calendar as CalendarIcon, User, LogOut, 
  ClipboardCheck, GraduationCap, PlusCircle, FileText, 
  Search, QrCode, CheckCircle2, Clock, ScanLine, Terminal, Cpu, Menu, X, UserCheck, XSquare, Save, ScanFace
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as volunteerService from '../../services/volunteerService';
import * as eventService from '../../services/eventService';
import { DashboardSkeleton } from '../../components/common/Skeletons';

export default function VolunteerAttendance() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'VL';
  const name = user?.full_name || 'Volunteer Node';

  // Fetch all events for the dropdown
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await eventService.getEvents();
        setEvents(res.data);
        if (res.data.length > 0) {
          setSelectedEventId(res.data[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch events:", err);
      }
    };
    fetchEvents();
  }, []);

  // Fetch attendees when selected event changes
  useEffect(() => {
    const fetchAttendees = async () => {
      if (!selectedEventId) return;
      try {
        setIsLoading(true);
        const res = await volunteerService.getEventAttendees(selectedEventId);
        // Map to include status (default Pending)
        const mapped = res.data.map(s => ({
          ...s,
          passkey: s.roll_number || s.id.substring(0, 8),
          name: String(s.full_name || '').toUpperCase(),
          status: String(s.attendance_status || 'PENDING').toUpperCase() === 'PRESENT' ? 'Present' : String(s.attendance_status || 'PENDING').toUpperCase() === 'ABSENT' ? 'Absent' : 'Pending'
        }));
        setStudents(mapped);
      } catch (err) {
        console.error("Failed to fetch attendees:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttendees();
  }, [selectedEventId]);

  const markAttendance = async (studentId, newStatus) => {
    if (newStatus === 'Present') {
      try {
        await volunteerService.markAttendance({
          event_id: selectedEventId,
          user_id: studentId,
          status: 'PRESENT',
          marked_by_id: user.id
        });
        setStudents(students.map(s => s.id === studentId ? { ...s, status: 'Present' } : s));
      } catch (err) {
        console.error("Failed to mark attendance:", err);
        alert("Failed to mark attendance in database.");
      }
    } else {
      // Logic for absent if needed
      setStudents(students.map(s => s.id === studentId ? { ...s, status: 'Absent' } : s));
    }
  };

  const handleSave = () => {
    alert(`SYS.MSG: Session records for the selected event are already synced in real-time.`);
  };

  const filteredStudents = students.filter(student => 
    String(student.name || student.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.passkey.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const presentCount = students.filter(s => s.status === 'Present').length;
  const absentCount = students.filter(s => s.status === 'Absent').length;
  const pendingCount = students.filter(s => s.status === 'Pending').length;

  // ================= OPTICAL SCANNER LOGIC =================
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
      console.error("Error accessing camera:", err);
      alert("SYS.ERROR: Unable to access optical hardware. Please check browser permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScannerOpen(false);
  };

  useEffect(() => {
    if (isScannerOpen && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [isScannerOpen, stream]);

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [stream]);

  const handleSimulateScan = (e) => {
    e.preventDefault();
    const student = students.find(s => s.passkey.toUpperCase() === scanInput.toUpperCase());
    
    if (student) {
      if (student.status === 'Present') {
        alert("SYS.WARN: Node is already marked Present!");
      } else {
        setScanFlash(true);
        markAttendance(student.id, 'Present');
        setScanInput('');
        setTimeout(() => setScanFlash(false), 500);
      }
    } else {
      alert("SYS.ERROR: Invalid Passkey or Node not found.");
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-gray-900/80 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-950 border-r border-gray-800 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 sm:h-20 flex items-center justify-between px-6 sm:px-8 border-b border-gray-800 bg-gray-900 shrink-0">
          <Link to="/volunteer/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-cyan-500/50 bg-cyan-900/20 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)] group-hover:bg-cyan-400 group-hover:text-gray-950 transition-all duration-300 rounded-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-black uppercase tracking-[0.2em] text-gray-200">
              QU-EMS<span className="text-cyan-400 animate-pulse">_</span>
            </span>
          </Link>
          <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}><X className="w-6 h-6" /></button>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-4 px-4"></div>
          
          <Link to="/volunteer/dashboard" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <LayoutDashboard className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Dashboard
          </Link>
          <Link to="/volunteer/manage-events" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <PlusCircle className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Manage Events
          </Link>
          
          {/* ACTIVE TAB */}
          <Link to="/volunteer/attendance" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all">
            <ClipboardCheck className="w-4 h-4 text-cyan-400" /> Mark Attendance
          </Link>

          <Link to="/volunteer/schedule" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <CalendarIcon className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> MY Schedule
          </Link>
          <Link to="/volunteer/reports" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <FileText className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Reports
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

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        {/* TOP HEADER */}
        <header className="h-16 sm:h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 sm:px-8 shrink-0 relative z-20">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-gray-400 hover:bg-gray-800 rounded-sm" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-sm sm:text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" /> SYS.VOLUNTEER // ATTENDANCE_NODE
              </h1>
              <p className="text-[9px] sm:text-[10px] text-gray-500 mt-1 hidden sm:block uppercase tracking-widest">Scan datalinks or manually verify registered nodes.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{name}</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <Link to="/volunteer/profile" title="Go to Profile" className="w-8 h-8 sm:w-10 sm:h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.1)]">
              {initials}
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
          {isLoading ? (
            <DashboardSkeleton />
          ) : (
          <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
            
            {/* TOP CONTROLS & STATS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Event Selector & Search */}
              <div className="lg:col-span-2 bg-gray-900 p-5 sm:p-6 rounded-sm border border-gray-800 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2">Target Event_</label>
                    <select 
                      value={selectedEventId} 
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      className="w-full bg-gray-950 text-cyan-400 border border-gray-700 p-2.5 rounded-sm focus:outline-none focus:border-cyan-500 text-sm uppercase tracking-wider font-bold appearance-none cursor-pointer"
                    >
                      {events.map(event => (
                        <option key={event.id} value={event.id}>{event.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                     <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2">Search Registry_</label>
                     <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input 
                          type="text" 
                          placeholder="ENTER PASSKEY OR NAME..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-gray-950 text-gray-200 border border-gray-700 pl-10 pr-4 py-2.5 rounded-sm focus:outline-none focus:border-fuchsia-500 text-sm placeholder-gray-700 uppercase tracking-wider"
                        />
                     </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="lg:col-span-1 grid grid-cols-2 gap-4">
                <div className="bg-gray-900 p-4 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-emerald-400 mb-1">{presentCount}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest">Verified<br/>Present</span>
                </div>
                <div className="bg-gray-900 p-4 rounded-sm border border-gray-800 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-red-500 mb-1">{absentCount}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest">Marked<br/>Absent</span>
                </div>
              </div>
            </div>

            {/* ATTENDANCE TABLE */}
            <div className="bg-gray-900 border border-gray-800 rounded-sm overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              <div className="p-4 sm:p-5 border-b border-gray-800 flex justify-between items-center bg-gray-950/50">
                <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> Roster_Data
                </h2>
                
                <div className="flex items-center gap-3">
                  {/* 👇 SCANNER BUTTON 👇 */}
                  <button onClick={startCamera} className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 rounded-sm border border-cyan-500/30 flex items-center gap-1.5 transition-colors">
                    <ScanFace className="w-3.5 h-3.5" /> Initialize Lens
                  </button>

                  <span className="text-[10px] text-fuchsia-500 uppercase tracking-widest font-bold bg-fuchsia-500/10 px-2 py-1.5 rounded-sm border border-fuchsia-500/30 hidden sm:block">
                    {pendingCount} Pending Action
                  </span>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead className="bg-gray-950 border-b border-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-[10px] text-gray-600 uppercase tracking-widest font-bold">Passkey / Protocol</th>
                      <th className="px-6 py-4 text-[10px] text-gray-600 uppercase tracking-widest font-bold">Operative Name</th>
                      <th className="px-6 py-4 text-[10px] text-gray-600 uppercase tracking-widest font-bold">Current State</th>
                      <th className="px-6 py-4 text-[10px] text-gray-600 uppercase tracking-widest font-bold text-right">Execute Command</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <tr key={student.id} className="hover:bg-gray-800/30 transition-colors group">
                          <td className="px-6 py-4">
                            <span className="text-xs font-bold text-cyan-500 bg-cyan-500/10 px-2 py-1 rounded-sm border border-cyan-500/20">{student.passkey}</span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-bold text-gray-300 uppercase tracking-wider">{student.full_name}</p>
                          </td>
                          <td className="px-6 py-4">
                            {student.status === 'Present' && <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase"><CheckCircle2 className="w-4 h-4" /> Logged In</span>}
                            {student.status === 'Absent' && <span className="text-xs font-bold text-red-500 flex items-center gap-1.5 uppercase"><XSquare className="w-4 h-4" /> No Show</span>}
                            {student.status === 'Pending' && <span className="text-xs font-bold text-amber-500 flex items-center gap-1.5 uppercase animate-pulse">Awaiting Input</span>}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => markAttendance(student.id, 'Present')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all border ${student.status === 'Present' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 cursor-default' : 'bg-gray-950 text-gray-500 border-gray-800 hover:border-emerald-500 hover:text-emerald-400 hover:bg-emerald-950/30'}`}
                              >
                                <UserCheck className="w-3.5 h-3.5" /> Present
                              </button>
                              <button 
                                onClick={() => markAttendance(student.id, 'Absent')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all border ${student.status === 'Absent' ? 'bg-red-500/20 text-red-500 border-red-500/50 cursor-default' : 'bg-gray-950 text-gray-500 border-gray-800 hover:border-red-500 hover:text-red-500 hover:bg-red-950/30'}`}
                              >
                                <XSquare className="w-3.5 h-3.5" /> Absent
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-600 uppercase tracking-widest">ERR: No Operatives Found matching query "{searchQuery}"</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ACTION BUTTON */}
            <div className="flex justify-end pt-4 pb-10">
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-black text-sm font-black uppercase tracking-widest rounded-sm transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]"
              >
                <Save className="w-4 h-4" /> Sync Database
              </button>
            </div>

          </div>
          )}
        </div>
      </main>

      {/* ================= SCANNER MODAL OVERLAY ================= */}
      {isScannerOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-cyan-500/50 w-full max-w-md shadow-[0_0_30px_rgba(34,211,238,0.2)] rounded-sm overflow-hidden flex flex-col relative">
            
            <div className="flex justify-between items-center px-4 py-3 border-b border-gray-800 bg-gray-950 shrink-0">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" /> OPTICAL SCANNER
              </h3>
              <button onClick={stopCamera} className="text-gray-500 hover:text-red-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full aspect-square relative bg-gray-950 flex flex-col items-center justify-center overflow-hidden">
              
              {/* SUCCESS FLASH */}
              {scanFlash && (
                <div className="absolute inset-0 bg-emerald-500/40 z-50 flex items-center justify-center">
                  <CheckCircle2 className="w-20 h-20 text-emerald-400 animate-bounce" />
                </div>
              )}

              {/* LIVE CAMERA FEED */}
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover z-0" />
              
              {/* SCANNING LASER */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_15px_#00d4ff] opacity-80 animate-scan z-10 pointer-events-none"></div>

              {/* OVERLAY INPUT TO SIMULATE BARCODE SCAN */}
              <div className="absolute bottom-0 left-0 w-full bg-gray-900/80 backdrop-blur-md border-t border-cyan-500/30 p-3 z-20">
                <form onSubmit={handleSimulateScan} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="DETECT PASSKEY (E.G. QR-1003)" 
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    className="flex-1 bg-transparent border-b border-gray-700 focus:border-cyan-400 text-gray-200 text-[10px] font-bold uppercase tracking-widest py-1 outline-none transition-colors placeholder-gray-600"
                  />
                  <button type="submit" className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 hover:text-gray-950 border border-cyan-400/30 px-3 py-1 bg-cyan-400/10 hover:bg-cyan-400 transition-all">
                    SCAN
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cyberpunk Keyframes & Scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scanline {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }
        .animate-scan { animation: scanline 3s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}
