import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const MONTHS = ['January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const ProfilePanel = ({ isOpen, onClose }) => {
  const { user, wedding, logout, updateWeddingState, updateUserState, isOwner } = useAuth();
  const [form, setForm] = useState({
    brideName:'', groomName:'', marriageDay:'', marriageMonth:'', marriageYear:''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (wedding) setForm({
      brideName:     wedding.brideName     || '',
      groomName:     wedding.groomName     || '',
      marriageDay:   wedding.marriageDay   || '',
      marriageMonth: wedding.marriageMonth || '',
      marriageYear:  wedding.marriageYear  || '',
    });
  }, [wedding]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('profilePhoto', file);
    try {
      const { data } = await api.put('/user/profile/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUserState({ profilePhotoURL: data.data.profilePhotoURL });
      toast.success('Profile photo updated!');
    } catch { toast.error('Failed to update photo'); }
  };

  const saveWedding = async () => {
    if (!form.brideName || !form.groomName)
      { toast.error('Enter bride & groom names'); return; }
    setSaving(true);
    try {
      const { data } = await api.put('/wedding', form);
      updateWeddingState(data.data.wedding);
      toast.success('Wedding details saved! 💍');
      onClose();
    } catch { toast.error('Failed to save details'); }
    finally { setSaving(false); }
  };

  const days  = Array.from({length:31}, (_,i) => (i+1).toString().padStart(2,'0'));
  const years = Array.from({length:21}, (_,i) => (2015+i).toString());

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 z-50" onClick={onClose}/>
      )}
      <div className={`slide-panel fixed top-0 right-0 h-full w-full max-w-sm glass-card z-50 shadow-2xl overflow-y-auto ${isOpen ? 'open' : ''}`}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-gray-800">My Profile</h2>
            <button onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-600">
              ✕
            </button>
          </div>

          {/* Profile Photo */}
          <div className="text-center mb-6">
            <div className="relative inline-block">
              <div className="w-24 h-24 rounded-full border-4 border-amber-400 overflow-hidden bg-amber-50 mx-auto flex items-center justify-center">
                {user?.profilePhotoURL
                  ? <img src={user.profilePhotoURL} className="w-full h-full object-cover" alt=""/>
                  : <svg className="w-12 h-12 text-amber-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                    </svg>
                }
              </div>
              <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full gold-grad flex items-center justify-center cursor-pointer shadow-md hover:scale-110 transition-transform">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange}/>
              </label>
            </div>
          </div>

          {/* Read-only info */}
          <div className="space-y-3 mb-6">
            {[['Username', user?.username], ['Email', user?.email], ['Mobile', user?.mobile || 'Not set']].map(([label, val]) => (
              <div key={label} className="bg-pink-50/60 rounded-xl p-3.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-ui">{label}</label>
                <p className="text-gray-800 font-medium mt-0.5 text-sm break-all">{val}</p>
              </div>
            ))}
          </div>

          {/* Wedding Details — owner only */}
          {isOwner && (
            <>
              <div className="h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent my-5"/>
              <h3 className="font-display text-lg font-semibold text-gray-800 mb-4">Wedding Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1.5 font-ui">Bride Name</label>
                  <input className="input-el" placeholder="Bride Name"
                    value={form.brideName} onChange={e => setForm({...form, brideName: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1.5 font-ui">Groom Name</label>
                  <input className="input-el" placeholder="Groom Name"
                    value={form.groomName} onChange={e => setForm({...form, groomName: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1.5 font-ui">Marriage Date</label>
                  <div className="grid grid-cols-3 gap-2">
                    <select className="input-el" value={form.marriageDay}
                      onChange={e => setForm({...form, marriageDay: e.target.value})}>
                      <option value="">Day</option>
                      {days.map(d => <option key={d} value={d}>{parseInt(d)}</option>)}
                    </select>
                    <select className="input-el" value={form.marriageMonth}
                      onChange={e => setForm({...form, marriageMonth: e.target.value})}>
                      <option value="">Month</option>
                      {MONTHS.map((m,i) => (
                        <option key={m} value={(i+1).toString().padStart(2,'0')}>{m}</option>
                      ))}
                    </select>
                    <select className="input-el" value={form.marriageYear}
                      onChange={e => setForm({...form, marriageYear: e.target.value})}>
                      <option value="">Year</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={saveWedding} disabled={saving}
                  className="btn-gold w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
                  {saving ? <><div className="spinner"></div> Saving...</> : 'Save Changes'}
                </button>
              </div>
              <div className="h-px bg-gradient-to-r from-transparent via-rose-300 to-transparent my-5"/>
            </>
          )}

          {/* Logout */}
          <button onClick={logout}
            className="w-full py-3 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:from-rose-500 hover:to-rose-600 transition-all shadow-md font-ui">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            Logout
          </button>
        </div>
      </div>
    </>
  );
};

export default ProfilePanel;
