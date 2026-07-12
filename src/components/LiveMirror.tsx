import React, { useState, useEffect, useRef } from 'react';
import { ChildDevice, ScreenMirrorState, AmbientAudioLog, ScreenRecordLog, CameraRecordLog } from '../types';
import { Play, Pause, Square, Mic, Radio, Volume2, ShieldAlert, Monitor, Video, RefreshCw, Smartphone, Clock, Download, FileAudio, Camera, CameraOff, Cloud, CloudUpload, Check, Loader2, Image, VideoOff, EyeOff, Info } from 'lucide-react';
import PhoneScreen from './PhoneScreen';

interface LiveMirrorProps {
  child: ChildDevice;
  mirrorState: ScreenMirrorState | null;
  ambientLogs: AmbientAudioLog[];
  screenRecords: ScreenRecordLog[];
  cameraRecords: CameraRecordLog[];
  onTriggerCommand: (
    command: 'alarm' | 'record_ambient' | 'record_screen' | 'capture_camera_photo' | 'record_camera_video',
    payload?: { cameraSource?: 'front' | 'back' }
  ) => void;
  isLoadingCommand: boolean;
  onSyncToDrive?: (type: 'ambient' | 'screen' | 'camera', logId: string) => void;
  isSyncingLogId?: string | null;
  driveConnected: boolean;
  driveEmail?: string;
}

export default function LiveMirror({
  child,
  mirrorState,
  ambientLogs,
  screenRecords,
  cameraRecords,
  onTriggerCommand,
  isLoadingCommand,
  onSyncToDrive,
  isSyncingLogId,
  driveConnected,
  driveEmail
}: LiveMirrorProps) {
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [isListeningCamera, setIsListeningCamera] = useState(false);
  const [activeCameraSource, setActiveCameraSource] = useState<'front' | 'back'>('front');
  const [activeAudioPlaying, setActiveAudioPlaying] = useState<string | null>(null);
  const [activeVideoPlaying, setActiveVideoPlaying] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  // Filter logs for this specific child
  const childAmbientLogs = ambientLogs.filter(log => log.childId === child.id);
  const childScreenRecords = screenRecords.filter(rec => rec.childId === child.id);
  const childCameraRecords = cameraRecords.filter(rec => rec.childId === child.id);

  // Real-time audio bouncing simulation on Canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let bars = 32;
    let data: number[] = Array(bars).fill(5);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#3b82f6'; // Royal Blue

      const barWidth = (canvas.width / bars) - 2;

      for (let i = 0; i < bars; i++) {
        // Generate random heights that animate
        if (isListeningMic || activeAudioPlaying) {
          const multiplier = isListeningMic ? 50 : 35;
          data[i] = Math.max(4, Math.random() * multiplier + Math.sin(Date.now() / 200 + i) * 12);
        } else {
          // Flatten when idle
          data[i] = Math.max(3, data[i] * 0.85);
        }

        const h = data[i];
        const x = i * (barWidth + 2);
        const y = canvas.height - h;

        // Draw double sided visualizer
        ctx.fillRect(x, y / 2, barWidth, h);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isListeningMic, activeAudioPlaying]);

  const toggleListenMic = () => {
    setIsListeningMic(!isListeningMic);
    if (activeAudioPlaying) setActiveAudioPlaying(null);
  };

  const toggleListenCamera = () => {
    setIsListeningCamera(!isListeningCamera);
    if (activeVideoPlaying) setActiveVideoPlaying(null);
  };

  const playRecordedAudio = (logId: string) => {
    if (activeAudioPlaying === logId) {
      setActiveAudioPlaying(null);
    } else {
      setActiveAudioPlaying(logId);
      setIsListeningMic(false);
      // Auto stop after 5s
      setTimeout(() => {
        setActiveAudioPlaying(current => current === logId ? null : current);
      }, 5000);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="live-mirror-tab-panel">
      {/* Left: Smartphone Real-time Mirror View */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="relative bg-slate-900 rounded-[40px] border-[6px] border-slate-700 w-64 h-[440px] shadow-2xl overflow-hidden flex flex-col shrink-0" id="phone-frame">
          {/* Camera notch */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-700 rounded-full z-20 flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-slate-900"></span>
          </div>

          {/* Screen Content */}
          <div className="flex-1 pt-6 overflow-hidden">
            <PhoneScreen child={child} mirrorState={mirrorState} />
          </div>

          {/* Bottom navigation bar */}
          <div className="h-6 bg-slate-950 flex items-center justify-center gap-10 shrink-0 border-t border-slate-800/60">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <div className="w-3 h-3 border border-slate-600 rounded"></div>
            <div className="w-2.5 h-2.5 bg-slate-600 rotate-45"></div>
          </div>
        </div>

        {/* Action Panel for Parent under Smartphone */}
        <div className="w-full max-w-xs mt-4 flex gap-2" id="command-quick-actions">
          <button
            onClick={() => onTriggerCommand('alarm')}
            disabled={isLoadingCommand}
            className="flex-1 py-1.5 px-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white rounded text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            BUNYIKAN ALARM
          </button>

          <button
            onClick={() => onTriggerCommand('record_screen')}
            disabled={isLoadingCommand}
            className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <Video className="w-3.5 h-3.5" />
            REKAM LAYAR (UNLIMITED)
          </button>
        </div>
      </div>

      {/* Right: Dynamic Interactive Control Workspace */}
      <div className="lg:col-span-7 space-y-6">

        {/* Real-time Environment Mic & Camera Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Ambient Mic Control card */}
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Radio className={`w-4 h-4 ${isListeningMic ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`} />
                  <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wide">Mikrofon Real-Time</h3>
                </div>
                {isListeningMic && (
                  <span className="flex items-center gap-0.5 text-[8px] bg-red-500/15 border border-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-mono animate-pulse">
                    🔴 AUDIO LIVE
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center justify-center p-3 bg-slate-950 rounded-xl border border-slate-800 mb-4 h-24">
                <canvas ref={canvasRef} width={200} height={40} className="w-full max-w-[180px] h-10" />
                <p className="text-[9px] text-slate-400 mt-2 text-center truncate w-full">
                  {isListeningMic
                    ? 'Mendengarkan ambient target...'
                    : 'Mikrofon siaga.'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={toggleListenMic}
                className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isListeningMic
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/10'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40'
                }`}
              >
                <Mic className={`w-3.5 h-3.5 ${isListeningMic ? 'animate-bounce' : ''}`} />
                {isListeningMic ? 'MATIKAN AUDIO LIVE' : 'DENGARKAN LIVE AUDIO'}
              </button>

              <button
                onClick={() => onTriggerCommand('record_ambient')}
                disabled={isLoadingCommand}
                className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
              >
                <Volume2 className="w-3.5 h-3.5" />
                REKAM AMBIENT (UNLIMITED)
              </button>
            </div>
          </div>

          {/* Camera Real-time Control card */}
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Camera className={`w-4 h-4 ${isListeningCamera ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`} />
                  <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wide">Kamera Real-Time</h3>
                </div>
                {isListeningCamera && (
                  <span className="flex items-center gap-0.5 text-[8px] bg-red-500/15 border border-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-mono animate-pulse">
                    🔴 VIDEO LIVE
                  </span>
                )}
              </div>

              {/* Camera Source Selector (Front / Back) */}
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1 mb-3">
                <button
                  onClick={() => setActiveCameraSource('front')}
                  className={`flex-1 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                    activeCameraSource === 'front'
                      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 font-extrabold'
                      : 'bg-transparent text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}
                  id="btn-cam-front"
                >
                  Kamera Depan
                </button>
                <button
                  onClick={() => setActiveCameraSource('back')}
                  className={`flex-1 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                    activeCameraSource === 'back'
                      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 font-extrabold'
                      : 'bg-transparent text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}
                  id="btn-cam-back"
                >
                  Kamera Belakang
                </button>
              </div>

              <div className="relative bg-slate-950 rounded-xl border border-slate-800 mb-4 h-24 overflow-hidden flex flex-col items-center justify-center">
                {isListeningCamera ? (
                  <>
                    <img 
                      src={activeCameraSource === 'front' ? "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200" : "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&q=80&w=200&h=200"} 
                      alt="Camera Feed" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover filter brightness-75 contrast-125"
                    />
                    <div className="absolute inset-0 border border-blue-500/40 pointer-events-none animate-pulse"></div>
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.5)] animate-bounce"></div>
                    <div className="absolute bottom-1 left-2 text-[8px] font-mono text-blue-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
                      {activeCameraSource === 'front' ? 'FRONT CAM: 1080P (STEALTH)' : 'REAR CAM: 4K (STEALTH)'}
                    </div>
                  </>
                ) : (
                  <div className="text-center p-2">
                    <CameraOff className="w-6 h-6 mx-auto text-slate-600 mb-1" />
                    <p className="text-[9px] text-slate-500">Lensa kamera standby.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={toggleListenCamera}
                className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isListeningCamera
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/10'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                {isListeningCamera ? 'MATIKAN VIDEO LIVE' : `INTIP KAMERA ${activeCameraSource === 'front' ? 'DEPAN' : 'BELAKANG'}`}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onTriggerCommand('capture_camera_photo', { cameraSource: activeCameraSource })}
                  disabled={isLoadingCommand}
                  className="py-1.5 px-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors disabled:opacity-40 truncate"
                  title="Ambil Foto"
                >
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  AMBIL FOTO
                </button>
                <button
                  onClick={() => onTriggerCommand('record_camera_video', { cameraSource: activeCameraSource })}
                  disabled={isLoadingCommand}
                  className="py-1.5 px-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors disabled:opacity-40 truncate"
                  title="Rekam Video Tanpa Batas"
                >
                  <Video className="w-3.5 h-3.5 shrink-0" />
                  REKAM VIDEO (UNLIMITED)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Unified Logs Sections for Ambient, Screen, and Camera */}
        <div className="space-y-6">
          
          {/* Section: Camera Logs */}
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80">
            <h4 className="font-semibold text-xs text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>RIWAYAT REKAMAN KAMERA TARGET</span>
              <span className="text-[10px] font-normal text-slate-500 normal-case">Drive Auto-Synced</span>
            </h4>
            {childCameraRecords.length === 0 ? (
              <p className="text-[10px] text-slate-500 py-6 text-center">Belum ada rekaman foto atau video kamera.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                {childCameraRecords.map(rec => {
                  const isSyncing = isSyncingLogId === rec.id;
                  const isSynced = !!rec.googleDriveFileId;
                  return (
                    <div key={rec.id} className="p-2 bg-slate-950/60 border border-slate-800 rounded-lg flex gap-3 items-center">
                      <div className="relative w-12 h-12 rounded overflow-hidden shrink-0 bg-slate-900 border border-slate-800 flex items-center justify-center">
                        {rec.type === 'photo' ? (
                          <>
                            <img src={rec.mediaUrl} alt="Camera Capture" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            <div className="absolute top-0.5 right-0.5 bg-slate-950/80 p-0.5 rounded">
                              <Image className="w-2.5 h-2.5 text-blue-400" />
                            </div>
                          </>
                        ) : (
                          <>
                            <img src={rec.thumbnail || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200'} alt="Video Capture" referrerPolicy="no-referrer" className="w-full h-full object-cover brightness-75" />
                            <div className="absolute top-0.5 right-0.5 bg-slate-950/80 p-0.5 rounded">
                              <Video className="w-2.5 h-2.5 text-red-400 animate-pulse" />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-slate-200 font-medium truncate uppercase tracking-wider">
                          {rec.type === 'photo' ? 'FOTO SEKITAR' : 'VIDEO SEKITAR'}
                        </p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                          {new Date(rec.timestamp).toLocaleTimeString()} • {rec.type === 'photo' ? 'JPEG Image' : `${typeof rec.duration === 'number' ? `${rec.duration}s` : rec.duration} MP4`}
                        </p>
                      </div>

                      <div className="flex gap-1.5 items-center shrink-0">
                        {/* Cloud Drive sync status */}
                        {isSynced ? (
                          <span 
                            className="p-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20" 
                            title={`Tersinkronisasi di Google Drive\nID File: ${rec.googleDriveFileId}`}
                          >
                            <Cloud className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <button
                            onClick={() => onSyncToDrive && onSyncToDrive('camera', rec.id)}
                            disabled={isSyncing}
                            className="p-1 bg-slate-800 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition-colors disabled:opacity-40"
                            title="Sinkronisasi Manual ke Google Drive"
                          >
                            {isSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <CloudUpload className="w-3.5 h-3.5" />}
                          </button>
                        )}
                        <a href={rec.mediaUrl} target="_blank" rel="noreferrer" download className="p-1 bg-slate-800 text-slate-300 hover:text-white rounded-full hover:bg-slate-700 font-bold">
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Ambient logs list */}
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80">
              <h4 className="font-semibold text-xs text-slate-300 uppercase tracking-wider mb-3">RIWAYAT REKAMAN SUARA</h4>
              {childAmbientLogs.length === 0 ? (
                <p className="text-[10px] text-slate-500 py-6 text-center">Belum ada rekaman suara yang disimpan.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {childAmbientLogs.map(log => {
                    const isPlaying = activeAudioPlaying === log.id;
                    const isSyncing = isSyncingLogId === log.id;
                    const isSynced = !!log.googleDriveFileId;
                    return (
                      <div key={log.id} className="p-2 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] text-slate-200 font-medium truncate">{log.title}</p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                            {new Date(log.timestamp).toLocaleTimeString()} • {typeof log.duration === 'number' ? `${log.duration}s` : log.duration}
                          </p>
                        </div>
                        
                        <div className="flex gap-1 items-center shrink-0">
                          {isSynced ? (
                            <span 
                              className="p-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20" 
                              title={`Tersinkronisasi di Google Drive\nID File: ${log.googleDriveFileId}`}
                            >
                              <Cloud className="w-3 h-3" />
                            </span>
                          ) : (
                            <button
                              onClick={() => onSyncToDrive && onSyncToDrive('ambient', log.id)}
                              disabled={isSyncing}
                              className="p-1 bg-slate-800 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition-colors disabled:opacity-40"
                              title="Sinkronisasi Manual ke Google Drive"
                            >
                              {isSyncing ? <Loader2 className="w-3 h-3 animate-spin text-emerald-400" /> : <CloudUpload className="w-3 h-3" />}
                            </button>
                          )}
                          <button
                            onClick={() => playRecordedAudio(log.id)}
                            className={`p-1 rounded-full ${
                              isPlaying ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {isPlaying ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Screen logs list */}
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80">
              <h4 className="font-semibold text-xs text-slate-300 uppercase tracking-wider mb-3">RIWAYAT REKAMAN LAYAR</h4>
              {childScreenRecords.length === 0 ? (
                <p className="text-[10px] text-slate-500 py-6 text-center">Belum ada rekaman layar yang dibuat.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {childScreenRecords.map(rec => {
                    const isSyncing = isSyncingLogId === rec.id;
                    const isSynced = !!rec.googleDriveFileId;
                    return (
                      <div key={rec.id} className="p-2 bg-slate-950/60 border border-slate-800 rounded-lg flex gap-2 items-center">
                        <img
                          src={rec.thumbnail}
                          alt="screen thumbnail"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded object-cover border border-slate-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-slate-200 font-medium truncate">{rec.title}</p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                            {new Date(rec.timestamp).toLocaleTimeString()} • {typeof rec.duration === 'number' ? `${rec.duration}s` : rec.duration}
                          </p>
                        </div>
                        
                        <div className="flex gap-1 items-center shrink-0">
                          {isSynced ? (
                            <span 
                              className="p-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20" 
                              title={`Tersinkronisasi di Google Drive\nID File: ${rec.googleDriveFileId}`}
                            >
                              <Cloud className="w-3 h-3" />
                            </span>
                          ) : (
                            <button
                              onClick={() => onSyncToDrive && onSyncToDrive('screen', rec.id)}
                              disabled={isSyncing}
                              className="p-1 bg-slate-800 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition-colors disabled:opacity-40"
                              title="Sinkronisasi Manual ke Google Drive"
                            >
                              {isSyncing ? <Loader2 className="w-3 h-3 animate-spin text-emerald-400" /> : <CloudUpload className="w-3 h-3" />}
                            </button>
                          )}
                          <a href={rec.videoUrl} target="_blank" rel="noreferrer" download className="p-1 text-slate-400 hover:text-white shrink-0">
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
