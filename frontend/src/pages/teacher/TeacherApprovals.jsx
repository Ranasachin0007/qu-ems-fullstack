import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Calendar, Users, LogOut, Plus, Trash2, UserPlus, Check, X,
  Award, Crown, CalendarDays, User, Cpu, UserCheck, AlertCircle, CheckCircle2
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import * as eventService from '../../services/eventService';
import * as teacherService from '../../services/teacherService';
import { decodeEventMetadata } from '../../utils/integration';

function mapPendingEvent(event) {
  const metadata = decodeEventMetadata(event.description);
  const date = event.date ? new Date(event.date) : null;

  return {
    id: event.id,
    title: String(event.title || '').toUpperCase(),
    date: date ? date.toLocaleString([], { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'TBD',
    location: String(event.location || '').toUpperCase(),
    capacity: Number(metadata.capacity || 0),
    registered: Number(metadata.registered || 0),
    bounty: metadata.bounty || '',
    status: String(event.status || 'PENDING').toUpperCase(),
  };
}

function mapAssignment(assignment) {
  return {
    id: assignment.id,
    eventId: assignment.event_id,
    event: assignment.event_name || 'UNASSIGNED',
    name: assignment.assignee_name || 'UNKNOWN',
    email: assignment.assignee_email || '',
    course: assignment.course || '',
    task: assignment.task || '',
    role: assignment.role || '',
    status: assignment.status || 'ACTIVE',
    assignmentType: assignment.assignment_type || 'VOLUNTEER_TASK',
  };
}

export default function TeacherApprovals() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'assign_volunteers');
  const [pendingEvents, setPendingEvents] = useState([]);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // ================= STATE: ASSIGNED VOLUNTEERS =================
  const [assignedVolunteers, setAssignedVolunteers] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', event: 'Hackathon 2026', task: '' });
  const [editingId, setEditingId] = useState(null);
  const [editTaskText, setEditTaskText] = useState('');

  // ================= STATE: EVENT HEADS =================
  const [eventHeads, setEventHeads] = useState([]);
  const [headFormData, setHeadFormData] = useState({ name: '', email: '', event: 'Hackathon 2026', role: 'Overall Event Coordinator' });
  const [editingHeadId, setEditingHeadId] = useState(null);
  const [editRoleText, setEditRoleText] = useState('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError('');
      const [pendingRes, eventsRes, assignmentsRes] = await Promise.all([
        teacherService.getPendingApprovals(),
        eventService.getEvents(),
        teacherService.getAssignments(),
      ]);
      setPendingEvents((pendingRes.data || []).map(mapPendingEvent));
      setAvailableEvents((eventsRes.data || []).map((event) => ({
        id: event.id,
        title: String(event.title || '').toUpperCase(),
      })));

      const assignmentRows = (assignmentsRes.data || []).map(mapAssignment);
      setAssignedVolunteers(assignmentRows.filter((item) => item.assignmentType === 'VOLUNTEER_TASK'));
      setEventHeads(assignmentRows.filter((item) => item.assignmentType === 'EVENT_HEAD'));
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load pending approvals.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDecision = async (eventId, decision) => {
    try {
      await teacherService.teacherApprove(eventId, decision);
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to update approval.');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.task) return;
    try {
      await teacherService.createAssignment({
        event_name: formData.event,
        assignment_type: 'VOLUNTEER_TASK',
        assignee_name: formData.name,
        assignee_email: formData.email || undefined,
        course: 'BCA',
        task: formData.task,
        status: 'ACTIVE',
      });
      setFormData({ name: '', email: '', event: 'Hackathon 2026', task: '' });
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to assign volunteer.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await teacherService.deleteAssignment(id);
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to remove assignment.');
    }
  };
  const startEditing = (vol) => { setEditingId(vol.id); setEditTaskText(vol.task); };
  const cancelEditing = () => { setEditingId(null); setEditTaskText(''); };
  const saveEdit = async (id) => {
    try {
      await teacherService.updateAssignment(id, { task: editTaskText });
      setEditingId(null);
      setEditTaskText('');
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to update assignment.');
    }
  };

  const handleAssignHead = async (e) => {
    e.preventDefault();
    if (!headFormData.name || !headFormData.role || !headFormData.email) return;
    try {
      await teacherService.createAssignment({
        event_name: headFormData.event,
        assignment_type: 'EVENT_HEAD',
        assignee_name: headFormData.name,
        assignee_email: headFormData.email,
        course: 'Final Year Lead',
        role: headFormData.role,
        status: 'ACTIVE',
      });
      setHeadFormData({ name: '', email: '', event: 'Hackathon 2026', role: 'Overall Event Coordinator' });
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to appoint event head.');
    }
  };

  const handleRemoveHead = async (id) => {
    try {
      await teacherService.deleteAssignment(id);
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to remove event head.');
    }
  };
  const startEditingHead = (head) => { setEditingHeadId(head.id); setEditRoleText(head.role); };
  const cancelEditingHead = () => { setEditingHeadId(null); setEditRoleText(''); };
  const saveEditHead = async (id) => {
    try {
      await teacherService.updateAssignment(id, { role: editRoleText });
      setEditingHeadId(null);
      setEditRoleText('');
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to update event head.');
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black overflow-hidden">
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col hidden md:flex shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-gray-800">
          <Link to="/teacher/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] shadow-[0_0_10px_#00d4ff40] transition-all duration-300 group-hover:bg-[#00d4ff] group-hover:text-gray-900 rounded-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-black text-gray-200 tracking-[0.2em] uppercase">
              QU-<span className="text-[#00d4ff] drop-shadow-[0_0_5px_#00d4ff]">EMS_</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2">
          <Link to="/teacher/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full">
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </Link>
          <Link to="/teacher/manage-events" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full">
            <Calendar className="w-5 h-5" /> Manage Events
          </Link>
          <Link to="/teacher/attendance" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full">
            <UserCheck className="w-5 h-5" /> Attendance
          </Link>
          <Link to="/teacher/approvals" className="flex items-center gap-3 px-4 py-3 rounded-sm bg-gray-800 border-l-2 border-cyan-400 text-cyan-400 uppercase tracking-wider text-xs font-bold w-full">
            <Users className="w-5 h-5" /> Approvals & Heads
          </Link>
          <Link to="/teacher/schedule" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full">
            <CalendarDays className="w-5 h-5" /> My Schedule
          </Link>
          <Link to="/teacher/profile" className="flex items-center gap-3 px-4 py-3 rounded-sm text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-colors uppercase tracking-wider text-xs font-bold w-full">
            <User className="w-5 h-5" /> Profile
          </Link>
        </nav>

        <div className="p-6 border-t border-gray-800">
          <Link to="/" className="flex items-center gap-3 w-full px-4 py-3 text-fuchsia-400 hover:bg-gray-800/50 rounded-sm transition-colors uppercase tracking-wider text-xs font-bold">
            <LogOut className="w-5 h-5" /> Sign Out
          </Link>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanlines"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>

        <header className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">Approvals_</h1>
              <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-bold">SYS.USER: {JSON.parse(localStorage.getItem('user'))?.full_name?.toUpperCase() || 'USER'}</p>
            </div>
          </div>
          <Link to="/teacher/profile" className="w-10 h-10 rounded-sm bg-gray-950 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/50 hover:border-cyan-400 transition-colors"> {JSON.parse(localStorage.getItem('user'))?.full_name?.split(' ')?.map(n=>n[0])?.join('')?.substring(0,2)?.toUpperCase() || 'US'} </Link>
        </header>

        <div className="flex-1 overflow-auto p-8 relative z-10 custom-scrollbar"><div className="max-w-5xl mx-auto">
            <div className="flex border-b border-gray-800 mb-8 gap-8">
                <button onClick={() => setActiveTab('assign_volunteers')} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors relative ${activeTab === 'assign_volunteers' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
                  Assign Volunteers
                  {activeTab === 'assign_volunteers' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400"></div>}
                </button>
                <button onClick={() => setActiveTab('assign_heads')} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors relative ${activeTab === 'assign_heads' ? 'text-fuchsia-400' : 'text-gray-500 hover:text-gray-300'}`}>
                  Appoint Event Heads
                  {activeTab === 'assign_heads' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-fuchsia-400"></div>}
                </button>
            </div>

            {activeTab === 'assign_volunteers' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-cyan-500/30 transition-all group">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="text-xs font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">
                      <AlertCircle className="w-4 h-4 text-cyan-400" /> Live Event Reviews_
                    </h2>
                    <span className="px-3 py-1 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold uppercase tracking-widest rounded-sm">
                      {pendingEvents.length} Pending
                    </span>
                  </div>

                  {isLoading ? (
                    <div className="border border-dashed border-gray-800 bg-gray-950 text-gray-500 px-4 py-6 text-xs uppercase tracking-widest font-bold text-center">
                      Syncing approval queue...
                    </div>
                  ) : error ? (
                    <div className="border border-red-500/40 bg-red-500/10 text-red-400 px-4 py-3 text-xs uppercase tracking-widest font-bold">
                      {error}
                    </div>
                  ) : pendingEvents.length === 0 ? (
                    <div className="border border-dashed border-gray-800 bg-gray-950 text-gray-500 px-4 py-6 text-xs uppercase tracking-widest font-bold text-center">
                      No pending event approvals right now.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingEvents.map((event) => (
                        <div key={event.id} className="bg-gray-950 border border-gray-800 rounded-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest">{event.title}</h3>
                              <span className="px-2 py-0.5 bg-gray-900 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold rounded-sm uppercase tracking-widest">
                                {event.status}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                              {event.date} {event.location ? `| ${event.location}` : ''}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-3 text-[10px] uppercase tracking-widest font-bold text-gray-400">
                               <div className="flex items-center gap-2">
                                 <span className="px-2 py-1 rounded-sm border border-gray-800 bg-gray-900">
                                   {event.registered} / {event.capacity || 'NA'} Registered
                                 </span>
                                 {event.capacity && event.capacity > 0 && (
                                   <div className="w-full bg-gray-800 rounded-sm h-2 overflow-hidden">
                                     <div className="bg-cyan-500 h-full" style={{ width: `${Math.min(100, (event.registered / event.capacity) * 100)}%` }}></div>
                                   </div>
                                 )}
                                 {event.bounty && (
                                   <span className="px-2 py-1 rounded-sm border border-amber-500/30 bg-amber-500/10 text-amber-400">
                                     Reward: {event.bounty}
                                   </span>
                                 )}
                               </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleDecision(event.id, 'VERIFIED')}
                              className="px-4 py-2 bg-emerald-900/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-emerald-500 hover:text-black transition-all"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleDecision(event.id, 'UNVERIFIED')}
                              className="px-4 py-2 bg-gray-950 border border-fuchsia-500/30 text-fuchsia-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-fuchsia-500 hover:text-black transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 hover:border-cyan-500/30 transition-all group">
                  <h2 className="text-xs font-bold text-gray-400 mb-4 flex items-center gap-2 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">
                    <UserPlus className="w-4 h-4 text-cyan-400" /> Assign Volunteer Task_
                  </h2>
                  <div className="border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 p-4 rounded-sm text-[11px] font-mono mb-6 flex items-start gap-3">
                    <Cpu className="w-4 h-4 mt-0.5 shrink-0 animate-pulse text-cyan-400" />
                    <div>
                      <span className="font-bold text-cyan-300 uppercase tracking-widest">SYS.INFO // CREDENTIALS ASSIGNMENT:</span>
                      <p className="mt-1 text-[10px] leading-relaxed uppercase tracking-wider text-cyan-400/80">
                        Volunteers must sign up with the exact email assigned. Their credentials are elevated and role permissions assigned automatically on account creation.
                      </p>
                    </div>
                  </div>
                  <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Student Name</label>
                      <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Sachin Rana" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-cyan-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Student Email</label>
                      <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="e.g. student@college.edu" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] text-gray-200 focus:outline-none focus:border-cyan-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Select Event</label>
                      <select value={formData.event} onChange={(e) => setFormData({ ...formData, event: e.target.value })} className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-cyan-500 transition-all cursor-pointer">
                        {availableEvents.length === 0 ? (
                          <option>NO LIVE EVENTS</option>
                        ) : (
                          availableEvents.map((event) => (
                            <option key={event.id}>{event.title}</option>
                          ))
                        )}
                      </select>
                    </div>
                    <div className="md:col-span-2 flex gap-4">
                      <div className="flex-1">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Specific Task</label>
                        <input type="text" required value={formData.task} onChange={(e) => setFormData({ ...formData, task: e.target.value })} placeholder="e.g. Entry Gate Management" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-cyan-500 transition-all" />
                      </div>
                      <button type="submit" className="px-4 py-2 bg-gray-950 border border-cyan-500/50 text-cyan-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-cyan-500/10 hover:border-cyan-400 transition-all h-[38px] flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Assign
                      </button>
                    </div>
                  </form>
                </div>

                <div className="space-y-4">
                  {assignedVolunteers.map((vol) => (
                    <div key={vol.id} className="bg-gray-900 p-5 rounded-sm border border-gray-800 hover:border-cyan-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest">{vol.name}</h3>
                          <span className="px-2 py-0.5 bg-gray-950 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold rounded-sm uppercase tracking-widest">{vol.event}</span>
                        </div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{vol.email} • {vol.course}</p>
                        <div className="mt-3 bg-gray-950 border border-gray-800 rounded-sm p-3 inline-block w-full md:w-auto md:min-w-[350px]">
                          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Duty_Description</p>
                          {editingId === vol.id ? (
                            <div className="flex items-center gap-2 mt-1">
                              <input type="text" value={editTaskText} onChange={(e) => setEditTaskText(e.target.value)} className="flex-1 px-2 py-1.5 text-[11px] uppercase border border-cyan-500/50 bg-gray-900 text-gray-200 rounded-sm focus:outline-none" autoFocus />
                              <button onClick={() => saveEdit(vol.id)} className="p-1.5 border border-emerald-500/30 text-emerald-400 rounded-sm hover:bg-emerald-900/20 transition-all"><Check className="w-4 h-4" /></button>
                              <button onClick={cancelEditing} className="p-1.5 border border-fuchsia-500/30 text-fuchsia-400 rounded-sm hover:bg-fuchsia-900/20 transition-all"><X className="w-4 h-4" /></button>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-300 font-bold uppercase tracking-tight">"{vol.task}"</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {editingId !== vol.id && <button onClick={() => startEditing(vol)} className="px-4 py-2 bg-gray-950 border border-gray-700 text-gray-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:border-gray-500 transition-all">Edit Task</button>}
                        <button onClick={() => handleRemove(vol.id)} className="p-2.5 bg-gray-950 border border-fuchsia-500/30 text-fuchsia-400 hover:border-fuchsia-400 rounded-sm transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'assign_heads' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="bg-gray-900 p-6 rounded-sm border border-gray-800 border-t-2 border-t-fuchsia-500 hover:border-fuchsia-500/30 transition-all group">
                  <h2 className="text-xs font-bold text-gray-400 mb-4 flex items-center gap-2 uppercase tracking-widest group-hover:text-fuchsia-400 transition-colors">
                    <Crown className="w-4 h-4 text-fuchsia-500" /> Appoint Event Master / Head_
                  </h2>
                  <p className="text-[10px] text-gray-500 mb-6 font-bold uppercase tracking-widest">Master Heads are responsible for the entire event lifecycle and reporting.</p>
                  <div className="border border-fuchsia-500/30 bg-fuchsia-950/40 text-fuchsia-400 p-4 rounded-sm text-[11px] font-mono mb-6 flex items-start gap-3">
                    <Cpu className="w-4 h-4 mt-0.5 shrink-0 animate-pulse text-fuchsia-400" />
                    <div>
                      <span className="font-bold text-fuchsia-300 uppercase tracking-widest">SYS.INFO // CREDENTIALS ASSIGNMENT:</span>
                      <p className="mt-1 text-[10px] leading-relaxed uppercase tracking-wider text-fuchsia-400/80">
                        APPOINTED HEADS MUST SIGN UP USING THEIR EXACT ASSIGNED EMAIL. THE SYSTEM WILL ELEVATE THEIR CREDENTIALS & ASSIGN ROLE PERMISSIONS AUTOMATICALLY UPON ACCOUNT INITIALIZATION.
                      </p>
                    </div>
                  </div>
                  <form onSubmit={handleAssignHead} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Name</label>
                      <input type="text" required value={headFormData.name} onChange={(e) => setHeadFormData({ ...headFormData, name: e.target.value })} placeholder="e.g. Rohit Verma" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-fuchsia-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Student Email</label>
                      <input type="email" required value={headFormData.email} onChange={(e) => setHeadFormData({ ...headFormData, email: e.target.value })} placeholder="e.g. head@college.edu" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] text-gray-200 focus:outline-none focus:border-fuchsia-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Event</label>
                      <select value={headFormData.event} onChange={(e) => setHeadFormData({ ...headFormData, event: e.target.value })} className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-fuchsia-500 transition-all cursor-pointer">
                        {availableEvents.length === 0 ? (
                          <option>NO LIVE EVENTS</option>
                        ) : (
                          availableEvents.map((event) => (
                            <option key={event.id}>{event.title}</option>
                          ))
                        )}
                      </select>
                    </div>
                    <div className="md:col-span-2 flex gap-4">
                      <div className="flex-1">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Management Role</label>
                        <input type="text" required value={headFormData.role} onChange={(e) => setHeadFormData({ ...headFormData, role: e.target.value })} placeholder="e.g. Overall Event Lead" className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-sm text-[11px] uppercase tracking-widest text-gray-200 focus:outline-none focus:border-fuchsia-500 transition-all" />
                      </div>
                      <button type="submit" className="px-4 py-2 bg-gray-950 border border-fuchsia-500/50 text-fuchsia-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-fuchsia-500/10 hover:border-fuchsia-400 transition-all h-[38px] flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Appoint
                      </button>
                    </div>
                  </form>
                </div>

                <div className="space-y-4">
                  {eventHeads.map((head) => (
                    <div key={head.id} className="bg-gray-900 p-6 rounded-sm border border-fuchsia-500/30 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-fuchsia-500 transition-all relative overflow-hidden group">
                      <div className="absolute right-4 top-4 text-fuchsia-500/5 group-hover:text-fuchsia-500/10 transition-colors">
                        <Crown className="w-16 h-16" />
                      </div>
                      <div className="flex-1 z-10">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest">{head.name}</h3>
                          <span className="px-2 py-0.5 bg-gray-950 text-fuchsia-400 border border-fuchsia-500/30 text-[10px] font-bold rounded-sm uppercase tracking-widest flex items-center gap-1">
                            <Award className="w-3 h-3" /> Event_Lead
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-bold mb-4 uppercase tracking-widest">{head.email} • {head.course}</p>
                        <div className="bg-gray-950 border border-gray-800 p-4 rounded-sm inline-block w-full md:w-auto md:min-w-[400px]">
                          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Primary Responsibility_</p>
                          {editingHeadId === head.id ? (
                            <div className="flex items-center gap-2 mt-1">
                              <input type="text" value={editRoleText} onChange={(e) => setEditRoleText(e.target.value)} className="flex-1 px-2 py-1.5 text-[11px] uppercase border border-fuchsia-500/50 bg-gray-900 text-gray-200 rounded-sm focus:outline-none" autoFocus />
                              <button onClick={() => saveEditHead(head.id)} className="p-1.5 border border-emerald-500/30 text-emerald-400 rounded-sm hover:bg-emerald-900/20 transition-all"><Check className="w-4 h-4" /></button>
                              <button onClick={cancelEditingHead} className="p-1.5 border border-fuchsia-500/30 text-fuchsia-400 rounded-sm hover:bg-fuchsia-900/20 transition-all"><X className="w-4 h-4" /></button>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-300 font-bold uppercase tracking-tight">[{head.event}] - {head.role}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 z-10 md:self-center">
                        {editingHeadId !== head.id && (
                          <button onClick={() => startEditingHead(head)} className="px-4 py-2.5 bg-gray-950 border border-gray-700 text-gray-400 text-[10px] uppercase tracking-widest font-bold rounded-sm hover:border-gray-500 transition-all">Modify Authority</button>
                        )}
                        <button onClick={() => handleRemoveHead(head.id)} className="p-3 bg-gray-950 text-fuchsia-400 border border-fuchsia-500/30 rounded-sm hover:border-fuchsia-400 transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .scanlines::before {
          content: " "; display: block; position: absolute; top: 0; left: 0; bottom: 0; right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%),
                      linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
          z-index: 50; background-size: 100% 2px, 3px 100%; pointer-events: none;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
      `}} />
    </div>
  );
}
