import { useState, useRef } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const VideoUpload = ({ onUploaded }) => {
  const [progress,  setProgress]  = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileName,  setFileName]  = useState('');
  const [dragover,  setDragover]  = useState(false);
  const inputRef = useRef();

  const upload = async (file) => {
    if (!file || !file.type.startsWith('video/'))
      { toast.error('Only video files allowed'); return; }
    setUploading(true); setFileName(file.name); setProgress(0);
    try {
      const fd = new FormData();
      fd.append('video', file);
      const { data } = await api.post('/videos/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: e => setProgress(Math.round((e.loaded/e.total)*100)),
      });
      onUploaded(data.data.video);
      toast.success('Video uploaded! 🎬');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Video upload failed');
    } finally {
      setUploading(false); setProgress(0);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <div
        className={`upload-zone p-10 text-center ${dragover ? 'dragover' : ''}`}
        onClick={() => !uploading && inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragover(true); }}
        onDragLeave={() => setDragover(false)}
        onDrop={e => { e.preventDefault(); setDragover(false); upload(e.dataTransfer.files[0]); }}
      >
        <input ref={inputRef} type="file" accept="video/*" className="hidden"
          onChange={e => upload(e.target.files[0])}/>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full gold-grad flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
        </div>
        <h3 className="font-semibold text-gray-700 mb-1 font-ui">
          {uploading ? 'Uploading...' : 'Drag & Drop Wedding Video'}
        </h3>
        <p className="text-gray-400 text-sm font-ui">MP4, MOV, AVI • HD & 4K • Stored on Cloudinary</p>
      </div>
      {uploading && (
        <div className="mt-4">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600 truncate font-ui max-w-xs">{fileName}</span>
            <span className="text-sm font-semibold text-amber-600 font-ui">{progress}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="prog-fill h-full" style={{width:`${progress}%`}}/>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUpload;
