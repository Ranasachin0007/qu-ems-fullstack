import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, LayoutDashboard, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut, 
  ChevronRight, Search, Check, X, Terminal, Settings, AlertCircle, 
  CheckCircle2, Clock
} from 'lucide-react';
import * as adminService from '../../services/adminService';
import * as authService from '../../services/authService';
import { deriveInitials, getRoleTheme, normalizeUserStatus } from '../../utils/integration';

export default function AdminManageUsers() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // --- STATE: Entities Database ---
  const [entities, setEntities] = useState([]);

  // Form state for Enlisting new user
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'STUDENT', course: '' });

  const mapProfileToEntity = (profile) => ({
    id: profile.id,
    initials: deriveInitials(profile.full_name),
    name: String(profile.full_name || '').toUpperCase(),
    email: String(profile.email || '').toLowerCase(),
    role: String(profile.role || 'STUDENT').toUpperCase(),
    course: String(profile.course || 'N/A').toUpperCase(),
    status: normalizeUserStatus(profile.status),
    theme: getRoleTheme(profile.role),
  });

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      setError('');
      const res = await adminService.getAllUsers();
      setEntities((res.data || []).map(mapProfileToEntity));
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load users.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // --- HANDLERS ---
  const handleApprove = async (id) => {
    try {
      const res = await adminService.updateUserStatus(id, 'VERIFIED');
      const updated = mapProfileToEntity(res.data);
      setEntities((current) => current.map((e) => (e.id === id ? updated : e)));
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to verify entity.');
    }
  };

  const handleBanOrDelete = async (id) => {
    if (window.confirm("SYS.WARN: Remove this entity from the databanks?")) {
      try {
        const entity = entities.find((item) => item.id === id);
        if (!entity) return;
        if (entity.status === 'BANNED') {
          await adminService.deleteUser(id);
          setEntities((current) => current.filter((e) => e.id !== id));
        } else {
          const res = await adminService.updateUserStatus(id, 'BANNED');
          const updated = mapProfileToEntity(res.data);
          setEntities((current) => current.map((e) => (e.id === id ? updated : e)));
        }
      } catch (err) {
        alert(err?.response?.data?.detail || 'Failed to update entity.');
      }
    }
  };

  const handleEnlist = async (e) => {
    e.preventDefault();
    try {
      const signupRes = await authService.signup({
        full_name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        course: formData.course || null,
      });

      const profile = signupRes.data?.profile;
      if (profile?.id) {
        const approvedRes = await adminService.updateUserStatus(profile.id, 'VERIFIED');
        const updatedEntity = mapProfileToEntity(approvedRes.data);
        setEntities((current) => [updatedEntity, ...current]);
      } else {
        await loadUsers();
      }

      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '', role: 'STUDENT', course: '' });
      setSuccess('Entity enlisted and verified successfully.');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to enlist entity.');
    }
  };

  // --- SEARCH FILTER ---
  const filteredEntities = entities.filter(entity => {
    const searchLower = searchTerm.toLowerCase();
    return (
      entity.name.toLowerCase().includes(searchLower) ||
      entity.email.toLowerCase().includes(searchLower) ||
      entity.role.toLowerCase().includes(searchLower) ||
      entity.course.toLowerCase().includes(searchLower)
    );
  });

  // Helper for Status Badge Styling
  const getStatusBadge = (status) => {
    switch(status) {
      case 'VERIFIED': return <span className="flex items-center gap-1.5 px-2 py-1 border border-[#00ff88]/50 text-[#00ff88] text-[10px] font-bold uppercase tracking-widest rounded-sm"><CheckCircle2 className="w-3 h-3"/> VERIFIED</span>;
      case 'PENDING': return <span className="flex items-center gap-1.5 px-2 py-1 border border-[#ffaa00]/50 text-[#ffaa00] text-[10px] font-bold uppercase tracking-widest rounded-sm"><Clock className="w-3 h-3"/> PENDING</span>;
      case 'BANNED': return <span className="flex items-center gap-1.5 px-2 py-1 border border-[#ef4444]/50 text-[#ef4444] text-[10px] font-bold uppercase tracking-widest rounded-sm bg-[#ef4444]/10"><AlertCircle className="w-3 h-3"/> BANNED</span>;
      default: return null;
    }
  };

  // Helper for Role Badge Styling
  const getRoleColor = (role) => {
    if (role.includes('TEACHER')) return 'text-[#00ff88] border-[#00ff88]/30 bg-[#00ff88]/10';
    if (role.includes('VOLUNTEER')) return 'text-[#ff00ff] border-[#ff00ff]/30 bg-[#ff00ff]/10';
    return 'text-[#00d4ff] border-[#00d4ff]/30 bg-[#00d4ff]/10';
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
          <Link to="/admin/manage-events" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <PlusCircle className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Module Config
          </Link>
          
          {/* ACTIVE TAB */}
          <Link to="/admin/manage-users" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <Users className="w-4 h-4 text-[#00d4ff]" /> Entity DB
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
        <div className="absolute inset-0 bg-[#0a0a0f] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,212,255,0.05),rgba(255,255,255,0))] z-0 pointer-events-none"></div>

        {/* HEADER */}
        <header className="h-20 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 border-b border-[#2a2a3a] z-10">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-[#6b7280] hover:text-[#00d4ff]" onClick={() => setIsMobileMenuOpen(true)}>
              <LayoutDashboard className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex w-10 h-10 border border-[#00d4ff] bg-[#00d4ff]/10 items-center justify-center text-[#00d4ff]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Entity Database</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <span className="hover:text-[#00d4ff] transition-colors cursor-pointer">Sys_Root</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Manage_Entities</span>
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

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 custom-scrollbar">

          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* SEARCH & ACTIONS TOP BAR */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#12121a] p-4 border border-[#2a2a3a] shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              
              {/* Working Search Bar */}
              <div className="relative w-full md:w-1/2">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#6b7280] w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="QUERY_ENTITY_BY_PARAM (Name, Course, Role)..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] text-xs font-bold uppercase tracking-widest py-3 pl-12 pr-4 focus:outline-none focus:border-[#00d4ff] transition-colors"
                />
              </div>

              {/* Add Button */}
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] text-xs font-bold uppercase tracking-widest hover:bg-[#00d4ff] hover:text-[#0a0a0f] transition-all shadow-[0_0_15px_rgba(0,212,255,0.2)]"
              >
                <PlusCircle className="w-4 h-4" /> ENLIST ENTITY
              </button>
            </div>

            {error && (
              <div className="border border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444] px-4 py-3 text-xs uppercase tracking-widest font-bold">
                {error}
              </div>
            )}
            
            {success && (
              <div className="border border-[#00ff88]/40 bg-[#00ff88]/10 text-[#00ff88] px-4 py-3 text-xs uppercase tracking-widest font-bold">
                {success}
              </div>
            )}

            {/* DATA TABLE / LIST */}
            <div className="border border-[#00d4ff]/20 bg-[#0a0a0f]/50 backdrop-blur-sm relative overflow-hidden">
              {/* Decorative corner brackets */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#00d4ff]"></div>
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00d4ff]"></div>
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00d4ff]"></div>
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#00d4ff]"></div>

              {/* Header Row (Hidden on mobile) */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 border-b border-[#2a2a3a] bg-[#12121a]">
                <div className="col-span-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">ENTITY ID & DESIGNATION</div>
                <div className="col-span-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">SECTOR / COURSE</div>
                <div className="col-span-2 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">NETWORK STATUS</div>
                <div className="col-span-2 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest text-right">OVERRIDES</div>
              </div>

              {/* Data Rows */}
              <div className="divide-y divide-[#2a2a3a]">
                {isLoading ? (
                  <div className="p-12 text-center text-[#6b7280] text-xs uppercase tracking-widest font-bold">
                    SYNCING ENTITY DATABASE...
                  </div>
                ) : filteredEntities.length === 0 ? (
                  <div className="p-12 text-center text-[#6b7280] text-xs uppercase tracking-widest font-bold">
                    NO ENTITIES FOUND IN DATABANKS.
                  </div>
                ) : (
                  filteredEntities.map((entity) => (
                    <div key={entity.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center px-6 py-5 hover:bg-[#12121a]/80 transition-colors group">
                      
                      {/* Column 1: Identity & Designation */}
                      <div className="md:col-span-4 flex items-start gap-4">
                        <div className={`w-10 h-10 border border-${entity.theme}-500/50 flex items-center justify-center font-bold text-${entity.theme}-400 bg-${entity.theme}-900/10 shrink-0`}>
                          {entity.initials}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#e0e0e0] uppercase tracking-wider group-hover:text-white transition-colors">{entity.name}</p>
                          <p className="text-[10px] text-[#6b7280] mb-1.5">{entity.email}</p>
                          <span className={`inline-block px-1.5 py-0.5 border text-[9px] font-bold uppercase tracking-widest ${getRoleColor(entity.role)}`}>
                            ROLE: {entity.role}
                          </span>
                        </div>
                      </div>

                      {/* Column 2: Course / Sector */}
                      <div className="md:col-span-4 mt-2 md:mt-0">
                        <span className="md:hidden text-[10px] text-[#6b7280] uppercase tracking-widest block mb-1">COURSE:</span>
                        <p className="text-xs font-bold text-[#a1a1aa] uppercase tracking-widest leading-relaxed">
                          {entity.course}
                        </p>
                      </div>

                      {/* Column 3: Status */}
                      <div className="md:col-span-2 mt-2 md:mt-0 flex items-center">
                        <span className="md:hidden text-[10px] text-[#6b7280] uppercase tracking-widest block mr-3">STATUS:</span>
                        {getStatusBadge(entity.status)}
                      </div>

                      {/* Column 4: Overrides / Actions */}
                      <div className="md:col-span-2 mt-4 md:mt-0 flex items-center justify-end gap-2">
                        {/* Approve/Unban Button */}
                        {(entity.status === 'PENDING' || entity.status === 'BANNED') && (
                          <button 
                            onClick={() => handleApprove(entity.id)}
                            className="p-2 border border-[#00ff88]/30 text-[#00ff88] hover:bg-[#00ff88]/10 transition-colors tooltip-trigger" 
                            title={entity.status === 'BANNED' ? "Unban Entity" : "Verify Entity"}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        
                        {/* Delete/Reject Button */}
                        <button 
                          onClick={() => handleBanOrDelete(entity.id)}
                          className="p-2 border border-[#ef4444]/30 text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors tooltip-trigger" 
                          title="Purge/Ban Entity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ENLIST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#0a0a0f]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#12121a] border border-[#2a2a3a] w-full max-w-md shadow-[0_0_50px_rgba(0,0,0,0.8)] relative">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#2a2a3a] bg-[#0a0a0f]">
              <h2 className="text-sm font-bold text-[#00d4ff] uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" /> ENLIST NEW ENTITY
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#6b7280] hover:text-[#ef4444] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnlist} className="p-6 space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">FULL NAME</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-wider" placeholder="JANE DOE" />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">NETWORK EMAIL</label>
                <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff]" placeholder="jane@college.edu" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">TEMP PASSWORD</label>
                <input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff]" placeholder="********" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">DESIGNATION (ROLE)</label>
                <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-widest appearance-none cursor-pointer">
                  <option value="STUDENT">STUDENT</option>
                  <option value="VOLUNTEER">VOLUNTEER</option>
                  <option value="TEACHER">TEACHER</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">SECTOR / COURSE</label>
                <input required type="text" value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})} className="w-full bg-[#0a0a0f] border border-[#2a2a3a] px-4 py-3 text-xs text-[#e0e0e0] focus:outline-none focus:border-[#00d4ff] uppercase tracking-wider" placeholder="E.G. COMPUTER SCIENCE" />
              </div>

              <div className="pt-4 flex justify-end gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 border border-[#2a2a3a] text-[#6b7280] hover:text-[#e0e0e0] text-xs uppercase tracking-widest font-bold transition-all">CANCEL</button>
                <button type="submit" className="px-6 py-2.5 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#0a0a0f] text-xs uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_#00d4ff30]">AUTHORIZE</button>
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
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
      `}} />
    </div>
  );
}
