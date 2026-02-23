import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [step,     setStep]    = useState(1); // 1=credentials, 2=otp
  const [email,    setEmail]   = useState('');
  const [password, setPassword]= useState('');
  const [otp,      setOtp]     = useState('');
  const [showPwd,  setShowPwd] = useState(false);
  const [loading,  setLoading] = useState(false);
  const [resending,setResending]=useState(false);
  const [countdown,setCountdown]=useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const t = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(t); return 0; } return c-1; });
    }, 1000);
  };

  // Step 1 — send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Fill all fields'); return; }
    setLoading(true);
    try {
      await api.post('/auth/login/send-otp', { email, password });
      toast.success('OTP sent to your email! 📧');
      setStep(2);
      startCountdown();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  // Step 2 — verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login/verify-otp', { email, otp });
      // Manually set auth
      await login(null, null, data.data.user);
      toast.success('Welcome back! 💍');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      await api.post('/auth/resend-otp', { email, purpose: 'login' });
      toast.success('New OTP sent!');
      startCountdown();
    } catch { toast.error('Failed to resend'); }
    finally { setResending(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 gold-grad"/>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full gold-grad flex items-center justify-center floating">
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            <h1 className="font-display text-3xl font-bold text-gray-800">Wedding Memories</h1>
            <p className="font-elegant text-lg text-gray-500 mt-1">
              {step === 1 ? 'Welcome back to your special moments' : `OTP sent to ${email}`}
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {[1,2].map(s => (
              <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= s ? 'gold-grad' : 'bg-gray-200'}`}/>
            ))}
          </div>

          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2 font-ui">Email</label>
                <input type="email" className="input-el" placeholder="your@email.com"
                  value={email} onChange={e => setEmail(e.target.value)}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2 font-ui">Password</label>
                <div className="relative">
                  <input type={showPwd ? 'text' : 'password'} className="input-el pr-12"
                    placeholder="••••••••" value={password}
                    onChange={e => setPassword(e.target.value)}/>
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                    </svg>
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-gold w-full py-4 rounded-xl font-semibold text-base shadow-lg flex items-center justify-center gap-2">
                {loading ? <><div className="spinner"/> Sending OTP...</> : 'Send OTP →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div className="bg-amber-50 rounded-xl p-4 text-center">
                <p className="text-sm text-amber-700 font-ui">
                  📧 Check your inbox at <strong>{email}</strong>
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2 font-ui">Enter 6-digit OTP</label>
                <input
                  type="number"
                  className="input-el text-center text-2xl font-bold tracking-widest"
                  placeholder="• • • • • •"
                  maxLength={6}
                  value={otp}
                  onChange={e => setOtp(e.target.value.slice(0,6))}
                />
              </div>
              <button type="submit" disabled={loading}
                className="btn-gold w-full py-4 rounded-xl font-semibold text-base shadow-lg flex items-center justify-center gap-2">
                {loading ? <><div className="spinner"/> Verifying...</> : 'Verify & Login 💍'}
              </button>
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => { setStep(1); setOtp(''); }}
                  className="text-gray-400 hover:text-gray-600 text-sm font-ui">
                  ← Change Email
                </button>
                <button type="button" onClick={handleResend} disabled={countdown > 0 || resending}
                  className={`text-sm font-ui font-semibold ${countdown > 0 ? 'text-gray-400' : 'text-amber-600 hover:text-amber-700'}`}>
                  {countdown > 0 ? `Resend in ${countdown}s` : resending ? 'Sending...' : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          <p className="text-center mt-6 text-gray-600 font-elegant text-lg">
            No account?{' '}
            <Link to="/register" className="text-amber-600 font-semibold hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
