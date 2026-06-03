import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut,
  ChevronRight, LayoutDashboard, Terminal, Save, X, Upload, Activity
} from 'lucide-react';
import * as eventService from '../../services/eventService';
import { datetimeLocalToIso, encodeEventMetadata } from '../../utils/integration';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    venue: '',
    capacity: ''
  });

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await eventService.createEvent({
        title: formData.title.toUpperCase(),
        date: datetimeLocalToIso(`${formData.date}T${formData.time}`),
        location: formData.venue.toUpperCase(),
        status: 'PENDING',
        description: encodeEventMetadata({ capacity: formData.capacity }),
      });
      navigate('/admin/manage-events');
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to create event.');
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f] font-mono text-[#e0e0e0] selection:bg-[#00d4ff] selection:text-[#0a0a0f]">
      
      {/* SIDEBAR */}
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
          <Link to="/admin/manage-events" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <PlusCircle className="w-4 h-4 text-[#00d4ff]" /> Module Config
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
            <UserIcon className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Sys.ID
          </Link>
        </nav>

        <div className="p-6 border-t border-[#2a2a3a] shrink-0 relative z-10">
          <Link to="/" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#ff00ff]/50 hover:bg-[#ff00ff]/10 hover:text-[#ff00ff] hover:shadow-[0_0_15px_#ff00ff20] transition-all group">
            <LogOut className="w-4 h-4 text-[#6b7280] group-hover:text-[#ff00ff]" /> Terminate Session
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.1),rgba(255,255,255,0))] z-0"></div>
        
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff]">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Initialize Event</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <Link to="/admin/dashboard" className="hover:text-[#00d4ff] transition-colors">Command_Center</Link>
                <ChevronRight className="w-3 h-3" />
                <Link to="/admin/manage-events" className="hover:text-[#00d4ff] transition-colors">Setup_Events</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Create_New</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
             <Link to="/admin/profile" className="w-10 h-10 bg-[#12121a] text-[#ff00ff] flex items-center justify-center font-bold border border-[#ff00ff]/30 shadow-[0_0_10px_#ff00ff20] hover:bg-[#ff00ff]/10 hover:border-[#ff00ff] transition-all">
                SA
             </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 custom-scrollbar">
          <div className="max-w-3xl mx-auto">
            
            <form onSubmit={handleSubmit} className="bg-[#12121a] border border-[#2a2a3a] p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 border-r border-t border-[#00d4ff] opacity-50 pointer-events-none"></div>
              
              <div className="mb-8 border-b border-[#2a2a3a] pb-4 flex items-center gap-3">
                 <Terminal className="w-5 h-5 text-[#00d4ff]" />
                 <h2 className="text-lg font-bold text-[#e0e0e0] uppercase tracking-widest">Event Directives</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Event Designation</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] p-3 focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-sm uppercase tracking-widest" placeholder="E.g. HACKATHON_2026" />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Temporal Coordinates (Date)</label>
                    <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] p-3 focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-sm uppercase tracking-widest" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Temporal Offset (Time)</label>
                    <input type="time" name="time" value={formData.time} onChange={handleChange} required className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] p-3 focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-sm uppercase tracking-widest" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   <div>
                    <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Physical Sector (Venue)</label>
                    <input type="text" name="venue" value={formData.venue} onChange={handleChange} required className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] p-3 focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-sm uppercase tracking-widest" placeholder="E.g. MAIN_HALL_A" />
                   </div>
                   <div>
                    <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Max Bandwidth (Capacity)</label>
                    <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} required className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] p-3 focus:outline-none focus:border-[#00d4ff] focus:bg-[#00d4ff]/5 transition-all text-sm uppercase tracking-widest" placeholder="E.g. 500" />
                   </div>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.2em] mb-2 block">Visual Assets (Poster)</label>
                  <div className="border border-dashed border-[#2a2a3a] bg-[#0a0a0f] hover:border-[#00d4ff]/50 hover:bg-[#00d4ff]/5 transition-all p-8 flex flex-col items-center justify-center text-[#6b7280] cursor-pointer">
                     <Upload className="w-6 h-6 mb-3 text-[#00d4ff]" />
                     <p className="text-xs font-bold uppercase tracking-widest">Transmit Image File</p>
                  </div>
                </div>
                
                <div className="flex justify-end gap-4 pt-6 border-t border-[#2a2a3a] mt-8">
                   <button type="button" onClick={() => navigate('/admin/manage-events')} className="flex items-center gap-2 px-6 py-3 border border-[#2a2a3a] hover:border-[#ff00ff]/50 bg-[#0a0a0f] text-[#6b7280] hover:text-[#ff00ff] text-xs uppercase tracking-widest font-bold transition-all">
                      <X className="w-4 h-4" /> Abort
                   </button>
                   <button type="submit" className="flex items-center gap-2 px-6 py-3 border border-[#00ff88] bg-[#00ff88]/10 text-[#00ff88] hover:bg-[#00ff88] hover:text-[#0a0a0f] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_#00ff8830]">
                      <Save className="w-4 h-4" /> Commit Event
                   </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; border-left: 1px solid #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
      `}} />
    </div>
  );
}
