import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, BookOpen, Lock, ArrowRight, ShieldCheck, Terminal, Cpu, Database } from 'lucide-react';
import * as authService from '../../services/authService';

export default function Register() {
  const navigate = useNavigate();
  
  // States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '', rollNumber: '', email: '', course: '', password: '', confirmPassword: ''
  });

  // ================= Form Submit Logic =================
  const handleRegister = async (e) => {
    e.preventDefault();
    
    // 8-Digit Roll Number Validation
    const rollRegex = /^\d{8}$/;
    if (!rollRegex.test(formData.rollNumber)) {
      setError('Identity Code (Roll No) must be exactly 8 digits (e.g., 23130221)');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await authService.signup({
        email: formData.email,
        password: formData.password,
        full_name: formData.fullName,
        roll_number: formData.rollNumber,
        course: formData.course,
        role: 'STUDENT' // Default to student for public registration
      });

      navigate('/login');
    } catch (err) {
      let msg = err.response?.data?.detail || err.message || 'Registration failed';
      
      // Handle Supabase Email Rate Limit specifically
      if (msg.toLowerCase().includes('email rate limit') || msg.toLowerCase().includes('rate_limit')) {
        msg = "Email rate limit exceeded. Please wait 1 hour or disable 'Confirm Email' in your Supabase Auth settings to continue testing.";
      }
      
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f] text-[#e0e0e0] font-mono relative overflow-hidden selection:bg-[#00d4ff] selection:text-[#0a0a0f]">
      
      {/* ================= CYBERPUNK STYLES INJECTION ================= */}
      <style dangerouslySetInnerHTML={{__html: `
        .scanlines::before {
          content: " ";
          display: block;
          position: absolute;
          top: 0; left: 0; bottom: 0; right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
          z-index: 50;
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
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #00d4ff; }
      `}} />

      {/* Global Scanline Overlay & Grid */}
      <div className="scanlines fixed inset-0"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] z-0"></div>

      {/* ================= LEFT SIDE (SYSTEM BOOT LOG) ================= */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0a0a0f] border-r border-[#2a2a3a] flex-col justify-between p-12 relative overflow-hidden z-10">
        
        {/* Glow accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-1/3 -left-1/4 w-1/2 h-1/2 bg-[#00d4ff]/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-[#ff00ff]/10 blur-[120px] rounded-full"></div>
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
          <div className="border-l-2 border-[#00d4ff] pl-6 py-2 space-y-4 text-[#6b7280]">
            <p className="text-[#00d4ff] font-bold uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-4 h-4" /> New_Entity_Registration
            </p>
            <p>[SYS] Allocating memory block for new profile...</p>
            <p>[SYS] Establishing secure datalink...</p>
            <p>[OK] Cryptographic handshake successful.</p>
            <p className="text-[#00ff88]">[AWAITING] Input identity parameters<span className="cursor-blink text-[#e0e0e0]">_</span></p>
          </div>
          
          <div className="mt-12 p-6 bg-[#12121a] border border-[#2a2a3a] cyber-chamfer relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <Database className="w-8 h-8 text-[#00d4ff] mb-4" />
            <h1 className="text-2xl font-black uppercase text-white mb-2 tracking-wide">Network Enlistment</h1>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider leading-relaxed">
              Construct your digital profile to interface with campus events, monitor schedules, and compile your encrypted portfolio.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-[#2a2a3a] text-xs font-bold uppercase tracking-[0.3em]">
          <ShieldCheck className="w-4 h-4" /> Encrypted_Channel_Active
        </div>
      </div>

      {/* ================= RIGHT SIDE (REGISTER FORM) ================= */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 h-screen overflow-y-auto custom-scrollbar relative z-10">
        
        {/* Mobile Logo */}
        <div className="absolute top-8 left-8 flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] cyber-chamfer-sm">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="text-xl font-black tracking-widest uppercase text-[#e0e0e0]">QU-EMS</span>
        </div>

        <div className="max-w-xl w-full mx-auto mt-12 lg:mt-0">
          
          <div className="mb-8 border-b border-[#2a2a3a] pb-6 text-center lg:text-left">
            <h2 className="text-3xl font-black text-[#e0e0e0] mb-2 uppercase tracking-widest flex items-center justify-center lg:justify-start gap-3">
              <span className="text-[#00d4ff]">{'>'}</span> Initialize_Profile
            </h2>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider">Populate databanks with accurate academic metrics.</p>
          </div>

          {/* Form Container */}
          <form className="space-y-6 bg-[#12121a] p-8 border border-[#2a2a3a] cyber-chamfer shadow-2xl relative" onSubmit={handleRegister}>
            {error && (
              <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 text-sm cyber-chamfer-sm mb-6">
                {error}
              </div>
            )}
            
            {/* Decorative Port Label */}
            <div className="absolute top-0 right-0 p-2 text-[9px] text-[#2a2a3a] font-bold">PORT_8082</div>

            {/* ROW 1: Name & Roll Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><User className="w-3 h-3"/> Entity_Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#00d4ff] font-bold">{'>'}</div>
                  <input type="text" required placeholder="SACHIN_RANA" 
                    className="block w-full pl-8 pr-3 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all text-sm tracking-wider" 
                    value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><ShieldCheck className="w-3 h-3"/> Identity_Code (8-Digit Roll_No)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#00d4ff] font-bold">{'>'}</div>
                  <input type="text" required placeholder="23030405" 
                    maxLength={8}
                    className="block w-full pl-8 pr-3 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all text-sm tracking-wider" 
                    value={formData.rollNumber} onChange={(e) => setFormData({...formData, rollNumber: e.target.value})} />
                </div>
              </div>
            </div>

            {/* ROW 2: Email */}
            <div>
              <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><Mail className="w-3 h-3"/> Comms_Link (Email)</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#00d4ff] font-bold">{'>'}</div>
                <input type="email" required placeholder="sachin@quantum.edu.in" 
                  className="block w-full pl-8 pr-3 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all text-sm tracking-wider" 
                  value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>

            {/* ROW 3: Course */}
            <div>
              <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><BookOpen className="w-3 h-3"/> Academic_Directive</label>
              <div className="relative group">
                <select 
                  required
                  className="block w-full pl-4 pr-10 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#00d4ff] bg-[#0a0a0f] focus:bg-[#12121a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all appearance-none cursor-pointer text-sm font-bold tracking-widest uppercase"
                  value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})}
                >
                  <option value="" disabled className="text-[#6b7280]">Select_Program</option>
                  <option value="bca_final">BCA - Final Year</option>
                  <option value="bca_2nd">BCA - 2nd Year</option>
                  <option value="btech">B.Tech</option>
                  <option value="mba">MBA</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#00d4ff]">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* ROW 4: Passwords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><Lock className="w-3 h-3"/> Encryption_Key</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ff00ff] font-bold">{'>'}</div>
                  <input type="password" required placeholder="••••••••" 
                    className="block w-full pl-8 pr-3 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#ff00ff] focus:shadow-[0_0_15px_#ff00ff40] transition-all text-sm tracking-widest" 
                    value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#6b7280] mb-2 uppercase tracking-widest flex items-center gap-2"><Lock className="w-3 h-3"/> Verify_Key</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ff00ff] font-bold">{'>'}</div>
                  <input type="password" required placeholder="••••••••" 
                    className="block w-full pl-8 pr-3 py-3 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#ff00ff] focus:shadow-[0_0_15px_#ff00ff40] transition-all text-sm tracking-widest" 
                    value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} />
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start mt-6 pt-4 border-t border-[#2a2a3a]">
              <div className="relative flex items-center justify-center mt-0.5">
                <input type="checkbox" required className="peer appearance-none w-4 h-4 border border-[#2a2a3a] bg-[#0a0a0f] checked:bg-[#00ff88] checked:border-[#00ff88] cyber-chamfer-sm transition-colors cursor-pointer shrink-0" />
                <svg className="absolute w-3 h-3 text-[#0a0a0f] opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <p className="ml-3 text-[10px] text-[#6b7280] uppercase tracking-wider leading-relaxed">
                I accept the <Link to="#" className="font-bold text-[#00d4ff] hover:text-white transition-colors">T.O.S</Link> & <Link to="#" className="font-bold text-[#00d4ff] hover:text-white transition-colors">Privacy_Directive</Link>.
              </p>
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
                  Processing_Data...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  Compile Profile <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </span>
              )}
            </button>
            
            <div className="text-center text-[10px] text-[#6b7280] uppercase tracking-widest mt-6">
              Entity already registered? <Link to="/login" className="font-bold text-[#ff00ff] hover:text-white hover:drop-shadow-[0_0_5px_#ff00ff] transition-all ml-1">Access_Portal</Link>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}