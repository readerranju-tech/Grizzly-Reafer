import React from 'react';
import { ChildDevice, ScreenMirrorState } from '../types';
import { Smartphone, ShieldAlert } from 'lucide-react';

interface PhoneScreenProps {
  child: ChildDevice;
  mirrorState: ScreenMirrorState | null;
}

export default function PhoneScreen({ child, mirrorState }: PhoneScreenProps) {
  if (!child.isOnline) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 text-slate-500 p-6 text-center" id="offline-screen">
        <Smartphone className="w-10 h-10 mb-3 text-slate-700 animate-pulse" />
        <h4 className="font-semibold text-[10px] text-slate-400">LAYAR MATI / STANDBY</h4>
        <p className="text-[8px] mt-1 text-slate-500">Sistem tetap dapat mengakses dan mengirim seluruh perintah walaupun layar target dalam keadaan padam.</p>
      </div>
    );
  }

  const appName = mirrorState?.currentApp || 'WhatsApp';

  if (appName === 'WhatsApp') {
    return (
      <div className="flex flex-col h-full bg-[#0b141a] text-slate-200" id="whatsapp-mirror">
        <div className="bg-[#075e54] p-2 text-white flex items-center justify-between text-[10px] font-semibold">
          <span className="truncate">WhatsApp - Rian (Teman)</span>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0 ml-1"></div>
        </div>
        <div className="flex-1 p-2 space-y-2 overflow-y-auto text-[9px]">
          <div className="bg-slate-800 text-slate-300 rounded p-1.5 max-w-[85%]">
            Rian: Mabar ML ga bro tar malem?
          </div>
          <div className="bg-[#056162] text-white rounded p-1.5 max-w-[85%] self-end ml-auto">
            (Sedang mengetik balasan...)
          </div>
        </div>
        <div className="p-1.5 bg-[#1e2428] border-t border-slate-800 flex gap-1">
          <div className="flex-1 bg-[#2a2f32] rounded-full px-2 py-0.5 text-[8px] text-slate-400">
            Ketik pesan...
          </div>
        </div>
      </div>
    );
  }

  if (appName === 'TikTok') {
    return (
      <div className="flex flex-col h-full bg-black text-white relative overflow-hidden" id="tiktok-mirror">
        <div className="absolute top-2 left-0 right-0 flex justify-center gap-3 text-[9px] font-bold z-10">
          <span className="opacity-60">Following</span>
          <span className="border-b-2 border-white pb-0.5">For You</span>
        </div>
        <div className="flex-1 flex flex-col justify-end p-2 bg-gradient-to-t from-black/85 via-transparent to-transparent">
          <div className="flex justify-between items-end">
            <div className="space-y-0.5 text-[8px] min-w-0 flex-1">
              <p className="font-bold truncate">@reels_viral</p>
              <p className="opacity-85 truncate">Trend tarian viral ekstrim terbaru! #fyp #foryou</p>
              <p className="font-mono text-[7px] opacity-60 truncate">🎵 suara asli - viralreels</p>
            </div>
            <div className="flex flex-col gap-2 items-center text-[10px] shrink-0 mb-2 ml-1">
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center font-bold">❤️</div>
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center font-bold">💬</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (appName === 'Free Fire' || appName === 'Mobile Legends') {
    return (
      <div className="flex flex-col h-full bg-slate-950 text-white justify-center items-center relative overflow-hidden" id="gaming-mirror">
        <div className="rotate-90 origin-center w-full h-full absolute inset-0 flex flex-col justify-center items-center bg-slate-900 p-2">
          <div className="flex justify-between w-full text-[7px] font-mono border-b border-white/10 pb-0.5 mb-1">
            <span className="text-red-400">Match Time: 12:45</span>
            <span className="text-emerald-400">PING: 24ms</span>
          </div>
          <div className="text-center">
            <h5 className="text-[8px] font-bold tracking-widest text-yellow-500 uppercase">{appName}</h5>
            <p className="text-[6px] text-slate-400 uppercase">Battleground Active</p>
          </div>
        </div>
      </div>
    );
  }

  if (appName === 'Chrome') {
    return (
      <div className="flex flex-col h-full bg-slate-100 text-slate-800" id="chrome-mirror">
        <div className="bg-slate-200 p-1.5 border-b border-slate-300 flex items-center gap-1">
          <div className="flex-1 bg-white border border-slate-300 px-1.5 py-0.5 rounded text-[8px] truncate font-mono text-red-500">
            🔒 judi-online-gacor.com
          </div>
        </div>
        <div className="flex-1 p-2 flex flex-col items-center justify-center text-center">
          <ShieldAlert className="w-8 h-8 text-red-600 mb-1" />
          <h5 className="font-bold text-[8px] text-red-700 uppercase leading-tight">AKSES BLOKIR</h5>
          <p className="text-[7px] text-slate-500 mt-0.5 leading-normal max-w-[90%] mx-auto">
            Kategori "Judi/Dewasa" diblokir otomatis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-3 justify-between" id="homescreen-mirror">
      <div className="flex justify-between items-center text-[8px] font-mono text-slate-400">
        <span>{new Date().toLocaleTimeString()}</span>
        <span>4G LTE</span>
      </div>
      <div className="text-center my-auto space-y-1">
        <Smartphone className="w-8 h-8 mx-auto text-emerald-400 animate-pulse" />
        <h5 className="font-semibold text-[10px] truncate">{child.name}</h5>
        <p className="text-[8px] text-slate-400">Aktif di {appName}</p>
      </div>
      <div className="grid grid-cols-4 gap-1 pb-1">
        {['WA', 'YouTube', 'TikTok', 'Games'].map((app, idx) => (
          <div key={idx} className="flex flex-col items-center gap-0.5">
            <div className="w-6 h-6 bg-slate-800 rounded flex items-center justify-center text-[8px] font-bold">
              {app[0]}
            </div>
            <span className="text-[7px] opacity-75 truncate max-w-full">{app}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
