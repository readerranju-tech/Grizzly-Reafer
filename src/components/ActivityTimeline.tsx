import React from 'react';
import { ActivityLog, ChildDevice } from '../types';
import { Clock, Phone, Bell, MapPin, Smartphone, Volume2, AlertTriangle } from 'lucide-react';

interface ActivityTimelineProps {
  child: ChildDevice;
  activities: ActivityLog[];
}

export default function ActivityTimeline({ child, activities }: ActivityTimelineProps) {
  // Filter activities for this selected child
  const childActivities = activities.filter(act => act.childId === child.id);

  const getActivityIcon = (type: string, isAlert?: boolean) => {
    if (isAlert) return <AlertTriangle className="w-4 h-4 text-red-400" />;
    switch (type) {
      case 'call':
        return <Phone className="w-4 h-4 text-blue-400" />;
      case 'notification':
        return <Bell className="w-4 h-4 text-emerald-400" />;
      case 'location':
        return <MapPin className="w-4 h-4 text-amber-400" />;
      case 'screen':
        return <Smartphone className="w-4 h-4 text-purple-400" />;
      case 'ambient':
        return <Volume2 className="w-4 h-4 text-pink-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4" id="activities-timeline">
      <div className="mb-4">
        <span className="text-[10px] text-slate-500 font-mono block">LINI MASA AKTIVITAS HARIAN</span>
        <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wide">
          LOG AKTIVITAS TERPADU {child.name}
        </h3>
      </div>

      {childActivities.length === 0 ? (
        <p className="text-slate-500 text-center py-8 text-xs">Belum ada log aktivitas tercatat hari ini.</p>
      ) : (
        <div className="relative border-l border-slate-800 pl-4 space-y-5 ml-2 mt-2" id="timeline-scroll-box">
          {childActivities.map((act) => (
            <div key={act.id} className="relative group" id={`timeline-item-${act.id}`}>
              {/* Dot icon indicator */}
              <span className="absolute -left-[24px] top-0.5 bg-slate-950 border border-slate-800 rounded-full p-1 group-hover:scale-110 transition-transform">
                {getActivityIcon(act.type, act.isAlert)}
              </span>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-xs font-semibold ${act.isAlert ? 'text-red-400' : 'text-slate-200'}`}>
                    {act.title}
                  </h4>
                  <span className="text-[9px] font-mono text-slate-500">
                    {new Date(act.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  {act.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
