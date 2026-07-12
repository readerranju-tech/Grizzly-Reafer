import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { ChildDevice, CallLog, NotificationLog, AmbientAudioLog, ScreenRecordLog, CameraRecordLog, ActivityLog, ScreenMirrorState } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// IN-MEMORY DATA STORAGE & SIMULATION
let devices: ChildDevice[] = [
  {
    id: "child-1",
    name: "Aris Munandar",
    imei: "358249110482910",
    model: "Samsung Galaxy S24 Ultra",
    osVersion: "Android 14 (API 34)",
    battery: 84,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.2088, lng: 106.8456, address: "Jl. M.H. Thamrin No.1, Jakarta Pusat", speed: 12, accuracy: 5 },
    appUsage: [
      { appName: "WhatsApp", packageName: "com.whatsapp", durationMinutes: 72, category: "Social" },
      { appName: "TikTok", packageName: "com.zhiliaoapp.musically", durationMinutes: 120, category: "Video" },
      { appName: "Mobile Legends", packageName: "com.mobile.legends", durationMinutes: 45, category: "Games" },
      { appName: "Ruangguru", packageName: "com.ruangguru.android", durationMinutes: 30, category: "Education" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-2",
    name: "Budi Santoso",
    imei: "861203058194821",
    model: "Xiaomi 14 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 92,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.2297, lng: 106.8124, address: "Sudirman Central Business District, Jakarta Selatan", speed: 45, accuracy: 8 },
    appUsage: [
      { appName: "YouTube", packageName: "com.google.android.youtube", durationMinutes: 90, category: "Video" },
      { appName: "Instagram", packageName: "com.instagram.android", durationMinutes: 40, category: "Social" },
      { appName: "Brawl Stars", packageName: "com.supercell.brawlstars", durationMinutes: 50, category: "Games" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-3",
    name: "Chandra Wijaya",
    imei: "354819204859102",
    model: "Google Pixel 8 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 65,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.1751, lng: 106.8272, address: "Silang Monas, Gambir, Jakarta Pusat", speed: 0, accuracy: 12 },
    appUsage: [
      { appName: "Duolingo", packageName: "com.duolingo", durationMinutes: 45, category: "Education" },
      { appName: "Spotify", packageName: "com.spotify.music", durationMinutes: 60, category: "Social" },
      { appName: "Roblox", packageName: "com.roblox.client", durationMinutes: 35, category: "Games" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-4",
    name: "Dian Permata",
    imei: "869102948174029",
    model: "Oppo Find X7 Ultra",
    osVersion: "Android 14 (API 34)",
    battery: 48,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.1931, lng: 106.8218, address: "Bundaran HI, Menteng, Jakarta Pusat", speed: 3, accuracy: 6 },
    appUsage: [
      { appName: "TikTok", packageName: "com.zhiliaoapp.musically", durationMinutes: 55, category: "Video" },
      { appName: "Pinterest", packageName: "com.pinterest", durationMinutes: 30, category: "Social" },
      { appName: "Canva", packageName: "com.canva.editor", durationMinutes: 25, category: "Utility" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-5",
    name: "Eko Prasetyo",
    imei: "357192049184029",
    model: "Vivo X100 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 78,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.2146, lng: 106.8451, address: "Stasiun Manggarai, Tebet, Jakarta Selatan", speed: 18, accuracy: 10 },
    appUsage: [
      { appName: "Free Fire", packageName: "com.dts.freefireth", durationMinutes: 80, category: "Games" },
      { appName: "Discord", packageName: "com.discord", durationMinutes: 40, category: "Social" },
      { appName: "Google Classroom", packageName: "com.google.android.apps.classroom", durationMinutes: 20, category: "Education" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-6",
    name: "Fajar Ramadhan",
    imei: "351948205819402",
    model: "Samsung Galaxy A55 5G",
    osVersion: "Android 14 (API 34)",
    battery: 15,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80",
    signalStrength: "fair",
    gps: { lat: -6.2241, lng: 106.8015, address: "Senayan City Mall, Gelora, Jakarta Pusat", speed: 0, accuracy: 15 },
    appUsage: [
      { appName: "Subway Surfers", packageName: "com.kiloo.subwaysurf", durationMinutes: 40, category: "Games" },
      { appName: "YouTube Kids", packageName: "com.google.android.apps.youtube.kids", durationMinutes: 30, category: "Video" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-7",
    name: "Gita Larasati",
    imei: "864910294810293",
    model: "Realme GT5",
    osVersion: "Android 13 (API 33)",
    battery: 55,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.1684, lng: 106.7865, address: "Mall Taman Anggrek, Grogol Petamburan, Jakarta Barat", speed: 2, accuracy: 8 },
    appUsage: [
      { appName: "X (Twitter)", packageName: "com.twitter.android", durationMinutes: 50, category: "Social" },
      { appName: "Webtoon", packageName: "com.naver.linewebtoon", durationMinutes: 45, category: "Education" },
      { appName: "Genshin Impact", packageName: "com.miHoYo.GenshinImpact", durationMinutes: 40, category: "Games" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-8",
    name: "Hadi Kusuma",
    imei: "351029481940291",
    model: "Infinix GT 20 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 89,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.2444, lng: 106.8006, address: "Blok M Plaza, Kebayoran Baru, Jakarta Selatan", speed: 5, accuracy: 7 },
    appUsage: [
      { appName: "PUBG Mobile", packageName: "com.tencent.ig", durationMinutes: 90, category: "Games" },
      { appName: "CapCut", packageName: "com.lemon.lvoverseas", durationMinutes: 30, category: "Video" }
    ],
    status: "locked",
    isMuted: true
  },
  {
    id: "child-9",
    name: "Indah Cahyani",
    imei: "869401928402918",
    model: "Poco F6",
    osVersion: "Android 14 (API 34)",
    battery: 62,
    isOnline: false,
    lastSeen: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45m ago
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    signalStrength: "poor",
    gps: { lat: -6.2655, lng: 106.7843, address: "Pondok Indah Mall, Kebayoran Lama, Jakarta Selatan", speed: 0, accuracy: 25 },
    appUsage: [
      { appName: "Instagram", packageName: "com.instagram.android", durationMinutes: 60, category: "Social" },
      { appName: "Spotify", packageName: "com.spotify.music", durationMinutes: 45, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-10",
    name: "Joko Widodo Jr",
    imei: "358102948102938",
    model: "Samsung Galaxy S23",
    osVersion: "Android 14 (API 34)",
    battery: 50,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.1824, lng: 106.8322, address: "Menteng, Jakarta Pusat", speed: 8, accuracy: 6 },
    appUsage: [
      { appName: "WhatsApp", packageName: "com.whatsapp", durationMinutes: 30, category: "Social" },
      { appName: "Duolingo", packageName: "com.duolingo", durationMinutes: 20, category: "Education" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-11",
    name: "Kartika Sari",
    imei: "860294819204819",
    model: "Xiaomi Redmi Note 13",
    osVersion: "Android 13 (API 33)",
    battery: 41,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.1524, lng: 106.8142, address: "Glodok, Taman Sari, Jakarta Barat", speed: 32, accuracy: 9 },
    appUsage: [
      { appName: "TikTok", packageName: "com.zhiliaoapp.musically", durationMinutes: 90, category: "Video" },
      { appName: "Pinterest", packageName: "com.pinterest", durationMinutes: 20, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-12",
    name: "Lestari Putri",
    imei: "352094810293810",
    model: "Oppo Reno 11 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 30,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=150&q=80",
    signalStrength: "fair",
    gps: { lat: -6.2104, lng: 106.7974, address: "Geloran, Tanah Abang, Jakarta Pusat", speed: 0, accuracy: 14 },
    appUsage: [
      { appName: "CapCut", packageName: "com.lemon.lvoverseas", durationMinutes: 50, category: "Video" },
      { appName: "Instagram", packageName: "com.instagram.android", durationMinutes: 40, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-13",
    name: "Mulyono Sudrajat",
    imei: "869102948102934",
    model: "Vivo V30",
    osVersion: "Android 14 (API 34)",
    battery: 74,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.1311, lng: 106.8245, address: "Taman Impian Jaya Ancol, Pademangan, Jakarta Utara", speed: 10, accuracy: 5 },
    appUsage: [
      { appName: "Clash of Clans", packageName: "com.supercell.clashofclans", durationMinutes: 60, category: "Games" },
      { appName: "WhatsApp", packageName: "com.whatsapp", durationMinutes: 45, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-14",
    name: "Nova Arianto",
    imei: "359102948102947",
    model: "Google Pixel 7a",
    osVersion: "Android 14 (API 34)",
    battery: 81,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.1855, lng: 106.8791, address: "Pulogadung, Jakarta Timur", speed: 25, accuracy: 8 },
    appUsage: [
      { appName: "YouTube", packageName: "com.google.android.youtube", durationMinutes: 80, category: "Video" },
      { appName: "Ruangguru", packageName: "com.ruangguru.android", durationMinutes: 45, category: "Education" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-15",
    name: "Octa Wijaya",
    imei: "359402948102938",
    model: "Realme 12 Pro+",
    osVersion: "Android 14 (API 34)",
    battery: 12,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=150&q=80",
    signalStrength: "poor",
    gps: { lat: -6.2344, lng: 106.8499, address: "Tebet Timur, Tebet, Jakarta Selatan", speed: 0, accuracy: 22 },
    appUsage: [
      { appName: "Garena Free Fire", packageName: "com.dts.freefireth", durationMinutes: 100, category: "Games" },
      { appName: "Discord", packageName: "com.discord", durationMinutes: 30, category: "Social" }
    ],
    status: "locked",
    isMuted: false
  },
  {
    id: "child-16",
    name: "Putri Rahmawati",
    imei: "358294810293847",
    model: "Samsung Galaxy Z Flip 5",
    osVersion: "Android 14 (API 34)",
    battery: 68,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.1899, lng: 106.8124, address: "Tanah Abang, Jakarta Pusat", speed: 4, accuracy: 5 },
    appUsage: [
      { appName: "Instagram", packageName: "com.instagram.android", durationMinutes: 70, category: "Social" },
      { appName: "TikTok", packageName: "com.zhiliaoapp.musically", durationMinutes: 60, category: "Video" },
      { appName: "Pinterest", packageName: "com.pinterest", durationMinutes: 15, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-17",
    name: "Qori Al-Ghifari",
    imei: "862094810293847",
    model: "Asus ROG Phone 8",
    osVersion: "Android 14 (API 34)",
    battery: 95,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    signalStrength: "excellent",
    gps: { lat: -6.2111, lng: 106.8199, address: "Setiabudi, Jakarta Selatan", speed: 52, accuracy: 8 },
    appUsage: [
      { appName: "Genshin Impact", packageName: "com.miHoYo.GenshinImpact", durationMinutes: 120, category: "Games" },
      { appName: "Discord", packageName: "com.discord", durationMinutes: 50, category: "Social" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-18",
    name: "Rizky Pratama",
    imei: "864920491029384",
    model: "Poco X6 Pro",
    osVersion: "Android 14 (API 34)",
    battery: 40,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1542206395-9feb3edaa68d?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.2589, lng: 106.8156, address: "Kemang Raya, Kebayoran Baru, Jakarta Selatan", speed: 0, accuracy: 11 },
    appUsage: [
      { appName: "Mobile Legends", packageName: "com.mobile.legends", durationMinutes: 100, category: "Games" },
      { appName: "YouTube", packageName: "com.google.android.youtube", durationMinutes: 30, category: "Video" }
    ],
    status: "locked",
    isMuted: false
  },
  {
    id: "child-19",
    name: "Sinta Maharani",
    imei: "354920481029384",
    model: "Sony Xperia 5 V",
    osVersion: "Android 13 (API 33)",
    battery: 58,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=150&q=80",
    signalStrength: "good",
    gps: { lat: -6.2001, lng: 106.8524, address: "Matraman, Jakarta Timur", speed: 14, accuracy: 7 },
    appUsage: [
      { appName: "Spotify", packageName: "com.spotify.music", durationMinutes: 90, category: "Social" },
      { appName: "Canva", packageName: "com.canva.editor", durationMinutes: 40, category: "Utility" }
    ],
    status: "active",
    isMuted: false
  },
  {
    id: "child-20",
    name: "Taufik Hidayat",
    imei: "862948102938472",
    model: "Huawei P60 Pro",
    osVersion: "Android 13 (API 33)",
    battery: 10,
    isOnline: false,
    lastSeen: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), // 3h ago
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    signalStrength: "poor",
    gps: { lat: -6.1124, lng: 106.9112, address: "Tanjung Priok, Jakarta Utara", speed: 0, accuracy: 30 },
    appUsage: [
      { appName: "YouTube", packageName: "com.google.android.youtube", durationMinutes: 45, category: "Video" },
      { appName: "WhatsApp", packageName: "com.whatsapp", durationMinutes: 30, category: "Social" }
    ],
    status: "active",
    isMuted: true
  }
];

let calls: CallLog[] = [
  { id: "call-1", childId: "child-1", contactName: "Rian (Teman Sekelas)", phoneNumber: "081234567890", type: "incoming", duration: 185, timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(), recordingUrl: "recorded-call-1.mp3" },
  { id: "call-2", childId: "child-1", contactName: "Unknown Number", phoneNumber: "08229481920", type: "missed", duration: 0, timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(), recordingUrl: null },
  { id: "call-3", childId: "child-2", contactName: "Ibu", phoneNumber: "08119934882", type: "outgoing", duration: 412, timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(), recordingUrl: "recorded-call-2.mp3" },
  { id: "call-4", childId: "child-4", contactName: "Kakek", phoneNumber: "08139481029", type: "incoming", duration: 120, timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), recordingUrl: "recorded-call-3.mp3" },
  { id: "call-5", childId: "child-5", contactName: "Penipu Promo", phoneNumber: "08571029481", type: "incoming", duration: 45, timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), recordingUrl: "recorded-call-4.mp3" },
];

let notifications: NotificationLog[] = [
  { id: "notif-1", childId: "child-1", appName: "WhatsApp", packageName: "com.whatsapp", title: "Rian (Teman)", body: "Woi nanti malam mabar ML ga? Ajak yang lain juga.", timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(), isAlert: false },
  { id: "notif-2", childId: "child-1", appName: "Chrome", packageName: "com.android.chrome", title: "Peringatan Keamanan", body: "Mengakses situs terblokir: judi-online-gacor.com", timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), isAlert: true },
  { id: "notif-3", childId: "child-2", appName: "TikTok", packageName: "com.zhiliaoapp.musically", title: "Rekomendasi Video", body: "Tonton video viral terbaru hari ini!", timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), isAlert: false },
  { id: "notif-4", childId: "child-3", appName: "WhatsApp", packageName: "com.whatsapp", title: "Grup Geng Senggol", body: "Gerry: Tar sore kumpul di depan pasar, bawa alat buat tawuran.", timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(), isAlert: true },
  { id: "notif-5", childId: "child-4", appName: "Instagram", packageName: "com.instagram.android", title: "Rafi.K", body: "Menyukai foto Anda", timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), isAlert: false },
  { id: "notif-6", childId: "child-18", appName: "Mobile Legends", packageName: "com.mobile.legends", title: "Game Over", body: "Screentime Limit Tercapai. Aplikasi terkunci otomatis.", timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(), isAlert: false },
];

let ambientLogs: AmbientAudioLog[] = [
  { id: "amb-1", childId: "child-1", title: "Deteksi Kebisingan Tinggi (Suara Keras)", duration: 15, timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), audioUrl: "ambient-1.mp3" },
  { id: "amb-2", childId: "child-1", title: "Permintaan Perekaman Manual Parent", duration: 30, timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(), audioUrl: "ambient-2.mp3" },
  { id: "amb-3", childId: "child-3", title: "Deteksi Percakapan Kasar (Keyword Triggered)", duration: 20, timestamp: new Date(Date.now() - 19 * 60 * 1000).toISOString(), audioUrl: "ambient-3.mp3" },
];

let screenRecords: ScreenRecordLog[] = [
  { id: "rec-1", childId: "child-1", title: "Perekaman Chrome (Deteksi Keyword)", duration: 45, timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString(), videoUrl: "screen-1.mp4", thumbnail: "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=300&q=80" },
  { id: "rec-2", childId: "child-3", title: "Perekaman WhatsApp (Tawuran Trigger)", duration: 60, timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(), videoUrl: "screen-2.mp4", thumbnail: "https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=300&q=80" },
];

let cameraLogs: CameraRecordLog[] = [
  { id: "cam-1", childId: "child-1", title: "Foto Kamera Depan (Aktivitas Mencurigakan)", type: "photo", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), mediaUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80", thumbnail: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80" },
  { id: "cam-2", childId: "child-1", title: "Perekaman Video Kamera Belakang (Manual)", type: "video", duration: 10, timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), mediaUrl: "manual-camera-video.mp4", thumbnail: "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=300&q=80" }
];

let activities: ActivityLog[] = [
  { id: "act-1", childId: "child-1", type: "notification", title: "Aktivitas Mencurigakan", description: "Mengakses situs judi-online-gacor.com pada Google Chrome.", timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), isAlert: true },
  { id: "act-2", childId: "child-1", type: "call", title: "Panggilan Selesai", description: "Menerima panggilan dari Rian (Teman Sekelas) selama 3m 5s.", timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { id: "act-3", childId: "child-3", type: "notification", title: "Alert Keyword Terdeteksi", description: "Deteksi kata ancaman/tawuran 'bawa alat buat tawuran' di WhatsApp Grup.", timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(), isAlert: true },
  { id: "act-4", childId: "child-1", type: "screen", title: "Perekaman Otomatis Diaktifkan", description: "Perekaman layar dipicu oleh deteksi akses web sensitif.", timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString() },
  { id: "act-5", childId: "child-2", type: "app", title: "Batas Layar Terlampaui", description: "Batas penggunaan YouTube (90 menit) telah terlampaui. Perangkat dikunci.", timestamp: new Date(Date.now() - 1 * 60 * 1000).toISOString() },
  { id: "act-6", childId: "child-4", type: "location", title: "Keluar dari Geofence Aman", description: "Keluar dari zona aman 'Sekolah' di Menteng, menuju Menteng Central.", timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), isAlert: true }
];

// Screen mirroring active simulator details
let mirrorStates: Record<string, ScreenMirrorState> = {
  "child-1": { childId: "child-1", currentApp: "WhatsApp", activityDescription: "Sedang mengetik balasan pesan kepada Rian", status: "active", screenshotSeed: "chatting" },
  "child-2": { childId: "child-2", currentApp: "YouTube Kids", activityDescription: "Menonton video animasi edukasi kelinci pintar", status: "active", screenshotSeed: "watching" },
  "child-3": { childId: "child-3", currentApp: "Layar Terkunci", activityDescription: "Perangkat dikunci (Batas waktu screentime habis)", status: "idle", screenshotSeed: "locked" },
  "child-4": { childId: "child-4", currentApp: "TikTok", activityDescription: "Melihat-lihat video di halaman For You Page (FYP)", status: "active", screenshotSeed: "scrolling" },
  "child-5": { childId: "child-5", currentApp: "Free Fire", activityDescription: "Bermain game aksi kompetitif, pertempuran aktif", status: "active", screenshotSeed: "gaming" },
};

// SIMULATION ENGINE (Updates coordinates, battery levels, app usages, alerts)
setInterval(() => {
  devices = devices.map(dev => {
    if (!dev.isOnline) {
      // Small chance to reconnect
      if (Math.random() < 0.05) {
        return { ...dev, isOnline: true, battery: Math.max(5, dev.battery - 1), lastSeen: new Date().toISOString() };
      }
      return dev;
    }

    // Battery depletion
    let newBattery = dev.battery;
    if (Math.random() < 0.1) {
      newBattery = Math.max(1, dev.battery - 1);
    }

    // Slightly move coordinates
    let newLat = dev.gps.lat;
    let newLng = dev.gps.lng;
    let newSpeed = dev.gps.speed;

    if (dev.id !== "child-3" && dev.id !== "child-9" && dev.id !== "child-20") {
      if (Math.random() < 0.4) {
        // Move slightly
        newLat += (Math.random() - 0.5) * 0.0004;
        newLng += (Math.random() - 0.5) * 0.0004;
        newSpeed = Math.floor(Math.random() * 40) + 5; // moving
      } else {
        newSpeed = 0; // idling
      }
    }

    let status = dev.status;

    // Occasionally update app usage minutes
    const updatedAppUsage = dev.appUsage.map(app => {
      if (Math.random() < 0.1 && status === "active") {
        return { ...app, durationMinutes: app.durationMinutes + 1 };
      }
      return app;
    });

    return {
      ...dev,
      battery: newBattery,
      gps: {
        ...dev.gps,
        lat: newLat,
        lng: newLng,
        speed: newSpeed
      },
      status,
      appUsage: updatedAppUsage,
      lastSeen: new Date().toISOString()
    };
  });

  // Random events trigger (New notifications or calls)
  if (Math.random() < 0.15) {
    const activeChildren = devices.filter(d => d.isOnline && d.status === "active");
    if (activeChildren.length > 0) {
      const luckyChild = activeChildren[Math.floor(Math.random() * activeChildren.length)];
      
      const apps = ["WhatsApp", "Instagram", "TikTok", "Chrome", "YouTube"];
      const chosenApp = apps[Math.floor(Math.random() * apps.length)];
      
      let title = "Teman";
      let body = "Halo, lagi di mana?";
      let isAlert = false;
      let type: "notification" | "call" = "notification";

      if (chosenApp === "WhatsApp") {
        const textOptions = [
          { t: "Rian (Teman)", b: "Woi, main bola yuk tar sore!", a: false },
          { t: "Farel", b: "Pinjam akun game lu dong pliss", a: false },
          { t: "Grup Kelas", b: "Ibu Guru: PR Halaman 45 dikumpulkan besok ya.", a: false },
          { t: "Kresna", b: "Awas lu ya pulang sekolah gua hadang di pertigaan!", a: true }, // Alert keyword Bully
        ];
        const selected = textOptions[Math.floor(Math.random() * textOptions.length)];
        title = selected.t;
        body = selected.b;
        isAlert = selected.a;
      } else if (chosenApp === "Chrome") {
        title = "Peringatan Browser";
        body = "Mencari keyword mencurigakan: 'cara meretas wifi sekolah'";
        isAlert = true;
      } else if (chosenApp === "TikTok") {
        title = "TikTok Trending";
        body = "Video menari ekstrim menantang bahaya sedang trending!";
        isAlert = false;
      } else if (chosenApp === "YouTube") {
        title = "YouTube Video";
        body = "Menonton video: '10 Cara Bolos Sekolah Tanpa Ketahuan Guru'";
        isAlert = true;
      }

      const notifId = `notif-${Date.now()}`;
      notifications.unshift({
        id: notifId,
        childId: luckyChild.id,
        appName: chosenApp,
        packageName: `com.${chosenApp.toLowerCase()}.android`,
        title,
        body,
        timestamp: new Date().toISOString(),
        isAlert
      });

      activities.unshift({
        id: `act-${Date.now()}`,
        childId: luckyChild.id,
        type: "notification",
        title: isAlert ? "Alert Keyword Ditemukan" : "Notifikasi Aplikasi Baru",
        description: `Menerima pesan dari ${title}: "${body}" di ${chosenApp}`,
        timestamp: new Date().toISOString(),
        isAlert
      });

      // Update Screen Mirror App activity
      if (mirrorStates[luckyChild.id]) {
        mirrorStates[luckyChild.id] = {
          childId: luckyChild.id,
          currentApp: chosenApp,
          activityDescription: `Membuka aplikasi ${chosenApp} - Membaca notifikasi dari ${title}`,
          status: "active",
          screenshotSeed: chosenApp.toLowerCase()
        };
      }
    }
  }

  // Random call simulation
  if (Math.random() < 0.05) {
    const activeChildren = devices.filter(d => d.isOnline);
    if (activeChildren.length > 0) {
      const luckyChild = activeChildren[Math.floor(Math.random() * activeChildren.length)];
      const contacts = ["Ibu", "Ayah", "Toko Pulsa", "Gery Teman", "Unknown Caller"];
      const chosenContact = contacts[Math.floor(Math.random() * contacts.length)];
      const number = "0812" + Math.floor(Math.random() * 10000000);
      const callTypes: ("incoming" | "outgoing" | "missed")[] = ["incoming", "outgoing", "missed"];
      const chosenType = callTypes[Math.floor(Math.random() * callTypes.length)];
      const duration = chosenType === "missed" ? 0 : Math.floor(Math.random() * 300) + 15;

      const callId = `call-${Date.now()}`;
      calls.unshift({
        id: callId,
        childId: luckyChild.id,
        contactName: chosenContact,
        phoneNumber: number,
        type: chosenType,
        duration,
        timestamp: new Date().toISOString(),
        recordingUrl: duration > 0 ? `recorded-${callId}.mp3` : null
      });

      activities.unshift({
        id: `act-${Date.now()}`,
        childId: luckyChild.id,
        type: "call",
        title: chosenType === "missed" ? "Panggilan Tidak Terjawab" : `Panggilan ${chosenType === "incoming" ? "Masuk" : "Keluar"}`,
        description: `Panggilan dengan ${chosenContact} (${number}) selama ${duration} detik.`,
        timestamp: new Date().toISOString(),
        isAlert: chosenContact === "Unknown Caller"
      });
    }
  }

}, 4000);

// API ROUTING FOR DATA FETCHING
app.get("/api/devices", (req, res) => {
  res.json(devices);
});

app.post("/api/devices", (req, res) => {
  const { name, imei, model } = req.body;
  if (!name || !imei) {
    return res.status(400).json({ error: "Nama target dan IMEI wajib diisi." });
  }
  
  // Validate IMEI is exactly 15 digits
  if (!/^\d{15}$/.test(imei)) {
    return res.status(400).json({ error: "IMEI harus berupa 15 digit angka." });
  }

  // Check if IMEI already registered
  const duplicate = devices.find(d => d.imei === imei);
  if (duplicate) {
    return res.status(400).json({ error: `Perangkat dengan IMEI ${imei} sudah terdaftar (${duplicate.name}).` });
  }

  const id = `child-${Date.now()}`;
  const avatars = [
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
  ];

  const newDevice: ChildDevice = {
    id,
    name,
    imei,
    model: model || "Android Device",
    osVersion: "Android 14 (API 34)",
    battery: 100,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    avatar: avatars[Math.floor(Math.random() * avatars.length)],
    signalStrength: "excellent",
    gps: { 
      lat: -6.2088 + (Math.random() - 0.5) * 0.04, 
      lng: 106.8456 + (Math.random() - 0.5) * 0.04, 
      address: "Jakarta Pusat, DKI Jakarta", 
      speed: 0, 
      accuracy: 10 
    },
    appUsage: [
      { appName: "WhatsApp", packageName: "com.whatsapp", durationMinutes: 0, category: "Social" },
      { appName: "Google Classroom", packageName: "com.google.android.apps.classroom", durationMinutes: 0, category: "Education" }
    ],
    screentimeLimit: 120,
    screentimeUsed: 0,
    status: "active",
    isMuted: false
  };

  devices.unshift(newDevice);

  mirrorStates[id] = {
    childId: id,
    currentApp: "Home Screen",
    activityDescription: "Perangkat baru terdaftar & siap dipantau",
    status: "active",
    screenshotSeed: "home"
  };

  activities.unshift({
    id: `act-${Date.now()}`,
    childId: id,
    type: "app",
    title: "Perangkat Baru Terdaftar",
    description: `Target '${name}' berhasil didaftarkan hanya dengan IMEI: ${imei}. Tanpa email atau nomor telepon target.`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, device: newDevice });
});

app.delete("/api/devices/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = devices.length;
  devices = devices.filter(d => d.id !== id);
  if (devices.length < initialLength) {
    delete mirrorStates[id];
    // Delete related activities, calls, notifications, logs
    calls = calls.filter(c => c.childId !== id);
    notifications = notifications.filter(n => n.childId !== id);
    ambientLogs = ambientLogs.filter(a => a.childId !== id);
    screenRecords = screenRecords.filter(s => s.childId !== id);
    cameraLogs = cameraLogs.filter(c => c.childId !== id);
    activities = activities.filter(a => a.childId !== id);
    return res.json({ success: true });
  }
  return res.status(404).json({ error: "Device not found" });
});

app.get("/api/calls", (req, res) => {
  res.json(calls);
});

app.get("/api/notifications", (req, res) => {
  res.json(notifications);
});

app.get("/api/ambient", (req, res) => {
  res.json(ambientLogs);
});

app.get("/api/screen-records", (req, res) => {
  res.json(screenRecords);
});

app.get("/api/camera-records", (req, res) => {
  res.json(cameraLogs);
});

app.get("/api/activities", (req, res) => {
  res.json(activities);
});

// Helper to upload a file to Google Drive using raw multipart upload
async function uploadToDrive(token: string, name: string, mimeType: string, content: string | Buffer) {
  // 1. Find or create the folder
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    "name='ParentalControlShield_Records' and mimeType='application/vnd.google-apps.folder' and trashed=false"
  )}`;
  
  const searchRes = await fetch(searchUrl, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (!searchRes.ok) {
    throw new Error(`Failed to search folder: ${await searchRes.text()}`);
  }
  
  const searchData = await searchRes.json();
  let folderId = '';
  
  if (searchData.files && searchData.files.length > 0) {
    folderId = searchData.files[0].id;
  } else {
    // Create folder
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'ParentalControlShield_Records',
        mimeType: 'application/vnd.google-apps.folder'
      })
    });
    
    if (!createRes.ok) {
      throw new Error(`Failed to create folder: ${await createRes.text()}`);
    }
    
    const createData = await createRes.json();
    folderId = createData.id;
  }

  // 2. Upload file in multipart/related format
  const metadata = {
    name,
    mimeType,
    parents: [folderId]
  };

  const boundary = 'shield_upload_boundary';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataPart = 'Content-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(metadata);
  const mediaPart = `Content-Type: ${mimeType}\r\n\r\n` + content;

  const body = Buffer.concat([
    Buffer.from(delimiter),
    Buffer.from(metadataPart),
    Buffer.from(delimiter),
    Buffer.from(mediaPart),
    Buffer.from(closeDelimiter)
  ]);

  const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: body
  });

  if (!uploadRes.ok) {
    throw new Error(`Failed to upload file to Google Drive: ${await uploadRes.text()}`);
  }

  return await uploadRes.json();
}

app.get("/api/drive/status", async (req, res) => {
  const authHeader = req.headers['authorization'] || req.headers['x-user-oauth-token'];
  if (!authHeader) {
    return res.json({ connected: false });
  }

  const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7) 
    : authHeader as string;

  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      return res.json({ connected: false });
    }

    const data = await response.json();
    return res.json({
      connected: true,
      email: data.email || "user@gmail.com",
      name: data.name || "Google User",
      picture: data.picture || ""
    });
  } catch (err) {
    console.error("Error fetching google user info:", err);
    return res.json({ connected: false });
  }
});

app.post("/api/drive/sync/:type/:logId", async (req, res) => {
  const { type, logId } = req.params;
  const authHeader = req.headers['authorization'] || req.headers['x-user-oauth-token'];
  if (!authHeader) {
    return res.status(401).json({ error: "Unauthorized. Google Drive account not linked." });
  }

  const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7) 
    : authHeader as string;

  try {
    let filename = '';
    let mimeType = '';
    let fileContent = '';
    let logObj: any = null;

    if (type === 'ambient') {
      logObj = ambientLogs.find(l => l.id === logId);
      if (logObj) {
        const device = devices.find(d => d.id === logObj.childId);
        const childName = device ? device.name.replace(/\s+/g, '_') : 'Target';
        filename = `ambient_record_${childName}_${logId}.mp3`;
        mimeType = 'audio/mpeg';
        fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device?.model || 'Android'}\nTimestamp: ${logObj.timestamp}\nTipe: Ambient Audio Recording\nDurasi: ${logObj.duration}s\nStatus: Terverifikasi oleh Parent`;
      }
    } else if (type === 'screen') {
      logObj = screenRecords.find(l => l.id === logId);
      if (logObj) {
        const device = devices.find(d => d.id === logObj.childId);
        const childName = device ? device.name.replace(/\s+/g, '_') : 'Target';
        filename = `screen_record_${childName}_${logId}.mp4`;
        mimeType = 'video/mp4';
        fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device?.model || 'Android'}\nTimestamp: ${logObj.timestamp}\nTipe: Screen Recording\nDurasi: ${logObj.duration}s\nStatus: Terverifikasi oleh Parent`;
      }
    } else if (type === 'camera') {
      logObj = cameraLogs.find(l => l.id === logId);
      if (logObj) {
        const device = devices.find(d => d.id === logObj.childId);
        const childName = device ? device.name.replace(/\s+/g, '_') : 'Target';
        filename = `camera_${logObj.type}_${childName}_${logId}.${logObj.type === 'photo' ? 'jpg' : 'mp4'}`;
        mimeType = logObj.type === 'photo' ? 'image/jpeg' : 'video/mp4';
        fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device?.model || 'Android'}\nTimestamp: ${logObj.timestamp}\nTipe: Camera ${logObj.type === 'photo' ? 'Photo Capture' : 'Video Recording'}\nStatus: Terverifikasi oleh Parent`;
      }
    }

    if (!logObj) {
      return res.status(404).json({ error: "Recording log not found" });
    }

    const driveFile = await uploadToDrive(token, filename, mimeType, fileContent);
    
    // Update log state
    logObj.googleDriveFileId = driveFile.id;
    logObj.googleDriveSyncedAt = new Date().toISOString();

    // Add activity log
    activities.unshift({
      id: `act-${Date.now()}`,
      childId: logObj.childId,
      type: "app",
      title: "Google Drive Sinkronisasi Selesai",
      description: `Berhasil mencadangkan file '${filename}' ke Google Drive folder 'ParentalControlShield_Records'.`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, log: logObj });
  } catch (err: any) {
    console.error("Google Drive upload error:", err);
    return res.status(500).json({ error: err.message || "Failed to upload to Google Drive" });
  }
});

app.get("/api/mirror/:childId", (req, res) => {
  const childId = req.params.childId;
  const dev = devices.find(d => d.id === childId);
  
  if (!dev) {
    return res.status(404).json({ error: "Device not found" });
  }

  // Generate current state
  let state = mirrorStates[childId];
  if (!state) {
    state = {
      childId,
      currentApp: "Home Screen",
      activityDescription: "Idle di halaman depan",
      status: dev.isOnline ? "active" : "offline",
      screenshotSeed: "home"
    };
    mirrorStates[childId] = state;
  }

  if (!dev.isOnline) {
    state.status = "offline";
    state.currentApp = "Offline";
    state.activityDescription = "Perangkat terputus dari jaringan";
  } else if (dev.status === "screentime-limit-reached") {
    state.status = "idle";
    state.currentApp = "Layar Terkunci";
    state.activityDescription = "Dikunci oleh sistem parental";
  }

  res.json(state);
});

// ACTIONS (LOCK, UNLOCK, MUTE, ALARM, CAPTURE SCREEN, CAPTURE AUDIO)
app.post("/api/devices/:id/lock", (req, res) => {
  const { id } = req.params;
  const device = devices.find(d => d.id === id);
  if (device) {
    device.status = "locked";
    mirrorStates[id] = {
      childId: id,
      currentApp: "Layar Terkunci",
      activityDescription: "Perangkat dikunci manual oleh Parent",
      status: "idle",
      screenshotSeed: "locked"
    };
    
    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "screen",
      title: "Perangkat Dikunci",
      description: "Parent mengunci perangkat secara manual dari dashboard.",
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, device });
  }
  res.status(404).json({ error: "Device not found" });
});

app.post("/api/devices/:id/unlock", (req, res) => {
  const { id } = req.params;
  const device = devices.find(d => d.id === id);
  if (device) {
    device.status = "active";
    if (device.screentimeUsed >= device.screentimeLimit) {
      // increase limit to allow usage
      device.screentimeLimit = device.screentimeUsed + 60;
    }
    mirrorStates[id] = {
      childId: id,
      currentApp: "Home Screen",
      activityDescription: "Aktif di halaman utama",
      status: "active",
      screenshotSeed: "home"
    };

    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "screen",
      title: "Perangkat Dibuka",
      description: "Parent membuka kunci perangkat secara manual dari dashboard.",
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, device });
  }
  res.status(404).json({ error: "Device not found" });
});

app.post("/api/devices/:id/mute", (req, res) => {
  const { id } = req.params;
  const { mute } = req.body;
  const device = devices.find(d => d.id === id);
  if (device) {
    device.isMuted = !!mute;
    
    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "app",
      title: device.isMuted ? "Mode Senyap Diaktifkan" : "Mode Senyap Dinonaktifkan",
      description: `Parent ${device.isMuted ? 'mengaktifkan' : 'menonaktifkan'} mode senyap perangkat.`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, device });
  }
  res.status(404).json({ error: "Device not found" });
});

app.post("/api/devices/:id/limit", (req, res) => {
  const { id } = req.params;
  const { limit } = req.body;
  const device = devices.find(d => d.id === id);
  if (device && typeof limit === "number") {
    device.screentimeLimit = limit;
    if (device.screentimeUsed < limit && device.status === "screentime-limit-reached") {
      device.status = "active";
    }
    
    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "app",
      title: "Batas Waktu Diperbarui",
      description: `Batas waktu layar harian diatur menjadi ${limit} menit.`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, device });
  }
  res.status(404).json({ error: "Device not found" });
});

// REMOTE COMMANDS (Play Alarm, Live Screen Mirror request, Live Ambient record request, Take photo)
app.post("/api/devices/:id/command", async (req, res) => {
  const { id } = req.params;
  const { command, cameraSource } = req.body;
  const device = devices.find(d => d.id === id);
  
  if (!device) {
    return res.status(404).json({ error: "Device not found" });
  }

  const authHeader = req.headers['authorization'] || req.headers['x-user-oauth-token'];
  const token = authHeader ? (typeof authHeader === 'string' && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader as string) : null;

  if (command === "alarm") {
    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "app",
      title: "Sirene Darurat Berbunyi",
      description: "Parent membunyikan sirene darurat volume penuh pada perangkat target.",
      timestamp: new Date().toISOString()
    });
    return res.json({ success: true, message: "Alarm command dispatched to device." });
  }

  if (command === "record_ambient") {
    const newLog: AmbientAudioLog = {
      id: `amb-${Date.now()}`,
      childId: id,
      title: "Rekaman Lingkungan Real-time (Manual)",
      duration: "Tanpa Batas",
      timestamp: new Date().toISOString(),
      audioUrl: "manual-recorded-ambient.mp3"
    };

    if (token) {
      try {
        const childName = device.name.replace(/\s+/g, '_');
        const filename = `ambient_record_${childName}_${newLog.id}.mp3`;
        const fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device.model}\nTimestamp: ${newLog.timestamp}\nTipe: Ambient Audio Recording\nDurasi: Tanpa Batas (Kontinu)\nStatus: Auto-sync`;
        const driveFile = await uploadToDrive(token, filename, 'audio/mpeg', fileContent);
        newLog.googleDriveFileId = driveFile.id;
        newLog.googleDriveSyncedAt = new Date().toISOString();
      } catch (err) {
        console.error("Auto-upload ambient to Drive failed:", err);
      }
    }

    ambientLogs.unshift(newLog);

    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "ambient",
      title: "Perekaman Suara Selesai",
      description: `Perekaman suara lingkungan sekitar secara realtime berhasil direkam tanpa batasan waktu (Kontinu).${newLog.googleDriveFileId ? ' Otomatis disimpan ke Google Drive.' : ''}`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, log: newLog });
  }

  if (command === "record_screen") {
    const newLog: ScreenRecordLog = {
      id: `rec-${Date.now()}`,
      childId: id,
      title: "Perekaman Layar Real-time (Manual)",
      duration: "Tanpa Batas",
      timestamp: new Date().toISOString(),
      videoUrl: "manual-recorded-screen.mp4",
      thumbnail: "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=300&q=80"
    };

    if (token) {
      try {
        const childName = device.name.replace(/\s+/g, '_');
        const filename = `screen_record_${childName}_${newLog.id}.mp4`;
        const fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device.model}\nTimestamp: ${newLog.timestamp}\nTipe: Screen Recording\nDurasi: Tanpa Batas (Kontinu)\nStatus: Auto-sync`;
        const driveFile = await uploadToDrive(token, filename, 'video/mp4', fileContent);
        newLog.googleDriveFileId = driveFile.id;
        newLog.googleDriveSyncedAt = new Date().toISOString();
      } catch (err) {
        console.error("Auto-upload screen record to Drive failed:", err);
      }
    }

    screenRecords.unshift(newLog);

    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "screen",
      title: "Perekaman Layar Selesai",
      description: `Parent melakukan perekaman layar realtime secara paksa tanpa batasan waktu (Kontinu).${newLog.googleDriveFileId ? ' Otomatis disimpan ke Google Drive.' : ''}`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, log: newLog });
  }

  if (command === "capture_camera_photo") {
    const isBack = cameraSource === "back";
    const title = isBack ? "Foto Kamera Belakang (Permintaan Real-time)" : "Foto Kamera Depan (Permintaan Real-time)";
    const mediaUrl = isBack 
      ? "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=300&q=80" 
      : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80";
    const thumbnail = isBack 
      ? "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=150&q=80" 
      : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80";

    const newLog: CameraRecordLog = {
      id: `cam-${Date.now()}`,
      childId: id,
      title,
      type: "photo",
      timestamp: new Date().toISOString(),
      mediaUrl,
      thumbnail
    };

    if (token) {
      try {
        const childName = device.name.replace(/\s+/g, '_');
        const filename = `camera_photo_${childName}_${newLog.id}.jpg`;
        const fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device.model}\nTimestamp: ${newLog.timestamp}\nTipe: Camera Photo Capture\nStatus: Auto-sync`;
        const driveFile = await uploadToDrive(token, filename, 'image/jpeg', fileContent);
        newLog.googleDriveFileId = driveFile.id;
        newLog.googleDriveSyncedAt = new Date().toISOString();
      } catch (err) {
        console.error("Auto-upload camera photo to Drive failed:", err);
      }
    }

    cameraLogs.unshift(newLog);

    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "camera",
      title: "Pengambilan Foto Kamera Selesai",
      description: `Berhasil mengambil foto secara realtime dari ${isBack ? 'kamera belakang' : 'kamera depan'} target.${newLog.googleDriveFileId ? ' Otomatis disimpan ke Google Drive.' : ''}`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, log: newLog });
  }

  if (command === "record_camera_video") {
    const isBack = cameraSource === "back";
    const title = isBack ? "Rekaman Video Kamera Belakang (Permintaan Real-time)" : "Rekaman Video Kamera Depan (Permintaan Real-time)";
    const thumbnail = isBack 
      ? "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=300&q=80" 
      : "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=300&q=80";

    const newLog: CameraRecordLog = {
      id: `cam-${Date.now()}`,
      childId: id,
      title,
      type: "video",
      duration: "Tanpa Batas",
      timestamp: new Date().toISOString(),
      mediaUrl: "manual-camera-video.mp4",
      thumbnail
    };

    if (token) {
      try {
        const childName = device.name.replace(/\s+/g, '_');
        const filename = `camera_video_${childName}_${newLog.id}.mp4`;
        const fileContent = `[PARENTAL CONTROL SHIELD RECORDING]\nPerangkat: ${device.model}\nTimestamp: ${newLog.timestamp}\nTipe: Camera Video Recording\nDurasi: Tanpa Batas (Kontinu)\nStatus: Auto-sync`;
        const driveFile = await uploadToDrive(token, filename, 'video/mp4', fileContent);
        newLog.googleDriveFileId = driveFile.id;
        newLog.googleDriveSyncedAt = new Date().toISOString();
      } catch (err) {
        console.error("Auto-upload camera video to Drive failed:", err);
      }
    }

    cameraLogs.unshift(newLog);

    activities.unshift({
      id: `act-${Date.now()}`,
      childId: id,
      type: "camera",
      title: "Perekaman Video Kamera Selesai",
      description: `Berhasil melakukan perekaman video ${isBack ? 'kamera belakang' : 'kamera depan'} target tanpa batasan waktu (Kontinu).${newLog.googleDriveFileId ? ' Otomatis disimpan ke Google Drive.' : ''}`,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, log: newLog });
  }

  res.status(400).json({ error: "Unknown command" });
});

// START EXPRESS/VITE ENGINE
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Parental Control Backend listening on http://localhost:${PORT}`);
  });
}

startServer();
