import { useRef, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PhotoUpload = ({ onUploaded }) => {
  const inputRef = useRef();
  const [items, setItems] = useState([]);

  const upload = async (files) => {
    const arr = Array.from(files).slice(0, 30);
    const initial = arr.map((f, i) => ({ id:i, name:f.name, pct:0, done:false, url:null, error:false }));
    setItems(initial);

    for (let i = 0; i < arr.length; i++) {
      const fd = new FormData();
      fd.append('photos', arr[i]);
      try {
        const { data } = await api.post('/photos/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: e => {
            const p = Math.round((e.loaded/e.total)*100);
            setItems(prev => prev.map(it => it.id===i ? {...it, pct:p} : it));
          },
        });
        const photo = data.data.photos[0];
        setItems(prev => prev.map(it => it.id===i ? {...it, done:true, url:photo?.cloudinaryUrl} : it));
        if (photo) onUploaded(photo);
      } catch {
        setItems(prev => prev.map(it => it.id===i ? {...it, done:true, error:true} : it));
      }
    }
    toast.success('Photos uploaded! 📸');
    setTimeout(() => setItems([]), 3000);
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="upload-zone p-8 text-center" onClick={() => inputRef.current.click()}>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden"
          onChange={e => upload(e.target.files)}/>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full rose-grad flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
        </div>
        <h3 className="font-semibold text-gray-700 mb-1 font-ui">Upload Wedding Photos</h3>
        <p className="text-gray-400 text-sm font-ui">Select multiple • Full resolution • Cloudinary</p>
      </div>

      {items.length > 0 && (
        <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
          {items.map(it => (
            <div key={it.id} className="flex items-center gap-3 bg-white/70 rounded-xl p-2.5">
              <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {it.url
                  ? <img src={it.url} className="w-full h-full object-cover" alt=""/>
                  : <div className="spinner-dark" style={{width:16,height:16}}/>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-600 truncate font-ui">{it.name}</p>
                <div className="h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                  <div className="prog-fill h-full" style={{width:`${it.pct}%`}}/>
                </div>
              </div>
              <span className="text-xs font-ui text-amber-600 flex-shrink-0">
                {it.done ? (it.error ? '✗' : '✓') : `${it.pct}%`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
