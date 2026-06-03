import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ShieldAlert, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono relative overflow-hidden selection:bg-[#ff00ff] selection:text-white">
      
      {/* Cyberpunk style injects */}
      <style dangerouslySetInnerHTML={{__html: `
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
          clip-path: polygon(0 20px, 20px 0, calc(100% - 20px) 0, 100% 20px, 100% calc(100% - 20px), calc(100% - 20px) 100%, 20px 100%, 0 calc(100% - 20px));
        }
        @keyframes glitch {
          0% { text-shadow: 2px -1px 0 #ff00ff, -2px 1px 0 #00d4ff; }
          25% { text-shadow: -2px 2px 0 #ff00ff, 2px -2px 0 #00d4ff; }
          50% { text-shadow: 3px -2px 0 #ff00ff, -3px 2px 0 #00d4ff; }
          75% { text-shadow: -1px 3px 0 #ff00ff, 1px -3px 0 #00d4ff; }
          100% { text-shadow: 2px 1px 0 #ff00ff, -2px -1px 0 #00d4ff; }
        }
        .animate-glitch {
          animation: glitch 1s infinite steps(2);
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }
      `}} />

      {/* Global overlays */}
      <div className="scanlines fixed inset-0"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,255,0.01)_1px,transparent_1px)] bg-[size:30px_30px] z-0"></div>

      {/* Background glow pools */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#ff00ff]/5 blur-[120px] rounded-full z-0 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00d4ff]/5 blur-[120px] rounded-full z-0 pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center justify-center px-6 py-12 text-center">
        
        {/* Hologram icon box */}
        <div className="w-24 h-24 border border-[#ff00ff] bg-[#ff00ff]/10 flex items-center justify-center text-[#ff00ff] shadow-[0_0_30px_rgba(255,0,255,0.3)] cyber-chamfer mb-10 group hover:bg-[#ff00ff] hover:text-black transition-all duration-300">
          <ShieldAlert className="w-10 h-10 animate-bounce" />
        </div>

        {/* Glitched 404 Title */}
        <h1 className="text-8xl md:text-9xl font-black tracking-widest text-white uppercase animate-glitch select-none drop-shadow-[0_0_20px_rgba(255,0,255,0.3)] mb-4">
          404
        </h1>
        
        <h2 className="text-xs md:text-sm font-black text-[#00d4ff] tracking-[0.4em] uppercase mb-10 drop-shadow-[0_0_5px_#00d4ff]">
          ERROR // ROUTE_NOT_FOUND_IN_DATABANK
        </h2>

        {/* Boot sequence logs card */}
        <div className="w-full max-w-lg bg-[#12121a] border border-[#2a2a3a] p-6 text-left cyber-chamfer mb-12 relative group shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-[#ff00ff]/50 to-transparent"></div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#ff00ff] uppercase tracking-widest mb-4">
            <Terminal className="w-4 h-4" /> diagnostics_log.sys
          </div>
          <div className="space-y-2 text-xs text-[#6b7280]">
            <p className="text-red-500 font-bold uppercase tracking-wider">[FAIL] Query target coordinates invalid.</p>
            <p className="text-[#6b7280]">[INFO] Requested URL: {window.location.pathname}</p>
            <p className="text-[#6b7280]">[SYS] Redirect packet handshake failed (404).</p>
            <p className="text-yellow-500">[WARN] Sector does not exist. Abort sequence advised.</p>
            <p className="text-[#00ff88]">[READY] Awaiting user command input<span className="cursor-blink text-white font-bold">_</span></p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row gap-6">
          <button 
            onClick={() => window.history.back()} 
            className="px-8 py-3.5 border border-[#2a2a3a] text-[#6b7280] hover:text-[#e0e0e0] hover:border-[#6b7280] text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          
          <Link 
            to="/" 
            className="px-10 py-3.5 border border-[#00d4ff] bg-[#00d4ff]/10 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-black text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,212,255,0.2)]"
          >
            <Home className="w-4 h-4" /> Return to Base
          </Link>
        </div>
      </div>
    </div>
  );
}
