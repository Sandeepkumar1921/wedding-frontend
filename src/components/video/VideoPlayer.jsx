import { useRef, useState, useEffect } from 'react';

const fmt = (t) => {
  if (!t || isNaN(t)) return '0:00';
  return `${Math.floor(t/60)}:${Math.floor(t%60).toString().padStart(2,'0')}`;
};

const VideoPlayer = ({ src }) => {
  const vidRef   = useRef(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);
  const [time,     setTime]     = useState('0:00 / 0:00');
  const [muted,    setMuted]    = useState(false);

  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;
    const onTime = () => {
      setProgress((v.currentTime / v.duration) * 100 || 0);
      setTime(`${fmt(v.currentTime)} / ${fmt(v.duration)}`);
    };
    const onEnded = () => setPlaying(false);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', onEnded);
    return () => { v.removeEventListener('timeupdate', onTime); v.removeEventListener('ended', onEnded); };
  }, []);

  const togglePlay = () => {
    const v = vidRef.current;
    if (v.paused) { v.play(); setPlaying(true); }
    else          { v.pause(); setPlaying(false); }
  };

  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    vidRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * vidRef.current.duration;
  };

  const toggleMute = () => {
    vidRef.current.muted = !vidRef.current.muted;
    setMuted(!muted);
  };

  return (
    <div className="relative bg-black rounded-2xl overflow-hidden">
      <video ref={vidRef} src={src} className="w-full" style={{maxHeight:'500px'}} playsInline preload="metadata"/>
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 to-transparent p-4">
        {/* Seek bar */}
        <div className="prog-bar cursor-pointer mb-3" onClick={seek}>
          <div className="prog-fill" style={{width:`${progress}%`}}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Play/Pause */}
            <button onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
              {playing
                ? <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                : <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              }
            </button>
            {/* Mute */}
            <button onClick={toggleMute} className="text-white hover:text-amber-300">
              {muted
                ? <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                : <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
              }
            </button>
            <span className="text-white text-xs font-ui">{time}</span>
          </div>
          <div className="flex items-center gap-2">
            <select onChange={e => { vidRef.current.playbackRate = parseFloat(e.target.value); }}
              className="bg-white/20 text-white text-xs rounded-lg px-2 py-1 border-none outline-none cursor-pointer font-ui">
              {['1','1.25','1.5','1.75','2','2.5'].map(s => (
                <option key={s} value={s}>{s}x</option>
              ))}
            </select>
            <button onClick={() => {
              const el = vidRef.current.closest('.relative');
              document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen();
            }} className="text-white hover:text-amber-300 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
