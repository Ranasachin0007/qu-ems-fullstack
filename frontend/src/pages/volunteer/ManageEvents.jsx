import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar as CalendarIcon, User, LogOut, 
  ClipboardCheck, GraduationCap, PlusCircle, FileText, 
  Edit, Trash2, X, MapPin, Clock, Users, CalendarDays, ListTodo, CheckSquare, AlertCircle, Terminal, Cpu, Trophy, Image as ImageIcon
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import * as teacherService from '../../services/teacherService';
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

export default function ManageEvents() {
  const location = useLocation();
  
  // Tab State: Catch message from dashboard, default to 'events'
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'events');

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);
  const [serverEvents, setServerEvents] = useState([]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await eventService.getEvents();
        setServerEvents((res.data || []).map((event, index) => {
          const metadata = decodeEventMetadata(event.description);
          const date = new Date(event.date);
          return {
            id: event.id,
            title: String(event.title || '').toUpperCase(),
            date: isoToDatetimeLocal(event.date).split('T')[0],
            time: isoToDatetimeLocal(event.date).split('T')[1] || '',
            venue: String(event.location || '').toUpperCase(),
            status: backendEventStatusToUi(event),
            registered: metadata.registered || 0,
            capacity: metadata.capacity || 0,
            prizePool: metadata.bounty || '',
            image: event.image || metadata.image || '',
            category: event.category || metadata.category || 'Technical',
            accent: event.accent || metadata.accent || 'cyan',
            notes: metadata.notes || '',
            palette: event.accent || metadata.accent || (index % 4 === 0 ? 'cyan' : index % 4 === 1 ? 'fuchsia' : index % 4 === 2 ? 'blue' : 'emerald'),
          };
        }));
      } catch (err) {
        console.error('Failed to load volunteer events:', err);
      }
    };

    loadEvents();
    loadTasks();
  }, []);

  const [tasks, setTasks] = useState([]);

  const loadTasks = async () => {
    try {
      const res = await teacherService.getAssignments({ assignment_type: 'VOLUNTEER_TASK' });
      setTasks((res.data || []).map((assignment) => ({
        id: assignment.id,
        title: assignment.task || 'UNSPECIFIED_TASK',
        event: assignment.event_name || 'UNASSIGNED',
        time: assignment.created_at ? new Date(assignment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD',
        venue: assignment.course || 'ASSIGNED',
        status: String(assignment.status || '').toUpperCase() === 'COMPLETED' ? 'Completed' : 'In Progress',
        priority: 'High',
        description: assignment.role || assignment.task || 'Backend-managed assignment',
      })));
    } catch (err) {
      console.error('Failed to load volunteer tasks:', err);
    }
  };

  // Modal Controls (Added image, category, accent to formData)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({ title: '', date: '', time: '', venue: '', status: 'Draft', capacity: '', prizePool: '', image: '', category: 'Technical', accent: 'cyan', notes: '' });

  const handleOpenCreate = () => {
    setFormData({ title: '', date: '', time: '', venue: '', status: 'Draft', capacity: '', prizePool: '', image: '', category: 'Technical', accent: 'cyan', notes: '' });
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (event) => {
    setFormData({
      ...event,
      category: event.category || 'Technical',
      accent: event.accent || 'cyan',
      notes: event.notes || ''
    });
    setEditingEvent(event.id);
    setIsModalOpen(true);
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

  const handleDelete = async (id) => {
    if (window.confirm("CRITICAL: Are you sure you want to purge this event data?")) {
      try {
        await eventService.deleteEvent(id);
        setServerEvents((current) => current.filter((event) => event.id !== id));
      } catch (err) {
        alert(err?.response?.data?.detail || 'Failed to delete event.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title.toUpperCase(),
        date: datetimeLocalToIso(`${formData.date}T${formData.time}`),
        location: formData.venue.toUpperCase(),
        status: uiEventStatusToBackend(formData.status),
        category: formData.category,
        accent: formData.accent,
        image: formData.image,
        seats: formData.capacity ? parseInt(formData.capacity, 10) : 100,
        credits: formData.prizePool ? (parseInt(formData.prizePool, 10) || 2) : 2,
        description: encodeEventMetadata({
          capacity: formData.capacity,
          registered: editingEvent ? (serverEvents.find((ev) => ev.id === editingEvent)?.registered ?? 0) : 0,
          bounty: formData.prizePool,
          image: formData.image,
          category: formData.category,
          accent: formData.accent,
          notes: formData.notes,
        }),
      };

      if (editingEvent) {
        await eventService.updateEvent(editingEvent, payload);
      } else {
        await eventService.createEvent(payload);
      }
      const res = await eventService.getEvents();
      setServerEvents((res.data || []).map((event, index) => {
        const metadata = decodeEventMetadata(event.description);
        const date = new Date(event.date);
        return {
          id: event.id,
          title: String(event.title || '').toUpperCase(),
          date: isoToDatetimeLocal(event.date).split('T')[0],
          time: isoToDatetimeLocal(event.date).split('T')[1] || '',
          venue: String(event.location || '').toUpperCase(),
          status: backendEventStatusToUi(event),
          registered: metadata.registered || 0,
          capacity: metadata.capacity || 0,
          prizePool: metadata.bounty || '',
          image: event.image || metadata.image || '',
          category: event.category || metadata.category || 'Technical',
          accent: event.accent || metadata.accent || 'cyan',
          notes: metadata.notes || '',
          palette: event.accent || metadata.accent || (index % 4 === 0 ? 'cyan' : index % 4 === 1 ? 'fuchsia' : index % 4 === 2 ? 'blue' : 'emerald'),
        };
      }));
      setIsModalOpen(false);
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to save event.');
    }
  };

  // 👇 ADDED: Active Tasks Functional Handlers 👇
  const handleMarkCompleted = async (taskId) => {
    try {
      await teacherService.updateAssignment(taskId, { status: 'COMPLETED' });
      await loadTasks();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to update task.');
    }
  };

  const handleRequestSupport = (taskTitle) => {
    alert(`SYS.MSG: Priority support ping transmitted for directive [${taskTitle}]. Lead Volunteer notified.`);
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
          
          {/* ACTIVE TAB */}
          <Link to="/volunteer/manage-events" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest bg-cyan-900/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all">
            <PlusCircle className="w-4 h-4 text-cyan-400" /> Manage Events
          </Link>

          <Link to="/volunteer/attendance" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-gray-800 hover:text-gray-200 hover:bg-gray-900 transition-all group">
            <ClipboardCheck className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" /> Mark Attendance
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
        </nav>

        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <Link to="/" className="flex items-center gap-4 px-4 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-gray-500 border border-transparent hover:border-fuchsia-500/50 hover:text-fuchsia-400 hover:bg-fuchsia-900/10 transition-all group">
            <LogOut className="w-4 h-4 text-gray-600 group-hover:text-fuchsia-400" /> SYS.LOGOUT
          </Link>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        <header className="h-20 bg-gray-900 flex items-center justify-between px-8 shrink-0 border-b border-gray-800">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> SYS.VOLUNTEER // EVENT_MGMT
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Organize operations and track assigned duties.</p>
          </div>
          <div className="flex items-center gap-3 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">Sachin Rana</p>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-0.5">LEAD_VOLUNTEER</p>
            </div>
            <Link to="/volunteer/profile" className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors cursor-pointer">
              SR
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">

            {/* TAB NAVIGATION */}
            <div className="flex border-b border-gray-800 mb-8 gap-8 overflow-x-auto hide-scrollbar">
              <button 
                onClick={() => setActiveTab('events')} 
                className={`pb-4 text-[10px] font-bold uppercase tracking-widest transition-all relative whitespace-nowrap flex items-center gap-2 ${activeTab === 'events' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <CalendarDays className="w-4 h-4" /> [ MY_EVENTS ]
                {activeTab === 'events' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00d4ff]"></div>}
              </button>
              <button 
                onClick={() => setActiveTab('tasks')} 
                className={`pb-4 text-[10px] font-bold uppercase tracking-widest transition-all relative whitespace-nowrap flex items-center gap-2 ${activeTab === 'tasks' ? 'text-fuchsia-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <ListTodo className="w-4 h-4" /> [ ACTIVE_TASKS ]
                {activeTab === 'tasks' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-fuchsia-400 shadow-[0_0_10px_#d946ef]"></div>}
              </button>
            </div>

            {/* ================= VIEW 1: MY EVENTS ================= */}
            {activeTab === 'events' && (
              <div className="animate-fade-in space-y-6">
                
                <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-200 uppercase tracking-widest">Hosted_Operations</h2>
                    <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Manage network events currently under your command.</p>
                  </div>
                  <button onClick={handleOpenCreate} className="px-6 py-3 bg-cyan-900/20 border border-cyan-500/50 text-cyan-400 font-bold text-xs uppercase tracking-widest rounded-sm hover:bg-cyan-500 hover:text-gray-950 transition-all shadow-[0_0_10px_rgba(34,211,238,0.1)] flex items-center gap-2 w-full sm:w-auto justify-center">
                    <PlusCircle className="w-4 h-4" /> INITIALIZE_NEW_EVENT
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {serverEvents.length === 0 ? (
                    <div className="col-span-full py-16 text-center text-gray-600 bg-gray-900/50 rounded-sm border border-dashed border-gray-800">
                      <Terminal className="w-10 h-10 mx-auto mb-3 text-gray-700" />
                      <p className="text-sm font-bold uppercase tracking-widest text-gray-400">NO_OPERATIONS_FOUND</p>
                      <p className="text-xs mt-1 uppercase tracking-wider">Initialize a new event to populate databanks.</p>
                    </div>
                  ) : (
                    serverEvents.map(event => (
                      <div key={event.id} className="bg-gray-900 rounded-sm p-6 border border-gray-800 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(34,211,238,0.05)] transition-all group relative overflow-hidden flex flex-col">
                        
                        <div className="flex justify-between items-start mb-6">
                          <span className={`px-3 py-1 rounded-sm text-[9px] font-bold uppercase tracking-widest border ${String(event.status).toUpperCase() === 'ACTIVE' ? 'bg-emerald-900/30 border-emerald-500/50 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-400'}`}>
                            STATUS: {event.status}
                          </span>
                          <div className="flex gap-2">
                            <button onClick={() => handleOpenEdit(event)} className="p-2 text-gray-500 border border-transparent hover:border-cyan-500/50 hover:bg-cyan-900/20 hover:text-cyan-400 rounded-sm transition-colors">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(event.id)} className="p-2 text-gray-500 border border-transparent hover:border-red-500/50 hover:bg-red-900/20 hover:text-red-400 rounded-sm transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {event.image ? (
                          <div className="w-full h-32 mb-6 rounded-sm border border-gray-800 overflow-hidden relative group/img shrink-0">
                            <div className="absolute inset-0 bg-cyan-500/20 mix-blend-overlay z-10 group-hover/img:opacity-0 transition-opacity duration-500"></div>
                            <img src={event.image} alt={event.title} className="w-full h-full object-cover grayscale opacity-60 group-hover/img:grayscale-0 group-hover/img:opacity-100 group-hover/img:scale-105 transition-all duration-500" />
                          </div>
                        ) : (
                          <div className="w-full h-32 mb-6 border border-dashed border-gray-800 flex flex-col items-center justify-center bg-gray-950 rounded-sm relative shrink-0">
                            <ImageIcon className="w-6 h-6 text-gray-800 mb-2" />
                            <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">NO ASSET DETECTED</span>
                          </div>
                        )}

                        <h3 className="text-xl font-bold text-gray-200 mb-6 uppercase tracking-widest group-hover:text-white transition-colors">{event.title}</h3>

                        <div className="space-y-3 mb-6 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-3"><CalendarDays className="w-4 h-4 text-cyan-500" /> T_MINUS: <span className="text-gray-300">{event.date} // {event.time}</span></p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-3"><MapPin className="w-4 h-4 text-fuchsia-500" /> LOC: <span className="text-gray-300">{event.venue}</span></p>
                          
                          {event.prizePool && (
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-3">
                              <Trophy className="w-4 h-4 text-amber-500 drop-shadow-[0_0_5px_rgba(245,158,11,0.5)]" /> 
                              BOUNTY: <span className="text-amber-400">{event.prizePool}</span>
                            </p>
                          )}
                        </div>

                        <div className="p-4 bg-gray-950 rounded-sm flex justify-between items-center border border-gray-800 mt-auto">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-900 border border-gray-800 text-gray-400 rounded-sm"><Users className="w-4 h-4" /></div>
                            <div>
                              <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-1">NODES_REGISTERED</p>
                              <p className="text-sm font-bold text-cyan-400">{event.registered} / <span className="text-gray-500">{event.capacity || '∞'}</span></p>
                            </div>
                          </div>
                          <button className="text-[10px] font-bold text-cyan-500 hover:text-cyan-300 uppercase tracking-widest underline decoration-cyan-500/30 underline-offset-4">
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ================= VIEW 2: ACTIVE TASKS ================= */}
            {activeTab === 'tasks' && (
              <div className="animate-fade-in space-y-6">
                <div className="bg-gray-900 rounded-sm p-6 border border-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-gray-200 uppercase tracking-widest">Assigned_Directives</h2>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">Detailed view of task protocols assigned to your node.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {tasks.map(task => (
                    <div key={task.id} className="bg-gray-900 rounded-sm p-6 border border-gray-800 hover:border-fuchsia-500/30 transition-colors flex flex-col md:flex-row gap-6 relative group overflow-hidden">
                      
                      {/* Left glowing border based on status */}
                      <div className={`absolute left-0 top-0 w-1 h-full ${task.status === 'Completed' ? 'bg-emerald-500' : task.status === 'In Progress' ? 'bg-cyan-500' : 'bg-orange-500'}`}></div>

                      {/* Left: Icon & Status */}
                      <div className="flex flex-col items-center justify-start gap-3 shrink-0 md:w-28 pl-4">
                        <div className={`w-12 h-12 rounded-sm border flex items-center justify-center transition-colors ${task.status === 'Completed' ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-400' : task.status === 'In Progress' ? 'bg-cyan-900/20 border-cyan-500/50 text-cyan-400' : 'bg-orange-900/20 border-orange-500/50 text-orange-400'}`}>
                          {task.status === 'Completed' ? <CheckSquare className="w-5 h-5" /> : task.status === 'In Progress' ? <Clock className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        </div>
                        <span className={`text-[9px] font-bold uppercase tracking-widest text-center px-2 py-1 rounded-sm border w-full transition-colors ${task.status === 'Completed' ? 'bg-emerald-900/10 border-emerald-500/30 text-emerald-500' : task.status === 'In Progress' ? 'bg-cyan-900/10 border-cyan-500/30 text-cyan-500' : 'bg-orange-900/10 border-orange-500/30 text-orange-500'}`}>
                          {task.status}
                        </span>
                      </div>

                      {/* Middle: Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-bold text-gray-200 uppercase tracking-widest">{task.title}</h3>
                          {task.priority === 'High' && <span className="bg-red-900/20 text-red-400 text-[9px] font-bold px-2 py-1 rounded-sm uppercase tracking-widest border border-red-500/50">CRITICAL_PRIORITY</span>}
                        </div>
                        <p className="text-xs text-gray-400 mb-6 leading-relaxed border-l-2 border-gray-800 pl-3">{task.description}</p>
                        
                        <div className="flex flex-wrap gap-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                          <p className="flex items-center gap-2"><CalendarDays className="w-3.5 h-3.5 text-gray-600" /> OP: <strong className="text-gray-300">{task.event}</strong></p>
                          <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-gray-600" /> T_MINUS: <strong className="text-gray-300">{task.time}</strong></p>
                          <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-gray-600" /> LOC: <strong className="text-gray-300">{task.venue}</strong></p>
                        </div>
                      </div>

                      {/* 👇 UPDATED: Right Actions 👇 */}
                      <div className="shrink-0 flex flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-gray-800 pt-4 md:pt-0 md:pl-6">
                        <button 
                          onClick={() => handleMarkCompleted(task.id)}
                          disabled={task.status === 'Completed'}
                          className={`px-4 py-3 border text-[9px] font-bold uppercase tracking-widest rounded-sm transition-colors w-full text-center ${
                            task.status === 'Completed' 
                            ? 'bg-emerald-900/10 border-emerald-500/30 text-emerald-500 cursor-not-allowed'
                            : 'bg-gray-950 border-gray-800 text-gray-400 hover:border-emerald-500/50 hover:text-emerald-400 hover:bg-emerald-900/10'
                          }`}
                        >
                          {task.status === 'Completed' ? '[ TASK_CONCLUDED ]' : '[ MARK_COMPLETED ]'}
                        </button>
                        <button 
                          onClick={() => handleRequestSupport(task.title)}
                          className="px-4 py-3 bg-cyan-900/10 border border-cyan-500/30 text-cyan-400 text-[9px] font-bold uppercase tracking-widest rounded-sm hover:bg-cyan-900/30 hover:border-cyan-500/50 transition-colors w-full text-center"
                        >
                          [ REQUEST_SUPPORT ]
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* ================= MODAL OVERLAY (CREATE / UPDATE) ================= */}
        {isModalOpen && (
          <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-gray-900 border border-cyan-500/50 rounded-sm shadow-[0_0_30px_rgba(34,211,238,0.15)] w-full max-w-lg overflow-hidden transform scale-100 max-h-[90vh] flex flex-col">
              
              <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 shrink-0">
                <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> {editingEvent ? 'UPDATE_EVENT_PROTOCOL' : 'INITIALIZE_NEW_EVENT'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                
                {/* Visual Asset Upload */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">VISUAL_ASSET_UPLOAD</label>
                  <div className="relative border border-dashed border-gray-800 bg-gray-950 rounded-sm hover:border-cyan-500/50 transition-colors h-32 flex flex-col items-center justify-center cursor-pointer overflow-hidden group">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                    
                    {formData.image ? (
                      <>
                        <div className="absolute inset-0 bg-gray-950/80 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Click to Replace Data</span>
                        </div>
                        <img src={formData.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-30 transition-opacity" />
                      </>
                    ) : (
                      <div className="flex flex-col items-center pointer-events-none z-10">
                        <ImageIcon className="w-6 h-6 text-gray-700 mb-2 group-hover:text-cyan-400 transition-colors" />
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">Select Image Asset</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Cover Image URL */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">DIRECT_COVER_IMAGE_URL</label>
                  <input type="text" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500 mb-4" placeholder="Paste external HTTPS image URL, or choose preset below..." />

                  {/* Curated Preset selector */}
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">SELECT_CURATED_STOCK_PRESET ({formData.category})</label>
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
                </div>

                {/* Event Title */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Operation_Designation (Title)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-cyan-500 font-bold">{'>'}</span>
                    <input required type="text" placeholder="ENTER_TITLE..." 
                      className="w-full pl-8 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider"
                      value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})}
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Mission Briefing (Notes)</label>
                  <textarea rows="4" placeholder="Provide operational briefing..." 
                    className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all resize-none"
                    value={formData.notes || ''} onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Category Sector Dropdown */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Category Sector</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider cursor-pointer"
                      value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="Technical">Technical</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>
                  {/* Accent Theme Color */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Theme Accent Neon</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider cursor-pointer"
                      value={formData.accent} onChange={(e) => setFormData({...formData, accent: e.target.value})}
                    >
                      <option value="cyan">Cyan (System)</option>
                      <option value="fuchsia">Fuchsia (Elite)</option>
                      <option value="emerald">Emerald (Bounty)</option>
                      <option value="blue">Blue (Standard)</option>
                      <option value="orange">Orange (Critical)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Date */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">T_Minus_Date</label>
                    <input required type="date" 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider"
                      value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                  {/* Time */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">T_Minus_Time</label>
                    <input required type="time" 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider"
                      value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Venue */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Secure_LOC (Venue)</label>
                    <input required type="text" placeholder="SECTOR_..." 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider"
                      value={formData.venue} onChange={(e) => setFormData({...formData, venue: e.target.value})}
                    />
                  </div>
                  {/* Capacity */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Max_Nodes (Capacity)</label>
                    <input required type="number" placeholder="100" min="1" 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider"
                      value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Status */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Visibility_Status</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all uppercase tracking-wider appearance-none cursor-pointer"
                      value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      <option value="Draft">DRAFT (OFFLINE)</option>
                      <option value="Active">ACTIVE (PUBLIC)</option>
                    </select>
                  </div>
                  
                  {/* Prize Pool */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Bounty_Pool (Prizes)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-amber-500 font-bold">$</span>
                      <input type="text" placeholder="ENTER_REWARD..." 
                        className="w-full pl-8 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-sm text-sm text-gray-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all uppercase tracking-wider"
                        value={formData.prizePool || ''} onChange={(e) => setFormData({...formData, prizePool: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 pt-6 mt-4 border-t border-gray-800 shrink-0">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 border border-gray-700 text-gray-400 text-[10px] font-bold uppercase tracking-widest hover:bg-gray-800 hover:text-gray-200 rounded-sm transition-colors">
                    [ ABORT ]
                  </button>
                  <button type="submit" className="px-6 py-3 bg-cyan-500 text-gray-950 font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-cyan-400 hover:shadow-[0_0_15px_#00d4ff] transition-all">
                    {editingEvent ? '[ EXECUTE_UPDATE ]' : '[ EXECUTE_CREATION ]'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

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
