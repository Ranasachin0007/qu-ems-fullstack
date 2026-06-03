import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut,
  ChevronRight, LayoutDashboard, Clock, MapPin, Terminal, X,
  ChevronLeft
} from 'lucide-react';
import * as eventService from '../../services/eventService';
import { decodeEventMetadata } from '../../utils/integration';

export default function AdminSchedule() {
  const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  const [events, setEvents] = useState([]);

  const [scheduleData, setScheduleData] = useState({});

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await eventService.getEvents();
        const backendEvents = res.data || [];
        setEvents(backendEvents);

        const grouped = backendEvents.reduce((acc, event, index) => {
          const date = new Date(event.date);
          const key = date.toISOString().slice(0, 10);
          const metadata = decodeEventMetadata(event.description);
          if (!acc[key]) acc[key] = [];
          acc[key].push({
            id: event.id,
            time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            event: event.title,
            venue: event.location,
            type: metadata.type || (String(event.status || '').toUpperCase() === 'VERIFIED' ? 'Primary' : index % 2 === 0 ? 'Technical' : 'Administrative'),
          });
          return acc;
        }, {});

        setScheduleData(grouped);
        if (backendEvents.length > 0) {
          const firstDate = new Date(backendEvents[0].date).toISOString().slice(0, 10);
        }
      } catch (err) {
        console.error('Failed to load admin schedule:', err);
      }
    };

    loadEvents();
  }, []);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, time: '', event: '', venue: '', type: '' });

  const handleOpenEdit = (item) => {
    setFormData(item);
    setIsEditModalOpen(true);
  };

  const handleCloseEdit = () => {
    setIsEditModalOpen(false);
    setFormData({ id: null, time: '', event: '', venue: '', type: '' });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const updatedDayEvents = scheduleData[selectedDate].map(item => 
      item.id === formData.id ? formData : item
    );
    setScheduleData({ ...scheduleData, [selectedDate]: updatedDayEvents });
    handleCloseEdit();
  };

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
  
  const currentEvents = scheduleData[selectedDate] || [];

  return (
    <div className="flex h-screen bg-[#0a0a0f] font-mono text-[#e0e0e0] selection:bg-[#00d4ff] selection:text-[#0a0a0f]">
      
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
          <Link to="/admin/schedule" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <CalendarIcon className="w-4 h-4 text-[#00d4ff]" /> Timeline
          </Link>
          <Link to="/admin/reports" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <FileText className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Analytics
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

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.1),rgba(255,255,255,0))] z-0"></div>
        
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff]">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Event Timeline</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <Link to="/admin/dashboard" className="hover:text-[#00d4ff] transition-colors">Command_Center</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Global_Schedule</span>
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
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
             
             <div className="lg:col-span-1">
               <div className="bg-[#12121a] border border-[#2a2a3a] p-5 rounded-sm shadow-lg sticky top-0">
                  <div className="flex items-center justify-between mb-6 border-b border-[#2a2a3a] pb-4">
                    <h2 className="text-sm font-bold text-[#00d4ff] uppercase tracking-widest">{monthNames[month]} {year}</h2>
                    <div className="flex gap-2">
                      <button onClick={prevMonth} className="p-1.5 border border-[#2a2a3a] hover:border-[#00d4ff]/50 hover:bg-[#00d4ff]/10 text-[#6b7280] hover:text-[#00d4ff] transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                      <button onClick={nextMonth} className="p-1.5 border border-[#2a2a3a] hover:border-[#00d4ff]/50 hover:bg-[#00d4ff]/10 text-[#6b7280] hover:text-[#00d4ff] transition-colors"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (<div key={day} className="text-[10px] font-bold text-[#6b7280] uppercase">{day}</div>))}
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {blanks.map((_, i) => <div key={`blank-${i}`} className="p-2"></div>)}
                    {days.map(day => {
                      const dateString = formatDateString(year, month, day);
                      const hasEvent = scheduleData[dateString] && scheduleData[dateString].length > 0;
                      const isSelected = selectedDate === dateString;

                      return (
                        <button 
                          key={day} 
                          onClick={() => setSelectedDate(dateString)} 
                          className={`p-2 w-full aspect-square flex flex-col items-center justify-center text-xs font-bold uppercase tracking-widest relative transition-all border ${
                            isSelected 
                            ? 'bg-[#0a0a0f] text-[#00d4ff] border-[#00d4ff]/50 shadow-[0_0_10px_#00d4ff30]' 
                            : 'bg-transparent border-transparent hover:border-[#2a2a3a] text-[#6b7280] hover:text-[#e0e0e0]'
                          }`}
                        >
                          {day}
                          {hasEvent && <div className={`w-1 h-1 mt-1 rounded-full ${isSelected ? 'bg-[#ff00ff] shadow-[0_0_5px_#ff00ff]' : 'bg-[#00d4ff]'}`}></div>}
                        </button>
                      );
                    })}
                  </div>
               </div>
             </div>

             <div className="lg:col-span-2 space-y-8">
               <div className="bg-[#12121a] border border-[#2a2a3a] p-5 shadow-lg flex justify-between items-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-8 h-8 border-l border-t border-[#ff00ff] opacity-50 pointer-events-none"></div>
                 <h2 className="text-sm font-bold text-[#e0e0e0] uppercase tracking-widest flex items-center gap-3">
                   <Terminal className="w-4 h-4 text-[#ff00ff]" /> 
                   {currentEvents.length > 0 ? "Global Event Operations" : "No Operations Found"}
                 </h2>
                 <div className="text-[#6b7280] text-xs uppercase tracking-widest font-bold">
                   {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                 </div>
               </div>

               <div className="relative pl-8 md:pl-16 py-4">
                  {currentEvents.length > 0 ? (
                    <>
                      <div className="absolute top-0 bottom-0 left-3 md:left-11 w-[1px] bg-gradient-to-b from-[#ff00ff] via-[#00d4ff] to-[#00ff88] opacity-30 shadow-[0_0_10px_#00d4ff]"></div>

                      <div className="space-y-12">
                        {currentEvents.map((item, i) => {
                           const colorClass = 
                              item.type === 'Administrative' ? 'text-[#ff00ff] border-[#ff00ff]/50 bg-[#ff00ff]/10 shadow-[0_0_15px_rgba(255,0,255,0.2)]' :
                              item.type === 'Technical' ? 'text-[#00ff88] border-[#00ff88]/50 bg-[#00ff88]/10 shadow-[0_0_15px_rgba(0,255,136,0.2)]' :
                              item.type === 'Primary' ? 'text-[#00d4ff] border-[#00d4ff]/50 bg-[#00d4ff]/10 shadow-[0_0_15px_rgba(0,212,255,0.2)]' :
                              'text-[#f59e0b] border-[#f59e0b]/50 bg-[#f59e0b]/10 shadow-[0_0_15px_rgba(245,158,11,0.2)]';

                           return (
                              <div key={item.id} className="relative group">
                                 <div className="absolute -left-[26px] md:-left-[58px] top-6 w-3 h-3 bg-[#0a0a0f] border-2 border-white rounded-full group-hover:scale-125 transition-transform z-10 shadow-[0_0_10px_white]"></div>
                                 
                                 <div className="bg-[#12121a] border border-[#2a2a3a] p-6 group-hover:border-white/20 transition-all relative">
                                    <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#2a2a3a] group-hover:border-white/20 transition-all"></div>
                                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#2a2a3a] group-hover:border-white/20 transition-all"></div>
                                    
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                       <div>
                                          <div className="flex items-center gap-3 mb-2">
                                             <span className={`text-[9px] font-bold px-2 py-1 uppercase tracking-widest border ${colorClass}`}>
                                                [{item.type}]
                                             </span>
                                             <span className="text-xs text-[#e0e0e0] font-bold uppercase tracking-widest flex items-center gap-2">
                                                <Clock className="w-3.5 h-3.5" /> {item.time}
                                             </span>
                                          </div>
                                          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">{item.event}</h3>
                                          <p className="text-xs text-[#6b7280] uppercase tracking-widest flex items-center gap-2">
                                             <MapPin className="w-3.5 h-3.5" /> Location: <span className="text-[#e0e0e0]">{item.venue}</span>
                                          </p>
                                       </div>
                                       <button 
                                         onClick={() => handleOpenEdit(item)}
                                         className="self-start px-4 py-2 bg-[#0a0a0f] border border-[#2a2a3a] hover:border-[#00d4ff]/50 hover:bg-[#00d4ff]/5 hover:text-[#00d4ff] text-[10px] text-[#6b7280] font-bold uppercase tracking-widest transition-all"
                                       >
                                          Edit Node
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-12 text-center border border-[#2a2a3a] border-dashed bg-[#12121a]">
                       <CalendarIcon className="w-10 h-10 text-[#6b7280] mb-4 opacity-50" />
                       <h3 className="text-sm font-bold text-[#e0e0e0] uppercase tracking-widest mb-1">System Standby</h3>
                       <p className="text-[#6b7280] text-xs uppercase tracking-widest">No active operations scheduled for this sector.</p>
                    </div>
                  )}
               </div>
             </div>
          </div>
        </div>
      </main>

      {isEditModalOpen && (
        <div className="fixed inset-0 bg-[#0a0a0f]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#12121a] border border-[#00d4ff]/50 rounded-sm w-full max-w-md shadow-[0_0_30px_rgba(0,212,255,0.15)] overflow-hidden">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#2a2a3a] bg-[#0a0a0f]">
              <h3 className="text-sm font-bold text-[#00d4ff] uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" /> RECONFIGURE_NODE
              </h3>
              <button onClick={handleCloseEdit} className="text-[#6b7280] hover:text-[#ef4444] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Event Title</label>
                <input 
                  required 
                  type="text" 
                  value={formData.event} 
                  onChange={(e) => setFormData({...formData, event: e.target.value})} 
                  className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-wider" 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Time Slot</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.time} 
                    onChange={(e) => setFormData({...formData, time: e.target.value})} 
                    className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-wider" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Node Type</label>
                  <select 
                    value={formData.type} 
                    onChange={(e) => setFormData({...formData, type: e.target.value})} 
                    className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-widest appearance-none cursor-pointer"
                  >
                    <option value="Administrative">Administrative</option>
                    <option value="Primary">Primary</option>
                    <option value="Technical">Technical</option>
                    <option value="Logistics">Logistics</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Location / Venue</label>
                <input 
                  required 
                  type="text" 
                  value={formData.venue} 
                  onChange={(e) => setFormData({...formData, venue: e.target.value})} 
                  className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-wider" 
                />
              </div>

              <div className="pt-2 flex justify-end gap-4">
                <button type="button" onClick={handleCloseEdit} className="px-6 py-2.5 border border-[#2a2a3a] text-[#6b7280] hover:text-[#e0e0e0] text-xs uppercase tracking-widest font-bold transition-all">
                  [ ABORT ]
                </button>
                <button type="submit" className="px-6 py-2.5 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_#00d4ff30]">
                  [ EXECUTE_UPDATE ]
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; border-left: 1px solid #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
      `}} />
    </div>
  );
}
