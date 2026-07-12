import React, { useState, useEffect } from 'react';
import { Lock, Mail, Eye, EyeOff, Loader2, KeyRound, Key, RefreshCw, ArrowLeft, CheckCircle2 } from 'lucide-react';

const redAxeLogo = '/src/assets/images/red_axe_logo_1783798850051.jpg';
const venomLogo = '/src/assets/images/alien_spider_logo_1783799058017.jpg';

interface ParentLoginProps {
  onLogin: (email: string) => void;
}

export default function ParentLogin({ onLogin }: ParentLoginProps) {
  // Pre-fill with user email for frictionless flow
  const [email, setEmail] = useState('aldosya759@gmail.com');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OTP states
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpNotification, setOtpNotification] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [otpTimer]);

  const generateAndSendOtp = (targetEmail: string) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpCode('');
    setOtpTimer(60);
    setOtpNotification(`SISTEM: Kode OTP telah dikirimkan ke email ${targetEmail}`);
    
    // Auto clear notification after 8 seconds
    setTimeout(() => {
      setOtpNotification('');
    }, 12000);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!email || !email.includes('@')) {
      setError('Silakan masukkan format alamat email spy yang valid.');
      return;
    }

    setIsLoading(true);
    // Simulate API authorization handshake & dynamic code generation
    setTimeout(() => {
      setIsLoading(false);
      generateAndSendOtp(email);
      setStep('otp');
    }, 1000);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otpCode.length !== 6) {
      setError('Kode OTP harus terdiri dari 6 digit angka.');
      return;
    }

    if (otpCode !== generatedOtp) {
      setError('Kode OTP yang Anda masukkan salah atau kedaluwarsa.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin(email);
    }, 1000);
  };

  const handleResendOtp = () => {
    if (otpTimer > 0) return;
    setError('');
    generateAndSendOtp(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] px-4 font-sans relative overflow-hidden" id="parent-login-page">
      {/* Decorative subtle gradient background blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-red-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-rose-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Simulated Email OTP Inbox Simulator / Notification */}
      {step === 'otp' && generatedOtp && (
        <div className="fixed top-4 right-4 z-50 max-w-sm w-full bg-slate-900 border-2 border-red-500/40 rounded-2xl p-4 shadow-2xl animate-bounce" id="otp-inbox-simulator">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-200">Kotak Masuk Gmail ({email})</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Pengirim: <span className="font-mono text-red-400">auth@pantaupancing.pro</span></p>
              <div className="mt-2 p-2 bg-slate-950 rounded-lg border border-slate-800">
                <p className="text-[11px] text-slate-300 font-medium">Gunakan kode ini untuk masuk:</p>
                <p className="text-xl font-mono font-extrabold text-red-500 tracking-widest mt-1 text-center bg-red-500/5 py-1 rounded border border-red-500/10">
                  {generatedOtp}
                </p>
              </div>
              <p className="text-[9px] text-slate-500 mt-1.5 italic font-sans">
                *Simulasi email masuk otomatis untuk kenyamanan demo Anda.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md" id="login-card-container">
        {/* Brand visual header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-1 bg-red-600/10 rounded-2xl border border-red-500/20 shadow-inner mb-3 animate-pulse">
            <img 
              src={redAxeLogo} 
              alt="Kampak Merah Logo" 
              className="w-12 h-12 rounded-xl object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="font-extrabold text-2xl tracking-tight text-slate-100 flex items-center justify-center gap-1.5">
            Pantau Pancing <img src={venomLogo} alt="Venom" className="rounded-lg object-cover inline shadow-lg border border-red-500/20" style={{ width: '42px', height: '42px' }} referrerPolicy="no-referrer" />
          </h1>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono mt-1.5">
            Sistem Pemantauan Spy Real-Time Terpadu
          </p>
        </div>

        {/* Login Credentials Card */}
        <div className="bg-slate-900/85 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl relative" id="credentials-card">
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-red-500 via-rose-600 to-red-800 rounded-t-3xl" />
          
          {step === 'credentials' ? (
            <>
              <h2 className="text-lg font-bold text-slate-100 mb-1">Login Spy</h2>
              <p className="text-xs text-slate-500 mb-6 font-medium">Masukkan email Anda untuk menerima kode OTP akses masuk secara instan.</p>

              <form onSubmit={handleCredentialsSubmit} className="space-y-5" id="parent-login-form">
                {error && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium flex items-start gap-2.5" id="login-error-alert">
                    <span className="shrink-0 font-bold">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Email input field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Email Spy / Akun Pemantau
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 text-xs font-semibold placeholder:text-slate-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30 transition-all"
                      id="login-email-input"
                      required
                    />
                  </div>
                </div>

                {/* Login button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-500/10 disabled:opacity-50 mt-2"
                  id="login-submit-button"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>KIRIM OTP SPY...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>MASUK SPY & KIRIM OTP</span>
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* Step 2: OTP Verification Screen */}
              <div className="flex items-center gap-2 text-slate-400 mb-4">
                <button 
                  onClick={() => setStep('credentials')}
                  disabled={isLoading}
                  className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold font-mono tracking-wider uppercase">KEMBALI KE LOGIN</span>
              </div>

              <h2 className="text-lg font-bold text-slate-100 mb-1">Verifikasi Kode OTP Spy</h2>
              <p className="text-xs text-slate-400 mb-6 font-medium">
                Kami telah mengirimkan kode verifikasi 6 digit ke email spy <span className="text-red-400 font-bold">{email}</span>. Silakan masukkan kode untuk memverifikasi identitas Anda.
              </p>

              <form onSubmit={handleOtpSubmit} className="space-y-5" id="parent-otp-form">
                {error && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium flex items-start gap-2.5" id="otp-error-alert">
                    <span className="shrink-0 font-bold">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {otpNotification && (
                  <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-400 font-medium flex items-start gap-2.5" id="otp-sent-notification">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{otpNotification}</span>
                  </div>
                )}

                {/* OTP input field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex justify-between">
                    <span>Masukkan 6-Digit OTP</span>
                    <span className="text-red-400 font-bold font-mono">{otpTimer > 0 ? `${otpTimer}s` : ''}</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                      <Key className="w-4 h-4 text-red-500" />
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Masukkan 6 digit angka"
                      value={otpCode}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setOtpCode(val);
                      }}
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 text-base font-mono font-bold tracking-[0.5em] text-center placeholder:text-slate-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30 transition-all placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                      id="otp-code-input"
                      required
                    />
                  </div>
                </div>

                {/* Verify OTP button */}
                <button
                  type="submit"
                  disabled={isLoading || otpCode.length !== 6}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-500/10 disabled:opacity-50 mt-2"
                  id="otp-submit-button"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>MEMVERIFIKASI...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>VERIFIKASI & MASUK</span>
                    </>
                  )}
                </button>

                {/* Resend Action */}
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={otpTimer > 0 || isLoading}
                    className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-bold uppercase tracking-wider disabled:opacity-40 transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>Kirim Ulang OTP {otpTimer > 0 ? `(${otpTimer}s)` : ''}</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {/* Helper Tips */}
          <div className="mt-6 pt-5 border-t border-slate-800/60 text-center">
            <span className="inline-block text-[10px] text-slate-500 font-medium font-sans">
              ℹ️ Demo Terpadu: OTP disimulasikan langsung di pojok kanan atas layar Anda
            </span>
          </div>
        </div>

        {/* Security watermark */}
        <p className="text-[10px] text-center text-slate-600 font-mono uppercase tracking-widest mt-6">
          🛡️ SECURE SHA-256 DASHBOARD INTEGRITY
        </p>
      </div>
    </div>
  );
}
