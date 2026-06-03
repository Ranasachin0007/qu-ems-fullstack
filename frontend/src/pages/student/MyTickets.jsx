import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { Calendar, MapPin, Clock, Ticket, CheckCircle, Award, QrCode, Terminal, ChevronRight, Download } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import * as studentService from '../../services/studentService';
import { CardSkeleton } from '../../components/common/Skeletons';

export default function MyTickets() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'registered');
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const user = JSON.parse(localStorage.getItem('user'));
  const highlightEventId = location.state?.eventId || null;

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const res = await studentService.getMyTickets(user.id);
        setTickets(res.data);
      } catch (err) {
        console.error("Failed to fetch tickets:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, [user?.id]);

  // Filter Logic
  const registeredEvents = tickets; 
  const activeTickets = tickets.filter(t => new Date(t.date) > new Date());
  const pastEvents = tickets.filter(t => new Date(t.date) <= new Date());

  const handleDownload = (e, eventName) => {
    e.preventDefault();
    const printWindow = window.open('', '_blank');
    const accentColor = '#22d3ee';
    const accentBg = 'rgba(34, 211, 238, 0.1)';

    const htmlContent = `
      <html>
        <head>
          <title>CERTIFICATE_${eventName.replace(/\s+/g, '_')}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
            @page { size: landscape; margin: 0; }
            body {
              background-color: #030712;
              color: #d1d5db;
              font-family: 'Space Mono', monospace;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .certificate-box {
              border: 2px solid ${accentColor};
              background-color: #111827;
              padding: 50px;
              width: 80%;
              max-width: 900px;
              position: relative;
              box-shadow: 0 0 30px ${accentBg};
            }
            .content { position: relative; z-index: 10; }
            .header { text-align: center; border-bottom: 1px solid #1f2937; padding-bottom: 20px; margin-bottom: 40px; }
            h1 { color: ${accentColor}; font-size: 32px; text-transform: uppercase; letter-spacing: 6px; margin: 0; }
            .details { display: grid; grid-template-columns: 1fr 2fr; gap: 20px; font-size: 14px; margin-bottom: 50px; margin-left: 10%; }
            .label { color: #6b7280; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; }
            .value { color: #f3f4f6; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
            .status { display: inline-block; padding: 6px 12px; background: rgba(52, 211, 153, 0.1); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.5); font-size: 12px; }
            .footer { border-top: 1px dashed #1f2937; padding-top: 20px; font-size: 10px; color: #4b5563; text-align: center; }
          </style>
        </head>
        <body>
          <div class="certificate-box">
            <div class="content">
              <div class="header">
                <h1>CERTIFICATE OF COMPLETION</h1>
              </div>
              <div class="details">
                <div class="label">SYS.USER:</div>
                <div class="value">${user?.full_name || 'N/A'}</div>
                <div class="label">EVENT:</div>
                <div class="value">${eventName}</div>
                <div class="label">STATUS:</div>
                <div class="value"><span class="status">VERIFIED & COMPLETED</span></div>
              </div>
              <div class="footer">END OF RECORD // DO NOT FORGE</div>
            </div>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>
      <Sidebar />

      <main className="flex-1 overflow-auto relative z-10 custom-scrollbar">
        <div className="bg-gray-900 px-8 py-6 border-b border-gray-800 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <div className="p-3 border border-cyan-500/30 bg-cyan-900/20 text-cyan-400 rounded-sm">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                 SYS.WALLET // ENCRYPTED_PASSES
              </h1>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Manage network access credentials & certificates.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 pl-4">
            <div className="w-10 h-10 bg-gray-950 rounded-sm flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold text-gray-200 uppercase tracking-wider">{user?.full_name || 'User'}</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">{user?.course || 'GENERAL CLEARANCE'}</p>
            </div>
          </div>
        </div>

        <div className="p-8 max-w-5xl mx-auto">
          <div className="flex border-b border-gray-800 mb-8 gap-8 overflow-x-auto hide-scrollbar">
            <button onClick={() => setActiveTab('registered')} className={`pb-4 text-[10px] font-bold uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'registered' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
              [ Registered_Events ]
              {activeTab === 'registered' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00d4ff]"></div>}
            </button>
            <button onClick={() => setActiveTab('active')} className={`pb-4 text-[10px] font-bold uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'active' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
              [ Active_Credentials ({activeTickets.length}) ]
              {activeTab === 'active' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00d4ff]"></div>}
            </button>
            <button onClick={() => setActiveTab('past')} className={`pb-4 text-[10px] font-bold uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'past' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
              [ Data_Archives & Certs ]
              {activeTab === 'past' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00d4ff]"></div>}
            </button>
          </div>

          {isLoading ? (
            <CardSkeleton />
          ) : (
            <>
              {activeTab === 'registered' && (
                <div className="space-y-4 animate-fade-in">
                  {registeredEvents.length > 0 ? registeredEvents.map(event => (
                    <div key={event.id} className={`bg-gray-900 p-6 border border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-500 group ${highlightEventId === event.id ? 'border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]' : 'hover:border-gray-600'}`}>
                      <div>
                        <span className="bg-emerald-900/30 text-emerald-400 border border-emerald-500/50 px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest mb-3 inline-block">
                          STATUS: CONFIRMED
                        </span>
                        <h3 className="text-lg font-bold text-gray-200 uppercase tracking-widest group-hover:text-white transition-colors">{event.title}</h3>
                        <div className="flex flex-wrap gap-4 mt-3 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                          <div className="flex items-center gap-2"><Calendar className="w-3 h-3 text-cyan-400" /> {new Date(event.date).toLocaleDateString('en-GB').replace(/\//g, '.')}</div>
                          <div className="flex items-center gap-2"><Clock className="w-3 h-3 text-cyan-400" /> {new Date(event.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                      <Link to={`/student/events/${event.id}`} className="text-xs font-bold text-cyan-400 border border-cyan-500/30 px-4 py-2 hover:bg-cyan-500 hover:text-black transition-all uppercase tracking-widest">
                        View_Brief
                      </Link>
                    </div>
                  )) : (
                    <div className="py-16 text-center border border-dashed border-gray-800 text-gray-600 uppercase tracking-widest text-xs">
                      No active registrations found.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'active' && (
                <div className="space-y-8 animate-fade-in">
                  {activeTickets.length > 0 ? activeTickets.map(event => (
                    <div key={event.id} className="bg-gray-900 border border-gray-800 flex flex-col md:flex-row overflow-hidden hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all relative group">
                      <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
                      <div className="p-8 flex-1 pl-10">
                        <span className="border border-cyan-500/50 text-cyan-400 bg-cyan-900/20 px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest mb-6 inline-block">
                          CLEARANCE: PARTICIPANT
                        </span>
                        <h3 className="text-2xl font-bold text-gray-200 uppercase tracking-widest mb-8 group-hover:text-white transition-colors">{event.title}</h3>
                        <div className="grid grid-cols-2 gap-8 mb-4">
                          <div>
                            <p className="text-gray-600 text-[9px] mb-1 uppercase font-bold tracking-widest">T_MINUS_DATE</p>
                            <div className="flex items-center gap-2 font-bold text-gray-300 text-sm"><Calendar className="w-4 h-4 text-cyan-500" /> {new Date(event.date).toLocaleDateString('en-GB').replace(/\//g, '.')}</div>
                          </div>
                          <div>
                            <p className="text-gray-600 text-[9px] mb-1 uppercase font-bold tracking-widest">T_MINUS_TIME</p>
                            <div className="flex items-center gap-2 font-bold text-gray-300 text-sm"><Clock className="w-4 h-4 text-cyan-500" /> {new Date(event.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-950 p-8 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-gray-800 relative">
                        <div className="bg-white p-2 rounded-sm mb-4"><QrCode className="w-24 h-24 text-black" /></div>
                        <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mb-1">AWAITING_SCAN</p>
                        <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold">UID: {event.id.substring(0, 8).toUpperCase()}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="py-16 text-center border border-dashed border-gray-800 text-gray-600 uppercase tracking-widest text-xs">
                      No active tickets found.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'past' && (
                <div className="space-y-4 animate-fade-in">
                  {pastEvents.length > 0 ? pastEvents.map(event => (
                    <div key={event.id} className="bg-gray-900 p-6 border border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 opacity-70 hover:opacity-100 hover:border-gray-600 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="p-3 border border-gray-700 bg-gray-950 text-gray-500 group-hover:border-cyan-500/50 group-hover:text-cyan-400 transition-colors">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-300 uppercase tracking-widest group-hover:text-white transition-colors">{event.title}</h3>
                          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-bold">LOGGED: {new Date(event.date).toLocaleDateString('en-GB').replace(/\//g, '.')}</p>
                        </div>
                      </div>
                      {event.attendance_status === 'PRESENT' ? (
                        <button onClick={(e) => handleDownload(e, event.title)} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 border border-cyan-500/30 font-bold text-[10px] uppercase tracking-widest bg-gray-950 px-4 py-2.5 rounded-sm transition-all">
                          <Download className="w-4 h-4" /> DOWNLOAD_CERTIFICATE
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-500 border border-gray-800 font-bold text-[10px] uppercase tracking-widest bg-gray-950 px-4 py-2.5 rounded-sm">
                          <Terminal className="w-4 h-4" /> MISSED / UNAUTHORIZED
                        </div>
                      )}
                    </div>
                  )) : (
                    <div className="py-16 text-center border border-dashed border-gray-800 text-gray-600 uppercase tracking-widest text-xs">
                      No archived records found.
                    </div>
                  )}
                </div>
              )}
            </>
            )}
          </div>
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