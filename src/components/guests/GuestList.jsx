import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Spinner from '../ui/Spinner';

const GuestList = () => {
  const [guests,  setGuests]  = useState([]);
  const [mobile,  setMobile]  = useState('');
  const [adding,  setAdding]  = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchGuests(); }, []);

  const fetchGuests = async () => {
    try {
      const { data } = await api.get('/guests');
      setGuests(data.data.guests);
    } catch { toast.error('Failed to load guests'); }
    finally { setLoading(false); }
  };

  const addGuest = async () => {
    if (!mobile.trim()) { toast.error('Enter mobile number'); return; }
    setAdding(true);
    try {
      const { data } = await api.post('/guests/add', { mobile: mobile.trim() });
      setGuests(prev => [data.data.guest, ...prev]);
      setMobile('');
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add guest');
    } finally { setAdding(false); }
  };

  const removeGuest = async (id, name) => {
    if (!confirm(`Remove ${name} from guest list?`)) return;
    try {
      await api.delete(`/guests/${id}`);
      setGuests(prev => prev.filter(g => g._id !== id));
      toast.success('Guest removed');
    } catch { toast.error('Failed to remove guest'); }
  };

  return (
    <section id="guests" className="space-y-6">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold text-gray-800">Guest List</h2>
        <p className="font-elegant text-lg text-gray-500 mt-1">Share your memories with loved ones</p>
      </div>
      <div className="glass-card rounded-2xl p-6">
        {/* Add Guest */}
        <div className="flex gap-3 mb-4">
          <input type="tel" className="input-el flex-1"
            placeholder="Enter guest's registered mobile number"
            value={mobile}
            onChange={e => setMobile(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addGuest()}/>
          <button onClick={addGuest} disabled={adding}
            className="btn-gold px-6 py-3 rounded-xl font-semibold flex items-center gap-2 whitespace-nowrap">
            {adding ? <div className="spinner"/> : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
            )}
            Add Guest
          </button>
        </div>
        <div className="bg-amber-50 rounded-xl p-3 mb-5 text-amber-700 font-elegant text-base">
          💡 Guest must have a registered account with that mobile number
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-10"><Spinner text="Loading guests..."/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-pink-200">
                  {['Name','Mobile','Status','Action'].map((h,i) => (
                    <th key={h}
                      className={`py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-widest font-ui ${i===3?'text-right':'text-left'}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guests.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-gray-400 font-elegant text-lg">
                      No guests added yet
                    </td>
                  </tr>
                ) : guests.map(g => (
                  <tr key={g._id} className="border-b border-pink-100 hover:bg-pink-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-5 h-5 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 font-ui text-sm">{g.guestName}</p>
                          <p className="text-xs text-gray-400 font-ui">{g.guestEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 font-ui text-sm">{g.guestMobile}</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 font-ui">
                        Active
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => removeGuest(g._id, g.guestName)}
                        className="text-rose-500 hover:text-rose-700 p-2 rounded-lg hover:bg-rose-50 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default GuestList;
