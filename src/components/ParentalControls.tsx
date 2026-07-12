import React from 'react';
import { ChildDevice } from '../types';
import { VolumeX, Volume2 } from 'lucide-react';

interface ParentalControlsProps {
  child: ChildDevice;
  onMuteDevice: (mute: boolean) => void;
  isLoading: boolean;
}

export default function ParentalControls({
  child,
  onMuteDevice,
  isLoading
}: ParentalControlsProps) {
  return (
    <div className="max-w-2xl mx-auto w-full" id="parental-controls-tab">
      {/* Primary Device Controls */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6 shadow-xl">
        <div>
          <span className="text-[10px] text-slate-500 font-mono block">KONTROL PERANGKAT UTAMA</span>
          <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wide">
            REMOTE ACTIONS & STATUS
          </h3>
        </div>

        {/* Mute device switch */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-200 font-semibold uppercase">MODE SENYAP PERANGKAT (MUTE)</p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {child.isMuted ? 'Volume senyap diaktifkan' : 'Suara normal aktif'}
            </p>
          </div>

          <button
            onClick={() => onMuteDevice(!child.isMuted)}
            disabled={isLoading}
            className={`py-1.5 px-3 rounded text-[10px] font-bold flex items-center gap-1.5 transition-colors disabled:opacity-45 ${
              child.isMuted
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {child.isMuted ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                NYALAKAN SUARA
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                SENYAPKAN LAYAR
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
