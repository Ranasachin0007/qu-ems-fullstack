import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, LayoutDashboard, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, CalendarDays, FileText, User as UserIcon, 
  LogOut, ChevronRight, Edit, Trash2, X, Terminal, Settings, MapPin, BarChart2, Image as ImageIcon, Award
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

export default function AdminManageEvents() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // --- STATE: Modals & Forms ---
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [formData, setFormData] = useState({
    title: '', date: '', location: '', capacity: '', status: 'DRAFT', image: '', bounty: '', category: 'Technical', accent: 'cyan', notes: ''
  });

  const [serverEvents, setServerEvents] = useState([]);

  const mapEvent = (event) => {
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
  };

  const loadEvents = async () => {
    try {
      setIsLoading(true);
      setError('');
      const res = await eventService.getEvents();
      setServerEvents((res.data || []).map(mapEvent));
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load events.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // --- HANDLERS: Events ---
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
      await loadEvents();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (window.confirm("SYS.WARN: ARE YOU SURE YOU WANT TO TERMINATE THIS EVENT PROTOCOL?")) {
      try {
        await eventService.deleteEvent(id);
        setServerEvents((current) => current.filter((ev) => ev.id !== id));
      } catch (err) {
        alert(err?.response?.data?.detail || 'Failed to delete event.');
      }
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono selection:bg-[#00d4ff] selection:text-[#0a0a0f] overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0a0a0f] flex flex-col border-r border-[#2a2a3a] transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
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
            <button className="md:hidden text-[#6b7280] hover:text-[#00d4ff]" onClick={() => setIsMobileMenuOpen(true)}>
              <LayoutDashboard className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 items-center justify-center text-[#00d4ff]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Module Config</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <span className="hover:text-[#00d4ff] transition-colors cursor-pointer">Command_Center</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Setup_Events</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
             <div className="text-right">
               <p className="text-xs font-bold text-[#e0e0e0] uppercase tracking-wider">Overlord_01</p>
               <p className="text-[10px] text-[#ff00ff] font-bold uppercase tracking-widest mt-0.5">Sys.Admin</p>
             </div>
            <Link 
   to="/admin/profile" 
   className="w-10 h-10 bg-[#12121a] text-[#ff00ff] flex items-center justify-center font-bold border border-[#ff00ff]/30 shadow-[0_0_10px_#ff00ff20] hover:bg-[#ff00ff]/10 hover:border-[#ff00ff] transition-all cursor-pointer"
>
   SA
</Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* TABS & ACTIONS */}
            <div className="flex justify-between items-end border-b border-[#2a2a3a] pb-4">
              <div className="flex gap-6">
                <h2 className="text-xs font-bold uppercase tracking-widest text-[#00d4ff] pb-4 border-b-2 border-[#00d4ff]">
                  Main Protocols
                </h2>
              </div>
              
              <button onClick={() => handleOpenEventModal()} className="flex items-center gap-2 px-6 py-2.5 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_#00d4ff30]">
                <PlusCircle className="w-4 h-4" /> Initialize Event
              </button>
            </div>

            {error && (
              <div className="border border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444] px-4 py-3 text-xs uppercase tracking-widest font-bold">
                {error}
              </div>
            )}

            {/* EVENT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {isLoading ? (
                <div className="col-span-full p-12 text-center text-[#6b7280] text-xs uppercase tracking-widest font-bold border border-[#2a2a3a] bg-[#0a0a0f]">
                  SYNCHRONIZING EVENT LEDGER...
                </div>
              ) : serverEvents.map(event => (
                <div key={event.id} className="bg-[#12121a] border border-[#2a2a3a] p-6 relative group hover:border-[#00d4ff]/50 transition-colors flex flex-col">
                  {/* Decorative corners */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#00d4ff] opacity-0 group-hover:opacity-100 transition-opacity z-20"></div>
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#00d4ff] opacity-0 group-hover:opacity-100 transition-opacity z-20"></div>
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#00d4ff] opacity-0 group-hover:opacity-100 transition-opacity z-20"></div>
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#00d4ff] opacity-0 group-hover:opacity-100 transition-opacity z-20"></div>

                  {/* Header / Actions */}
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 border ${event.status === 'ACTIVE' ? 'text-[#00ff88] border-[#00ff88]/50 bg-[#00ff88]/10 shadow-[0_0_10px_#00ff8820]' : 'text-[#6b7280] border-[#6b7280]/50 bg-[#6b7280]/10'}`}>
                      [{event.status}]
                    </span>
                    <div className="flex gap-3">
                      <button onClick={() => handleOpenEventModal(event)} className="text-[#6b7280] hover:text-[#00d4ff] transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDeleteEvent(event.id)} className="text-[#6b7280] hover:text-[#ef4444] transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>

                  {/* Image Asset Area */}
                  {event.image ? (
                    <div className="w-full h-32 mb-4 border border-[#2a2a3a] overflow-hidden relative z-10">
                      <div className="absolute inset-0 bg-[#00d4ff]/20 mix-blend-overlay z-10 group-hover:opacity-0 transition-opacity duration-500"></div>
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" />
                    </div>
                  ) : (
                    <div className="w-full h-32 mb-4 border border-dashed border-[#2a2a3a] flex flex-col items-center justify-center bg-[#0a0a0f] relative z-10">
                      <ImageIcon className="w-6 h-6 text-[#2a2a3a] mb-2" />
                      <span className="text-[10px] text-[#6b7280] uppercase tracking-widest">NO ASSET DETECTED</span>
                    </div>
                  )}

                  <h3 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0] mb-2 relative z-10">{event.title}</h3>
                  <div className="text-[10px] text-[#6b7280] uppercase tracking-widest flex items-center gap-2 mb-6 relative z-10">
                    <CalendarDays className="w-3 h-3" /> {new Date(event.date).toLocaleString()}
                  </div>

                  <div className="space-y-4 mt-auto relative z-10">
                    <div className="flex justify-between text-xs font-medium text-[#a1a1aa] uppercase tracking-widest">
                      <span className="flex items-center gap-2"><MapPin className="w-3 h-3 text-[#00d4ff]" /> LOCATION:</span>
                      <span className="text-[#e0e0e0]">{event.location}</span>
                    </div>
                    
                    {/* 👇 NEW BOUNTY DISPLAY ROW 👇 */}
                    <div className="flex justify-between text-xs font-medium text-[#a1a1aa] uppercase tracking-widest">
                      <span className="flex items-center gap-2"><Award className="w-3 h-3 text-[#ff00ff]" /> BOUNTY:</span>
                      <span className="text-[#ff00ff] font-bold">{event.bounty || 'NONE'}</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-medium text-[#a1a1aa] uppercase tracking-widest mb-2">
                        <span className="flex items-center gap-2"><BarChart2 className="w-3 h-3 text-[#00d4ff]" /> BANDWIDTH:</span>
                        <span className="text-[#00d4ff]">{event.registered}/{event.capacity || 1}</span>
                      </div>
                      <div className="w-full bg-[#0a0a0f] border border-[#2a2a3a] h-2">
                        <div className="bg-[#00d4ff] h-full shadow-[0_0_10px_#00d4ff80]" style={{ width: `${Math.min(100, ((event.registered || 0) / (event.capacity || 1)) * 100)}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </main>

      {/* EVENT MODAL (CREATE/EDIT) */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-[#0a0a0f]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#12121a] border border-[#2a2a3a] w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#2a2a3a] bg-[#0a0a0f] shrink-0">
              <h2 className="text-sm font-bold text-[#00d4ff] uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" /> {editingEventId ? 'Configure Protocol' : 'Initialize New Protocol'}
              </h2>
              <button onClick={() => setIsEventModalOpen(false)} className="text-[#6b7280] hover:text-[#ef4444] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEvent} className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Image Upload Block */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Visual Asset (Upload Protocol)</label>
                  <div className="relative border border-dashed border-[#2a2a3a] bg-[#0a0a0f] hover:border-[#00d4ff]/50 transition-colors h-32 flex flex-col items-center justify-center cursor-pointer overflow-hidden group">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                    
                    {formData.image ? (
                      <>
                        <div className="absolute inset-0 bg-black/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="text-xs font-bold text-white uppercase tracking-widest">Click to Replace Data</span>
                        </div>
                        <img src={formData.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-30 transition-opacity" />
                      </>
                    ) : (
                      <div className="flex flex-col items-center pointer-events-none z-10">
                        <ImageIcon className="w-6 h-6 text-[#6b7280] mb-2 group-hover:text-[#00d4ff] transition-colors" />
                        <span className="text-xs text-[#6b7280] uppercase tracking-widest group-hover:text-[#00d4ff] transition-colors">Select Image Asset</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  {/* Direct Cover Image URL */}
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Direct Cover Image URL</label>
                  <input type="text" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] mb-4" placeholder="Paste external HTTPS image URL, or choose preset below..." />

                  {/* Premium preset chooser grid */}
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Select Curated Stock Preset Cover ({formData.category})</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {(STOCK_PRESETS[formData.category] || STOCK_PRESETS.Technical).map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setFormData({...formData, image: preset.url})}
                        className={`border p-2 bg-[#0a0a0f] relative group rounded-sm overflow-hidden flex flex-col justify-between items-center transition-all ${formData.image === preset.url ? 'border-[#00d4ff] shadow-[0_0_10px_#00d4ff40]' : 'border-[#2a2a3a] hover:border-[#6b7280]'}`}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-10 object-cover opacity-60 rounded-sm mb-1" />
                        <span className="text-[8px] font-bold text-center uppercase tracking-widest block text-[#a1a1aa] truncate w-full">{preset.name}</span>
                      </button>
                    ))}
                  </div>

                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Protocol Designation (Title)</label>
                  <input required type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value.toUpperCase()})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff]" placeholder="E.G. HACKATHON 2026" />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Mission Briefing (Notes)</label>
                  <textarea rows="4" value={formData.notes || ''} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] resize-none" placeholder="Provide operational briefing..."></textarea>
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Execution Timestamp</label>
                  <input required type="datetime-local" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] [color-scheme:dark]" />
                </div>

                <div>
                  {/* Category Dropdown */}
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Category Sector</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] cursor-pointer mb-4">
                    <option value="Technical">Technical</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Business">Business</option>
                  </select>

                  {/* Accent Theme Selector */}
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Theme Accent (Neon)</label>
                  <select value={formData.accent} onChange={(e) => setFormData({...formData, accent: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] cursor-pointer mb-4">
                    <option value="cyan">Cyan (System)</option>
                    <option value="fuchsia">Fuchsia (Elite)</option>
                    <option value="emerald">Emerald (Bounty)</option>
                    <option value="blue">Blue (Standard)</option>
                    <option value="orange">Orange (Critical)</option>
                  </select>

                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Sector Location</label>
                  <input required type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value.toUpperCase()})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff]" placeholder="E.G. MAIN HALL" />
                </div>

                {/* 👇 NEW BOUNTY INPUT FIELD 👇 */}
                <div>
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Protocol Bounty (Prize Pool)</label>
                  <input type="text" value={formData.bounty} onChange={(e) => setFormData({...formData, bounty: e.target.value.toUpperCase()})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#ff00ff]" placeholder="E.G. ₹50,000 OR 500 CR" />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Max Bandwidth (Capacity)</label>
                  <input required type="number" min="1" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs uppercase tracking-widest text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff]" placeholder="E.G. 300" />
                </div>

                <div className="md:col-span-2">
                   <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Current State</label>
                   <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="status" value="ACTIVE" checked={formData.status === 'ACTIVE'} onChange={(e) => setFormData({...formData, status: e.target.value})} className="accent-[#00ff88] bg-[#0a0a0f]" />
                        <span className="text-xs uppercase tracking-widest text-[#00ff88]">Active</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="status" value="DRAFT" checked={formData.status === 'DRAFT'} onChange={(e) => setFormData({...formData, status: e.target.value})} className="accent-[#6b7280] bg-[#0a0a0f]" />
                        <span className="text-xs uppercase tracking-widest text-[#6b7280]">Draft</span>
                      </label>
                   </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2a2a3a] flex justify-end gap-4 shrink-0">
                <button type="button" onClick={() => setIsEventModalOpen(false)} className="px-6 py-2.5 border border-[#2a2a3a] text-[#6b7280] hover:text-[#e0e0e0] text-xs uppercase tracking-widest font-bold transition-all">Cancel</button>
                <button type="submit" className="px-6 py-2.5 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_#00d4ff30]">Execute Save</button>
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
