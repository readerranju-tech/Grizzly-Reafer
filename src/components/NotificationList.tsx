import React, { useState } from 'react';
import { NotificationLog, ChildDevice } from '../types';
import { Search, Bell, BellOff, MessageSquare, AlertTriangle, ShieldAlert } from 'lucide-react';

interface NotificationListProps {
  child: ChildDevice;
  notifications: NotificationLog[];
}

export default function NotificationList({ child, notifications }: NotificationListProps) {
  const [search, setSearch] = useState('');
  const [appFilter, setAppFilter] = useState<'all' | 'suspicious' | 'whatsapp' | 'social'>('all');

  // Filter logs for this child
  const childNotifs = notifications.filter(notif => notif.childId === child.id);

  const filteredNotifs = childNotifs.filter(notif => {
    const matchesSearch =
      notif.appName.toLowerCase().includes(search.toLowerCase()) ||
      notif.title.toLowerCase().includes(search.toLowerCase()) ||
      notif.body.toLowerCase().includes(search.toLowerCase());

    if (appFilter === 'suspicious') return matchesSearch && notif.isAlert;
    if (appFilter === 'whatsapp') return matchesSearch && notif.appName === 'WhatsApp';
    if (appFilter === 'social') {
      return (
        matchesSearch &&
        (notif.appName === 'Instagram' || notif.appName === 'TikTok' || notif.appName === 'X (Twitter)')
      );
    }
    return matchesSearch;
  });

  const getAppIconBg = (appName: string) => {
    switch (appName.toLowerCase()) {
      case 'whatsapp':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
      case 'instagram':
        return 'bg-pink-500/15 text-pink-400 border-pink-500/20';
      case 'tiktok':
        return 'bg-black text-white border-slate-800';
      case 'chrome':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/20';
      case 'youtube':
      case 'youtube kids':
        return 'bg-red-500/15 text-red-400 border-red-500/20';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-4" id="notifications-list-wrapper">
      {/* Search & Filter Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4" id="notifications-hub-header">
        <div>
          <span className="text-[10px] text-slate-500 font-mono block">MONITORING NOTIFIKASI AKTIF</span>
          <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wide">
            Daftar Notifikasi Aplikasi {child.name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick filters */}
          <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800" id="notif-filters">
            {(['all', 'suspicious', 'whatsapp', 'social'] as const).map(f => (
              <button
                key={f}
                onClick={() => setAppFilter(f)}
                className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-colors ${
                  appFilter === f
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                    : 'bg-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {f === 'all' && 'Semua'}
                {f === 'suspicious' && 'Mencurigakan ⚠️'}
                {f === 'whatsapp' && 'WhatsApp'}
                {f === 'social' && 'Medsos'}
              </button>
            ))}
          </div>

          <div className="relative w-full max-w-xs" id="notif-search-box">
            <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Cari konten notif atau nama pengirim..."
              className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Notifications feed */}
      {filteredNotifs.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs" id="no-notifs">
          <BellOff className="w-8 h-8 mx-auto mb-2 opacity-30" />
          Tidak ada notifikasi aplikasi yang direkam.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1" id="notifications-feed-list">
          {filteredNotifs.map(notif => (
            <div
              key={notif.id}
              className={`p-3 rounded-xl border transition-all ${
                notif.isAlert
                  ? 'bg-red-950/20 border-red-500/40 shadow-lg shadow-red-500/5'
                  : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
              }`}
              id={`notif-card-${notif.id}`}
            >
              <div className="flex items-start gap-3">
                {/* App Badge Indicator */}
                <span className={`px-2 py-1 rounded-md text-[9px] font-mono border font-bold shrink-0 uppercase tracking-wider ${getAppIconBg(notif.appName)}`}>
                  {notif.appName}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-semibold text-xs text-slate-100 truncate">
                      {notif.title}
                    </p>
                    <span className="text-[9px] font-mono text-slate-500 shrink-0">
                      {new Date(notif.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    {notif.body}
                  </p>

                  {/* Flag Alerts if malicious */}
                  {notif.isAlert && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-[8px] font-mono font-bold uppercase rounded-md animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      Terdeteksi kata sensitif / melanggar batas keamanan
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
