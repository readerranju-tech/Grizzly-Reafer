import React, { useState, useEffect } from 'react';
import { ChildDevice, CallLog, NotificationLog, AmbientAudioLog, ScreenRecordLog, CameraRecordLog, ActivityLog, ScreenMirrorState } from './types';
import DeviceList from './components/DeviceList';
import LiveMirror from './components/LiveMirror';
import PhoneScreen from './components/PhoneScreen';
import GPSMap from './components/GPSMap';
import CallLogs from './components/CallLogs';
import NotificationList from './components/NotificationList';
import ParentalControls from './components/ParentalControls';
import ActivityTimeline from './components/ActivityTimeline';
import MediaRecords from './components/MediaRecords';
import ParentLogin from './components/ParentLogin';
import { Smartphone, MapPin, Phone, Bell, Sliders, LayoutDashboard, AlertCircle, Wifi, Battery, Clock, Radio, Activity, Cloud, FolderOpen } from 'lucide-react';

const redAxeLogo = '/src/assets/images/red_axe_logo_1783798850051.jpg';
const venomLogo = '/src/assets/images/alien_spider_logo_1783799058017.jpg';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem('pancing_logged_in') === 'true';
  });
  const [parentEmail, setParentEmail] = useState(() => {
    return sessionStorage.getItem('pancing_parent_email') || '';
  });

  const [devices, setDevices] = useState<ChildDevice[]>([]);
  const [calls, setCalls] = useState<CallLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [ambientLogs, setAmbientLogs] = useState<AmbientAudioLog[]>([]);
  const [screenRecords, setScreenRecords] = useState<ScreenRecordLog[]>([]);
  const [cameraRecords, setCameraRecords] = useState<CameraRecordLog[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'mirror' | 'gps' | 'calls' | 'notifications' | 'controls' | 'records'>('overview');
  const [mirrorState, setMirrorState] = useState<ScreenMirrorState | null>(null);
  const [driveStatus, setDriveStatus] = useState<{ connected: boolean; email?: string; name?: string; picture?: string }>({ connected: false });
  const [isSyncingLogId, setIsSyncingLogId] = useState<string | null>(null);
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshingGPS, setIsRefreshingGPS] = useState(false);
  const [isLoadingCommand, setIsLoadingCommand] = useState(false);

  const fetchDriveStatus = async () => {
    try {
      const res = await fetch('/api/drive/status');
      const data = await res.json();
      setDriveStatus(data);
    } catch (err) {
      console.error("Error fetching drive status:", err);
    }
  };

  // Fetch initial telemetry logs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resDev, resCalls, resNotif, resAmbient, resScreen, resCamera, resAct] = await Promise.all([
          fetch('/api/devices').then(r => r.json()),
          fetch('/api/calls').then(r => r.json()),
          fetch('/api/notifications').then(r => r.json()),
          fetch('/api/ambient').then(r => r.json()),
          fetch('/api/screen-records').then(r => r.json()),
          fetch('/api/camera-records').then(r => r.json()),
          fetch('/api/activities').then(r => r.json()),
        ]);

        setDevices(resDev);
        setCalls(resCalls);
        setNotifications(resNotif);
        setAmbientLogs(resAmbient);
        setScreenRecords(resScreen);
        setCameraRecords(resCamera);
        setActivities(resAct);

        if (resDev.length > 0 && !selectedChildId) {
          setSelectedChildId(resDev[0].id);
        }

        await fetchDriveStatus();
      } catch (err) {
        console.error("Error fetching initial telemetry:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Polling updates every 3.5 seconds to keep dashboard "real-time" synced
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [resDev, resAct, resCalls, resNotif] = await Promise.all([
          fetch('/api/devices').then(r => r.json()),
          fetch('/api/activities').then(r => r.json()),
          fetch('/api/calls').then(r => r.json()),
          fetch('/api/notifications').then(r => r.json())
        ]);
        setDevices(resDev);
        setActivities(resAct);
        setCalls(resCalls);
        setNotifications(resNotif);
      } catch (err) {
        console.error("Error polling real-time updates:", err);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  // Poll screen mirroring states whenever 'mirror' tab is active or sidebar is minimized for real-time mini-screen
  useEffect(() => {
    if (!selectedChildId) return;

    const fetchMirror = async () => {
      try {
        const res = await fetch(`/api/mirror/${selectedChildId}`);
        const data = await res.json();
        setMirrorState(data);
      } catch (err) {
        console.error("Error fetching mirror state:", err);
      }
    };

    fetchMirror();

    let interval: NodeJS.Timeout;
    if (activeTab === 'mirror' || isSidebarMinimized) {
      interval = setInterval(fetchMirror, 3000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedChildId, activeTab, isSidebarMinimized]);

  // SELECTED CHILD OBJECT
  const selectedChild = devices.find(d => d.id === selectedChildId);

  // API MUTATION WORKFLOWS
  const handleLockDevice = async (lock: boolean) => {
    if (!selectedChildId) return;
    setIsLoadingCommand(true);
    try {
      const endpoint = lock ? `/api/devices/${selectedChildId}/lock` : `/api/devices/${selectedChildId}/unlock`;
      const res = await fetch(endpoint, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setDevices(prev => prev.map(d => d.id === selectedChildId ? { ...d, status: data.device.status } : d));
      }
    } catch (err) {
      console.error("Error locking/unlocking device:", err);
    } finally {
      setIsLoadingCommand(false);
    }
  };

  const handleMuteDevice = async (mute: boolean) => {
    if (!selectedChildId) return;
    setIsLoadingCommand(true);
    try {
      const res = await fetch(`/api/devices/${selectedChildId}/mute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mute })
      });
      const data = await res.json();
      if (data.success) {
        setDevices(prev => prev.map(d => d.id === selectedChildId ? { ...d, isMuted: data.device.isMuted } : d));
      }
    } catch (err) {
      console.error("Error muting device:", err);
    } finally {
      setIsLoadingCommand(false);
    }
  };

  const handleSyncToDrive = async (type: 'ambient' | 'screen' | 'camera', logId: string) => {
    setIsSyncingLogId(logId);
    try {
      const res = await fetch(`/api/drive/sync/${type}/${logId}`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        if (type === 'ambient') {
          setAmbientLogs(prev => prev.map(l => l.id === logId ? { ...l, googleDriveFileId: data.log.googleDriveFileId, googleDriveSyncedAt: data.log.googleDriveSyncedAt } : l));
        } else if (type === 'screen') {
          setScreenRecords(prev => prev.map(l => l.id === logId ? { ...l, googleDriveFileId: data.log.googleDriveFileId, googleDriveSyncedAt: data.log.googleDriveSyncedAt } : l));
        } else if (type === 'camera') {
          setCameraRecords(prev => prev.map(l => l.id === logId ? { ...l, googleDriveFileId: data.log.googleDriveFileId, googleDriveSyncedAt: data.log.googleDriveSyncedAt } : l));
        }
        // Refresh activities
        const resAct = await fetch('/api/activities').then(r => r.json());
        setActivities(resAct);
      } else {
        alert("Gagal sinkronisasi Google Drive: " + (data.error || "Terjadi kesalahan"));
      }
    } catch (err) {
      console.error("Error syncing log to drive:", err);
    } finally {
      setIsSyncingLogId(null);
    }
  };

  const handleTriggerCommand = async (
    command: 'alarm' | 'record_ambient' | 'record_screen' | 'capture_camera_photo' | 'record_camera_video',
    payload?: { cameraSource?: 'front' | 'back' }
  ) => {
    if (!selectedChildId) return;
    setIsLoadingCommand(true);
    try {
      const res = await fetch(`/api/devices/${selectedChildId}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, ...payload })
      });
      const data = await res.json();
      if (data.success) {
        // Refresh logs if recordings were triggered
        const [resAmbient, resScreen, resCamera, resAct] = await Promise.all([
          fetch('/api/ambient').then(r => r.json()),
          fetch('/api/screen-records').then(r => r.json()),
          fetch('/api/camera-records').then(r => r.json()),
          fetch('/api/activities').then(r => r.json()),
        ]);
        setAmbientLogs(resAmbient);
        setScreenRecords(resScreen);
        setCameraRecords(resCamera);
        setActivities(resAct);
      }
    } catch (err) {
      console.error("Error triggering command:", err);
    } finally {
      setIsLoadingCommand(false);
    }
  };

  const handleRefreshGPS = () => {
    setIsRefreshingGPS(true);
    setTimeout(() => {
      setIsRefreshingGPS(false);
    }, 1500);
  };

  const handleLogin = (email: string) => {
    sessionStorage.setItem('pancing_logged_in', 'true');
    sessionStorage.setItem('pancing_parent_email', email);
    setIsLoggedIn(true);
    setParentEmail(email);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('pancing_logged_in');
    sessionStorage.removeItem('pancing_parent_email');
    setIsLoggedIn(false);
    setParentEmail('');
  };

  if (!isLoggedIn) {
    return <ParentLogin onLogin={handleLogin} />;
  }

  // MAIN COUNTERS FOR HEADBOARD HUD
  const onlineCount = devices.filter(d => d.isOnline).length;
  const alertCount = devices.filter(d => d.battery < 20).length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#020617] text-slate-300 font-sans" id="loading-page">
        <img 
          src={redAxeLogo} 
          alt="Kampak Merah Logo" 
          className="w-16 h-16 rounded-2xl object-cover animate-pulse mb-3"
          referrerPolicy="no-referrer"
        />
        <p className="text-sm font-semibold tracking-wide text-red-500 uppercase">MEMULAI DASHBOARD PANTAU PANCING...</p>
        <p className="text-xs text-slate-500 mt-1 font-mono">Mengoneksikan ke 20 agen seluler real-time</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#020617] text-slate-100 font-sans" id="parental-shield-app">
      {/* Upper Unified Tactical HUD Board */}
      <header className="bg-[#020617]/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="hud-top-bar">
        <div className="flex items-center gap-3">
          <div className="p-0.5 bg-red-600/10 rounded-xl border border-red-500/20 shadow-inner">
            <img 
              src={redAxeLogo} 
              alt="Kampak Merah Logo" 
              className="w-8 h-8 rounded-lg object-cover animate-pulse"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-semibold text-lg tracking-tight text-slate-100 flex items-center gap-2">
              Pantau Pancing <img src={venomLogo} alt="Venom" className="rounded object-cover inline shadow border border-red-500/20" style={{ width: '52px', height: '52px' }} referrerPolicy="no-referrer" />
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">DASHBOARD PEMANTAUAN REAL-TIME TERPADU</span>
              <span className="text-slate-800 text-xs font-mono hidden sm:inline">•</span>
              <span className="text-[9px] text-red-400 font-mono font-medium bg-red-500/5 px-1.5 py-0.5 rounded border border-red-500/10">SPY: {parentEmail}</span>
              <span className="text-slate-800 text-xs font-mono">•</span>
              <button 
                onClick={handleLogout}
                className="text-[9px] text-red-400 hover:text-red-300 font-extrabold font-mono uppercase tracking-wider underline cursor-pointer"
              >
                LOGOUT
              </button>
            </div>
          </div>
        </div>

        {/* Global Stats Counter Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full md:w-auto" id="global-telemetry-hud">
          <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl flex flex-col min-w-[110px] shadow-sm">
            <span className="text-slate-500 text-[9px] font-bold uppercase tracking-wider font-mono">TOTAL USER</span>
            <span className="text-sm font-semibold text-slate-200 font-mono mt-1">20 USER PANTAU</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl flex flex-col min-w-[110px] shadow-sm">
            <span className="text-slate-500 text-[9px] font-bold uppercase tracking-wider font-mono">LIVE CONNECTED</span>
            <span className="text-sm font-semibold text-red-500 font-mono flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              {onlineCount} ONLINE
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl flex flex-col min-w-[110px] shadow-sm">
            <span className="text-slate-500 text-[9px] font-bold uppercase tracking-wider font-mono">ALERTS & WARNINGS</span>
            <span className={`text-sm font-semibold font-mono mt-1 ${alertCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-300'}`}>
              {alertCount} PERINGATAN
            </span>
          </div>
        </div>
      </header>

      {/* Primary Dashboard Work Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden" id="workspace-layout">
        {/* Child Profiles Switcher Sidebar */}
        <DeviceList
          devices={devices}
          selectedChildId={selectedChildId}
          onSelectChild={(id) => setSelectedChildId(id)}
          onDeviceAdded={(newDev) => {
            setDevices(prev => [newDev, ...prev]);
            setSelectedChildId(newDev.id);
          }}
          isMinimized={isSidebarMinimized}
          onToggleMinimize={() => setIsSidebarMinimized(!isSidebarMinimized)}
          onDeviceDeleted={(deletedId) => {
            setDevices(prev => {
              const remaining = prev.filter(d => d.id !== deletedId);
              if (selectedChildId === deletedId) {
                if (remaining.length > 0) {
                  setSelectedChildId(remaining[0].id);
                } else {
                  setSelectedChildId('');
                }
              }
              return remaining;
            });
          }}
        />

        {/* Real-time Target Screen Activity Sidebar when DeviceList is Minimized */}
        {isSidebarMinimized && selectedChild && (
          <div className="hidden md:flex flex-col w-60 border-r border-slate-800 bg-slate-950 p-4 items-center shrink-0" id="minimized-mirror-panel">
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-3 flex items-center justify-between w-full font-mono border-b border-slate-800 pb-1.5">
              <span>AKTIVITAS LAYAR</span>
              <span className="text-emerald-400 font-mono text-[9px] animate-pulse">LIVE</span>
            </div>
            
            {/* Phone Frame inside */}
            <div className="relative bg-slate-900 rounded-[30px] border-[4px] border-slate-700 w-44 h-[300px] shadow-lg overflow-hidden flex flex-col shrink-0" id="mini-phone-frame">
              {/* Camera notch */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-16 h-3 bg-slate-700 rounded-full z-20 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-900"></span>
              </div>

              {/* Screen Content */}
              <div className="flex-1 pt-4 overflow-hidden">
                <PhoneScreen child={selectedChild} mirrorState={mirrorState} />
              </div>
            </div>
            
            <p className="text-[8px] text-slate-500 mt-2 font-mono text-center">
              Layar Target: <span className="text-emerald-400">{selectedChild.isOnline ? 'AKTIF' : 'STANDBY'}</span>
            </p>
          </div>
        )}

        {/* Selected Child Detail Monitoring Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#020617] relative" id="monitoring-command-hub">
          {/* Stylized Venom Background with anonymous0508 Text */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex flex-col items-center justify-center select-none opacity-[0.04] z-0">
            <img 
              src={venomLogo} 
              alt="Venom Watermark" 
              className="w-96 h-96 object-cover rounded-full filter grayscale"
              referrerPolicy="no-referrer"
            />
            <div className="text-red-500 font-mono text-3xl tracking-[0.25em] font-extrabold uppercase mt-6 select-none">
              anonymous0508
            </div>
          </div>

          <div className="relative z-10 space-y-6">
            {selectedChild ? (
              <>
              {/* Selected Child Top Ribbon */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm" id="child-hud-ribbon">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedChild.avatar}
                    alt={selectedChild.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border-2 border-red-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-sm text-slate-100">{selectedChild.name}</h2>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        selectedChild.isOnline ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {selectedChild.isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">
                      IMEI: {selectedChild.imei} • OS: {selectedChild.osVersion}
                    </p>
                  </div>
                </div>

                {/* Quick Info Grid overlay */}
                <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Battery className={`w-4 h-4 ${selectedChild.battery < 20 ? 'text-red-400 animate-bounce' : 'text-slate-400'}`} />
                    <span>Baterai: <span className={selectedChild.battery < 20 ? 'text-red-400 font-bold' : 'text-slate-100'}>{selectedChild.battery}%</span></span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-4 h-4 text-slate-400" />
                    <span>Sinyal: <span className="text-slate-100 capitalize">{selectedChild.signalStrength}</span></span>
                  </div>
                </div>
              </div>

              {/* Central Nav Menu Tabs */}
              <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-0.5" id="central-hub-tabs">
                {[
                  { id: 'overview', label: 'Ringkasan Aktivitas', icon: <LayoutDashboard className="w-4 h-4" /> },
                  { id: 'mirror', label: 'Cermin Layar & Audio', icon: <Smartphone className="w-4 h-4" /> },
                  { id: 'records', label: 'Hasil Rekaman', icon: <FolderOpen className="w-4 h-4" /> },
                  { id: 'gps', label: 'Pelacak GPS & Peta', icon: <MapPin className="w-4 h-4" /> },
                  { id: 'calls', label: 'Riwayat Telepon', icon: <Phone className="w-4 h-4" /> },
                  { id: 'notifications', label: 'Log Notifikasi App', icon: <Bell className="w-4 h-4" /> },
                  { id: 'controls', label: 'Kontrol Perangkat', icon: <Sliders className="w-4 h-4" /> },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 py-2 px-4 rounded-t-lg text-xs font-bold transition-all border-b-2 ${
                      activeTab === tab.id
                        ? 'bg-slate-900 border-red-500 text-red-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Dynamic Tab Panel Content */}
              <div className="mt-4" id="active-tab-panel">
                {activeTab === 'overview' && (
                  <div className="max-w-4xl mx-auto w-full">
                    <ActivityTimeline
                      child={selectedChild}
                      activities={activities}
                    />
                  </div>
                )}

                {activeTab === 'mirror' && (
                  <LiveMirror
                    child={selectedChild}
                    mirrorState={mirrorState}
                    ambientLogs={ambientLogs}
                    screenRecords={screenRecords}
                    cameraRecords={cameraRecords}
                    onTriggerCommand={handleTriggerCommand}
                    isLoadingCommand={isLoadingCommand}
                    onSyncToDrive={handleSyncToDrive}
                    isSyncingLogId={isSyncingLogId}
                    driveConnected={driveStatus.connected}
                    driveEmail={driveStatus.email}
                  />
                )}

                {activeTab === 'records' && (
                  <MediaRecords
                    devices={devices}
                    selectedChildId={selectedChildId}
                    ambientLogs={ambientLogs}
                    screenRecords={screenRecords}
                    cameraRecords={cameraRecords}
                    onSyncToDrive={handleSyncToDrive}
                    isSyncingLogId={isSyncingLogId}
                    driveConnected={driveStatus.connected}
                  />
                )}

                {activeTab === 'gps' && (
                  <GPSMap
                    child={selectedChild}
                    onRefreshGPS={handleRefreshGPS}
                    isRefreshing={isRefreshingGPS}
                  />
                )}

                {activeTab === 'calls' && (
                  <CallLogs
                    child={selectedChild}
                    calls={calls}
                  />
                )}

                {activeTab === 'notifications' && (
                  <NotificationList
                    child={selectedChild}
                    notifications={notifications}
                  />
                )}

                {activeTab === 'controls' && (
                  <ParentalControls
                    child={selectedChild}
                    onMuteDevice={handleMuteDevice}
                    isLoading={isLoadingCommand}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl" id="no-child-selected">
              <img 
                src={redAxeLogo} 
                alt="Kampak Merah Logo" 
                className="w-12 h-12 mx-auto rounded-xl object-cover opacity-30 animate-pulse mb-3"
                referrerPolicy="no-referrer"
              />
              Pilih perangkat target di sidebar untuk memulai pemantauan real-time.
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
