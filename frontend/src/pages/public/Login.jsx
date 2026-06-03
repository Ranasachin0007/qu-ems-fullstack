import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, Terminal, ShieldAlert, Cpu } from 'lucide-react';
import * as authService from '../../services/authService';

export default function Login() {
  const navigate = useNavigate();
  
  // States
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // The authService returns an axios response
      const response = await authService.login({
        email: formData.identifier,
        password: formData.password
      });

      // Extract session and user from the backend response
      const { session, user } = response.data;

      if (!session) {
        throw new Error('Authentication failed: No session returned');
      }
      
      // Store token and user
      localStorage.setItem('token', session.access_token);
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect based on the actual user role from the database
      const userRole = user?.role?.toLowerCase() || 'student';
      if (userRole === 'admin') {
        navigate('/admin/dashboard');
      } else if (userRole === 'teacher') {
        navigate('/teacher/dashboard');
      } else if (userRole === 'volunteer' || userRole === 'event_head') {
        navigate('/volunteer/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      console.error('Login Error:', err);
      const errorMessage = err.response?.data?.detail || err.message || 'Login failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono relative overflow-hidden selection:bg-[#ff00ff] selection:text-white">
      
      {/* ================= CYBERPUNK STYLES INJECTION ================= */}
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
          clip-path: polygon(0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px));
        }
        .cyber-chamfer-sm {
          clip-path: polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px));
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a3a; }
      `}} />

      {/* Global Scanline Overlay */}
      <div className="scanlines fixed inset-0"></div>
      
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,136,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,136,0.02)_1px,transparent_1px)] bg-[size:40px_40px] z-0"></div>

      {/* ================= LEFT SIDE (SYSTEM BOOT LOG) ================= */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0a0a0f] border-r border-[#2a2a3a] flex-col justify-between p-12 relative overflow-hidden z-10">
        
        {/* Glow accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-[#00d4ff]/10 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-[#ff00ff]/10 blur-[100px] rounded-full"></div>
        </div>

        {/* Header Logo */}
        <Link to="/" className="relative z-10 flex items-center gap-4 w-fit group">
          <div className="w-12 h-12 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] shadow-[0_0_15px_#00d4ff40] cyber-chamfer-sm group-hover:bg-[#00d4ff] group-hover:text-[#0a0a0f] transition-all duration-300">
            <Cpu className="w-6 h-6" />
          </div>
          <span className="text-3xl font-black uppercase tracking-[0.2em] text-[#e0e0e0]">
            QU-<span className="text-[#00d4ff] drop-shadow-[0_0_5px_#00d4ff]">EMS</span>
          </span>
        </Link>

        {/* Boot Sequence Visuals */}
        <div className="relative z-10 font-mono text-sm max-w-lg mt-12 flex-1">
          <div className="border-l-2 border-[#ff00ff] pl-6 py-2 space-y-4 text-[#6b7280]">
            <p className="text-[#ff00ff] font-bold uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-4 h-4" /> System_Boot_Sequence_Init
            </p>
            <p>[OK] Loading core_security_modules.dll...</p>
            <p>[OK] Establishing encrypted tunnel (AES-256)...</p>
            <p className="text-[#00d4ff]">[OK] Connection to Mainframe stable.</p>
            <p>[WARN] Biometric bypass disabled by administrator.</p>
            <p>[SYS] Awaiting manual credential input<span className="cursor-blink text-[#e0e0e0]">_</span></p>
          </div>
          
          <div className="mt-12 p-6 bg-[#12121a] border border-[#2a2a3a] cyber-chamfer relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00ff88] to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <ShieldAlert className="w-8 h-8 text-[#00ff88] mb-4" />
            <h1 className="text-2xl font-black uppercase text-white mb-2 tracking-wide">Restricted Area</h1>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider leading-relaxed">
              Unauthorized access to this portal is strictly prohibited. All connection attempts are logged and monitored.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-[#2a2a3a] text-xs font-bold uppercase tracking-[0.3em]">
          v2.0.4 // Build 8942 // Node_Active
        </div>
      </div>

      {/* ================= RIGHT SIDE (AUTHENTICATION TERMINAL) ================= */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 relative z-10">
        <div className="max-w-md w-full mx-auto">
          
          <div className="mb-10 text-center lg:text-left border-b border-[#2a2a3a] pb-6">
            <h2 className="text-3xl font-black text-[#e0e0e0] mb-2 uppercase tracking-widest flex items-center justify-center lg:justify-start gap-3">
              <span className="text-[#ff00ff]">{'>'}</span> Auth_Required
            </h2>
            <p className="text-[#6b7280] text-sm uppercase tracking-wider">Please provide valid clearance codes.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 text-sm cyber-chamfer-sm mb-6">
                {error}
              </div>
            )}
            <div className="space-y-6 p-8 bg-[#12121a] border border-[#2a2a3a] cyber-chamfer shadow-2xl relative">
              
              {/* Decorative Corner Element */}
              <div className="absolute top-0 right-0 p-2 text-[9px] text-[#2a2a3a] font-bold">PORT_8080</div>

              {/* ROLE SELECTION */}
              <div>
                <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-2">
                  <User className="w-3 h-3" /> Select Clearance Level
                </label>
                <div className="relative">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="block w-full pl-4 pr-10 py-3.5 border border-[#2a2a3a] cyber-chamfer-sm text-[#00d4ff] bg-[#0a0a0f] focus:bg-[#12121a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_10px_#00d4ff40] transition-all appearance-none cursor-pointer uppercase tracking-wider text-sm font-bold"
                  >
                    <option value="student">Level 1: Student</option>
                    <option value="volunteer">Level 2: Volunteer</option>
                    <option value="teacher">Level 3: Teacher</option>
                    <option value="admin">Level 4: Administrator</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#00d4ff]">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>

             {/* EMAIL / Q-ID / ROLL NUMBER */}
              <div>
                <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-2">
                  Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#00ff88] font-bold">
                    {'>'}
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-8 pr-4 py-3.5 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00ff88] focus:shadow-[0_0_15px_#00ff8840] transition-all text-sm"
                    placeholder="ENTER_EMAIL..."
                    value={formData.identifier}
                    onChange={(e) => setFormData({...formData, identifier: e.target.value})}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Lock className="w-3 h-3" /> Passkey
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#ff00ff] font-bold">
                    {'>'}
                  </div>
                  <input
                    type="password"
                    required
                    className="block w-full pl-8 pr-4 py-3.5 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#ff00ff] focus:shadow-[0_0_15px_#ff00ff40] transition-all text-sm tracking-widest"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* REMEMBER ME & FORGOT PASSWORD */}
            <div className="flex items-center justify-between mt-6 px-2">
              <div className="flex items-center group cursor-pointer">
                <div className="relative flex items-center justify-center">
                  <input id="remember-me" type="checkbox" className="peer appearance-none w-4 h-4 border border-[#2a2a3a] bg-[#12121a] checked:bg-[#00ff88] checked:border-[#00ff88] cyber-chamfer-sm transition-colors cursor-pointer" />
                  <svg className="absolute w-3 h-3 text-[#0a0a0f] opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <label htmlFor="remember-me" className="ml-3 block text-xs text-[#6b7280] group-hover:text-[#e0e0e0] uppercase tracking-wider cursor-pointer transition-colors">
                  Persist Session
                </label>
              </div>
              <div className="text-xs uppercase tracking-wider">
                <Link to="/forgot-password" className="font-bold text-[#00d4ff] hover:text-white hover:drop-shadow-[0_0_5px_#00d4ff] transition-all">
                  Reset Passkey?
                </Link>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-5 px-4 font-black uppercase tracking-[0.2em] text-[#0a0a0f] bg-[#00ff88] cyber-chamfer hover:bg-white hover:shadow-[0_0_30px_#00ff88] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
            >
              <span className="absolute inset-0 border border-white/50 cyber-chamfer m-1 pointer-events-none group-hover:border-[#00ff88] transition-colors"></span>
              
              {isLoading ? (
                <span className="flex items-center gap-3">
                  <svg className="animate-spin h-5 w-5 text-[#0a0a0f]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  Initialize Login <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </span>
              )}
            </button>
            
            <p className="text-center text-xs text-[#6b7280] uppercase tracking-widest mt-8">
              No clearance code? <Link to="/register" className="font-bold text-[#ff00ff] hover:text-white hover:drop-shadow-[0_0_5px_#ff00ff] transition-all ml-2">Request Access</Link>
            </p>
          </form>

        </div>
      </div>
    </div>
  );
}