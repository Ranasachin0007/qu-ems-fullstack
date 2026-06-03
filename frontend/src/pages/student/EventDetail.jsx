import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { 
  Calendar, MapPin, Clock, Users, Terminal, ArrowLeft, 
  ShieldAlert, Zap, CheckSquare, Share2
} from 'lucide-react';
import * as eventService from '../../services/eventService';
import * as studentService from '../../services/studentService';
import { decodeEventMetadata } from '../../utils/integration';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [shareText, setShareText] = useState('Share_Coordinates');

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Fetch Event Details and Tickets in parallel
        const [eventRes, ticketsRes] = await Promise.all([
          eventService.getEvent(id),
          user ? studentService.getMyTickets(user.id) : Promise.resolve({ data: [] })
        ]);

        const eventData = eventRes.data;
        
        // Map backend data to UI format
        const metadata = decodeEventMetadata(eventData.description);
        const formattedEvent = {
          ...eventData,
          theme: eventData.accent || metadata.accent || 'cyan',
          type: eventData.type || metadata.type || 'Event',
          capacity: `${eventData.seats || metadata.capacity || 100} Units`,
          speaker: eventData.speaker || metadata.speaker || 'TBD',
          credits: eventData.credits || metadata.credits || '2',
          time: new Date(eventData.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          date: new Date(eventData.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.'),
          venue: eventData.location,
          image: eventData.image || metadata.image || null,
          notes: metadata.notes || 'No mission briefing available.',
          isPastEvent: new Date(eventData.date) < new Date()
        };
        setEvent(formattedEvent);

        // Check if already registered
        if (user && ticketsRes.data) {
          const alreadyReg = ticketsRes.data.some(t => t.id === id);
          setIsRegistered(alreadyReg);
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id, user?.id]);

  const handleRegistration = async () => {
    if (!user || !user.id) {
      alert("Error: Missing user session ID. Please re-login.");
      navigate('/login');
      return;
    }
    
    setIsRegistering(true);
    try {
      await studentService.registerForEvent({
        event_id: id,
        user_id: user.id,
        status: 'REGISTERED'
      });
      setIsRegistered(true);
      alert("Registration Successful!");
    } catch (err) {
      console.error("Registration failed:", err);
      const detail = err.response?.data?.detail || "Registration failed. Please try again.";
      alert(detail);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleShare = async () => {
    try {
      const url = window.location.href; 
      await navigator.clipboard.writeText(url); 
      setShareText('COORDINATES_COPIED!'); 
      
      setTimeout(() => {
        setShareText('Share_Coordinates');
      }, 2000);
    } catch (err) {
      console.error('Failed to copy coordinates: ', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-950 items-center justify-center font-mono">
        <div className="text-cyan-500 animate-pulse uppercase tracking-[0.5em]">Syncing_Data...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex h-screen bg-gray-950 items-center justify-center font-mono text-red-500">
        <div className="uppercase tracking-widest">ERR: EVENT_NOT_FOUND</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-950 text-gray-300 font-mono selection:bg-cyan-500 selection:text-black relative overflow-hidden">
      
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] z-0 pointer-events-none"></div>

      <Sidebar />

      <main className="flex-1 overflow-auto relative z-10 custom-scrollbar">
        
        {/* Header */}
        <div className="bg-gray-900 px-8 py-6 border-b border-gray-800 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 border border-gray-700 bg-gray-950 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/50 rounded-sm transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                 <Terminal className="w-5 h-5 text-cyan-400" /> SYS.DATA // EVENT_DETAILS
              </h1>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Viewing classified event parameters.</p>
            </div>
          </div>
        </div>

        <div className="p-8 max-w-5xl mx-auto animate-fade-in">
          
          {/* Split Layout Top Banner Area */}
          <div className={`bg-gray-900 border border-${event.theme}-500/50 rounded-sm relative overflow-hidden group mb-8 flex flex-col md:flex-row min-h-[300px]`}>
            
            {/* Global Scanlines for banner */}
            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-20"></div>
            
            {/* LEFT SIDE: Text Content */}
            <div className="p-8 md:p-12 relative z-30 w-full md:w-3/5 flex flex-col justify-center">
              <span className={`inline-block w-max px-3 py-1 mb-6 border border-${event.theme}-500/50 bg-${event.theme}-900/30 text-${event.theme}-400 text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-[0_0_10px_rgba(var(--tw-color-${event.theme}-500),0.2)]`}>
                TYPE: {event.type}
              </span>
              
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-widest mb-6 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                {event.title}
              </h2>
              
              <div className="flex flex-wrap gap-6 text-xs md:text-sm font-bold uppercase tracking-widest text-gray-300">
                <div className={`flex items-center gap-2 border-r border-gray-700 pr-6`}>
                  <Calendar className={`w-4 h-4 text-${event.theme}-400`} /> {event.date}
                </div>
                <div className={`flex items-center gap-2 border-r border-gray-700 pr-6`}>
                  <Clock className={`w-4 h-4 text-${event.theme}-400`} /> {event.time}
                </div>
                <div className={`flex items-center gap-2`}>
                  <MapPin className={`w-4 h-4 text-${event.theme}-400`} /> {event.venue}
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: Image */}
            <div className="relative w-full md:w-2/5 min-h-[200px] md:min-h-full overflow-hidden flex-shrink-0">
              
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-gray-900 via-gray-900/50 to-transparent z-10 pointer-events-none"></div>

              {event.image ? (
                <>
                  <div className={`absolute inset-0 bg-${event.theme}-900/20 mix-blend-overlay z-10 group-hover:opacity-0 transition-opacity duration-500`}></div>
                  <img src={event.image} alt={event.title} className="absolute inset-0 w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 z-0" />
                </>
              ) : (
                <div className={`absolute right-[-20px] bottom-[-20px] opacity-10 group-hover:scale-110 transition-transform duration-700 z-0 text-${event.theme}-500 flex items-end justify-end p-8`}>
                   <Zap className="w-64 h-64" />
                </div>
              )}
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="md:col-span-2 space-y-8">
              <div className="bg-gray-900 border border-gray-800 p-8 rounded-sm overflow-hidden">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-800 pb-2">Mission Briefing</h3>
                <p className="text-gray-300 leading-relaxed font-mono text-sm relative z-10 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                  {event.notes}
                </p>
                
                <div className="mt-8 pt-6 border-t border-gray-800 grid grid-cols-2 gap-6 relative z-10">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Lead_Commander</p>
                    <p className="font-bold text-gray-200 uppercase tracking-wider text-sm">{event.speaker}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">System_Credits</p>
                    <p className={`font-bold text-${event.theme}-400 uppercase tracking-wider text-sm`}>+ {event.credits} EXP</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              
              <div className="bg-gray-900 border border-gray-800 p-6 rounded-sm">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-800 pb-2">Registration_Status</h3>
                
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Capacity</span>
                  <span className="text-xs font-bold text-gray-200 flex items-center gap-2"><Users className="w-3 h-3" /> {event.capacity}</span>
                </div>

                {!isRegistered ? (
                  event.isPastEvent ? (
                    <div className="w-full bg-red-900/20 border border-red-500/50 text-red-400 font-bold uppercase tracking-widest py-4 rounded-sm flex items-center justify-center gap-2 cursor-default shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                      <ShieldAlert className="w-5 h-5" /> [ EVENT_ENDED ]
                    </div>
                  ) : (
                    <button 
                      onClick={handleRegistration}
                      disabled={isRegistering}
                      className={`w-full bg-${event.theme}-900/20 border border-${event.theme}-500/50 text-${event.theme}-400 font-bold uppercase tracking-widest py-4 rounded-sm hover:bg-${event.theme}-500 hover:text-black transition-all shadow-[0_0_15px_rgba(var(--tw-color-${event.theme}-500),0.2)] disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isRegistering ? '[ INITIATING... ]' : '[ INITIATE_REGISTRATION ]'}
                    </button>
                  )
                ) : (
                  <div className="w-full bg-emerald-900/20 border border-emerald-500/50 text-emerald-400 font-bold uppercase tracking-widest py-4 rounded-sm flex items-center justify-center gap-2 cursor-default">
                    <CheckSquare className="w-5 h-5" /> [ ACCESS_GRANTED ]
                  </div>
                )}
                
                {isRegistered && (
                  <p className="text-center text-[9px] text-emerald-500 mt-3 font-bold uppercase tracking-widest">
                    Ticket deployed to Wallet.
                  </p>
                )}
              </div>

              {/* SHARE BUTTON */}
              <button 
                onClick={handleShare}
                className={`w-full bg-gray-950 border text-gray-400 font-bold text-[10px] uppercase tracking-widest py-4 rounded-sm transition-colors flex items-center justify-center gap-2 ${shareText === 'Share_Coordinates' ? 'border-gray-800 hover:border-gray-600' : 'border-cyan-500/50 text-cyan-400 bg-cyan-900/10'}`}
              >
                <Share2 className="w-4 h-4" /> {shareText}
              </button>

            </div>
          </div>

        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #030712; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
      `}} />
    </div>
  );
}