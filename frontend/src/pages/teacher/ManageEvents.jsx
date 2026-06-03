import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, Users, ClipboardCheck, Calendar as CalendarIcon, 
  CalendarDays, User as UserIcon, LogOut, ChevronRight, Edit, Trash2, 
  X, PlusCircle, MapPin, Image as ImageIcon, Award, Cpu, Clock, Menu, UserCheck, Check 
} from 'lucide-react';
import * as eventService from '../../services/eventService';
import { backendEventStatusToUi, decodeEventMetadata, encodeEventMetadata, datetimeLocalToIso, isoToDatetimeLocal, uiEventStatusToBackend } from '../../utils/integration';

const STOCK_PRESETS = {
  Technical: [
    { name: "Cyber Grid", url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80" },
    { name: "Quantum Proc", url: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80" },
  ],
  Hackathon: [
    { name: "Coding Lab", url: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80" },
    { name: "Workspace", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80" },
  ],
  Workshop: [
    { name: "UX Design", url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80" },
    { name: "System Integration", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80" },
  ],
  Cultural: [
    { name: "Neon Concert", url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80" },
    { name: "Synergy Show", url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80" },
  ],
  Business: [
    { name: "Data Command", url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80" },
    { name: "Corporate Summit", url: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80" },
  ],
};

export default function TeacherManageEvents() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [serverEvents, setServerEvents] = useState([]);

  // --- STATE: Modals & Forms ---
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [formData, setFormData] = useState({
    title: '', date: '', location: '', capacity: '', status: 'DRAFT', image: '', bounty: '', category: 'Technical', accent: 'cyan', notes: ''
  });

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setIsLoading(true);
        setError('');
        const res = await eventService.getEvents();
        setServerEvents((res.data || []).map((event) => {
          const metadata = decodeEventMetadata(event.description);
          return {
            id: event.id,
            title: String(event.title || '').toUpperCase(),
            date: isoToDatetimeLocal(event.date),
            location: String(event.location || '').toUpperCase(),
            capacity: metadata.capacity || '',
            registered: metadata.registered || 0,
            status: backendEventStatusToUi(event),
            bounty: metadata.bounty || '',
            image: event.image || metadata.image || '',
            category: event.category || metadata.category || 'Technical',
            accent: event.accent || metadata.accent || 'cyan',
            notes: metadata.notes || '',
          };
        }));
      } catch (err) {
        setError(err?.response?.data?.detail || 'Failed to load events.');
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, []);

  // --- HANDLERS ---
  const handleOpenEventModal = (event = null) => {
    if (event) {
      setEditingEventId(event.id);
      setFormData({ ...event });
    } else {
      setEditingEventId(null);
      setFormData({ title: '', date: '', location: '', capacity: '', status: 'DRAFT', image: '', bounty: '', category: 'Technical', accent: 'cyan', notes: '' });
    }
    setIsEventModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title.toUpperCase(),
        date: datetimeLocalToIso(formData.date),
        location: formData.location.toUpperCase(),
        status: uiEventStatusToBackend(formData.status),
        category: formData.category,
        accent: formData.accent,
        image: formData.image,
        seats: formData.capacity ? parseInt(formData.capacity, 10) : 100,
        credits: formData.bounty ? (parseInt(formData.bounty, 10) || 2) : 2,
        description: encodeEventMetadata({
          capacity: formData.capacity,
          registered: editingEventId ? (serverEvents.find((ev) => ev.id === editingEventId)?.registered ?? 0) : 0,
          bounty: formData.bounty,
          image: formData.image,
          category: formData.category,
          accent: formData.accent,
          notes: formData.notes,
        }),
      };

      if (editingEventId) {
        await eventService.updateEvent(editingEventId, payload);
      } else {
        await eventService.createEvent(payload);
      }
      setIsEventModalOpen(false);
      setEditingEventId(null);
      const res = await eventService.getEvents();
      setServerEvents((res.data || []).map((event) => {
        const metadata = decodeEventMetadata(event.description);
        return {
          id: event.id,
          title: String(event.title || '').toUpperCase(),
          date: isoToDatetimeLocal(event.date),
          location: String(event.location || '').toUpperCase(),
          capacity: metadata.capacity || '',
          registered: metadata.registered || 0,
          status: backendEventStatusToUi(event),
          bounty: metadata.bounty || '',
          image: event.image || metadata.image || '',
          category: event.category || metadata.category || 'Technical',
          accent: event.accent || metadata.accent || 'cyan',
          notes: metadata.notes || '',
        };
      }));
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (window.confirm("SYS.WARN: Delete this event record permanently?")) {
      try {
        await eventService.deleteEvent(id);
        setServerEvents((current) => current.filter((ev) => ev.id !== id));
      } catch (err) {
        alert(err?.response?.data?.detail || 'Failed to delete event.');
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden relative">
      
      {/* Global Theme Overlays (As seen in pic) */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanlines"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
      )}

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
     

        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto">
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold">
            <LayoutDashboard className="w-5 h-5" /> DASHBOARD
          </Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800/50 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold shadow-[0_0_15px_#06b6d410]">
            <CalendarDays className="w-5 h-5" /> MANAGE EVENTS
          </Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold">
            <UserCheck className="w-5 h-5" /> ATTENDANCE
          </Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold">
            <Users className="w-5 h-5" /> APPROVALS & HEADS
          </Link>
          <Link to="/teacher/schedule" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold">
            <CalendarIcon className="w-5 h-5" /> MY SCHEDULE
          </Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold">
            <UserIcon className="w-5 h-5" /> PROFILE
          </Link>
        </nav>

        <div className="p-6 border-t border-gray-800">
          <Link to="/" className="flex items-center gap-3 w-full px-4 py-3 text-fuchsia-500 hover:bg-fuchsia-500/10 rounded-sm transition-colors uppercase tracking-wider text-xs font-bold">
            <LogOut className="w-5 h-5" /> SIGN OUT
          </Link>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full relative z-10">
        
        {/* HEADER */}
        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-gray-400 hover:bg-gray-800 rounded-sm" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                 MANAGE_EVENTS_DATABASE
              </h1>
              <p className="text-[10px] text-cyan-500/70 uppercase tracking-[0.2em] font-bold">AUTH_MODE: FACULTY OVERRIDE</p>
            </div>
          </div>
          
          <Link to="/teacher/profile" className="w-10 h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors">
                     SR
                   </Link>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* Top Dashboard Box (Styled like stats in pic) */}
            <div className="bg-gray-900 border border-gray-800 rounded-sm p-8 flex flex-col sm:flex-row justify-between items-center gap-6 hover:border-cyan-500/30 transition-all group">
              <div>
                <h2 className="text-sm font-bold text-gray-300 tracking-widest uppercase mb-1 flex items-center gap-2">
                   <Cpu className="w-4 h-4 text-cyan-400" /> CAMPUS_EVENTS_DATABANK
                </h2>
                <p className="text-[10px] text-gray-500 tracking-[0.2em] uppercase font-bold">
                  INTEGRITY_CHECK: OK // MONITORING {serverEvents.length} ACTIVE RECORDS
                </p>
              </div>
              
              <button onClick={() => handleOpenEventModal()} className="flex items-center gap-2 px-8 py-3 bg-gray-950 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black rounded-sm text-[10px] uppercase tracking-[0.2em] font-black transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                <PlusCircle className="w-4 h-4" /> INITIALIZE_NEW_EVENT
              </button>
            </div>

            {error && (
              <div className="border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-xs uppercase tracking-widest font-bold">
                {error}
              </div>
            )}

            {/* EVENT CARDS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
              {isLoading ? (
                <div className="col-span-full p-12 text-center text-gray-500 text-xs uppercase tracking-widest font-bold border border-gray-800 bg-gray-950">
                  SYNCING EVENT LEDGER...
                </div>
              ) : serverEvents.map(event => (
                <div key={event.id} className="bg-gray-900 border border-gray-800 rounded-sm p-6 flex flex-col hover:border-cyan-500/50 transition-all group relative">
                  
                  {/* Status & Actions */}
                  <div className="flex justify-between items-start mb-6">
                    <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 border rounded-sm ${event.status === 'ACTIVE' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' : 'text-gray-500 border-gray-700 bg-gray-800'}`}>
                      {event.status}
                    </span>
                    <div className="flex gap-4">
                      <button onClick={() => handleOpenEventModal(event)} className="text-gray-500 hover:text-cyan-400 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDeleteEvent(event.id)} className="text-gray-500 hover:text-fuchsia-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>

                  {/* Image Display */}
                  <div className="w-full h-44 mb-6 rounded-sm border border-gray-800 overflow-hidden relative bg-gray-950">
                    {event.image ? (
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center text-gray-800"><ImageIcon className="w-12 h-12" /></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent"></div>
                  </div>

                  {/* Main Info */}
                  <h3 className="text-lg font-bold uppercase tracking-widest text-white mb-4 group-hover:text-cyan-400 transition-colors">{event.title}</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-3 font-bold">
                      <Clock className="w-4 h-4 text-cyan-500" /> {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-3 font-bold">
                      <MapPin className="w-4 h-4 text-fuchsia-500" /> {event.location}
                    </div>
                  </div>

                  {/* Bounty Tag */}
                  {event.bounty && (
                    <div className="inline-flex items-center gap-2 mb-6 px-3 py-2 bg-amber-500/5 border border-amber-500/20 rounded-sm text-amber-500/80 text-[9px] font-black uppercase tracking-widest w-max">
                      <Award className="w-4 h-4" /> REWARD: {event.bounty}
                    </div>
                  )}

                  {/* Participants Box (As seen in pic table rows) */}
                  <div className="mt-auto bg-gray-950/50 border border-gray-800 rounded-sm p-4 flex items-center justify-between group-hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="p-2 border border-gray-800 bg-gray-900 rounded-sm text-gray-500 group-hover:text-cyan-400 transition-colors"><Users className="w-4 h-4"/></div>
                       <div>
                         <p className="text-[9px] text-gray-500 tracking-[0.2em] uppercase mb-1 font-bold">REGISTRY_STATUS</p>
                         <p className="text-sm font-black text-gray-200 uppercase">{event.registered} <span className="text-gray-600">/ {event.capacity}</span></p>
                       </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all"/>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>
      </main>

      {/* MODAL (CREATE/EDIT) - Themed */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-gray-950/95 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-sm w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative max-h-[90vh] flex flex-col overflow-hidden">
            
            <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-gray-950/50">
              <h2 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                <Cpu className="w-5 h-5 text-cyan-400 animate-pulse"/> {editingEventId ? 'MODIFY_EVENT_PROTOCOL' : 'INIT_NEW_TRANSMISSION'}
              </h2>
              <button onClick={() => setIsEventModalOpen(false)} className="text-gray-500 hover:text-fuchsia-500 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3">VISUAL_ASSET_UPLOAD</label>
                  <div className="relative border border-dashed border-gray-700 bg-gray-950 rounded-sm hover:border-cyan-500/50 transition-colors h-32 flex flex-col items-center justify-center cursor-pointer overflow-hidden group">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                    {formData.image ? (
                      <img src={formData.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-20 transition-all" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-700 group-hover:text-cyan-400 transition-colors" />
                    )}
                    <span className="text-[9px] font-bold text-gray-600 mt-2 uppercase group-hover:text-cyan-400">Select_Data_Stream</span>
                  </div>
                </div>

                <div className="md:col-span-2">
                  {/* Direct Cover Image URL */}
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">DIRECT_COVER_IMAGE_URL</label>
                  <input type="text" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500 mb-4" placeholder="Paste external HTTPS image URL, or choose preset below..." />

                  {/* Premium preset chooser grid */}
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">SELECT_CURATED_STOCK_PRESET ({formData.category})</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {(STOCK_PRESETS[formData.category] || STOCK_PRESETS.Technical).map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setFormData({...formData, image: preset.url})}
                        className={`border p-2 bg-[#0a0a0f] relative group rounded-sm overflow-hidden flex flex-col justify-between items-center transition-all ${formData.image === preset.url ? 'border-cyan-500 shadow-[0_0_10px_#06b6d440]' : 'border-gray-800 hover:border-gray-600'}`}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-10 object-cover opacity-60 rounded-sm mb-1" />
                        <span className="text-[8px] font-bold text-center uppercase tracking-widest block text-gray-400 truncate w-full">{preset.name}</span>
                      </button>
                    ))}
                  </div>

                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">EVENT_TITLE</label>
                  <input required type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value.toUpperCase()})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500 transition-all" placeholder="E.G. NEURAL_HACK" />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">MISSION_BRIEFING</label>
                  <textarea rows="4" value={formData.notes || ''} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold text-gray-200 focus:outline-none focus:border-cyan-500 transition-all resize-none" placeholder="ENTER MISSION DETAILS..."></textarea>
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">TIME_STAMP</label>
                  <input required type="datetime-local" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs text-gray-200 focus:outline-none focus:border-cyan-500 [color-scheme:dark]" />
                </div>

                <div>
                  {/* Category Dropdown */}
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">CATEGORY_SECTOR</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500 mb-4 cursor-pointer">
                    <option value="Technical">Technical</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Business">Business</option>
                  </select>

                  {/* Accent Theme Selector */}
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">THEME_ACCENT_NEON</label>
                  <select value={formData.accent} onChange={(e) => setFormData({...formData, accent: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500 mb-4 cursor-pointer">
                    <option value="cyan">Cyan (System)</option>
                    <option value="fuchsia">Fuchsia (Elite)</option>
                    <option value="emerald">Emerald (Bounty)</option>
                    <option value="blue">Blue (Standard)</option>
                    <option value="orange">Orange (Critical)</option>
                  </select>

                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">GEO_LOCATION</label>
                  <input required type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value.toUpperCase()})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase text-gray-200 focus:outline-none focus:border-cyan-500" placeholder="E.G. HUB_SECTOR_A" />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">BOUNTY_VALUE</label>
                  <input type="text" value={formData.bounty} onChange={(e) => setFormData({...formData, bounty: e.target.value.toUpperCase()})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase text-amber-500 focus:outline-none focus:border-amber-500" placeholder="CREDITS / PERKS" />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">MAX_CAPACITY</label>
                  <input required type="number" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold text-gray-200 focus:outline-none focus:border-cyan-500" />
                </div>

                <div className="md:col-span-2">
                   <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-4">PROTOCOL_STATUS</label>
                   <div className="flex gap-8 bg-gray-950 p-4 border border-gray-800 rounded-sm w-max">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="radio" name="status" value="ACTIVE" checked={formData.status === 'ACTIVE'} onChange={(e) => setFormData({...formData, status: e.target.value})} className="accent-cyan-500 w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-cyan-400 transition-colors">ACTIVE_LIVE</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="radio" name="status" value="DRAFT" checked={formData.status === 'DRAFT'} onChange={(e) => setFormData({...formData, status: e.target.value})} className="accent-gray-600 w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-600 group-hover:text-gray-400 transition-colors">DRAFT_ONLY</span>
                      </label>
                   </div>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-800 flex justify-end gap-6 shrink-0">
                <button type="button" onClick={() => setIsEventModalOpen(false)} className="px-8 py-3 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">CANCEL_EXIT</button>
                <button type="submit" className="px-10 py-3 bg-gray-950 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 shadow-[0_0_20px_#06b6d440]">
                  <Check className="w-4 h-4"/> SYNC_TO_MAINBOARD
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #06b6d4; }
        
        .scanlines::before {
          content: " "; display: block; position: absolute; top: 0; left: 0; bottom: 0; right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%), 
                      linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
          z-index: 50; background-size: 100% 2px, 3px 100%; pointer-events: none;
        }
      `}} />
    </div>
  );
}
