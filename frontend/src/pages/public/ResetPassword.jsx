import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Key, ArrowLeft, CheckCircle, Cpu, Terminal, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { updatePassword } from '../../services/authService';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [hasToken, setHasToken] = useState(true);

  useEffect(() => {
    // Check if recovery token is present in localStorage
    const token = localStorage.getItem('token');
    if (!token) {
      setHasToken(false);
      setError('SYS.ERR // NO RECOVERY TOKEN FOUND IN MEMORY CYCLES. REQUEST RECOVERY Datalink again.');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('SYS.ERR // PASSWORD VALUE CANNOT BE VOID.');
      return;
    }

    if (password.length < 6) {
      setError('SYS.ERR // PASSPHRASE LENGTH INSUFFICIENT. MINIMUM 6 CHARACTERS REQUIRED.');
      return;
    }

    if (password !== confirmPassword) {
      setError('SYS.ERR // RE-ENTRY MISMATCH. VERIFY ACCURACY.');
      return;
    }

    setIsLoading(true);
    try {
      await updatePassword({ password });
      // On success, clear the recovery token
      localStorage.removeItem('token');
      setIsSubmitted(true);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Datalink passkey sync failed. Encryption override refused.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0a0a0f] text-[#e0e0e0] font-mono relative overflow-hidden selection:bg-[#ff00ff] selection:text-white">
      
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
      `}} />

      {/* Global Scanline Overlay */}
      <div className="scanlines fixed inset-0"></div>
      
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] z-0"></div>

      {/* ================= LEFT SIDE (SYSTEM ACCESS OVERRIDE BOOT LOG) ================= */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0a0a0f] border-r border-[#2a2a3a] flex-col justify-between p-12 relative overflow-hidden z-10">
        
        {/* Glow accents (Cyan/Blue focus for rebuild/reset) */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-[#00d4ff]/10 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-[#00ff88]/10 blur-[100px] rounded-full"></div>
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
              <Key className="w-4 h-4 text-[#00d4ff] animate-pulse" /> Identity_Reconstruction
            </p>
            <p>[INFO] Recovery datalink established.</p>
            <p className="text-[#00ff88]">[SUCCESS] Verification token loaded into registers.</p>
            <p>[SYS] Safety parameters active. Awaiting override passphrase.</p>
            <p>[AWAITING] Target passphrase update stream<span className="cursor-blink text-[#e0e0e0]">_</span></p>
          </div>
          
          <div className="mt-12 p-6 bg-[#12121a] border border-[#00d4ff]/30 cyber-chamfer relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <Key className="w-8 h-8 text-[#00d4ff] mb-4" />
            <h1 className="text-3xl font-black uppercase text-white mb-2 tracking-widest drop-shadow-[0_0_5px_#00d4ff]">NEW ACCESS KEY</h1>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider leading-relaxed">
              Create a robust credential sequence. Avoid repeating previous security phrases. Maintain key secrecy at all times.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-[#2a2a3a] text-xs font-bold uppercase tracking-[0.3em]">
          v2.0.4 // Build 8942 // Override_Node
        </div>
      </div>

      {/* ================= RIGHT SIDE (RESET PASSWORD FORM & STATES) ================= */}
      <div className="w-full flex-1 flex items-center justify-center p-8 sm:p-12 relative z-10">
        
        {/* Mobile Logo */}
        <div className="absolute top-8 left-8 flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-[#00d4ff] cyber-chamfer-sm">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="text-xl font-black tracking-widest uppercase text-[#e0e0e0]">QU-EMS</span>
        </div>

        <div className="max-w-md w-full space-y-8">
          
          {/* Back Button */}
          {!isSubmitted && (
            <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6b7280] hover:text-[#00d4ff] hover:drop-shadow-[0_0_5px_#00d4ff] transition-all mb-4">
              <ArrowLeft className="w-4 h-4" /> Abort_Sync
            </Link>
          )}

          {isSubmitted ? (
            /* ================= SUCCESS STATE UI ================= */
            <div className="text-center bg-[#12121a] p-8 border border-[#00ff88]/30 cyber-chamfer shadow-[0_0_30px_#00ff8820] animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
              <div className="absolute top-0 right-0 p-2 text-[9px] text-[#00ff88]/50 font-bold">STATUS:200</div>
              
              <div className="w-20 h-20 bg-[#00ff88]/10 border border-[#00ff88] text-[#00ff88] flex items-center justify-center mx-auto mb-6 cyber-chamfer-sm shadow-[0_0_15px_#00ff8840]">
                <CheckCircle className="w-10 h-10" />
              </div>
              
              <h2 className="text-2xl font-black text-[#e0e0e0] mb-4 uppercase tracking-widest drop-shadow-[0_0_5px_#00ff88]">
                Key_Rebuilt
              </h2>
              
              <p className="text-[#6b7280] text-xs uppercase tracking-widest mb-8 leading-relaxed">
                Security key updated in master ledger.<br/>
                Your new credential map is fully active.
              </p>
              
              <Link 
                to="/login"
                className="group relative w-full flex justify-center py-4 px-4 font-black uppercase tracking-[0.2em] text-[#0a0a0f] bg-[#00ff88] cyber-chamfer hover:bg-white hover:shadow-[0_0_30px_#00ff88] transition-all duration-300"
              >
                <span className="absolute inset-0 border border-white/50 cyber-chamfer m-1 pointer-events-none group-hover:border-[#00ff88] transition-colors"></span>
                Authenticate_Session
              </Link>
            </div>
          ) : (
            /* ================= RESET FORM UI ================= */
            <>
              <div className="mb-8 border-b border-[#2a2a3a] pb-6">
                <h2 className="text-3xl font-black text-[#e0e0e0] mb-2 uppercase tracking-widest flex items-center gap-3">
                  <span className="text-[#00d4ff]">{'>'}</span> Override_Key
                </h2>
                <p className="text-[#6b7280] text-xs uppercase tracking-wider mt-3">
                  Establish new encrypted credentials. Minimum length requirement: 6 characters.
                </p>
              </div>

              {error && (
                <div className="border border-red-500/40 bg-red-500/10 text-red-400 p-4 rounded-sm text-xs font-mono uppercase tracking-wider mb-6 flex items-start gap-3">
                  <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 animate-pulse text-red-500" />
                  <div>
                    <span className="font-bold text-red-300">SYS.WARN // OVERRIDE REFUSED:</span>
                    <p className="mt-1 text-[10px] leading-relaxed text-red-400/80">
                      {error}
                    </p>
                  </div>
                </div>
              )}

              {hasToken ? (
                <form className="space-y-6 bg-[#12121a] p-8 border border-[#2a2a3a] cyber-chamfer shadow-xl relative" onSubmit={handleSubmit}>
                  
                  <div className="absolute top-0 right-0 p-2 text-[9px] text-[#2a2a3a] font-bold">NODE_RECOVERY</div>

                  <div>
                    <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Terminal className="w-3 h-3 text-[#00d4ff]" /> New_Access_Passphrase
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[10px] text-gray-500 hover:text-cyan-400 font-bold"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#00d4ff] font-bold">
                        {'>'}
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        className="block w-full pl-8 pr-4 py-3.5 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all text-sm tracking-wide"
                        placeholder="ENTER_NEW_PASSWORD..."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Terminal className="w-3 h-3 text-[#00d4ff]" /> Reenter_New_Passphrase
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#00d4ff] font-bold">
                        {'>'}
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        className="block w-full pl-8 pr-4 py-3.5 border border-[#2a2a3a] cyber-chamfer-sm text-[#e0e0e0] bg-[#0a0a0f] placeholder-[#2a2a3a] focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_15px_#00d4ff40] transition-all text-sm tracking-wide"
                        placeholder="CONFIRM_NEW_PASSWORD..."
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !password || !confirmPassword}
                    className="group relative w-full flex justify-center py-5 px-4 font-black uppercase tracking-[0.2em] text-[#0a0a0f] bg-[#00d4ff] cyber-chamfer hover:bg-white hover:shadow-[0_0_30px_#00d4ff] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
                  >
                    <span className="absolute inset-0 border border-white/50 cyber-chamfer m-1 pointer-events-none group-hover:border-[#00d4ff] transition-colors"></span>
                    
                    {isLoading ? (
                      <span className="flex items-center gap-3">
                        <svg className="animate-spin h-5 w-5 text-[#0a0a0f]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        REBUILDING CREDENTIALS...
                      </span>
                    ) : (
                      "Apply_New_Passkey"
                    )}
                  </button>
                </form>
              ) : (
                <div className="bg-[#12121a] p-8 border border-[#ff3366]/30 cyber-chamfer text-center space-y-6">
                  <div className="text-[#ff3366] font-bold text-xl uppercase tracking-widest">
                    RECOVERY Datalink LOST
                  </div>
                  <p className="text-[#6b7280] text-xs uppercase tracking-wide leading-relaxed">
                    No active recovery session was detected in the local memory cycles. You must request a new passkey override transmission link.
                  </p>
                  <Link
                    to="/forgot-password"
                    className="group relative w-full flex justify-center py-4 px-4 font-black uppercase tracking-[0.2em] text-[#e0e0e0] bg-transparent border border-[#ff3366]/50 cyber-chamfer hover:bg-[#ff3366] hover:text-[#0a0a0f] hover:shadow-[0_0_30px_#ff336640] transition-all duration-300 block text-center"
                  >
                    Request_New_Override_Link
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
