import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar as CalendarIcon, User, LogOut, 
  ClipboardCheck, MapPin, Clock, PlusCircle, FileText,
  ShieldCheck, Award, ChevronLeft, ChevronRight, BellRing, 
  Terminal, Cpu, Hexagon, Star, Download, Loader2, ListTodo
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { jsPDF } from "jspdf"; 
import * as eventService from '../../services/eventService';
import { decodeEventMetadata } from '../../utils/integration';
import { ScheduleSkeleton } from '../../components/common/Skeletons';

export default function VolunteerSchedule() {
  const location = useLocation(); 
  
  const [selectedDate, setSelectedDate] = useState(new Date().getDate()); 
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'schedule');
  const [isDownloading, setIsDownloading] = useState(false);

  // 👇 ADDED: Dynamic Calendar State Logic 👇
  const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); // Default to April 2026
  const [isLoading, setIsLoading] = useState(true);
  const [scheduleData, setScheduleData] = useState([
    { id: 1, date: "14 April 2026", day: 14, time: "10:00 AM - 14:00 PM", task: "Registration Desk Support", venue: "Main Auditorium Gate", status: "ACTIVE", type: "CRITICAL" },
  ]);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
    const loadEvents = async () => {
      try {
        const res = await eventService.getEvents();
        const mapped = (res.data || []).map((event, index) => {
          const date = new Date(event.date);
          const metadata = decodeEventMetadata(event.description);
          return {
            id: event.id,
            date: date.toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }),
            day: date.getDate(),
            time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            task: event.title,
            venue: event.location,
            status: event.isPastEvent ? 'ENDED' : (String(event.status || '').toUpperCase() === 'VERIFIED' ? 'ACTIVE' : 'PENDING'),
            type: metadata.type || (index % 2 === 0 ? 'CRITICAL' : 'NORMAL'),
          };
        });
        if (mapped.length > 0) {
          setScheduleData(mapped);
          setSelectedDate(mapped[0].day);
        }
      } catch (err) {
        console.error('Failed to load volunteer schedule:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, [location.state]);

  const nextShift = scheduleData[0];
  const shiftDays = scheduleData.map(s => s.day);

  // 👇 ADDED: Calendar Helper Functions 👇
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const blanks = Array(getFirstDayOfMonth(year, month)).fill(null);
  const daysInMonthArray = Array.from({length: getDaysInMonth(year, month)}, (_, i) => i + 1);
  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  
  // SECURE NULL CHECK: Only show shift details if the selected month is April 2026
  const activeShiftDetails = (month === 3 && year === 2026) ? scheduleData.find(shift => shift.day === selectedDate) || null : null;

  // ================= PDF GENERATOR FUNCTION =================
  const extractCertificate = (certName, date, role) => {
    setIsDownloading(true);

    setTimeout(() => {
      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

      doc.setFillColor(10, 10, 15); 
      doc.rect(0, 0, 842, 595, 'F');

      doc.setDrawColor(0, 212, 255); 
      doc.setLineWidth(2);
      doc.rect(20, 20, 802, 555);
      doc.rect(25, 25, 792, 545);

      doc.setTextColor(0, 212, 255);
      doc.setFont("courier", "bold");
      doc.setFontSize(36);
      doc.text("CERTIFICATE OF OPERATION", 421, 140, { align: "center" });

      doc.setTextColor(107, 114, 128); 
      doc.setFontSize(14);
      doc.text("THIS DATABLOCK VERIFIES THAT ENTITY:", 421, 210, { align: "center" });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(48);
      doc.text(JSON.parse(localStorage.getItem('user'))?.full_name?.toUpperCase() || 'USER', 421, 270, { align: "center" });

      doc.setTextColor(107, 114, 128);
      doc.setFontSize(14);
      doc.text(`EXECUTED DUTIES AS [ ${role.toUpperCase()} ] FOR:`, 421, 330, { align: "center" });

      doc.setTextColor(217, 70, 239);
      doc.setFontSize(28);
      doc.text(certName.toUpperCase(), 421, 380, { align: "center" });

      const hash = Math.random().toString(36).substring(2, 15).toUpperCase();
      doc.setTextColor(75, 85, 99);
      doc.setFontSize(10);
      doc.text(`LOG_DATE: ${date}`, 50, 500);
      doc.text(`AUTH_NODE: CAMPUS_SYNC_MAINFRAME`, 50, 520);
      doc.text(`ENCRYPTION_HASH: 0x${hash}`, 50, 540);

      doc.save(`CERT_${certName.replace(/\s+/g, '_')}.pdf`);
      setIsDownloading(false);
    }, 1500);
  };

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
          <Link to="/volunteer/manage-events" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <PlusCircle className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Manage Events
          </Link>
          <Link to="/volunteer/attendance" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <ClipboardCheck className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Mark Attendance
          </Link>
          
          {/* ACTIVE TAB */}
          <Link to="/volunteer/schedule" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all group">
            <CalendarIcon className="w-4 h-4 text-cyan-400" /> MY Schedule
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
        
        <header className="h-20 bg-gray-900 flex items-center justify-between px-8 shrink-0 border-b border-gray-800 relative z-20">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.VOLUNTEER // SCHEDULE
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Manage duty timelines and view extracted records.</p>
          </div>
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{JSON.parse(localStorage.getItem('user'))?.full_name || 'User'}</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <Link to="/volunteer/profile" title="Go to Profile" className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.1)]"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {isLoading ? (
            <ScheduleSkeleton />
          ) : (
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            
            {/* Header Banner */}
            <div className="bg-gray-900 rounded-sm p-8 text-gray-300 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
              
              <div className="relative z-10">
                <span className="bg-gray-950 border border-gray-700 px-2 py-1 rounded-sm text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3 inline-block">
                  TIMELINE_OVERVIEW
                </span>
                <h1 className="text-2xl font-black tracking-widest uppercase text-white mb-2">{new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }).replace(' ', '_')}_SHIFTS</h1>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest max-w-md">
                  You have 4 shifts scheduled this cycle. Initialize connections 15 mins prior.
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-4 w-full lg:w-auto">
                <div 
                  onClick={() => { setActiveTab('schedule'); setSelectedDate(nextShift.day); setCurrentMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); }}
                  className="bg-gray-950 border border-cyan-500/50 px-5 py-3.5 rounded-sm flex items-center gap-4 hover:bg-cyan-900/20 hover:border-cyan-400 transition-all cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.1)] flex-1 lg:flex-none group/card"
                >
                  <div className="p-2.5 bg-cyan-900/30 border border-cyan-500/50 rounded-sm">
                    <BellRing className="w-5 h-5 text-cyan-400 group-hover/card:animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[9px] text-cyan-500 font-bold uppercase tracking-widest">NEXT_SHIFT_PROTOCOL</p>
                    <p className="text-sm font-bold text-gray-200 mt-1 uppercase tracking-wider">
                      {nextShift.date.split(' ')[0]} {nextShift.date.split(' ')[1]} <span className="text-[10px] text-gray-500">@ {nextShift.time.split(' - ')[0]}</span>
                    </p>
                  </div>
                </div>
                
                <div 
                  onClick={() => setActiveTab('achievements')}
                  className="bg-fuchsia-900/20 border border-fuchsia-500/50 px-5 py-3.5 rounded-sm flex items-center gap-4 hover:bg-fuchsia-900/40 transition-all cursor-pointer shadow-[0_0_10px_rgba(217,70,239,0.1)] flex-1 lg:flex-none group/card"
                >
                   <div className="p-2.5 bg-fuchsia-950 border border-fuchsia-500/30 rounded-sm group-hover/card:shadow-[0_0_10px_#d946ef] transition-all">
                     <ShieldCheck className="w-5 h-5 text-fuchsia-400" />
                   </div>
                   <div>
                     <p className="text-[9px] text-fuchsia-400 font-bold uppercase tracking-widest">VERIFIED_RECORDS</p>
                     <p className="text-sm font-bold text-gray-200 mt-1 uppercase tracking-wider">03 EXTRACTED <span className="text-[9px] text-gray-500 group-hover/card:text-white transition-colors">» VIEW</span></p>
                   </div>
                </div>
              </div>
            </div>

            {/* 👇 TAB NAVIGATION 👇 */}
            <div className="flex items-center gap-8 border-b border-gray-800 px-4">
              <button 
                onClick={() => setActiveTab('schedule')}
                className={`py-4 text-[10px] font-bold uppercase tracking-widest transition-all relative ${activeTab === 'schedule' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                [ DUTY_TIMELINE ]
                {activeTab === 'schedule' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00d4ff]"></span>}
              </button>
              <button 
                onClick={() => setActiveTab('achievements')}
                className={`py-4 text-[10px] font-bold uppercase tracking-widest transition-all relative ${activeTab === 'achievements' ? 'text-fuchsia-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                [ RECORDS & ACHIEVEMENTS ]
                {activeTab === 'achievements' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-fuchsia-400 shadow-[0_0_10px_#d946ef]"></span>}
              </button>
            </div>

            {/* ===================== VIEW 1: SCHEDULE ===================== */}
            {activeTab === 'schedule' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    
                    {/* 👇 DYNAMIC CALENDAR HEADER 👇 */}
                    <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                      <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-widest">
                                                {monthNames[month]}_{year}
                      </h2>
                      <div className="flex gap-2">
                        <button onClick={prevMonth} className="p-1.5 rounded-sm border border-gray-800 hover:border-cyan-500/50 hover:bg-cyan-900/20 text-gray-500 hover:text-cyan-400 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                        <button onClick={nextMonth} className="p-1.5 rounded-sm border border-gray-800 hover:border-cyan-500/50 hover:bg-cyan-900/20 text-gray-500 hover:text-cyan-400 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                        <div key={day} className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">{day}</div>
                      ))}
                    </div>
                    
                    {/* 👇 DYNAMIC CALENDAR GRID 👇 */}
                    <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center">
                      {blanks.map((_, i) => <div key={`empty-${i}`} className="p-2"></div>)}
                      
                      {daysInMonthArray.map(day => {
                        // Check if it's April 2026 to light up the shift dots
                        const isShift = (month === new Date().getMonth() && year === new Date().getFullYear()) ? shiftDays.includes(day) : false;
                        const isSelected = day === selectedDate; 
                        
                        return (
                          <div key={day} className="p-1" onClick={() => setSelectedDate(day)}>
                            <div className={`w-8 h-8 mx-auto flex flex-col items-center justify-center rounded-sm text-xs font-bold cursor-pointer transition-all border relative
                              ${isSelected ? 'bg-cyan-500 text-gray-950 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 
                                isShift ? 'bg-cyan-900/10 text-cyan-400 border-cyan-500/30 hover:border-cyan-500/80' : 
                                'bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-600'}`}
                            >
                              <span>{day}</span>
                              {isShift && !isSelected && <div className="absolute bottom-1 w-1 h-1 bg-cyan-400 rounded-none shadow-[0_0_5px_#00d4ff]"></div>}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className={`rounded-sm p-6 border shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300 ${activeShiftDetails ? 'bg-cyan-900/10 border-cyan-500/30' : 'bg-gray-900 border-gray-800'}`}>
                    <h3 className="font-bold text-gray-200 mb-4 flex items-center gap-2 uppercase tracking-widest text-xs border-b border-gray-800 pb-3">
                      <Terminal className="w-4 h-4 text-cyan-500" /> 
                      LOG: {selectedDate < 10 ? `0${selectedDate}` : selectedDate}.{String(month + 1).padStart(2, '0')}.{year}
                    </h3>
                    
                    {activeShiftDetails ? (
                      <div className="space-y-3">
                        <div className="bg-gray-950 p-4 rounded-sm border border-gray-800 shadow-sm relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
                          <div className={`absolute top-0 left-0 w-1 h-full ${activeShiftDetails.type === 'CRITICAL' ? 'bg-fuchsia-500' : 'bg-cyan-500'}`}></div>
                          <h4 className="font-bold text-gray-200 text-xs mb-3 uppercase tracking-wider pl-2">{activeShiftDetails.task}</h4>
                          <p className="text-[10px] text-gray-500 flex items-center gap-2 mb-2 font-bold uppercase tracking-widest pl-2"><Clock className="w-3.5 h-3.5 text-cyan-500/70" /> {activeShiftDetails.time}</p>
                          <p className="text-[10px] text-gray-500 flex items-center gap-2 font-bold uppercase tracking-widest pl-2"><MapPin className="w-3.5 h-3.5 text-fuchsia-500/70" /> LOC: {activeShiftDetails.venue}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 bg-gray-950 border border-dashed border-gray-800 rounded-sm">
                        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">NO_ACTIVE_DUTIES_FOUND</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-2 bg-gray-900 rounded-sm p-8 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-800">
                    <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2 uppercase tracking-widest">
                      <ListTodo className="w-4 h-4 text-cyan-500" /> ALL_UPCOMING_SHIFTS
                    </h2>
                  </div>

                  <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-cyan-500/50 before:via-gray-800 before:to-transparent">
                    {scheduleData.map((shift) => {
                      // Only highlight if we are in April 2026 AND on the selected date
                      const isHighlighted = (month === 3 && year === 2026) && shift.day === selectedDate;
                      
                      return (
                        <div key={shift.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group cursor-pointer" onClick={() => { setSelectedDate(shift.day); setCurrentMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); }}>
                          <div className={`flex items-center justify-center w-10 h-10 rounded-sm border shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10 transition-all ${isHighlighted ? 'bg-cyan-500 border-cyan-400 text-gray-950 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'bg-gray-950 border-gray-800 text-gray-500 hover:border-cyan-500/50 hover:text-cyan-400'}`}>
                            <Terminal className="w-4 h-4" />
                          </div>
                          <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-sm border transition-all relative overflow-hidden ${isHighlighted ? 'bg-cyan-900/10 border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transform scale-[1.02]' : 'bg-gray-950 border-gray-800 shadow-sm hover:border-gray-700'}`}>
                            {isHighlighted && <div className="absolute top-0 right-0 w-8 h-8 bg-cyan-500/10 blur-xl rounded-full"></div>}
                            
                            <div className="flex justify-between items-start mb-3 relative z-10">
                              <span className={`text-[10px] font-bold uppercase tracking-widest ${isHighlighted ? 'text-cyan-400' : 'text-gray-500'}`}>{shift.date}</span>
                              {shift.type === 'CRITICAL' ? (
                                <span className="bg-fuchsia-900/30 text-fuchsia-400 border border-fuchsia-500/50 text-[8px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest">CRITICAL</span>
                              ) : (
                                <span className="bg-gray-800 border border-gray-700 text-gray-400 text-[8px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest">NORMAL</span>
                              )}
                            </div>
                            <h3 className="text-sm font-bold text-gray-200 mb-4 uppercase tracking-wider relative z-10">{shift.task}</h3>
                            <div className="space-y-2 relative z-10">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-cyan-500/70" /> {shift.time}</p>
                              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-fuchsia-500/70" /> LOC: {shift.venue}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ===================== VIEW 2: ACHIEVEMENTS (WITH PDF GENERATOR) ===================== */}
            {activeTab === 'achievements' && (
              <div className="space-y-8 animate-fade-in">
                
                <div className="bg-gray-900 rounded-sm p-8 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
                    <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2 uppercase tracking-widest">
                      <Award className="w-4 h-4 text-fuchsia-500" /> EXTRACTED_CERTIFICATES (3)
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { name: "Annual Tech Fest 2025", role: "Event Coordinator", date: "15.12.2025" },
                      { name: "Cyber Security Workshop", role: "Technical Support", date: "20.01.2026" },
                      { name: "Inter-College Sports Meet", role: "Registration Lead", date: "10.02.2026" }
                    ].map((cert, idx) => (
                      <div key={idx} className="bg-gray-950 rounded-sm p-6 border border-gray-800 hover:border-fuchsia-500/50 transition-all group relative overflow-hidden flex flex-col">
                        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-0"></div>
                        
                        <div className="w-12 h-12 bg-gray-900 border border-gray-800 rounded-sm flex items-center justify-center mb-5 group-hover:border-fuchsia-500/50 transition-colors relative z-10">
                          <ShieldCheck className="w-5 h-5 text-gray-500 group-hover:text-fuchsia-400 transition-colors" />
                        </div>
                        <h4 className="font-bold text-gray-200 text-xs mb-2 uppercase tracking-wider relative z-10 flex-1">{cert.name}</h4>
                        <p className="text-[10px] text-fuchsia-400/80 font-bold uppercase tracking-widest mb-4 relative z-10">ROLE: {cert.role}</p>
                        <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-5 relative z-10 border-t border-gray-800 pt-3">ISSUED: {cert.date}</p>
                        
                        <button 
                          onClick={() => extractCertificate(cert.name, cert.date, cert.role)}
                          disabled={isDownloading}
                          className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-fuchsia-900/20 text-gray-400 hover:text-fuchsia-400 text-[9px] font-bold uppercase tracking-widest py-3 rounded-sm border border-gray-800 hover:border-fuchsia-500/50 transition-all relative z-10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isDownloading ? (
                            <><Loader2 className="w-3 h-3 animate-spin" /> EXTRACTING...</>
                          ) : (
                            <><Download className="w-3 h-3" /> [ EXTRACT_DATABLOCK ]</>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-900 rounded-sm p-8 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2 mb-8 border-b border-gray-800 pb-4 uppercase tracking-widest">
                    <Hexagon className="w-4 h-4 text-cyan-500" /> CLEARANCE_MODULES (4)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="bg-gray-950 p-6 rounded-sm border border-gray-800 text-center flex flex-col items-center hover:border-emerald-500/50 group transition-colors cursor-default">
                      <div className="w-12 h-12 rounded-sm bg-emerald-900/10 border border-emerald-500/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(52,211,153,0.2)]">
                        <Award className="w-5 h-5 text-emerald-500" />
                      </div>
                      <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Top 10%</p>
                      <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1 font-bold">Attendance</p>
                    </div>
                    
                    <div className="bg-gray-950 p-6 rounded-sm border border-gray-800 text-center flex flex-col items-center hover:border-cyan-500/50 group transition-colors cursor-default">
                      <div className="w-12 h-12 rounded-sm bg-cyan-900/10 border border-cyan-500/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                        <Cpu className="w-5 h-5 text-cyan-500" />
                      </div>
                      <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Fast IO</p>
                      <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1 font-bold">Early Bird</p>
                    </div>

                    <div className="bg-gray-950 p-6 rounded-sm border border-gray-800 text-center flex flex-col items-center hover:border-blue-500/50 group transition-colors cursor-default">
                      <div className="w-12 h-12 rounded-sm bg-blue-900/10 border border-blue-500/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                        <Star className="w-5 h-5 text-blue-500" />
                      </div>
                      <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">5 Shifts</p>
                      <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1 font-bold">Milestone</p>
                    </div>

                    <div className="bg-gray-950 p-6 rounded-sm border border-gray-800 text-center flex flex-col items-center hover:border-fuchsia-500/50 group transition-colors cursor-default">
                      <div className="w-12 h-12 rounded-sm bg-fuchsia-900/10 border border-fuchsia-500/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(217,70,239,0.2)]">
                        <ShieldCheck className="w-5 h-5 text-fuchsia-500" />
                      </div>
                      <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Verified</p>
                      <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1 font-bold">Account</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
          )}
        </div>
      </main>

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
