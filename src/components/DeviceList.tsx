import React, { useState } from 'react';
import { ChildDevice } from '../types';
import { Search, ShieldAlert, Battery, Wifi, Filter, User, Plus, X, Smartphone, Lock, Info, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

const redAxeLogo = '/src/assets/images/red_axe_logo_1783798850051.jpg';

interface DeviceListProps {
  devices: ChildDevice[];
  selectedChildId: string;
  onSelectChild: (id: string) => void;
  onDeviceAdded?: (dev: ChildDevice) => void;
  isMinimized: boolean;
  onToggleMinimize: () => void;
  onDeviceDeleted: (id: string) => void;
}

export default function DeviceList({ 
  devices, 
  selectedChildId, 
  onSelectChild, 
  onDeviceAdded,
  isMinimized,
  onToggleMinimize,
  onDeviceDeleted
}: DeviceListProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'online' | 'offline' | 'alert'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Registration modal states
  const [isOpenRegister, setIsOpenRegister] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImei, setNewImei] = useState('');
  const [newModel, setNewModel] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegisterSubmit = async () => {
    if (!newName) {
      setErrorMessage('Nama target wajib diisi.');
      return;
    }
    if (newImei.length !== 15) {
      setErrorMessage('Nomor IMEI harus tepat 15 digit angka.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          imei: newImei,
          model: newModel || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mendaftarkan perangkat.');
      }

      if (data.success && data.device) {
        if (onDeviceAdded) {
          onDeviceAdded(data.device);
        }
        // Reset form & close
        setNewName('');
        setNewImei('');
        setNewModel('');
        setIsOpenRegister(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDevice = async (id: string) => {
    try {
      const res = await fetch(`/api/devices/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        if (onDeviceDeleted) {
          onDeviceDeleted(id);
        }
        setDeletingId(null);
      } else {
        alert("Gagal menghapus target: " + (data.error || "Terjadi kesalahan"));
      }
    } catch (err) {
      console.error("Error deleting device:", err);
      alert("Terjadi kesalahan sistem saat menghapus target.");
    }
  };

  const filteredDevices = devices.filter((dev) => {
    const matchesSearch =
      dev.name.toLowerCase().includes(search.toLowerCase()) ||
      dev.imei.includes(search) ||
      dev.model.toLowerCase().includes(search.toLowerCase());

    const isAlert = dev.battery < 20;

    if (filter === 'online') return matchesSearch && dev.isOnline;
    if (filter === 'offline') return matchesSearch && !dev.isOnline;
    if (filter === 'alert') return matchesSearch && isAlert;
    return matchesSearch;
  });

  if (isMinimized) {
    return (
      <div className="flex flex-col h-full bg-[#020617] border-r border-slate-800 text-slate-200 w-16 md:w-20 flex-shrink-0 items-center py-4" id="device-list-container">
        {/* Toggle Expand Button */}
        <button
          onClick={onToggleMinimize}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer mb-6"
          title="Tampilkan Sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Small Logo */}
        <img 
          src={redAxeLogo} 
          alt="Kampak Merah Logo" 
          className="w-8 h-10 object-cover rounded-md mb-6 animate-pulse select-none"
          referrerPolicy="no-referrer"
        />

        {/* Column of Avatars */}
        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-3 px-2">
          {filteredDevices.map((dev) => {
            const isSelected = dev.id === selectedChildId;
            return (
              <div key={dev.id} className="relative group select-none">
                <button
                  onClick={() => onSelectChild(dev.id)}
                  className={`w-10 h-10 rounded-full relative overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 ${
                    isSelected ? 'border-red-500 shadow-md shadow-red-500/20' : 'border-slate-800 hover:border-slate-700'
                  }`}
                  title={dev.name}
                >
                  <img
                    src={dev.avatar}
                    alt={dev.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
                {/* Active indicator */}
                <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-[#020617] ${
                  dev.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                }`} />

                {/* Hover Tooltip showing name */}
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 bg-slate-900 border border-slate-800 text-slate-200 text-[10px] font-bold py-1 px-2 rounded shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                  {dev.name} ({dev.isOnline ? 'Online' : 'Offline'})
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#020617] border-r border-slate-800 text-slate-200 w-80 md:w-96 flex-shrink-0" id="device-list-container">
      {/* Search and Filters Header */}
      <div className="p-4 border-b border-slate-800" id="search-filter-section">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <img 
              src={redAxeLogo} 
              alt="Kampak Merah Logo" 
              className="rounded-md object-cover animate-pulse"
              style={{ width: '71px', height: '84px' }}
              referrerPolicy="no-referrer"
            />
            <h2 className="font-bold text-slate-100 tracking-tight text-sm">USER PANTAU ({devices.length})</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full font-mono border border-red-500/20">
              {devices.filter(d => d.isOnline).length} Active
            </span>
            <button
              onClick={onToggleMinimize}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="Sembunyikan Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BUTTON TO REGISTER NEW DEVICE */}
        <button
          onClick={() => setIsOpenRegister(true)}
          className="w-full mb-3 py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-red-500/10 hover:shadow-red-500/25 active:scale-[0.98]"
          id="btn-register-device"
        >
          <Plus className="w-4 h-4" />
          DAFTAR USER PANTAU BARU (IMEI)
        </button>

        <div className="relative mb-3" id="search-input-wrapper">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, model, atau IMEI..."
            className="w-full pl-9 pr-4 py-2 bg-[#020617] border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="device-search-input"
          />
        </div>

        <div className="flex gap-1" id="filter-tabs">
          {(['all', 'online', 'offline', 'alert'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex-1 py-1 rounded text-[10px] font-medium uppercase tracking-wider transition-colors ${
                filter === type
                  ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                  : 'bg-slate-950/40 text-slate-400 border border-transparent hover:text-slate-200'
              }`}
              id={`filter-${type}`}
            >
              {type === 'all' && 'Semua'}
              {type === 'online' && 'Online'}
              {type === 'offline' && 'Offline'}
              {type === 'alert' && 'Alert'}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Device Cards */}
      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 md:grid-cols-2 gap-2.5 bg-slate-950/30 content-start" id="device-scroll-area">
        {filteredDevices.length === 0 ? (
          <div className="col-span-2 p-8 text-center text-slate-500 text-xs" id="no-devices-found">
            <User className="w-8 h-8 mx-auto mb-2 opacity-35" />
            Tidak ada perangkat ditemukan.
          </div>
        ) : (
          filteredDevices.map((dev) => {
            const isSelected = dev.id === selectedChildId;
            const hasAlert = dev.battery < 20;

            return (
              <div
                key={dev.id}
                onClick={() => onSelectChild(dev.id)}
                className={`p-3.5 rounded-2xl cursor-pointer border transition-all flex flex-col items-center justify-center text-center gap-2 aspect-square relative select-none ${
                  isSelected
                    ? 'bg-slate-800/80 border-red-500 shadow-lg shadow-red-500/10 ring-1 ring-red-500/20 scale-[1.02]'
                    : 'bg-slate-900 border-slate-800/70 hover:bg-slate-800/40 hover:border-slate-700 hover:scale-[1.01]'
                }`}
                id={`child-card-${dev.id}`}
              >
                {/* Delete button in top-left */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingId(dev.id);
                  }}
                  className="absolute top-2 left-2 p-1 rounded-md bg-slate-950/80 hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors z-10"
                  title="Hapus Target"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {/* Inline confirmation overlay inside the card */}
                {deletingId === dev.id ? (
                  <div 
                    className="absolute inset-0 bg-slate-950/95 rounded-2xl flex flex-col items-center justify-center p-2 text-center z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider">Hapus Target?</p>
                    <p className="text-[8px] text-slate-400 mt-0.5 mb-2 leading-tight">Seluruh data riwayat target ini akan dihapus.</p>
                    <div className="flex gap-1.5">
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await handleDeleteDevice(dev.id);
                        }}
                        className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[9px] rounded uppercase"
                      >
                        Ya
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(null);
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[9px] rounded uppercase"
                      >
                        Tidak
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Status Dot / Alert indicator in corners */}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                  {dev.isOnline && hasAlert && (
                    <span className="flex h-1.5 w-1.5">
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500 animate-pulse"></span>
                    </span>
                  )}
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      dev.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}
                  ></span>
                </div>

                {/* Avatar */}
                <div className="relative">
                  <img
                    src={dev.avatar}
                    alt={dev.name}
                    referrerPolicy="no-referrer"
                    className={`w-10 h-10 rounded-full object-cover border-2 ${
                      isSelected ? 'border-red-400' : 'border-slate-800'
                    }`}
                    id={`child-avatar-${dev.id}`}
                  />
                </div>

                {/* Name & Status Text */}
                <div className="min-w-0 w-full mt-1">
                  <h3 className="font-semibold text-xs text-slate-100 truncate px-1" title={dev.name}>
                    {dev.name}
                  </h3>
                  <p className={`text-[8px] uppercase tracking-wider font-mono mt-0.5 ${
                    dev.isOnline ? 'text-emerald-400' : 'text-slate-500'
                  }`}>
                    {dev.isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* REGISTRATION MODAL */}
      {isOpenRegister && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn" id="register-device-modal">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative" id="register-modal-content">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2 text-red-400">
                <img 
                  src={redAxeLogo} 
                  alt="Kampak Merah Logo" 
                  className="w-4 h-4 rounded-md object-cover animate-pulse"
                  referrerPolicy="no-referrer"
                />
                <span className="text-xs font-bold uppercase tracking-wider">Pendaftaran User Pantau Baru</span>
              </div>
              <button
                onClick={() => {
                  setIsOpenRegister(false);
                  setErrorMessage('');
                  setNewName('');
                  setNewImei('');
                  setNewModel('');
                }}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Content */}
            <div className="p-5 space-y-4">
              {/* PRIVACY MANDATE BANNER */}
              <div className="p-3.5 bg-red-950/50 border border-red-500/30 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-red-400">
                  <Lock className="w-4 h-4 shrink-0 text-red-500" />
                  <h4 className="text-[10px] font-bold uppercase tracking-wider">Metode Pemantauan Tanpa Aplikasi (No-App Install)</h4>
                </div>
                <div className="space-y-1.5 text-[9px] text-slate-300 leading-relaxed">
                  <p>
                    🛡️ <strong className="text-red-400">PENTING:</strong> HP User Pantau <strong>TIDAK perlu diinstal aplikasi apapun</strong>. Cukup masukkan nomor IMEI perangkat pada dashboard ini.
                  </p>
                  <p>
                    👤 <strong className="text-red-400">AKSES EKSKLUSIF PARENT:</strong> Pendaftaran ini hanya dapat dilakukan melalui Dashboard Orang Tua ini saja demi keamanan maksimal.
                  </p>
                  <p>
                    🚫 <strong>TANPA DATA PRIBADI USER:</strong> Sistem tidak meminta email user, password, ataupun nomor telepon. Pemantauan bekerja murni berbasis integrasi jaringan IMEI secara silent.
                  </p>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-400 text-[10px] rounded-lg font-medium flex gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-3">
                {/* Nama Anak */}
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 uppercase tracking-wide font-semibold">Nama Panggilan User Pantau <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="Contoh: Aris, Budi, Sinta"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>

                {/* Model HP */}
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 uppercase tracking-wide font-semibold">Model / Merk Handphone</label>
                  <input
                    type="text"
                    placeholder="Contoh: Samsung S24, Oppo Reno 11, Xiaomi Redmi"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500"
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                  />
                </div>

                {/* IMEI */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-slate-400 block uppercase tracking-wide font-semibold">Nomor IMEI Perangkat <span className="text-red-500">*</span></label>
                    <span className={`text-[9px] font-mono ${newImei.length === 15 ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                      {newImei.length}/15 Digit
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="Masukkan 15 digit nomor IMEI"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 font-mono"
                    value={newImei}
                    onChange={(e) => {
                      // only numbers
                      const val = e.target.value.replace(/\D/g, '');
                      setNewImei(val);
                    }}
                    required
                  />
                  <p className="text-[8px] text-slate-500 mt-1 leading-normal">
                    Cara cek IMEI di HP User Pantau: Hubungi/dial <strong>*#06#</strong> pada menu telepon HP User Pantau, atau cek di Pengaturan &gt; Tentang Ponsel.
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpenRegister(false);
                    setErrorMessage('');
                    setNewName('');
                    setNewImei('');
                    setNewModel('');
                  }}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors"
                >
                  BATAL
                </button>
                <button
                  type="button"
                  onClick={handleRegisterSubmit}
                  disabled={isSubmitting || !newName || newImei.length !== 15}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-red-500/15"
                >
                  {isSubmitting ? 'MENYIMPAN...' : 'DAFTAR SEKARANG'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
