export type SignalStrength = 'excellent' | 'good' | 'fair' | 'poor';

export interface GPSLocation {
  lat: number;
  lng: number;
  address: string;
  speed: number; // in km/h
  accuracy: number; // in meters
}

export interface AppUsage {
  appName: string;
  packageName: string;
  durationMinutes: number;
  category: 'Social' | 'Games' | 'Education' | 'Video' | 'Utility';
}

export interface ChildDevice {
  id: string;
  name: string;
  imei: string;
  model: string;
  osVersion: string;
  battery: number;
  isOnline: boolean;
  lastSeen: string;
  avatar: string;
  signalStrength: SignalStrength;
  gps: GPSLocation;
  appUsage: AppUsage[];
  status: 'active' | 'locked' | 'screentime-limit-reached';
  isMuted: boolean;
  screentimeLimit?: number;
  screentimeUsed?: number;
}

export interface CallLog {
  id: string;
  childId: string;
  contactName: string;
  phoneNumber: string;
  type: 'incoming' | 'outgoing' | 'missed';
  duration: number; // in seconds
  timestamp: string;
  recordingUrl: string | null;
}

export interface NotificationLog {
  id: string;
  childId: string;
  appName: string;
  packageName: string;
  title: string;
  body: string;
  timestamp: string;
  isAlert: boolean;
}

export interface AmbientAudioLog {
  id: string;
  childId: string;
  title: string;
  duration: number | string; // in seconds or custom description
  timestamp: string;
  audioUrl: string;
  googleDriveFileId?: string;
  googleDriveSyncedAt?: string;
}

export interface ScreenRecordLog {
  id: string;
  childId: string;
  title: string;
  duration: number | string; // in seconds or custom description
  timestamp: string;
  videoUrl: string;
  thumbnail: string;
  googleDriveFileId?: string;
  googleDriveSyncedAt?: string;
}

export interface CameraRecordLog {
  id: string;
  childId: string;
  title: string;
  type: 'photo' | 'video';
  duration?: number | string; // in seconds if video or custom description
  timestamp: string;
  mediaUrl: string;
  thumbnail: string;
  googleDriveFileId?: string;
  googleDriveSyncedAt?: string;
}

export interface ActivityLog {
  id: string;
  childId: string;
  type: 'call' | 'notification' | 'location' | 'app' | 'screen' | 'ambient' | 'camera';
  title: string;
  description: string;
  timestamp: string;
  isAlert?: boolean;
}

export interface ScreenMirrorState {
  childId: string;
  currentApp: string;
  activityDescription: string;
  status: 'active' | 'idle' | 'offline';
  screenshotSeed: string; // Used to generate or render custom dynamic visual screens
}
