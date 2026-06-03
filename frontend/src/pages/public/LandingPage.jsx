import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Ticket, Users, Shield, GraduationCap, Terminal, ChevronRight, LogIn, CalendarDays } from 'lucide-react';
import * as eventsService from '../../services/eventsService';
import hackathonImg from "../../assets/images/hackathon.png";
import culturalImg from "../../assets/images/cultural.jpg";
import workshopImg from "../../assets/images/workshop.jpg";
import { backendEventStatusToUi } from '../../utils/integration';

export default function LandingPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        const res = await eventsService.getEvents();
        // Take top 3 for landing page, ensuring it's an array
        const data = Array.isArray(res.data) ? res.data : [];
        setEvents(data.slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Helper to get image based on event data if provided
  const getEventImage = (event) => {
    if (event.image) return event.image;
    const title = event.title || '';
    const lower = title.toLowerCase();
    if (lower.includes('hackathon')) return hackathonImg;
    if (lower.includes('fest') || lower.includes('cultural')) return culturalImg;
    return workshopImg;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono relative overflow-hidden selection:bg-[#ff00ff] selection:text-white">

      {/* ================= CYBERPUNK STYLES INJECTION ================= */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .scanlines::before {
          content: " ";
          display: block;
          position: absolute;
          top: 0; left: 0; bottom: 0; right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
          z-index: 50;
          background-size: 100% 2px, 3px 100%;
          pointer-events: none;
        }
        .cyber-chamfer {
          clip-path: polygon(0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px));
        }
        .cyber-chamfer-sm {
          clip-path: polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px));
        }
        @keyframes rgbShift {
          0%, 100% { text-shadow: -2px 0 #ff00ff, 2px 0 #00d4ff; }
          50% { text-shadow: 2px 0 #ff00ff, -2px 0 #00d4ff; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .glitch-text {
          animation: rgbShift 3s infinite alternate;
        }
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }
        ::-webkit-scrollbar {
          display: none;
        }
        html, body {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />

      {/* Global Scanline Overlay */}
      <div className="scanlines fixed inset-0"></div>
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,136,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,136,0.03)_1px,transparent_1px)] bg-[size:50px_50px] z-0"></div>

      <div className="relative z-10">

        {/* ================= HEADER / LOGO ================= */}
        <header className="p-6 md:p-8 flex justify-between items-center border-b border-[#2a2a3a] bg-[#0a0a0f]/80 backdrop-blur-sm sticky top-0 z-40">
          <div className="flex items-center gap-3 md:gap-4 group cursor-pointer">
            <div className="w-8 h-8 md:w-10 md:h-10 border border-[#00ff88] bg-[#00ff88]/10 flex items-center justify-center text-[#00ff88] shadow-[0_0_10px_#00ff8840] cyber-chamfer-sm group-hover:bg-[#00ff88] group-hover:text-[#0a0a0f] transition-all duration-300">
              <GraduationCap className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <span className="text-xl md:text-2xl font-black uppercase tracking-[0.2em] text-[#e0e0e0]">
              QU-<span className="text-[#00ff88] drop-shadow-[0_0_5px_#00ff88]">EMS</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-2 text-xs uppercase tracking-widest text-[#00d4ff]">
              <span className="w-2 h-2 bg-[#00d4ff] rounded-full shadow-[0_0_8px_#00d4ff] animate-pulse"></span>
              SYS.STATUS: ONLINE
            </div>
            <Link to="/login" className="flex items-center gap-2 border border-[#ff00ff]/50 bg-[#ff00ff]/10 hover:bg-[#ff00ff] hover:text-[#0a0a0f] text-[#ff00ff] px-4 py-2 text-[10px] md:text-xs uppercase tracking-widest font-bold transition-all cyber-chamfer-sm shadow-[0_0_10px_#ff00ff20]">
              <LogIn className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Connect</span>
            </Link>
          </div>
        </header>

        {/* ================= HERO SECTION ================= */}
        <div className="pt-16 md:pt-24 pb-16 md:pb-20 px-6 md:px-8 lg:px-24 relative overflow-hidden">
          <div className="max-w-5xl mx-auto text-left relative z-10">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 border border-[#ff00ff] bg-[#ff00ff]/5 text-[#ff00ff] text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] mb-6 md:mb-8 cyber-chamfer-sm shadow-[0_0_10px_#ff00ff30]">
              <Terminal className="w-3 h-3 md:w-4 md:h-4" />
              <span className="truncate">Official_Campus_Portal.exe</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-white uppercase leading-[1.1] mb-6 md:mb-8 tracking-wide">
              Experience Campus Events <br className="hidden lg:block" />
              Like <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00d4ff] to-[#ff00ff] glitch-text">Never Before</span>
            </h1>
            <div className="text-sm md:text-lg lg:text-xl text-[#6b7280] max-w-3xl mb-10 md:mb-12 leading-relaxed bg-[#12121a] p-4 md:p-6 border-l-2 border-[#00ff88] font-mono break-words">
              <p className="flex flex-wrap items-center gap-2">
                <span className="text-[#00ff88]">root@campussync:~#</span>
                <span>initiate_discovery --all</span>
              </p>
              <p className="mt-3 text-[#e0e0e0]">
                Discover hackathons, technical workshops, and cultural fests. Register with one click, acquire your encrypted QR ticket, and construct your digital portfolio.
                <span className="inline-block w-2 md:w-2.5 h-4 md:h-5 bg-[#00ff88] ml-2 align-middle cursor-blink"></span>
              </p>
            </div>
          </div>
        </div>

        {/* ================= NEW: FEATURED EVENTS (IMAGES) ================= */}
        <div className="py-12 md:py-16 px-6 md:px-8 lg:px-24 max-w-7xl mx-auto relative z-10 border-t border-[#2a2a3a]">
          <div className="mb-10 md:mb-12">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-[#e0e0e0] uppercase tracking-[0.1em] md:tracking-[0.2em] flex items-center gap-2 md:gap-3">
              <span className="text-[#00d4ff]">{'>'}</span> Incoming_Transmissions
            </h2>
            <p className="text-[#6b7280] text-[10px] md:text-xs mt-2 uppercase tracking-widest">High-priority network events currently open for registration.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {isLoading ? (
              // Loading skeletons
              [1, 2, 3].map(i => (
                <div key={i} className="bg-[#12121a] border border-[#2a2a3a] cyber-chamfer h-80 animate-pulse"></div>
              ))
            ) : events.length > 0 ? (
              events.map((event) => (
                <div key={event.id} className="bg-[#12121a] border border-[#2a2a3a] cyber-chamfer group hover:border-[#00ff88] hover:shadow-[0_0_15px_#00ff8830] transition-all duration-500 overflow-hidden flex flex-col">
                  <div className="relative h-48 md:h-56 overflow-hidden border-b border-[#2a2a3a] group-hover:border-[#00ff88] transition-colors">
                    <div className="absolute inset-0 bg-[#00ff88]/20 mix-blend-overlay group-hover:bg-transparent transition-all duration-500 z-10"></div>
                    <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[size:100%_4px] pointer-events-none z-20"></div>
                    <img
                      src={getEventImage(event)}
                      alt={event.title}
                      className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-3 right-3 z-30 bg-[#0a0a0f]/80 backdrop-blur-sm border border-[#00ff88]/50 px-2 py-1 text-[#00ff88] text-[9px] font-bold uppercase tracking-widest uppercase">
                      {backendEventStatusToUi(event)}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-[#e0e0e0] mb-2 uppercase tracking-wider group-hover:text-[#00ff88] transition-colors line-clamp-1">{event.title}</h3>
                    <p className="text-[#6b7280] text-[10px] md:text-xs uppercase tracking-widest mb-6">
                      {new Date(event.date).toLocaleDateString()} // {event.location}
                    </p>
                    <div className="mt-auto">
                      <Link to="/login" className="block text-center text-[10px] text-[#00ff88] font-bold uppercase tracking-[0.2em] border border-[#00ff88]/30 px-4 py-3 hover:bg-[#00ff88]/10 transition-colors w-full cyber-chamfer-sm">
                        [ INITIATE_ACCESS ]
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full p-12 text-center border border-dashed border-[#2a2a3a] text-[#6b7280] uppercase tracking-[0.3em] text-xs">
                No active transmissions detected in this sector.
              </div>
            )}
          </div>
        </div>

        {/* ================= FEATURES SECTION ================= */}
        <div className="py-12 md:py-16 px-6 md:px-8 lg:px-24 max-w-7xl mx-auto relative z-10 border-t border-[#2a2a3a] mt-8">
          <div className="mb-10 md:mb-16 border-b border-[#2a2a3a] pb-4">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-[#e0e0e0] uppercase tracking-[0.1em] md:tracking-[0.2em] flex items-center gap-2 md:gap-3">
              <span className="text-[#00ff88]">{'>'}</span> System Capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="bg-[#12121a] p-6 md:p-8 border border-[#2a2a3a] cyber-chamfer group hover:border-[#00d4ff] hover:shadow-[0_0_15px_#00d4ff30] transition-all duration-300 relative">
              <div className="absolute top-0 right-0 p-2 text-[10px] text-[#2a2a3a] font-bold">SYS.01</div>
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#00d4ff]/10 border border-[#00d4ff]/30 flex items-center justify-center mb-5 md:mb-6 text-[#00d4ff] cyber-chamfer-sm group-hover:bg-[#00d4ff] group-hover:text-[#0a0a0f] transition-colors">
                <Calendar className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#e0e0e0] mb-2 md:mb-3 uppercase tracking-wider">Live Schedules</h3>
              <p className="text-[#6b7280] leading-relaxed text-xs md:text-sm">Synchronize with upcoming classes, workshops, and deadlines via an interactive, real-time data timeline.</p>
            </div>

            <div className="bg-[#12121a] p-6 md:p-8 border border-[#00ff88]/30 cyber-chamfer group hover:border-[#00ff88] shadow-[0_0_10px_#00ff8810] hover:shadow-[0_0_20px_#00ff8840] transition-all duration-300 relative transform md:-translate-y-4 mt-4 md:mt-0">
              <div className="absolute top-0 right-0 p-2 text-[10px] text-[#00ff88]/50 font-bold">SYS.02</div>
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#00ff88]/10 border border-[#00ff88]/50 flex items-center justify-center mb-5 md:mb-6 text-[#00ff88] cyber-chamfer-sm group-hover:bg-[#00ff88] group-hover:text-[#0a0a0f] transition-colors shadow-[0_0_10px_#00ff8840]">
                <Ticket className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#e0e0e0] mb-2 md:mb-3 uppercase tracking-wider drop-shadow-[0_0_2px_#00ff88]">Smart QR Tickets</h3>
              <p className="text-[#6b7280] leading-relaxed text-xs md:text-sm group-hover:text-[#e0e0e0] transition-colors">Terminate paper passes. Acquire instantly generated, encrypted QR codes for seamless network entry to any campus sector.</p>
            </div>

            <div className="bg-[#12121a] p-6 md:p-8 border border-[#2a2a3a] cyber-chamfer group hover:border-[#ff00ff] hover:shadow-[0_0_15px_#ff00ff30] transition-all duration-300 relative mt-4 md:mt-0">
              <div className="absolute top-0 right-0 p-2 text-[10px] text-[#2a2a3a] font-bold">SYS.03</div>
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#ff00ff]/10 border border-[#ff00ff]/30 flex items-center justify-center mb-5 md:mb-6 text-[#ff00ff] cyber-chamfer-sm group-hover:bg-[#ff00ff] group-hover:text-[#0a0a0f] transition-colors">
                <Users className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#e0e0e0] mb-2 md:mb-3 uppercase tracking-wider">Digital Portfolio</h3>
              <p className="text-[#6b7280] leading-relaxed text-xs md:text-sm">Automatically log your physical presence and download verified certificates directly from your mainframe profile.</p>
            </div>
          </div>
        </div>

        {/* ================= USER LOGIN PORTAL SECTION ================= */}
        <div className="mt-12 md:mt-20 border-t border-[#2a2a3a] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#12121a] via-[#0a0a0f] to-[#0a0a0f] py-16 md:py-24 relative z-10">
          <div className="max-w-3xl mx-auto text-center px-6">
            <div className="inline-flex items-center justify-center p-3 md:p-4 border border-[#00ff88] bg-[#00ff88]/10 text-[#00ff88] mb-6 md:mb-8 cyber-chamfer shadow-[0_0_15px_#00ff8830]">
              <Shield className="w-6 h-6 md:w-8 md:h-8" />
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-[#e0e0e0] mb-4 md:mb-6 uppercase tracking-[0.1em] md:tracking-widest drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">
              Authentication Required
            </h2>
            <p className="text-[#6b7280] mb-8 md:mb-12 max-w-xl mx-auto text-xs md:text-sm uppercase tracking-wider px-4">
              Establish secure connection. Select your operational role to interface with campus activities and databanks.
            </p>
            <Link to="/login" className="group relative inline-flex items-center justify-center px-6 md:px-10 py-4 md:py-5 font-black uppercase tracking-[0.15em] md:tracking-[0.2em] text-[#0a0a0f] bg-[#00ff88] cyber-chamfer hover:bg-white hover:shadow-[0_0_30px_#00ff88] transition-all duration-300 w-full sm:w-auto">
              <span className="absolute inset-0 border border-white/50 cyber-chamfer m-1 pointer-events-none group-hover:border-[#00ff88] transition-colors"></span>
              <span className="flex items-center gap-2 md:gap-3 text-sm md:text-base">
                Establish Connection <ChevronRight className="w-4 h-4 md:w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </span>
            </Link>
            <div className="mt-8 text-[9px] md:text-[10px] text-[#6b7280] uppercase tracking-widest flex items-center justify-center gap-2">
              <Shield className="w-3 h-3" /> Encrypted via 256-bit AES
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="bg-[#0a0a0f] py-6 md:py-8 text-center border-t border-[#2a2a3a] relative z-10 px-4">
          <p className="text-[10px] md:text-xs font-bold text-[#2a2a3a] uppercase tracking-[0.2em] md:tracking-[0.3em]">
            © 2026 QU-EMS // CRAFTED BY SACHIN RANA
          </p>
        </footer>

      </div>
    </div>
  );
}