import React, { useState, useRef } from 'react';
import { ChildDevice, AmbientAudioLog, ScreenRecordLog, CameraRecordLog } from '../types';
import { 
  Video, Mic, Camera, Image as ImageIcon, Film, Play, Square, 
  Cloud, CloudUpload, Download, Loader2, Calendar, User, Search, Eye
} from 'lucide-react';

interface MediaRecordsProps {
  devices: ChildDevice[];
  selectedChildId: string;
  ambientLogs: AmbientAudioLog[];
  screenRecords: ScreenRecordLog[];
  cameraRecords: CameraRecordLog[];
  onSyncToDrive?: (type: 'ambient' | 'screen' | 'camera', logId: string) => void;
  isSyncingLogId?: string | null;
  driveConnected: boolean;
}

type RecordType = 'all' | 'screen' | 'audio' | 'camera_front' | 'camera_back';

interface UnifiedRecord {
  id: string;
  childId: string;
  title: string;
  type: 'screen' | 'audio' | 'camera_front' | 'camera_back';
  mediaType: 'photo' | 'video' | 'audio';
  timestamp: string;
  duration?: number | string;
  mediaUrl: string;
  thumbnail?: string;
  googleDriveFileId?: string;
  googleDriveSyncedAt?: string;
}

export default function MediaRecords({
  devices,
  selectedChildId,
  ambientLogs,
  screenRecords,
  cameraRecords,
  onSyncToDrive,
  isSyncingLogId,
  driveConnected
}: MediaRecordsProps) {
  const [filterType, setFilterType] = useState<RecordType>('all');
  const [filterChildId, setFilterChildId] = useState<string>('all'); // Can filter by all or specific child
  const [activeAudioPlaying, setActiveAudioPlaying] = useState<string | null>(null);
  const [previewMedia, setPreviewMedia] = useState<{ url: string; type: 'video' | 'photo' | 'audio'; title: string } | null>(null);

  // Audio simulation ref
  const audioTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getChildInfo = (childId: string) => {
    return devices.find(d => d.id === childId) || {
      name: 'Unknown User',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      model: 'Android Device'
    };
  };

  // Compile all records into a single unified timeline
  const unifiedRecords: UnifiedRecord[] = [
    ...screenRecords.map(rec => ({
      id: rec.id,
      childId: rec.childId,
      title: rec.title,
      type: 'screen' as const,
      mediaType: 'video' as const,
      timestamp: rec.timestamp,
      duration: rec.duration,
      mediaUrl: rec.videoUrl,
      thumbnail: rec.thumbnail,
      googleDriveFileId: rec.googleDriveFileId,
      googleDriveSyncedAt: rec.googleDriveSyncedAt
    })),
    ...ambientLogs.map(rec => ({
      id: rec.id,
      childId: rec.childId,
      title: rec.title,
      type: 'audio' as const,
      mediaType: 'audio' as const,
      timestamp: rec.timestamp,
      duration: rec.duration,
      mediaUrl: rec.audioUrl,
      googleDriveFileId: rec.googleDriveFileId,
      googleDriveSyncedAt: rec.googleDriveSyncedAt
    })),
    ...cameraRecords.map(rec => {
      // Determine if front or back camera based on title or logic
      const isBack = rec.title.toLowerCase().includes('belakang') || rec.title.toLowerCase().includes('rear');
      return {
        id: rec.id,
        childId: rec.childId,
        title: rec.title,
        type: (isBack ? 'camera_back' : 'camera_front') as 'camera_back' | 'camera_front',
        mediaType: (rec.type === 'photo' ? 'photo' : 'video') as 'photo' | 'video',
        timestamp: rec.timestamp,
        duration: rec.duration,
        mediaUrl: rec.mediaUrl,
        thumbnail: rec.thumbnail,
        googleDriveFileId: rec.googleDriveFileId,
        googleDriveSyncedAt: rec.googleDriveSyncedAt
      };
    })
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Apply filters
  const filteredRecords = unifiedRecords.filter(rec => {
    // Child filter
    if (filterChildId !== 'all' && rec.childId !== filterChildId) {
      return false;
    }
    // Type filter
    if (filterType === 'screen' && rec.type !== 'screen') return false;
    if (filterType === 'audio' && rec.type !== 'audio') return false;
    if (filterType === 'camera_front' && rec.type !== 'camera_front') return false;
    if (filterType === 'camera_back' && rec.type !== 'camera_back') return false;
    
    return true;
  });

  // Handle simulated audio playback
  const playAudioSimulated = (id: string) => {
    if (activeAudioPlaying === id) {
      if (audioTimeoutRef.current) clearTimeout(audioTimeoutRef.current);
      setActiveAudioPlaying(null);
    } else {
      setActiveAudioPlaying(id);
      // Simulate stopping after 10 seconds
      if (audioTimeoutRef.current) clearTimeout(audioTimeoutRef.current);
      audioTimeoutRef.current = setTimeout(() => {
        setActiveAudioPlaying(null);
      }, 10000);
    }
  };

  // Format date in Indonesian format
  const formatIndonesianDate = (isoString: string) => {
    const date = new Date(isoString);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${dayName}, ${day} ${monthName} ${year} • ${hours}:${minutes}`;
  };

  return (
    <div className="space-y-6" id="media-records-panel">
      {/* Filters HUD */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {/* Media filter buttons */}
          {[
            { id: 'all', label: 'Semua Rekaman' },
            { id: 'screen', label: '📺 Layar' },
            { id: 'audio', label: '🎙️ Suara' },
            { id: 'camera_front', label: '🤳 Kam Depan' },
            { id: 'camera_back', label: '📷 Kam Belakang' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => setFilterType(btn.id as RecordType)}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                filterType === btn.id
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                  : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-850'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Child selector dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-[10px] text-slate-500 font-mono shrink-0 uppercase">PILIH TARGET:</span>
          <select
            value={filterChildId}
            onChange={(e) => setFilterChildId(e.target.value)}
            className="flex-1 md:flex-none bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg py-1.5 px-2.5 font-semibold focus:outline-none focus:border-blue-500"
          >
            <option value="all">Semua Target</option>
            {devices.map(dev => (
              <option key={dev.id} value={dev.id}>
                {dev.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Records List / Grid */}
      {filteredRecords.length === 0 ? (
        <div className="p-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl" id="no-records-state">
          <Video className="w-10 h-10 mx-auto text-slate-700 animate-pulse mb-3" />
          <p className="text-xs font-semibold text-slate-400">Belum ada hasil rekaman tersimpan</p>
          <p className="text-[10px] text-slate-600 mt-1">Coba intip kamera, rekam audio atau minta rekaman layar di tab Cermin Layar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="media-records-grid">
          {filteredRecords.map(rec => {
            const child = getChildInfo(rec.childId);
            const isSyncing = isSyncingLogId === rec.id;
            const isSynced = !!rec.googleDriveFileId;
            const isPlaying = activeAudioPlaying === rec.id;

            return (
              <div 
                key={rec.id} 
                className="p-4 bg-slate-900 border border-slate-800/80 rounded-2xl flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-md group relative overflow-hidden"
              >
                {/* Accent border top based on type */}
                <div className={`absolute top-0 inset-x-0 h-[2px] ${
                  rec.type === 'screen' ? 'bg-indigo-500' :
                  rec.type === 'audio' ? 'bg-emerald-500' :
                  rec.type === 'camera_front' ? 'bg-sky-500' : 'bg-rose-500'
                }`} />

                {/* Media Preview & Details */}
                <div className="flex gap-3.5">
                  {/* Thumbnail / Symbol */}
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-950 border border-slate-850 flex items-center justify-center">
                    {rec.mediaType === 'photo' ? (
                      <>
                        <img 
                          src={rec.mediaUrl} 
                          alt="Capture preview" 
                          referrerPolicy="no-referrer" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-all" 
                        />
                        <div className="absolute top-1 right-1 bg-slate-950/80 p-0.5 rounded">
                          <ImageIcon className="w-3 h-3 text-sky-400" />
                        </div>
                      </>
                    ) : rec.mediaType === 'video' ? (
                      <>
                        <img 
                          src={rec.thumbnail || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200'} 
                          alt="Video thumbnail" 
                          referrerPolicy="no-referrer" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-all brightness-75" 
                        />
                        <div className="absolute top-1 right-1 bg-slate-950/80 p-0.5 rounded">
                          <Film className="w-3 h-3 text-red-400 animate-pulse" />
                        </div>
                        {/* Instant inline preview button */}
                        <button 
                          onClick={() => setPreviewMedia({ url: rec.mediaUrl, type: 'video', title: rec.title })}
                          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Play className="w-5 h-5 text-white fill-current" />
                        </button>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-emerald-400 p-1">
                        {isPlaying ? (
                          <div className="flex items-center gap-0.5 mb-1">
                            <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce"></span>
                            <span className="w-1 h-4 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                            <span className="w-1 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                          </div>
                        ) : (
                          <Mic className="w-5 h-5 mb-1" />
                        )}
                        <span className="text-[8px] font-bold text-slate-500 font-mono uppercase tracking-wider">AUDIO</span>
                      </div>
                    )}
                  </div>

                  {/* Info Column */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded font-mono ${
                        rec.type === 'screen' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        rec.type === 'audio' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        rec.type === 'camera_front' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {rec.type === 'screen' ? 'REKAM LAYAR' :
                         rec.type === 'audio' ? 'REKAM SUARA' :
                         rec.type === 'camera_front' ? 'KAMERA DEPAN' : 'KAMERA BELAKANG'}
                      </span>
                      {rec.duration && (
                        <span className="text-[8px] font-mono text-slate-500">
                          {typeof rec.duration === 'number' ? `${rec.duration} Detik` : rec.duration}
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-xs text-slate-200 mt-1 truncate" title={rec.title}>
                      {rec.title}
                    </h4>

                    {/* USER & TIMESTAMP */}
                    <div className="mt-2.5 space-y-1">
                      {/* User's Name with profile avatar */}
                      <div className="flex items-center gap-1.5">
                        <img 
                          src={child.avatar} 
                          alt={child.name} 
                          referrerPolicy="no-referrer" 
                          className="w-4 h-4 rounded-full object-cover" 
                        />
                        <span className="text-[10px] font-semibold text-slate-300 truncate">
                          {child.name}
                        </span>
                      </div>

                      {/* Date & Time */}
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span className="text-[9px] font-mono leading-none pt-0.5 truncate">
                          {formatIndonesianDate(rec.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2 mt-auto">
                  {/* Google Drive Status */}
                  <div className="flex items-center">
                    {isSynced ? (
                      <div className="flex items-center gap-1 text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md font-mono">
                        <Cloud className="w-3 h-3" />
                        <span>SINKRON</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => onSyncToDrive && onSyncToDrive(
                          rec.type === 'audio' ? 'ambient' : (rec.type === 'screen' ? 'screen' : 'camera'), 
                          rec.id
                        )}
                        disabled={isSyncing || !driveConnected}
                        className="flex items-center gap-1 text-[9px] text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-800 border border-slate-850 px-1.5 py-0.5 rounded-md transition-colors disabled:opacity-40 font-semibold"
                        title={driveConnected ? "Cadangkan ke Google Drive" : "Aktifkan integrasi Google Drive terlebih dahulu"}
                      >
                        {isSyncing ? (
                          <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                        ) : (
                          <CloudUpload className="w-3 h-3" />
                        )}
                        <span>CADANGKAN</span>
                      </button>
                    )}
                  </div>

                  {/* Actions (View/Play and Download) */}
                  <div className="flex items-center gap-1.5">
                    {rec.mediaType === 'audio' ? (
                      <button
                        onClick={() => playAudioSimulated(rec.id)}
                        className={`py-1 px-2.5 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-all uppercase tracking-wider ${
                          isPlaying 
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Square className="w-2.5 h-2.5 fill-current" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>Putar</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => setPreviewMedia({ url: rec.mediaUrl, type: rec.mediaType === 'photo' ? 'photo' : 'video', title: rec.title })}
                        className="py-1 px-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg text-[9px] font-bold flex items-center gap-1 transition-all uppercase tracking-wider"
                      >
                        <Eye className="w-2.5 h-2.5" />
                        <span>Lihat</span>
                      </button>
                    )}

                    <a 
                      href={rec.mediaUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      download 
                      className="p-1 bg-slate-950/60 hover:bg-slate-800 border border-slate-850 text-slate-300 hover:text-white rounded-lg transition-colors"
                      title="Download File"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal for Media (Video/Photo) */}
      {previewMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" id="media-preview-modal">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden max-w-2xl w-full flex flex-col shadow-2xl">
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wide">{previewMedia.title}</h3>
              <button 
                onClick={() => setPreviewMedia(null)}
                className="text-slate-400 hover:text-white font-bold text-xs bg-slate-850 hover:bg-slate-800 w-6 h-6 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 flex items-center justify-center bg-black min-h-[300px]">
              {previewMedia.type === 'video' ? (
                <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
                  {/* Since fake mp4s, show interactive aesthetic thumbnail player */}
                  <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600" alt="Video Player" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover opacity-50 filter blur-sm" />
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg animate-pulse">
                      <Play className="w-6 h-6 fill-current" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded-md">SIMULATOR VIDEO: REPLAY MEDIA ACTIVE</span>
                  </div>
                </div>
              ) : (
                <img 
                  src={previewMedia.url} 
                  alt="High quality snapshot" 
                  referrerPolicy="no-referrer" 
                  className="max-h-[70vh] rounded-xl object-contain border border-slate-800" 
                />
              )}
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 text-right">
              <button 
                onClick={() => setPreviewMedia(null)}
                className="py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
              >
                TUTUP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
