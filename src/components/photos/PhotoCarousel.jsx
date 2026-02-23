import { useState, useEffect, useCallback } from 'react';
import Lightbox from './Lightbox';

const PhotoCarousel = ({ photos }) => {
  const [slide, setSlide] = useState(0);
  const [lbSrc, setLbSrc] = useState(null);

  const next = useCallback(() => setSlide(s => (s+1) % photos.length), [photos.length]);
  const prev = useCallback(() => setSlide(s => (s-1+photos.length) % photos.length), [photos.length]);

  useEffect(() => {
    if (photos.length <= 1) return;
    const t = setInterval(next, 3500);
    return () => clearInterval(t);
  }, [next, photos.length]);

  if (photos.length === 0) return null;

  return (
    <>
      <Lightbox src={lbSrc} onClose={() => setLbSrc(null)}/>
      <div className="photo-frame">
        <div className="bg-white rounded-sm overflow-hidden">
          <div className="relative overflow-hidden" style={{height:'500px'}}>
            {/* Slides */}
            <div className="flex h-full"
              style={{
                transform: `translateX(-${slide*100}%)`,
                transition: 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94)',
              }}>
              {photos.map(p => (
                <div key={p._id}
                  className="min-w-full h-full flex items-center justify-center bg-black flex-shrink-0">
                  <img src={p.cloudinaryUrl} alt={p.fileName || 'wedding photo'}
                    className="max-h-full max-w-full object-contain cursor-pointer"
                    onClick={() => setLbSrc(p.cloudinaryUrl)}
                    loading="lazy"/>
                </div>
              ))}
            </div>

            {/* Prev */}
            {photos.length > 1 && (
              <>
                <button onClick={prev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white transition-colors shadow-lg z-10">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                  </svg>
                </button>
                <button onClick={next}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white transition-colors shadow-lg z-10">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </>
            )}

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {photos.map((_, i) => (
                <button key={i} onClick={() => setSlide(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i===slide ? 'w-6 h-3 bg-amber-400' : 'w-3 h-3 bg-white/50'
                  }`}/>
              ))}
            </div>
          </div>
          <p className="text-center py-2 text-sm text-gray-400 font-elegant">
            Click any photo to view full size
          </p>
        </div>
      </div>
    </>
  );
};

export default PhotoCarousel;
