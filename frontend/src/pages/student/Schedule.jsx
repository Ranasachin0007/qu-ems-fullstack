import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { Calendar as CalendarIcon, Clock, MapPin, BookOpen, ChevronLeft, ChevronRight, Terminal, Cpu, AlertTriangle, Compass } from 'lucide-react';
import * as studentService from '../../services/studentService';
import { decodeEventMetadata } from '../../utils/integration';
import { ScheduleSkeleton } from '../../components/common/Skeletons';

export default function Schedule() {
  const location = useLocation();

  // ================= DYNAMIC CALENDAR LOGIC =================
  const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); // Default to April 2026
  
  // Format incoming integer dates (like 15) to YYYY-MM-DD for the functional calendar
  const formatInitialDate = (dateParam) => {
    const d = new Date();
    const currentYear = d.getFullYear();
    const currentMonth = String(d.getMonth() + 1).padStart(2, '0');
    if (!dateParam) return `${currentYear}-${currentMonth}-${String(d.getDate()).padStart(2, '0')}`;
    if (typeof dateParam === 'number') return `${currentYear}-${currentMonth}-${String(dateParam).padStart(2, '0')}`;
    return dateParam;
  };
  
  const [selectedDate, setSelectedDate] = useState(formatInitialDate(location.state?.selectedDate));

  useEffect(() => {
    if (location.state?.selectedDate) {
      setSelectedDate(formatInitialDate(location.state.selectedDate));
    }
  }, [location.state]);

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const formatDateString = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const blanks = Array(getFirstDayOfMonth(year, month)).fill(null);
  const daysInMonthArray = Array.from({length: getDaysInMonth(year, month)}, (_, i) => i + 1);
  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // ================= DYNAMIC DATA LOGIC =================
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));
  const initials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'ST';
  const name = user?.full_name || 'Student Node';
  const course = user?.course || 'UNASSIGNED';

  useEffect(() => {
    const fetchTickets = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const res = await studentService.getMyTickets(user.id);
        setTickets(res.data);
      } catch (err) {
        console.error("Failed to fetch schedule data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, [user?.id]);

  // Convert tickets to schedule dictionary
  const scheduleData = {};
  tickets.forEach(ticket => {
    const dateStr = new Date(ticket.date).toISOString().split('T')[0];
    if (!scheduleData[dateStr]) {
      scheduleData[dateStr] = { classes: [], events: [] };
    }
    const metadata = decodeEventMetadata(ticket.description);
    scheduleData[dateStr].events.push({
      id: ticket.id,
      title: ticket.title,
      directive: metadata.notes || "No directive provided.",
      type: "REGISTERED_EVENT",
      theme: "cyan",
      time: new Date(ticket.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      room: ticket.location
    });
  });

  const currentDayData = scheduleData[selectedDate] || { classes: [], events: [] };
  const todaysClasses = currentDayData.classes; // Still empty until backend supports it
  const todaysEvents = currentDayData.events;

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      {/* Background Grid Pattern for texture */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      {/* ================= SIDEBAR ================= */}
      <Sidebar />

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 overflow-auto relative z-10 custom-scrollbar">
        
        {/* ================= HEADER ================= */}
        <div className="bg-gray-900 px-8 py-6 border-b border-gray-800 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <div className="p-3 border border-cyan-500/30 bg-cyan-900/20 text-cyan-400 rounded-sm shadow-[0_0_10px_rgba(34,211,238,0.1)]">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                 SYS.SCHEDULE // MY_SCHEDULE
              </h1>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1 hidden sm:block">Plan operation cycles and track mainframe events.</p>
            </div>
          </div>

          {/* PROFILE SECTION */}
          <div className="flex items-center gap-3 pl-4">
            <Link to="/student/profile" className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:bg-cyan-900/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all cursor-pointer shrink-0">
              {initials}
            </Link>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider leading-none">{name}</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">{course}</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <ScheduleSkeleton />
        ) : (
        <div className="p-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* ================= LEFT COLUMN: CALENDAR WIDGET ================= */}
            <div className="xl:col-span-1">
              <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 sticky top-28 relative group">
                
                {/* Decorative Port Label */}
                <div className="absolute top-0 right-0 p-1.5 text-[9px] text-gray-700 font-bold uppercase tracking-widest">PORT_443</div>

                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
                  <h2 className="text-lg font-bold text-cyan-400 uppercase tracking-widest">
                    {monthNames[month]}_{year}
                  </h2>
                  <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-1.5 rounded-sm border border-gray-800 hover:border-cyan-500/50 hover:bg-cyan-900/20 text-gray-500 hover:text-cyan-400 transition-colors">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={nextMonth} className="p-1.5 rounded-sm border border-gray-800 hover:border-cyan-500/50 hover:bg-cyan-900/20 text-gray-500 hover:text-cyan-400 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Days of Week */}
                <div className="grid grid-cols-7 gap-2 mb-4 text-center">
                  {weekDays.map(day => (
                    <span key={day} className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
                      {day}
                    </span>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-y-3 gap-x-2 text-center">
                  {/* Empty slots for starting day of month */}
                  {blanks.map((_, i) => <div key={`blank-${i}`} className="p-2"></div>)}
                  
                  {/* Populated Days */}
                  {daysInMonthArray.map(day => {
                    const dateString = formatDateString(year, month, day);
                    const isSelected = selectedDate === dateString;
                    const hasEvent = !!scheduleData[dateString];

                    return (
                      <button 
                        key={day}
                        onClick={() => setSelectedDate(dateString)}
                        className={`
                          w-9 h-9 mx-auto rounded-sm flex flex-col items-center justify-center text-xs font-bold transition-all border relative
                          ${isSelected 
                            ? 'bg-cyan-500 text-gray-950 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' 
                            : 'bg-gray-950 text-gray-400 border-gray-800 hover:border-cyan-500/50 hover:text-cyan-400'
                          }
                        `}
                      >
                        <span>{day}</span>
                        {/* Neon Dots for event days */}
                        {hasEvent && (
                          <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-none ${isSelected ? 'bg-gray-900 shadow-none' : 'bg-fuchsia-500 shadow-[0_0_5px_#d946ef]'}`}></span>
                        )}
                      </button>
                    )
                  })}
                </div>
                
                {/* Mini Legend */}
                <div className="mt-8 pt-4 border-t border-gray-800 flex items-center justify-between text-[9px] uppercase tracking-widest font-bold text-gray-500">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-none bg-fuchsia-500 shadow-[0_0_5px_#d946ef]"></span> System_Event
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-none bg-cyan-500 shadow-[0_0_5px_#00d4ff]"></span> Active_Node
                  </div>
                </div>
              </div>
            </div>

            {/* ================= RIGHT COLUMN: TIMETABLE ================= */}
            <div className="xl:col-span-2">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 border-b border-gray-800 pb-4 gap-4">
                <h2 className="text-lg font-bold text-gray-200 uppercase tracking-widest flex items-center gap-2">
                  {/* Formats YYYY-MM-DD into DD.MM.YYYY */}
                  <Terminal className="w-4 h-4 text-cyan-500" /> [ ACTIVE_LOG: {selectedDate.split('-').reverse().join('.')} ]
                </h2>
                <span className="bg-cyan-900/30 border border-cyan-500/50 text-cyan-400 px-3 py-1 rounded-sm text-[10px] uppercase tracking-widest font-bold">
                  {todaysClasses.length} Cycles_Found
                </span>
              </div>

              {/* === Dynamic State Rendering === */}
              {todaysClasses.length === 0 && todaysEvents.length === 0 ? (
                // EMPTY STATE
                <div className="flex flex-col items-center justify-center py-16 border border-dashed border-gray-800 bg-gray-900/50 rounded-sm">
                  <Compass className="w-12 h-12 text-gray-700 mb-4" />
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">NO_ACTIVE_PROCESSES_FOUND</p>
                  <p className="text-gray-600 text-[10px] uppercase tracking-widest mt-2">Select a highlighted node to view logs.</p>
                </div>
              ) : (
                // POPULATED STATE
                <div className="space-y-4">
                  {todaysClasses.map((item) => (
                    <div key={item.id} className={`flex bg-gray-900 rounded-sm border border-gray-800 overflow-hidden transition-all cursor-pointer group relative ${item.hover}`}>
                      
                      {/* Glowing Left Border */}
                      <div className={`w-1 ${item.bg.replace('/20', '')}`}></div>
                      
                      <div className="flex-1 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        
                        {/* Left: Subject Info */}
                        <div className="flex items-center gap-5">
                          <div className={`w-12 h-12 rounded-sm border ${item.border} ${item.bg} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                            <BookOpen className={`w-5 h-5 ${item.text}`} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-gray-200 group-hover:text-white uppercase tracking-widest transition-colors">{item.subject}</h3>
                            <span className="inline-block mt-2 px-2 py-0.5 bg-gray-950 border border-gray-800 text-gray-500 text-[9px] font-bold rounded-sm uppercase tracking-widest">
                              TYPE: {item.type}
                            </span>
                          </div>
                        </div>

                        {/* Right: Time and Room */}
                        <div className="flex flex-col gap-2 md:items-end">
                          <div className="flex items-center gap-2 text-[11px] font-bold text-gray-300 uppercase tracking-widest">
                            <Clock className={`w-3.5 h-3.5 ${item.text}`} />
                            <span>{item.time}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>LOC: {item.room}</span>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}

                  {/* Dynamic Event Alerts */}
                  {todaysEvents.map((event) => (
                    <div key={event.id} className={`bg-${event.theme}-900/10 border border-${event.theme}-500/50 rounded-sm p-6 text-gray-200 mt-6 relative overflow-hidden group hover:bg-${event.theme}-900/20 hover:shadow-[0_0_15px_rgba(var(--tw-color-${event.theme}-500),0.15)] transition-all cursor-pointer`}>
                      {/* Scanline overlay for alert */}
                      <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-0"></div>
                      
                      <div className="flex justify-between items-center relative z-10">
                        <div>
                          <span className={`border border-${event.theme}-500 text-${event.theme}-400 bg-${event.theme}-900/40 px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-widest mb-3 inline-flex items-center gap-2 shadow-[0_0_10px_rgba(var(--tw-color-${event.theme}-500),0.2)]`}>
                            <AlertTriangle className="w-3 h-3" /> {event.type}
                          </span>
                          <h3 className={`text-xl font-bold uppercase tracking-widest text-white mb-1 drop-shadow-[0_0_5px_rgba(var(--tw-color-${event.theme}-500),0.5)]`}>{event.title}</h3>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-2">Directive: {event.directive}</p>
                          <div className="flex items-center gap-4 mt-3 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                             <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {event.time}</span>
                             <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.room}</span>
                          </div>
                        </div>
                        <div className="hidden md:block">
                          <Cpu className={`w-12 h-12 text-${event.theme}-500 opacity-30 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500`} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
        )}
      </main>

      {/* Basic Custom Scrollbar Styles for the specific dark theme */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
      `}} />
    </div>
  );
}