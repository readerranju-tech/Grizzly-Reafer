import React, { useState } from 'react';
import { CallLog, ChildDevice } from '../types';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Play, Pause, Square, Volume2, Search, FileAudio } from 'lucide-react';

interface CallLogsProps {
  child: ChildDevice;
  calls: CallLog[];
}

export default function CallLogs({ child, calls }: CallLogsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCallPlay, setActiveCallPlay] = useState<string | null>(null);
  const [playProgress, setPlayProgress] = useState(0);

  // Filter logs for this specific child
  const childCalls = calls.filter((call) => call.childId === child.id);

  const filteredCalls = childCalls.filter((call) => {
    return (
      call.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.phoneNumber.includes(searchQuery) ||
      call.type.includes(searchQuery.toLowerCase())
    );
  });

  const handlePlayCall = (callId: string) => {
    if (activeCallPlay === callId) {
      setActiveCallPlay(null);
      setPlayProgress(0);
    } else {
      setActiveCallPlay(callId);
      setPlayProgress(0);
      // Simulate play progression
      const interval = setInterval(() => {
        setPlayProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setActiveCallPlay(null);
            return 0;
          }
          return prev + 10;
        });
      }, 400);
    }
  };

  const formatDuration = (sec: number) => {
    if (sec === 0) return '-';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  const formatCallType = (type: 'incoming' | 'outgoing' | 'missed') => {
    switch (type) {
      case 'incoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <PhoneIncoming className="w-2.5 h-2.5" />
            MASUK
          </span>
        );
      case 'outgoing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <PhoneOutgoing className="w-2.5 h-2.5" />
            KELUAR
          </span>
        );
      case 'missed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">
            <PhoneMissed className="w-2.5 h-2.5" />
            TIDAK TERJAWAB
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-4" id="call-logs-container">
      {/* Header & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4" id="calls-section-header">
        <div>
          <span className="text-[10px] text-slate-500 font-mono block">LOG PEREKAMAN PANGGILAN</span>
          <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wide">
            RIWAYAT PANGGILAN TELEPON {child.name}
          </h3>
        </div>

        <div className="relative w-full max-w-xs" id="call-search-wrapper">
          <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Cari kontak, nomor, atau tipe..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Log list / Table */}
      {filteredCalls.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs" id="no-calls-found">
          <Phone className="w-8 h-8 mx-auto mb-2 opacity-30" />
          Tidak ada log panggilan telepon untuk target ini.
        </div>
      ) : (
        <div className="overflow-x-auto" id="calls-table-container">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-500 font-mono uppercase">
                <th className="py-2.5 px-3">Kontak / Nomor</th>
                <th className="py-2.5 px-3">Tipe</th>
                <th className="py-2.5 px-3">Durasi</th>
                <th className="py-2.5 px-3 text-slate-400">Waktu</th>
                <th className="py-2.5 px-3 text-right">Rekaman Suara</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredCalls.map((call) => {
                const isPlaying = activeCallPlay === call.id;

                return (
                  <React.Fragment key={call.id}>
                    <tr className="hover:bg-slate-850/40 transition-colors text-xs text-slate-300">
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-200">{call.contactName}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{call.phoneNumber}</p>
                      </td>
                      <td className="py-3 px-3">{formatCallType(call.type)}</td>
                      <td className="py-3 px-3 font-mono text-[10px]">{formatDuration(call.duration)}</td>
                      <td className="py-3 px-3 text-slate-400 text-[10px] font-mono">
                        {new Date(call.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {call.recordingUrl ? (
                          <button
                            onClick={() => handlePlayCall(call.id)}
                            className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded text-[10px] font-bold tracking-wider uppercase transition-colors ${
                              isPlaying
                                ? 'bg-red-500/25 text-red-400 border border-red-500/20'
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20'
                            }`}
                          >
                            <FileAudio className="w-3.5 h-3.5" />
                            {isPlaying ? 'PAUSE' : 'DENGAR'}
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-600 italic font-mono uppercase">-</span>
                        )}
                      </td>
                    </tr>

                    {/* Collapsible Audio Equalizer simulation block */}
                    {isPlaying && (
                      <tr className="bg-slate-950/40">
                        <td colSpan={5} className="py-3 px-4 border-l-2 border-blue-500">
                          <div className="flex items-center gap-4">
                            <div className="flex gap-0.5 items-end h-4 w-12 shrink-0">
                              {[...Array(6)].map((_, i) => (
                                <div
                                  key={i}
                                  className="bg-blue-400 w-1 rounded-full animate-bounce"
                                  style={{
                                    height: `${Math.floor(Math.random() * 12) + 4}px`,
                                    animationDelay: `${i * 100}ms`,
                                    animationDuration: `${Math.floor(Math.random() * 500) + 400}ms`
                                  }}
                                />
                              ))}
                            </div>

                            <div className="flex-1">
                              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-500 transition-all duration-300 rounded-full"
                                  style={{ width: `${playProgress}%` }}
                                />
                              </div>
                              <span className="text-[9px] text-slate-500 font-mono mt-1 block">
                                Memutar Audio Call Log #{call.id} • {playProgress}% Selesai
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
