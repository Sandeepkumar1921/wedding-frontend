import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SignupPage = () => {
  const { completeRegistration } = useAuth();
  const navigate = useNavigate();

  const [step,   setStep]   = useState(1);
  const [form,   setForm]   = useState({ username:'', email:'', mobile:'', password:'', confirm:'' });
  const [ppFile, setPpFile] = useState(null);
  const [ppPrev, setPpPrev] = useState(null);
  const [otp,    setOtp]    = useState('');
  const [loading,setLoading]= useState(false);
  const [resending,setResending]=useState(false);
  const [countdown,setCountdown]=useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const t = setInterval(() => {
      setCountdown(c => { if (c<=1){clearInterval(t);return 0;} return c-1; });
    }, 1000);
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPpFile(file);
    const reader = new FileReader();
    reader.onload = ev => setPpPrev(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Step 1 — send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!form.username||!form.email||!form.mobile||!form.password)
      { toast.error('All fields required'); return; }
    if (form.mobile.length!==10)
      { toast.error('Enter valid 10-digit mobile'); return; }
    if (form.password.length<6)
      { toast.error('Password min 6 characters'); return; }
    if (form.password!==form.confirm)
      { toast.error('Passwords do not match'); return; }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('username', form.username);
      fd.append('email',    form.email);
      fd.append('mobile',   form.mobile);
      fd.append('password', form.password);
      if (ppFile) fd.append('profilePhoto', ppFile);

      await api.post('/auth/register/send-otp', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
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
    if (!otp||otp.length!==6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register/verify-otp', {
        email: form.email,
        otp,
      });
      await completeRegistration(data.data.user);
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (countdown>0) return;
    setResending(true);
    try {
      await api.post('/auth/resend-otp', { email: form.email, purpose: 'register' });
      toast.success('New OTP sent!');
      startCountdown();
    } catch { toast.error('Failed to resend'); }
    finally { setResending(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 rose-grad"/>

          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold text-gray-800">Create Account</h1>
            <p className="font-elegant text-gray-500 mt-1 text-lg">
              {step===1 ? 'Start preserving your memories forever' : `Verify your email: ${form.email}`}
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {[1,2].map(s=>(
              <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step>=s?'rose-grad bg-rose-400':'bg-gray-200'}`}/>
            ))}
          </div>

          {step===1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              {/* Profile Photo */}
              <div className="flex justify-center mb-2">
                <label className="cursor-pointer group">
                  <div className="w-20 h-20 rounded-full border-4 border-dashed border-amber-300 flex items-center justify-center bg-amber-50 overflow-hidden group-hover:border-amber-500 transition-all">
                    {ppPrev
                      ? <img src={ppPrev} className="w-full h-full object-cover" alt=""/>
                      : <svg className="w-8 h-8 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                    }
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhoto}/>
                  <p className="text-center text-xs text-gray-400 mt-1 font-ui">Photo (optional)</p>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1 font-ui">Full Name</label>
                <input className="input-el" placeholder="Your full name"
                  value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1 font-ui">Email</label>
                <input type="email" className="input-el" placeholder="your@email.com"
                  value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1 font-ui">Mobile</label>
                <input type="tel" className="input-el" placeholder="10-digit mobile"
                  value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1 font-ui">Password</label>
                  <input type="password" className="input-el" placeholder="Min 6 chars"
                    value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1 font-ui">Confirm</label>
                  <input type="password" className="input-el" placeholder="Repeat"
                    value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-rose w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 mt-2">
                {loading ? <><div className="spinner"/> Sending OTP...</> : 'Send OTP →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div className="bg-rose-50 rounded-xl p-4 text-center">
                <p className="text-sm text-rose-700 font-ui">
                  📧 Check your inbox at <strong>{form.email}</strong>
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
                  onChange={e=>setOtp(e.target.value.slice(0,6))}
                />
              </div>
              <button type="submit" disabled={loading}
                className="btn-rose w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2">
                {loading ? <><div className="spinner"/> Verifying...</> : 'Verify & Create Account 🎉'}
              </button>
              <div className="flex items-center justify-between">
                <button type="button" onClick={()=>{setStep(1);setOtp('');}}
                  className="text-gray-400 hover:text-gray-600 text-sm font-ui">
                  ← Edit Details
                </button>
                <button type="button" onClick={handleResend} disabled={countdown>0||resending}
                  className={`text-sm font-ui font-semibold ${countdown>0?'text-gray-400':'text-rose-500 hover:text-rose-700'}`}>
                  {countdown>0?`Resend in ${countdown}s`:resending?'Sending...':'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          <p className="text-center mt-4 text-gray-600 font-elegant text-lg">
            Have account?{' '}
            <Link to="/login" className="text-amber-600 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
