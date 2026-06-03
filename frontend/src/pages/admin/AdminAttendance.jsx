import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, LayoutDashboard, PlusCircle, Users, ClipboardCheck, 
  Calendar as CalendarIcon, FileText, User as UserIcon, LogOut, 
  ChevronRight, Terminal, Search, CheckCircle2, Clock, ScanFace, 
  CameraOff
} from 'lucide-react';
import * as eventService from '../../services/eventService';
import * as volunteerService from '../../services/volunteerService';
import { deriveInitials } from '../../utils/integration';
import jsQR from 'jsqr';

export default function AdminAttendance() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // --- STATE: Roster Data ---
  const [roster, setRoster] = useState([
    { id: '1', initials: 'AW', name: 'ALICE WALKER', passkey: 'QR-1001', status: 'CHECKED-IN', time: '09:12 AM', theme: 'cyan' },
    { id: '2', initials: 'BS', name: 'BOB SMITH', passkey: 'QR-1002', status: 'PENDING', time: '-', theme: 'fuchsia' },
    { id: '3', initials: 'CD', name: 'CHARLIE DAVIS', passkey: 'QR-1003', status: 'CHECKED-IN', time: '09:45 AM', theme: 'cyan' },
    { id: '4', initials: 'DP', name: 'DIANA PRINCE', passkey: 'QR-1004', status: 'PENDING', time: '-', theme: 'cyan' },
    { id: '5', initials: 'EW', name: 'EVAN WRIGHT', passkey: 'QR-1005', status: 'PENDING', time: '-', theme: 'blue' }
  ]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await eventService.getEvents();
        const available = (res.data || []).filter((event) => String(event.status || '').toUpperCase() !== 'UNVERIFIED');
        setEvents(available);
        if (available.length > 0) {
          setSelectedEventId(String(available[0].id));
        }
      } catch (err) {
        console.error('Failed to load events:', err);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchRoster = async () => {
      if (!selectedEventId) return;
      try {
        const res = await volunteerService.getEventAttendees(selectedEventId);
        const mapped = (res.data || []).map((node) => ({
          id: node.id,
          initials: deriveInitials(node.full_name),
          name: String(node.full_name || '').toUpperCase(),
          passkey: node.roll_number || node.id?.substring(0, 8) || 'NODE',
          status: String(node.attendance_status || 'PENDING').toUpperCase() === 'PRESENT' ? 'CHECKED-IN' : String(node.attendance_status || 'PENDING').toUpperCase() === 'ABSENT' ? 'ABSENT' : 'PENDING',
          time: node.attendance_timestamp ? new Date(node.attendance_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
          theme: node.role && String(node.role).toUpperCase().includes('VOLUNTEER') ? 'fuchsia' : 'cyan',
        }));
        setRoster(mapped);
      } catch (err) {
        console.error('Failed to load roster:', err);
      }
    };

    fetchRoster();
  }, [selectedEventId]);

  // Derived Stats
  const totalCapacity = roster.length || 300;
  const authorizedCount = roster.filter(n => n.status === 'CHECKED-IN').length;
  const pendingSync = totalCapacity - authorizedCount;

  // --- HANDLER: Override & Check-in ---
  const handleOverride = async (id) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      // Send attendance directly to backend
      await volunteerService.markAttendance({
        event_id: selectedEventId,
        user_id: id,
        status: 'PRESENT',
        marked_by_id: user?.id || 'system',
      });

      setRoster((current) => current.map((node) =>
        node.id === id ? { ...node, status: 'CHECKED-IN', time: timeString } : node
      ));
    } catch (err) {
      alert(err?.response?.data?.detail || 'Failed to record attendance.');
    }
  };

  // --- SEARCH FILTER ---
  const filteredRoster = roster.filter(node => 
    node.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    node.passkey.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==========================================
  // 👇 CAMERA & SCANNER WORKING LOGIC 👇
  // ==========================================
  const videoRef = useRef(null);
  const processScanResultRef = useRef();

  processScanResultRef.current = (scannedData) => {
    const node = roster.find(n => n.passkey.toUpperCase() === scannedData.toUpperCase());
    
    if (node) {
      if (node.status === 'CHECKED-IN') {
        console.warn("SYS.WARN: Node is already checked in!");
      } else {
        setScanFlash(true);
        handleOverride(node.id);
        setScanInput('');
        setTimeout(() => setScanFlash(false), 500);
      }
    } else {
      alert("SYS.ERROR: Invalid Passkey or Node not found.");
    }
  };

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [stream, setStream] = useState(null);
  const [scanInput, setScanInput] = useState('');
  const [scanFlash, setScanFlash] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
      setIsCameraActive(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("SYS.ERROR: Unable to access optical hardware. Please check browser permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
    }
  };

  // Attach stream to video element when it becomes active
  useEffect(() => {
    let animationFrameId;

    const tick = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        
        try {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });
            
            if (code && code.data) {
              console.log("Found QR code:", code.data);
              processScanResultRef.current(code.data);
              // Pause scanning for a bit after a successful scan
              setTimeout(() => {
                  if (isCameraActive) animationFrameId = requestAnimationFrame(tick);
              }, 2000);
              return; 
            }
        } catch(e) {}
      }
      if (isCameraActive) {
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    if (isCameraActive && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.setAttribute("playsinline", true);
      animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
    };
  }, [isCameraActive, stream]);

  // Clean up camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, [stream]);

  const handleSimulateScan = (e) => {
    e.preventDefault();
    processScanResultRef.current(scanInput);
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
          <Link to="/admin/manage-users" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#6b7280] border border-transparent hover:border-[#2a2a3a] hover:text-[#e0e0e0] hover:bg-[#12121a] transition-all group">
            <Users className="w-4 h-4 text-[#6b7280] group-hover:text-[#00d4ff]" /> Entity DB
          </Link>
          
          <Link to="/admin/attendance" className="flex items-center gap-4 px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#00d4ff]/10 border border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_15px_#00d4ff20] transition-all group">
            <ClipboardCheck className="w-4 h-4 text-[#00d4ff]" /> Network Logs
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
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#e0e0e0]">Network Logs</h1>
              <div className="text-xs text-[#6b7280] mt-1 flex items-center gap-2 uppercase tracking-widest">
                <span className="hover:text-[#00d4ff] transition-colors cursor-pointer">Sys_Root</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#00d4ff]">Live_Scanner</span>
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

            {/* TOP STATS BANNER */}
            <div className="bg-[#12121a] border border-[#2a2a3a] p-6 lg:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#00d4ff]/5 to-transparent pointer-events-none"></div>
              
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 px-3 py-1 mb-4 border border-[#00ff88]/50 text-[#00ff88] bg-[#00ff88]/10 text-[10px] font-bold uppercase tracking-widest">
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse"></span> ACTIVE CONNECTION
                </span>
                <h2 className="text-3xl font-black uppercase tracking-widest text-[#e0e0e0] mb-2">
                  {events.find((event) => String(event.id) === String(selectedEventId))?.title || 'HACKATHON_2026'}
                </h2>
                <p className="text-[#6b7280] text-xs font-bold uppercase tracking-widest">Transmit QR signals for rapid authorization.</p>
                {events.length > 0 && (
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="mt-4 bg-[#0a0a0f] border border-[#2a2a3a] text-[#00d4ff] text-xs font-bold uppercase tracking-widest px-3 py-2 rounded-sm focus:outline-none focus:border-[#00d4ff]"
                  >
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex gap-8 md:gap-12 relative z-10">
                <div className="text-center md:text-right">
                  <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">AUTHORIZED</p>
                  <p className="text-4xl font-black text-[#00ff88]">{authorizedCount}<span className="text-xl text-[#2a2a3a]">/{totalCapacity}</span></p>
                </div>
                <div className="text-center md:text-right">
                  <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">PENDING SYNC</p>
                  <p className="text-4xl font-black text-[#ffaa00]">{pendingSync}</p>
                </div>
              </div>
            </div>

            {/* MAIN SPLIT LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* LEFT: OPTICAL SCANNER WITH REAL CAMERA */}
              <div className="lg:col-span-1 bg-[#12121a] border border-[#2a2a3a] p-6 flex flex-col relative h-auto lg:h-full min-h-[300px]">
                
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00d4ff] m-2"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00d4ff] m-2"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00d4ff] m-2"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00d4ff] m-2"></div>

                <div className="flex justify-between items-center mb-6 shrink-0">
                  <h3 className="text-xs font-bold text-[#00d4ff] uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-4 h-4" /> OPTICAL SCANNER
                  </h3>
                  {isCameraActive && (
                    <button onClick={stopCamera} className="text-[#ef4444] hover:bg-[#ef4444]/10 p-1.5 rounded transition-colors" title="Shutdown Lens">
                      <CameraOff className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Camera / Scanner Viewport */}
                <div className={`w-full flex-1 flex flex-col items-center justify-center border transition-all duration-300 relative overflow-hidden group ${isCameraActive ? 'border-[#00ff88]/50 shadow-[0_0_20px_rgba(0,255,136,0.1)]' : 'border-[#00d4ff]/30 bg-[#0a0a0f]'}`}>
                  
                  {/* SUCCESS FLASH OVERLAY */}
                  {scanFlash && (
                    <div className="absolute inset-0 bg-[#00ff88]/40 z-50 flex items-center justify-center">
                      <CheckCircle2 className="w-20 h-20 text-[#00ff88] animate-bounce" />
                    </div>
                  )}

                  {!isCameraActive ? (
                    // OFFLINE STATE
                    <button onClick={startCamera} className="w-full h-full flex flex-col items-center justify-center aspect-square lg:aspect-auto">
                      <ScanFace className="w-16 h-16 text-[#00d4ff]/40 mb-4 group-hover:text-[#00d4ff] transition-colors" />
                      <span className="text-[10px] font-bold text-[#00d4ff] uppercase tracking-widest animate-pulse border border-[#00d4ff]/30 px-4 py-2 hover:bg-[#00d4ff]/10">INITIALIZE LENS</span>
                    </button>
                  ) : (
                    // ONLINE STATE (LIVE WEBCAM)
                    <div className="relative w-full h-full aspect-square lg:aspect-auto flex flex-col">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        className="absolute inset-0 w-full h-full object-cover z-0"
                      />
                      
                      {/* Scanning Laser Animation over video */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-[#00ff88] shadow-[0_0_15px_#00ff88] opacity-80 animate-scan z-10 pointer-events-none"></div>

                      {/* Manual Passkey Input Overlay (Simulation Tool) */}
                      <div className="absolute bottom-0 left-0 w-full bg-[#0a0a0f]/80 backdrop-blur-md border-t border-[#00ff88]/30 p-3 z-20">
                        <form onSubmit={handleSimulateScan} className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="DETECT PASSKEY (E.G. QR-1002)" 
                            value={scanInput}
                            onChange={(e) => setScanInput(e.target.value)}
                            className="flex-1 bg-transparent border-b border-[#2a2a3a] focus:border-[#00ff88] text-[#e0e0e0] text-[10px] font-bold uppercase tracking-widest py-1 outline-none transition-colors"
                          />
                          <button type="submit" className="text-[10px] font-bold uppercase tracking-widest text-[#00ff88] hover:text-[#e0e0e0] border border-[#00ff88]/30 px-3 py-1 bg-[#00ff88]/10">
                            SCAN
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* RIGHT: NODE ROSTER */}
              <div className="lg:col-span-2 bg-[#12121a] border border-[#2a2a3a] flex flex-col h-[500px] lg:h-[600px]">
                
                {/* Header & Search */}
                <div className="p-4 border-b border-[#2a2a3a] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
                  <h3 className="text-xs font-bold text-[#e0e0e0] uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#ff00ff]" /> NODE ROSTER
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6b7280] w-3 h-3" />
                    <input 
                      type="text" 
                      placeholder="SEARCH_NODE..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-[#0a0a0f] border border-[#2a2a3a] text-[#e0e0e0] text-[10px] font-bold uppercase tracking-widest py-2 pl-9 pr-3 focus:outline-none focus:border-[#00d4ff] transition-colors"
                    />
                  </div>
                </div>

                {/* Table Header (Hidden on Mobile) */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 border-b border-[#2a2a3a] bg-[#0a0a0f] shrink-0">
                  <div className="col-span-4 text-[9px] font-bold text-[#6b7280] uppercase tracking-widest">NODE ID</div>
                  <div className="col-span-3 text-[9px] font-bold text-[#6b7280] uppercase tracking-widest">PASSKEY</div>
                  <div className="col-span-3 text-[9px] font-bold text-[#6b7280] uppercase tracking-widest">UPLINK STATUS</div>
                  <div className="col-span-2 text-[9px] font-bold text-[#6b7280] uppercase tracking-widest text-right">ACTIONS</div>
                </div>

                {/* Roster List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-0">
                  <div className="divide-y divide-[#2a2a3a]">
                    {filteredRoster.length === 0 ? (
                      <div className="p-8 text-center text-[#6b7280] text-[10px] uppercase tracking-widest font-bold">
                        NO MATCHING NODES FOUND.
                      </div>
                    ) : (
                      filteredRoster.map((node) => (
                        <div key={node.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 md:px-6 md:py-4 hover:bg-[#0a0a0f]/50 transition-colors">
                          
                          {/* Col 1: Name */}
                          <div className="md:col-span-4 flex items-center gap-3">
                            <div className={`w-8 h-8 border border-${node.theme}-500/50 flex items-center justify-center font-bold text-${node.theme}-400 bg-${node.theme}-900/10 text-xs shrink-0`}>
                              {node.initials}
                            </div>
                            <p className="text-xs font-bold text-[#e0e0e0] uppercase tracking-wider">{node.name}</p>
                          </div>

                          {/* Col 2: Passkey */}
                          <div className="md:col-span-3 flex items-center justify-between md:justify-start">
                            <span className="md:hidden text-[9px] text-[#6b7280] uppercase tracking-widest font-bold">PASSKEY:</span>
                            <span className="px-2 py-1 border border-[#2a2a3a] bg-[#0a0a0f] text-[10px] text-[#6b7280] font-mono tracking-widest">
                              {node.passkey}
                            </span>
                          </div>

                          {/* Col 3: Status & Time */}
                          <div className="md:col-span-3 flex items-center justify-between md:justify-start md:flex-col md:items-start gap-1">
                             <span className="md:hidden text-[9px] text-[#6b7280] uppercase tracking-widest font-bold">STATUS:</span>
                             <div>
                                {node.status === 'CHECKED-IN' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#00ff88]/50 text-[#00ff88] bg-[#00ff88]/10 text-[9px] font-bold uppercase tracking-widest">
                                    <CheckCircle2 className="w-3 h-3"/> CHECKED-IN
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#ffaa00]/50 text-[#ffaa00] bg-[#ffaa00]/10 text-[9px] font-bold uppercase tracking-widest">
                                    <Clock className="w-3 h-3"/> PENDING
                                  </span>
                                )}
                                <p className="text-[9px] text-[#6b7280] uppercase tracking-widest mt-1 hidden md:block">TIME: {node.time}</p>
                             </div>
                          </div>

                          {/* Col 4: Action (Override) */}
                          <div className="md:col-span-2 flex justify-end mt-2 md:mt-0 pt-3 md:pt-0 border-t border-[#2a2a3a] md:border-none">
                            {node.status === 'PENDING' ? (
                              <button 
                                onClick={() => handleOverride(node.id)}
                                className="w-full md:w-auto px-3 py-1.5 border border-[#00d4ff]/50 text-[#00d4ff] hover:bg-[#00d4ff]/10 text-[9px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                              >
                                OVERRIDE
                              </button>
                            ) : (
                               <div className="w-full md:w-auto px-3 py-1.5 flex items-center justify-center text-[#6b7280] text-[9px] font-bold uppercase tracking-widest">
                                 --
                               </div>
                            )}
                          </div>

                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; border-left: 1px solid #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a3a; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00d4ff; }
        
        @keyframes scanline {
          0% { transform: translateY(0); }
          50% { transform: translateY(250px); }
          100% { transform: translateY(0); }
        }
        .animate-scan { animation: scanline 3s linear infinite; }
      `}} />
    </div>
  );
}
