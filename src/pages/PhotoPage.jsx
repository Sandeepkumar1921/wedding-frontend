import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/ui/Spinner';

const PhotoPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const weddingId = searchParams.get('weddingId');

  const [photos,    setPhotos]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [lbPhoto,   setLbPhoto]   = useState(null);
  const [bannerIdx, setBannerIdx] = useState(0);

  // Banner: first 5-10 photos
  const bannerPhotos = photos.slice(0, Math.min(10, Math.max(5, Math.floor(photos.length * 0.3))));
  // Grid: baaki photos
  const gridPhotos = photos.slice(bannerPhotos.length);

  useEffect(() => {
    loadPhotos();
  }, [weddingId]);

  // Auto banner slide — 1.5 sec
  useEffect(() => {
    if (bannerPhotos.length === 0) return;
    const t = setInterval(() => {
      setBannerIdx(i => (i + 1) % bannerPhotos.length);
    }, 1500);
    return () => clearInterval(t);
  }, [bannerPhotos.length]);

  // Keyboard close lightbox
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setLbPhoto(null); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const loadPhotos = async () => {
    setLoading(true);
    try {
      const params = weddingId ? `?weddingId=${weddingId}` : '';
      const { data } = await api.get(`/photos${params}`);
      setPhotos(data.data.photos || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Pinterest masonry heights
  const getHeight = (index) => {
    const heights = [220, 280, 180, 320, 200, 260, 300, 170, 240, 290];
    return heights[index % heights.length];
  };

  return (
    <>
      {/* FULLSCREEN LIGHTBOX */}
      {lbPhoto && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={() => setLbPhoto(null)}
        >
          <img
            src={lbPhoto}
            alt="full"
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
            onClick={e => e.stopPropagation()}
            style={{maxHeight:'95vh', maxWidth:'95vw'}}
          />
          <button
            onClick={() => setLbPhoto(null)}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/20 text-white text-xl flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            ✕
          </button>
          {/* Prev / Next in lightbox */}
          <button
            onClick={e => {
              e.stopPropagation();
              const idx = photos.findIndex(p => p.cloudinaryUrl === lbPhoto);
              if (idx > 0) setLbPhoto(photos[idx-1].cloudinaryUrl);
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              const idx = photos.findIndex(p => p.cloudinaryUrl === lbPhoto);
              if (idx < photos.length - 1) setLbPhoto(photos[idx+1].cloudinaryUrl);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
            </svg>
          </button>
          {/* Counter */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm font-ui px-4 py-1.5 rounded-full">
            {photos.findIndex(p => p.cloudinaryUrl === lbPhoto) + 1} / {photos.length}
          </div>
        </div>
      )}

      <div className="min-h-screen" style={{background:'linear-gradient(135deg,#FFF0F5,#FFE4E1,#FFC0CB)'}}>

        {/* TOP BAR */}
        <div className="glass-card sticky top-0 z-30 px-4 py-3 flex items-center justify-between shadow-md">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-700 font-ui text-sm hover:text-amber-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
            Back
          </button>
          <h1 className="font-display text-xl font-bold text-gray-800">Photo Gallery</h1>
          <span className="text-sm text-gray-400 font-ui">{photos.length} photos</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Spinner text="Loading photos..."/>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <span className="text-6xl">📸</span>
            <p className="font-elegant text-2xl text-gray-400">No photos yet</p>
          </div>
        ) : (
          <>
            {/* BANNER CAROUSEL */}
            {bannerPhotos.length > 0 && (
              <div className="relative overflow-hidden" style={{height:'260px'}}>
                {/* Slides */}
                {bannerPhotos.map((p, i) => (
                  <div
                    key={p._id}
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{opacity: i === bannerIdx ? 1 : 0}}
                  >
                    <img
                      src={p.cloudinaryUrl}
                      className="w-full h-full object-cover cursor-pointer"
                      alt=""
                      onClick={() => setLbPhoto(p.cloudinaryUrl)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40"/>
                  </div>
                ))}

                {/* Banner dots */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {bannerPhotos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setBannerIdx(i)}
                      className={`rounded-full transition-all duration-300 ${
                        i === bannerIdx ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>

                {/* Photo count badge */}
                <div className="absolute top-3 right-3 bg-black/50 text-white text-xs font-ui px-3 py-1 rounded-full">
                  {bannerIdx + 1} / {bannerPhotos.length}
                </div>
              </div>
            )}

            {/* PINTEREST MASONRY GRID */}
            {gridPhotos.length > 0 && (
              <div className="p-4">
                <p className="font-elegant text-center text-gray-500 text-lg mb-4">All Memories</p>
                <div className="columns-2 md:columns-3 gap-3 space-y-3">
                  {gridPhotos.map((p, i) => (
                    <div
                      key={p._id}
                      className="break-inside-avoid mb-3 overflow-hidden rounded-2xl shadow-md cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                      style={{height: getHeight(i)}}
                      onClick={() => setLbPhoto(p.cloudinaryUrl)}
                    >
                      <img
                        src={p.cloudinaryUrl}
                        alt={p.fileName || 'photo'}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Agar sab banner mein hain */}
            {gridPhotos.length === 0 && bannerPhotos.length > 0 && (
              <div className="p-4 text-center text-gray-400 font-elegant text-lg">
                Tap banner photos to view full size 👆
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default PhotoPage;
