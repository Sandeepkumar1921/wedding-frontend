import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/layout/Navbar';
import ProfilePanel from '../components/profile/ProfilePanel';
import HeroSection from '../components/home/HeroSection';
import WeddingSelector from '../components/home/WeddingSelector';
import VideoUpload from '../components/video/VideoUpload';
import PhotoUpload from '../components/photos/PhotoUpload';
import GuestList from '../components/guests/GuestList';
import Spinner from '../components/ui/Spinner';

const HomePage = () => {
  const navigate = useNavigate();
  const { isOwner, role, wedding: myWedding } = useAuth();

  const [panelOpen,       setPanelOpen]       = useState(false);
  const [guestWeddings,   setGuestWeddings]   = useState([]);
  const [selectedWedding, setSelectedWedding] = useState(null);
  const [viewingWedding,  setViewingWedding]  = useState(null);
  const [hasVideo,        setHasVideo]        = useState(false);
  const [photoCount,      setPhotoCount]      = useState(0);
  const [loadingStats,    setLoadingStats]    = useState(true);
  const [coOwnerMobile,   setCoOwnerMobile]   = useState('');
  const [coOwnerEnabled,  setCoOwnerEnabled]  = useState(false);
  const [coOwners,        setCoOwners]        = useState([]);
  const [addingCo,        setAddingCo]        = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!role) return;
    if (initialized.current) return;
    initialized.current = true;
    init();
  }, [role]);

  useEffect(() => {
    if (myWedding) {
      setCoOwnerEnabled(myWedding.coOwnerEnabled || false);
      setCoOwners(myWedding.coOwners || []);
    }
  }, [myWedding]);

  const init = async () => {
    try {
      const { data } = await api.get('/guests/my-invitations');
      setGuestWeddings(data.data.weddings || []);
    } catch {}

    if (myWedding) {
      setSelectedWedding({ id: myWedding._id, isOwn: true });
      setViewingWedding(myWedding);
      await loadStats(myWedding._id);
    }
  };

  const loadStats = async (weddingId) => {
    setLoadingStats(true);
    try {
      const params = weddingId ? `?weddingId=${weddingId}` : '';
      const [vRes, pRes] = await Promise.all([
        api.get(`/videos${params}`),
        api.get(`/photos${params}`),
      ]);
      setHasVideo(!!(vRes.data.data.video?.cloudinaryUrl));
      setPhotoCount(pRes.data.data.photos?.length || 0);
    } catch {}
    finally { setLoadingStats(false); }
  };

  const handleWeddingSelect = async (weddingId, isOwn) => {
    setSelectedWedding({ id: weddingId, isOwn });
    if (isOwn) {
      setViewingWedding(myWedding);
    } else {
      const found = guestWeddings.find(w =>
        w.weddingId === weddingId || w.weddingId?.toString() === weddingId?.toString()
      );
      setViewingWedding(found ? {
        _id: found.weddingId,
        brideName: found.brideName,
        groomName: found.groomName,
        marriageDay: found.marriageDay,
        marriageMonth: found.marriageMonth,
        marriageYear: found.marriageYear,
      } : null);
    }
    await loadStats(weddingId);
  };

  const goToVideo  = () => navigate(`/video${selectedWedding?.id ? `?weddingId=${selectedWedding.id}` : ''}`);
  const goToPhotos = () => navigate(`/photos${selectedWedding?.id ? `?weddingId=${selectedWedding.id}` : ''}`);

  const isViewingOwnWedding = selectedWedding?.isOwn ?? true;
  const canUpload = isOwner && isViewingOwnWedding;

  // Co-owner handlers
  const handleAddCoOwner = async () => {
    if (!coOwnerMobile) return;
    setAddingCo(true);
    try {
      const { data } = await api.post('/wedding/co-owner/add', { mobile: coOwnerMobile });
      setCoOwners(data.data.wedding.coOwners || []);
      setCoOwnerMobile('');
      const toast = (await import('react-hot-toast')).default;
      toast.success(data.message);
    } catch (err) {
      const toast = (await import('react-hot-toast')).default;
      toast.error(err.response?.data?.message || 'Failed to add co-owner');
    } finally { setAddingCo(false); }
  };

  const handleRemoveCoOwner = async (id) => {
    try {
      await api.delete(`/wedding/co-owner/${id}`);
      setCoOwners(prev => prev.filter(c => (c._id || c) !== id));
      const toast = (await import('react-hot-toast')).default;
      toast.success('Co-owner removed');
    } catch {
      const toast = (await import('react-hot-toast')).default;
      toast.error('Failed to remove');
    }
  };

  const handleToggleCoOwner = async () => {
    try {
      const { data } = await api.put('/wedding/co-owner/toggle');
      setCoOwnerEnabled(data.data.coOwnerEnabled);
      const toast = (await import('react-hot-toast')).default;
      toast.success(data.message);
    } catch {
      const toast = (await import('react-hot-toast')).default;
      toast.error('Failed to toggle');
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar onProfileOpen={() => setPanelOpen(true)}/>
      <ProfilePanel isOpen={panelOpen} onClose={() => setPanelOpen(false)}/>

      {!isViewingOwnWedding && (
        <div className="bg-gradient-to-r from-rose-400 to-pink-500 text-white text-center py-2.5 font-ui text-sm font-medium">
          👀 Viewing as <strong>Guest</strong> — Read only access
        </div>
      )}

      <main className="p-4 md:p-8 max-w-5xl mx-auto space-y-10 pb-16">

        {/* WEDDING SELECTOR */}
        {guestWeddings.length > 0 && (
          <WeddingSelector
            myWedding={myWedding}
            guestWeddings={guestWeddings}
            selectedWeddingId={selectedWedding?.id}
            onSelect={handleWeddingSelect}
          />
        )}

        {/* HERO */}
        <HeroSection wedding={viewingWedding}/>

        {/* VIDEO SECTION */}
        <section id="video" className="space-y-4">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-gray-800">Wedding Video</h2>
            <p className="font-elegant text-lg text-gray-500 mt-1">Relive the magic of the special day</p>
          </div>

          {canUpload && (
            <VideoUpload onUploaded={() => { setHasVideo(true); }}/>
          )}

          {/* View Video Button */}
          <button
            onClick={goToVideo}
            className="w-full glass-card rounded-2xl p-6 flex items-center justify-between hover:shadow-lg transition-all group border-2 border-transparent hover:border-amber-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl gold-grad flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
              <div className="text-left">
                <h3 className="font-display text-xl font-bold text-gray-800">View Wedding Video</h3>
                <p className="font-elegant text-gray-500">
                  {loadingStats ? 'Loading...' : hasVideo ? 'Tap to watch in full screen' : 'No video uploaded yet'}
                </p>
              </div>
            </div>
            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${hasVideo ? 'bg-green-400' : 'bg-gray-300'}`}/>
          </button>
        </section>

        {/* PHOTOS SECTION */}
        <section id="photos" className="space-y-4">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-gray-800">Photo Gallery</h2>
            <p className="font-elegant text-lg text-gray-500 mt-1">Captured moments of love & joy</p>
          </div>

          {canUpload && (
            <PhotoUpload onUploaded={() => setPhotoCount(c => c + 1)}/>
          )}

          {/* View Photos Button */}
          <button
            onClick={goToPhotos}
            className="w-full glass-card rounded-2xl p-6 flex items-center justify-between hover:shadow-lg transition-all group border-2 border-transparent hover:border-rose-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl rose-grad flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <div className="text-left">
                <h3 className="font-display text-xl font-bold text-gray-800">View Photo Gallery</h3>
                <p className="font-elegant text-gray-500">
                  {loadingStats ? 'Loading...' : photoCount > 0 ? `${photoCount} photos • Tap to browse` : 'No photos uploaded yet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {photoCount > 0 && (
                <span className="text-sm font-semibold text-rose-500 font-ui bg-rose-50 px-3 py-1 rounded-full">
                  {photoCount}
                </span>
              )}
              <div className={`w-3 h-3 rounded-full ${photoCount > 0 ? 'bg-green-400' : 'bg-gray-300'}`}/>
            </div>
          </button>
        </section>

        {/* GUESTS */}
        {isOwner && isViewingOwnWedding && <GuestList/>}

        {/* CO-OWNER SECTION — sirf primary owner ke liye */}
        {isOwner && isViewingOwnWedding && myWedding && (
          <section className="space-y-4">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold text-gray-800">Co-Owner Access</h2>
              <p className="font-elegant text-lg text-gray-500 mt-1">Share album management with family</p>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-5">
              {/* Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800 font-ui">Enable Co-Owner Access</p>
                  <p className="text-sm text-gray-400 font-elegant">
                    {coOwnerEnabled
                      ? 'Co-owners can upload photos & videos'
                      : 'Enable to let others manage this album'}
                  </p>
                </div>
                <button
                  onClick={handleToggleCoOwner}
                  className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${coOwnerEnabled ? 'bg-amber-400' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform duration-300 ${coOwnerEnabled ? 'translate-x-7' : 'translate-x-0.5'}`}/>
                </button>
              </div>

              {/* Add co-owner */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2 font-ui">
                  Add Co-Owner by Mobile
                </label>
                <div className="flex gap-3">
                  <input
                    type="tel"
                    className="input-el flex-1"
                    placeholder="Their registered mobile number"
                    value={coOwnerMobile}
                    onChange={e => setCoOwnerMobile(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddCoOwner()}
                  />
                  <button
                    onClick={handleAddCoOwner}
                    disabled={addingCo}
                    className="btn-gold px-5 py-3 rounded-xl font-semibold flex items-center gap-2 whitespace-nowrap"
                  >
                    {addingCo ? <div className="spinner"/> : '+'}
                    Add
                  </button>
                </div>
              </div>

              {/* Co-owners list */}
              {coOwners.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest font-ui">
                    Current Co-Owners
                  </p>
                  {coOwners.map(co => (
                    <div key={co._id || co}
                      className="flex items-center gap-3 bg-amber-50 rounded-xl p-3">
                      <div className="w-10 h-10 rounded-full bg-amber-100 overflow-hidden flex-shrink-0 flex items-center justify-center border-2 border-amber-300">
                        {co.profilePhotoURL
                          ? <img src={co.profilePhotoURL} className="w-full h-full object-cover" alt=""/>
                          : <span className="text-lg">👑</span>
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 font-ui text-sm">{co.username || 'Co-owner'}</p>
                        <p className="text-xs text-gray-400 font-ui">{co.mobile || ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-ui font-semibold ${coOwnerEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {coOwnerEnabled ? 'Active' : 'Disabled'}
                        </span>
                        <button
                          onClick={() => handleRemoveCoOwner(co._id || co)}
                          className="text-rose-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-blue-50 rounded-xl p-3 text-blue-700 font-elegant text-base">
                💡 Co-owner ka registered account hona zaroori hai. Woh photos & videos upload kar sakenge lekin guests manage nahi kar sakte.
              </div>
            </div>
          </section>
        )}

      </main>

      <footer className="glass-card py-8 text-center mt-4">
        <div className="flex justify-center gap-3 mb-3">
          <span className="text-2xl">💒</span>
          <span className="text-2xl">💍</span>
          <span className="text-2xl">💐</span>
        </div>
        <p className="font-cursive text-xl text-gray-600">Made with love for your special day</p>
        <p className="font-cursive text-xl text-gray-600">Devloped by sandeep kumar</p>
        <p className="text-xs text-gray-400 mt-2 font-ui">Wedding Memories © 2026 · MERN + Cloudinary</p>
      </footer>
    </div>
  );
};

export default HomePage;
