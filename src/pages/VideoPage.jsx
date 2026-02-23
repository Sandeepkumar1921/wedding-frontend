import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/ui/Spinner';

const fmt = (t) => {
  if (!t || isNaN(t)) return '0:00';
  return `${Math.floor(t/60)}:${Math.floor(t%60).toString().padStart(2,'0')}`;
};

const VideoPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const weddingId = searchParams.get('weddingId');

  const [video,   setVideo]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [progress,setProgress]= useState(0);
  const [time,    setTime]    = useState('0:00 / 0:00');
  const [muted,   setMuted]   = useState(false);
  const [speed,   setSpeed]   = useState(1);
  const [showControls, setShowControls] = useState(true);
  const vidRef     = useRef(null);
  const controlTimer = useRef(null);

  useEffect(() => {
    loadVideo();
  }, [weddingId]);

  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;
    const onTime  = () => {
      setProgress((v.currentTime / v.duration) * 100 || 0);
      setTime(`${fmt(v.currentTime)} / ${fmt(v.duration)}`);
    };
    const onEnded = () => setPlaying(false);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', onEnded);
    return () => {
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', onEnded);
    };
  }, [video]);

  const loadVideo = async () => {
    setLoading(true);
    try {
      const params = weddingId ? `?weddingId=${weddingId}` : '';
      const { data } = await api.get(`/videos${params}`);
      setVideo(data.data.video || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    const v = vidRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else          { v.pause(); setPlaying(false); }
    showCtrl();
  };

  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct  = (e.clientX - rect.left) / rect.width;
    vidRef.current.currentTime = pct * vidRef.current.duration;
    showCtrl();
  };

  const toggleMute = () => {
    vidRef.current.muted = !muted;
    setMuted(!muted);
  };

  const changeSpeed = (s) => {
    vidRef.current.playbackRate = s;
    setSpeed(s);
  };

  const toggleFullscreen = () => {
    const el = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen();
  };

  const showCtrl = () => {
    setShowControls(true);
    clearTimeout(controlTimer.current);
    controlTimer.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Top bar */}
      <div className={`flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent absolute top-0 left-0 right-0 z-20 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white font-ui text-sm hover:text-amber-300 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
          Back
        </button>
        <p className="text-white font-display text-lg">Wedding Video</p>
        <div className="w-16"/>
      </div>

      {/* Video */}
      <div className="flex-1 flex items-center justify-center relative"
        onMouseMove={showCtrl} onClick={togglePlay}>
        {loading ? (
          <Spinner text="Loading video..."/>
        ) : video ? (
          <video
            ref={vidRef}
            src={video.cloudinaryUrl}
            className="w-full h-full object-contain"
            style={{maxHeight:'100vh'}}
            playsInline
            preload="metadata"
          />
        ) : (
          <div className="text-white font-elegant text-2xl text-center">
            <div className="text-6xl mb-4">🎬</div>
            No video uploaded yet
          </div>
        )}

        {/* Center play button */}
        {video && !playing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
              <svg className="w-10 h-10 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Bottom controls */}
      {video && (
        <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent px-4 pb-6 pt-10 z-20 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
          {/* Seek bar */}
          <div className="h-1.5 bg-white/20 rounded-full cursor-pointer mb-4 relative"
            onClick={seek}>
            <div className="h-full bg-amber-400 rounded-full transition-all"
              style={{width:`${progress}%`}}/>
            <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-400 shadow-lg"
              style={{left:`${progress}%`, transform:'translate(-50%,-50%)'}}/>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Play/Pause */}
              <button onClick={togglePlay} className="text-white hover:text-amber-300 transition-colors">
                {playing
                  ? <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                  : <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                }
              </button>
              {/* Mute */}
              <button onClick={toggleMute} className="text-white hover:text-amber-300 transition-colors">
                {muted
                  ? <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                  : <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                }
              </button>
              <span className="text-white text-sm font-ui">{time}</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Speed */}
              <select value={speed}
                onChange={e => changeSpeed(parseFloat(e.target.value))}
                className="bg-white/20 text-white text-xs rounded-lg px-2 py-1 border-none outline-none font-ui cursor-pointer">
                {[0.5,1,1.25,1.5,1.75,2,2.5].map(s => (
                  <option key={s} value={s}>{s}x</option>
                ))}
              </select>
              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="text-white hover:text-amber-300 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPage;
