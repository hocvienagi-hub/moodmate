import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Download,
  HeartHandshake,
  X,
  Home,
  MessageCircleHeart,
  Music,
  Pause,
  Play,
  SmilePlus,
  User,
} from 'lucide-react';
import type {
  AppPage,
  AudioTrack,
  ChatMessage,
  EmotionId,
  JournalEntry,
  JournalVisibility,
  MoodCheckIn,
  MusicCategoryId,
  Playlist,
  StudentAccount,
  TrustedContact,
} from './types/moodmate';
import { APP_NAME } from './utils/constants';
import {
  DEMO_USER_ID,
  getActiveUserId,
  loadAccounts,
  loadUserData,
  resetDemoUserData,
  saveAccounts,
  saveUserData,
  setActiveUserId,
  simpleHash,
  type StudentDataBundle,
} from './utils/storage';
import { deleteAudioBlob, getAudioBlob, saveAudioBlob } from './utils/audioDb';
import { AmbientSoundscapeEngine } from './utils/ambientSynth';
import { AuthPage } from './components/AuthPage';
import { HomePage } from './components/HomePage';
import { CheckInPage } from './components/CheckInPage';
import { JournalPage } from './components/JournalPage';
import { MusicPage, type MusicPlayerState } from './components/MusicPage';
import { AIChatPage } from './components/AIChatPage';
import { StatsPage } from './components/StatsPage';
import { SupportPage } from './components/SupportPage';
import { ProfilePage } from './components/ProfilePage';
import { BreathingGuideModal } from './components/BreathingGuideModal';
import { DriveConfirmDialog, type DriveConfirmRequest } from './components/DriveConfirmDialog';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { googleSignIn, initAuth, logoutGoogle } from './utils/googleAuth';
import { apiUrl } from './utils/api';
import { BrandMark } from './components/BrandMark';
import { InstallAppSheet } from './components/InstallAppSheet';
import { AppStatusToasts } from './components/AppStatusToasts';
import { useInstallPrompt } from './pwa/useInstallPrompt';

const VALID_PAGES: AppPage[] = ['home', 'checkin', 'journal', 'music', 'ai', 'stats', 'support', 'profile'];
const INSTALL_BANNER_KEY = 'moodmate.installBannerDismissed';

function readInitialPage(): AppPage {
  try {
    const requested = new URLSearchParams(window.location.search).get('page') as AppPage | null;
    return requested && VALID_PAGES.includes(requested) ? requested : 'home';
  } catch {
    return 'home';
  }
}

function readBannerDismissed(): boolean {
  try {
    return window.localStorage.getItem(INSTALL_BANNER_KEY) === '1';
  } catch {
    return false;
  }
}

const SIDEBAR_ITEMS: Array<{ id: AppPage; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'checkin', label: 'Check-in cảm xúc', icon: SmilePlus },
  { id: 'journal', label: 'Nhật ký của tôi', icon: BookOpen },
  { id: 'music', label: 'Góc âm nhạc', icon: Music },
  { id: 'ai', label: 'MoodMate AI', icon: MessageCircleHeart },
  { id: 'stats', label: 'Hành trình cảm xúc', icon: BarChart3 },
  { id: 'support', label: 'Bạn không đơn độc', icon: HeartHandshake },
  { id: 'profile', label: 'Hồ sơ & Cài đặt', icon: User },
];

const MOBILE_BOTTOM_NAV: Array<{ id: AppPage; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'journal', label: 'Nhật ký', icon: BookOpen },
  { id: 'music', label: 'Âm nhạc', icon: Music },
  { id: 'stats', label: 'Thống kê', icon: BarChart3 },
  { id: 'support', label: 'Hỗ trợ', icon: HeartHandshake },
];

const MOBILE_TITLES: Record<AppPage, string> = {
  home: APP_NAME,
  checkin: 'Check-in cảm xúc',
  journal: 'Nhật ký của tôi',
  music: 'Góc âm nhạc',
  ai: 'MoodMate AI',
  stats: 'Hành trình cảm xúc',
  support: 'Bạn không đơn độc',
  profile: 'Hồ sơ & Cài đặt',
};

const PAGE_TITLES: Record<AppPage, string> = {
  home: 'Trang chủ',
  checkin: 'Check-in cảm xúc',
  journal: 'Nhật ký của tôi',
  music: 'Góc âm nhạc yêu thích',
  ai: 'Trợ lý MoodMate AI',
  stats: 'Hành trình cảm xúc',
  support: 'Bạn không đơn độc',
  profile: 'Hồ sơ cá nhân',
};

export default function App() {
  const [accounts, setAccounts] = useState<StudentAccount[]>(() => loadAccounts());
  const [activeUserId, setActiveUserIdState] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setActiveUserId(DEMO_USER_ID);
      return DEMO_USER_ID;
    }
    return getActiveUserId();
  });

  const activeStudent = useMemo(
    () => accounts.find((acc) => acc.id === activeUserId) ?? null,
    [accounts, activeUserId]
  );

  const [userData, setUserData] = useState<StudentDataBundle | null>(() =>
    activeUserId ? loadUserData(activeUserId) : null
  );

  const [page, setPage] = useState<AppPage>(() => readInitialPage());
  const install = useInstallPrompt();
  const [installSheetOpen, setInstallSheetOpen] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState<boolean>(() => readBannerDismissed());

  const handleInstallClick = useCallback(async () => {
    const shown = await install.promptInstall();
    if (!shown) setInstallSheetOpen(true);
  }, [install]);

  const dismissInstallBanner = () => {
    setInstallBannerDismissed(true);
    try {
      window.localStorage.setItem(INSTALL_BANNER_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  // QA hook: ?qa=1 exposes page navigation for automated screenshots
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('qa') === '1') {
      (window as unknown as { __nav?: (p: AppPage) => void }).__nav = setPage;
    }
  }, []);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [aiDraft, setAiDraft] = useState<string | undefined>(undefined);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Google Drive OAuth state (token stays strictly in-memory inside googleAuth.ts)
  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  // Confirmation modal for mutating / destructive Google Drive actions
  const [confirmRequest, setConfirmRequest] = useState<DriveConfirmRequest | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Persistent Audio Engine Refs
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const synthRef = useRef<AmbientSoundscapeEngine | null>(null);
  const synthTickRef = useRef<number | null>(null);

  const [player, setPlayer] = useState<MusicPlayerState>({
    currentTrackId: null,
    isPlaying: false,
    currentTime: 0,
    duration: 180,
    volume: 0.7,
    muted: false,
  });

  useEffect(() => {
    fetch(apiUrl('/api/health'))
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        setAiConfigured(Boolean(data.aiConfigured));
      })
      .catch(() => setAiConfigured(false));
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleConnected(true);
        setGoogleEmail(user.email);
      },
      () => {
        setGoogleConnected(false);
        setGoogleEmail(null);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (activeUserId) {
      setUserData(loadUserData(activeUserId));
    } else {
      setUserData(null);
    }
  }, [activeUserId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page]);

  const persistBundle = useCallback(
    (updater: (prev: StudentDataBundle) => StudentDataBundle) => {
      if (!activeUserId) return;
      setUserData((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        saveUserData(activeUserId, next);
        return next;
      });
    },
    [activeUserId]
  );

  const stopAllAudio = useCallback(() => {
    if (synthTickRef.current !== null) {
      window.clearInterval(synthTickRef.current);
      synthTickRef.current = null;
    }
    synthRef.current?.stop();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, [stopAllAudio]);

  const startTrackPlayback = useCallback(
    async (track: AudioTrack, startAtSec = 0) => {
      stopAllAudio();
      const effectiveVol = player.muted ? 0 : player.volume;

      if (track.sourceType === 'synth') {
        if (!synthRef.current) {
          synthRef.current = new AmbientSoundscapeEngine();
        }
        synthRef.current.start(track.synthPreset ?? 'rain_lofi', effectiveVol);
        setPlayer((prev) => ({
          ...prev,
          currentTrackId: track.id,
          isPlaying: true,
          currentTime: startAtSec,
          duration: track.durationSec,
        }));

        synthTickRef.current = window.setInterval(() => {
          setPlayer((prev) => {
            if (!prev.isPlaying) return prev;
            const nextTime = prev.currentTime + 1;
            if (nextTime >= prev.duration) {
              return { ...prev, currentTime: 0 };
            }
            return { ...prev, currentTime: nextTime };
          });
        }, 1000);
        return;
      }

      // Uploaded audio track from IndexedDB
      const blob = await getAudioBlob(track.id);
      if (!blob) {
        setPlayer((prev) => ({ ...prev, isPlaying: false }));
        return;
      }

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      if (!audioElRef.current) {
        audioElRef.current = new Audio();
      }
      const audio = audioElRef.current;
      audio.src = url;
      audio.volume = effectiveVol;
      audio.currentTime = startAtSec;

      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setPlayer((prev) => ({ ...prev, duration: audio.duration }));
        }
      };
      audio.ontimeupdate = () => {
        setPlayer((prev) => ({ ...prev, currentTime: audio.currentTime }));
      };
      audio.onended = () => {
        setPlayer((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }));
      };

      try {
        await audio.play();
        setPlayer((prev) => ({
          ...prev,
          currentTrackId: track.id,
          isPlaying: true,
          currentTime: startAtSec,
          duration: track.durationSec,
        }));
      } catch {
        setPlayer((prev) => ({ ...prev, currentTrackId: track.id, isPlaying: false }));
      }
    },
    [player.muted, player.volume, stopAllAudio]
  );

  const handleTogglePlay = useCallback(() => {
    const tracks = userData?.tracks ?? [];
    const current = tracks.find((t) => t.id === player.currentTrackId) ?? tracks[0];
    if (!current) return;

    if (player.isPlaying) {
      stopAllAudio();
      setPlayer((prev) => ({ ...prev, isPlaying: false }));
    } else {
      void startTrackPlayback(current, player.currentTime);
    }
  }, [userData?.tracks, player.currentTrackId, player.isPlaying, player.currentTime, stopAllAudio, startTrackPlayback]);

  const handleSwitchTrack = useCallback(
    (delta: number) => {
      const tracks = userData?.tracks ?? [];
      if (tracks.length === 0) return;
      const idx = tracks.findIndex((t) => t.id === player.currentTrackId);
      const nextIdx = idx < 0 ? 0 : (idx + delta + tracks.length) % tracks.length;
      void startTrackPlayback(tracks[nextIdx], 0);
    },
    [userData?.tracks, player.currentTrackId, startTrackPlayback]
  );

  const handleSeek = useCallback((sec: number) => {
    setPlayer((prev) => ({ ...prev, currentTime: sec }));
    if (audioElRef.current && !audioElRef.current.paused) {
      audioElRef.current.currentTime = sec;
    }
  }, []);

  const handleVolumeChange = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setPlayer((prev) => ({ ...prev, volume: clamped, muted: clamped === 0 }));
    synthRef.current?.setVolume(clamped);
    if (audioElRef.current) {
      audioElRef.current.volume = clamped;
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setPlayer((prev) => {
      const nextMuted = !prev.muted;
      const targetVol = nextMuted ? 0 : prev.volume;
      synthRef.current?.setVolume(targetVol);
      if (audioElRef.current) {
        audioElRef.current.volume = targetVol;
      }
      return { ...prev, muted: nextMuted };
    });
  }, []);

  // Auth handlers
  const handleLogin = (email: string, password: string) => {
    const found = accounts.find((acc) => acc.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return {
        ok: false,
        error: 'Không tìm thấy tài khoản với email này. Bạn có thể tạo tài khoản mới hoặc dùng thử tài khoản mẫu.',
      };
    }
    if (found.passwordHash !== simpleHash(password)) {
      return { ok: false, error: 'Mật khẩu chưa chính xác. Vui lòng thử lại nhé.' };
    }
    setActiveUserId(found.id);
    setActiveUserIdState(found.id);
    setPage('home');
    return { ok: true };
  };

  const handleRegister = (input: {
    name: string;
    email: string;
    password: string;
    gradeLevel: 'THCS' | 'THPT';
    className: string;
    schoolName: string;
  }) => {
    const exists = accounts.some((acc) => acc.email.toLowerCase() === input.email.toLowerCase());
    if (exists) {
      return { ok: false, error: 'Email này đã được đăng ký rồi. Hãy chuyển sang tab Đăng nhập nhé.' };
    }
    const newAccount: StudentAccount = {
      id: `student-${Date.now()}`,
      name: input.name,
      email: input.email,
      passwordHash: simpleHash(input.password),
      gradeLevel: input.gradeLevel,
      className: input.className,
      schoolName: input.schoolName,
      wellnessGoal: 'Lắng nghe bản thân mỗi ngày và nghỉ ngơi đầy đủ',
      createdAt: new Date().toISOString(),
    };
    const nextAccounts = [...accounts, newAccount];
    saveAccounts(nextAccounts);
    setAccounts(nextAccounts);
    setActiveUserId(newAccount.id);
    setActiveUserIdState(newAccount.id);
    setPage('home');
    return { ok: true };
  };

  const handleDemoLogin = () => {
    setActiveUserId(DEMO_USER_ID);
    setActiveUserIdState(DEMO_USER_ID);
    setPage('home');
  };

  const handleGoogleSignIn = async () => {
    setGoogleSigningIn(true);
    setGoogleAuthError(null);
    try {
      const session = await googleSignIn();
      setGoogleConnected(true);
      setGoogleEmail(session.user.email);

      if (!activeUserId) {
        const email = (session.user.email ?? `google-${session.user.uid}@moodmate.local`).toLowerCase();
        const existing = accounts.find((acc) => acc.email.toLowerCase() === email);
        if (existing) {
          setActiveUserId(existing.id);
          setActiveUserIdState(existing.id);
          setPage('home');
        } else {
          const displayName =
            session.user.displayName?.trim() ||
            email.split('@')[0] ||
            'Bạn học sinh';
          const newAccount: StudentAccount = {
            id: `google-${session.user.uid}`,
            name: displayName,
            email,
            passwordHash: simpleHash(`google-oauth-${session.user.uid}`),
            gradeLevel: 'THPT',
            className: 'Google',
            schoolName: 'Tài khoản Google',
            wellnessGoal: 'Lắng nghe bản thân mỗi ngày và lưu trữ nhật ký an toàn trên Google Drive',
            createdAt: new Date().toISOString(),
          };
          const nextAccounts = [...accounts, newAccount];
          saveAccounts(nextAccounts);
          setAccounts(nextAccounts);
          setActiveUserId(newAccount.id);
          setActiveUserIdState(newAccount.id);
          setPage('home');
        }
      }
    } catch (err) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setGoogleAuthError('Bạn đã đóng cửa sổ đăng nhập Google. Nhấn lại bất cứ khi nào bạn sẵn sàng nhé.');
      } else {
        setGoogleAuthError(
          err instanceof Error
            ? err.message
            : 'Không thể kết nối Google lúc này. Vui lòng thử lại sau ít phút.'
        );
      }
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const handleGoogleDisconnect = async () => {
    await logoutGoogle();
    setGoogleConnected(false);
    setGoogleEmail(null);
  };

  const handleAuthExpired = useCallback(() => {
    setGoogleConnected(false);
    setGoogleEmail(null);
  }, []);

  const handleLogout = () => {
    stopAllAudio();
    void logoutGoogle();
    setGoogleConnected(false);
    setGoogleEmail(null);
    setPlayer((prev) => ({ ...prev, isPlaying: false, currentTrackId: null, currentTime: 0 }));
    setActiveUserId(null);
    setActiveUserIdState(null);
    setPage('home');
  };

  // Feature data handlers
  const handleAddCheckIn = (input: {
    emotionId: EmotionId;
    score: number;
    note: string;
    factors: string[];
  }) => {
    if (!activeStudent) return;
    const entry: MoodCheckIn = {
      id: `ci-${Date.now()}`,
      userId: activeStudent.id,
      emotionId: input.emotionId,
      score: input.score,
      note: input.note,
      factors: input.factors,
      createdAt: new Date().toISOString(),
    };
    persistBundle((prev) => ({ ...prev, checkIns: [entry, ...prev.checkIns] }));
  };

  const handleDeleteCheckIn = (id: string) => {
    persistBundle((prev) => ({
      ...prev,
      checkIns: prev.checkIns.filter((item) => item.id !== id),
    }));
  };

  const handleSaveJournal = (entry: {
    id?: string;
    title: string;
    content: string;
    emotionId: EmotionId;
    visibility: JournalVisibility;
    promptUsed?: string;
  }) => {
    if (!activeStudent) return;
    const nowIso = new Date().toISOString();
    persistBundle((prev) => {
      if (entry.id) {
        return {
          ...prev,
          journals: prev.journals.map((j) =>
            j.id === entry.id
              ? {
                  ...j,
                  title: entry.title,
                  content: entry.content,
                  emotionId: entry.emotionId,
                  visibility: entry.visibility,
                  promptUsed: entry.promptUsed,
                  updatedAt: nowIso,
                }
              : j
          ),
        };
      }
      const created: JournalEntry = {
        id: `jn-${Date.now()}`,
        userId: activeStudent.id,
        title: entry.title,
        content: entry.content,
        emotionId: entry.emotionId,
        visibility: entry.visibility,
        promptUsed: entry.promptUsed,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return { ...prev, journals: [created, ...prev.journals] };
    });
  };

  const handleDeleteJournal = (id: string) => {
    persistBundle((prev) => ({
      ...prev,
      journals: prev.journals.filter((j) => j.id !== id),
    }));
  };

  const handleUploadTrack = async (input: {
    file: File;
    title: string;
    artist: string;
    category: MusicCategoryId;
  }) => {
    if (!activeStudent) return;
    const trackId = `track-${Date.now()}`;
    await saveAudioBlob(trackId, input.file);

    // Measure audio duration cleanly
    let durationSec = 180;
    try {
      const tempUrl = URL.createObjectURL(input.file);
      durationSec = await new Promise<number>((resolve) => {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.src = tempUrl;
        audio.onloadedmetadata = () => {
          URL.revokeObjectURL(tempUrl);
          resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? Math.round(audio.duration) : 180);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(tempUrl);
          resolve(180);
        };
      });
    } catch {
      durationSec = 180;
    }

    const newTrack: AudioTrack = {
      id: trackId,
      userId: activeStudent.id,
      title: input.title,
      artist: input.artist,
      category: input.category,
      durationSec,
      sourceType: 'uploaded',
      fileName: input.file.name,
      mimeType: input.file.type,
      createdAt: new Date().toISOString(),
    };

    persistBundle((prev) => ({ ...prev, tracks: [newTrack, ...prev.tracks] }));
  };

  const handleDeleteTrack = async (trackId: string) => {
    if (player.currentTrackId === trackId) {
      stopAllAudio();
      setPlayer((prev) => ({ ...prev, currentTrackId: null, isPlaying: false, currentTime: 0 }));
    }
    await deleteAudioBlob(trackId);
    persistBundle((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((t) => t.id !== trackId),
      playlists: prev.playlists.map((pl) => ({
        ...pl,
        trackIds: pl.trackIds.filter((id) => id !== trackId),
      })),
    }));
  };

  const handleCreatePlaylist = (name: string, description: string) => {
    if (!activeStudent) return;
    const pl: Playlist = {
      id: `pl-${Date.now()}`,
      userId: activeStudent.id,
      name,
      description,
      trackIds: [],
      createdAt: new Date().toISOString(),
    };
    persistBundle((prev) => ({ ...prev, playlists: [pl, ...prev.playlists] }));
  };

  const handleDeletePlaylist = (playlistId: string) => {
    persistBundle((prev) => ({
      ...prev,
      playlists: prev.playlists.filter((p) => p.id !== playlistId),
    }));
  };

  const handleToggleTrackInPlaylist = (playlistId: string, trackId: string) => {
    persistBundle((prev) => ({
      ...prev,
      playlists: prev.playlists.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.trackIds.includes(trackId);
        return {
          ...pl,
          trackIds: exists ? pl.trackIds.filter((id) => id !== trackId) : [...pl.trackIds, trackId],
        };
      }),
    }));
  };

  const handleAppendChatMessages = (msgs: ChatMessage[]) => {
    persistBundle((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, ...msgs],
    }));
  };

  const handleClearChat = () => {
    persistBundle((prev) => ({
      ...prev,
      chatHistory: [
        {
          id: `msg-reset-${Date.now()}`,
          role: 'assistant',
          text: 'Mình đã mở cuộc trò chuyện mới cho bạn rồi đây. Bạn muốn chia sẻ điều gì lúc này?',
          detectedEmotion: 'Sẵn sàng lắng nghe',
          suggestions: ['Hít thở chậm 4-4-4 trong 1 phút', 'Chia sẻ điều khiến bạn bận tâm nhất hôm nay'],
          isCrisis: false,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleUpdateProfile = (updates: Partial<StudentAccount>) => {
    if (!activeStudent) return;
    const nextAccounts = accounts.map((acc) =>
      acc.id === activeStudent.id ? { ...acc, ...updates } : acc
    );
    saveAccounts(nextAccounts);
    setAccounts(nextAccounts);
  };

  const handleUpdateContacts = (contacts: TrustedContact[]) => {
    persistBundle((prev) => ({ ...prev, trustedContacts: contacts }));
  };

  const handleExportData = () => {
    if (!activeStudent || !userData) return;
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      student: {
        name: activeStudent.name,
        gradeLevel: activeStudent.gradeLevel,
        className: activeStudent.className,
        schoolName: activeStudent.schoolName,
      },
      checkIns: userData.checkIns,
      journals: userData.journals,
      playlists: userData.playlists,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moodmate-backup-${activeStudent.className.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    const fresh = resetDemoUserData();
    setUserData(fresh);
  };

  const handleRestoreBackup = (data: {
    checkIns: MoodCheckIn[];
    journals: JournalEntry[];
    playlists: Playlist[];
  }) => {
    persistBundle((prev) => ({
      ...prev,
      checkIns: data.checkIns,
      journals: data.journals,
      playlists: data.playlists,
    }));
  };

  const handleConfirmDriveAction = async () => {
    if (!confirmRequest) return;
    setConfirmBusy(true);
    try {
      await confirmRequest.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmRequest(null);
    }
  };

  if (!activeStudent || !userData) {
    return (
      <AuthPage
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
        onGoogleSignIn={handleGoogleSignIn}
        googleSigningIn={googleSigningIn}
        googleAuthError={googleAuthError}
      />
    );
  }

  const latestCheckIn = [...userData.checkIns].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];

  const playingTrack = userData.tracks.find((t) => t.id === player.currentTrackId);

  return (
    <div className="relative min-h-screen text-[#1F1B2E] flex">
      <AmbientBackdrop />

      {/* Desktop Left Sidebar */}
      <aside className="app-chrome hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white/76 backdrop-blur-xl border-r border-[#E6DDF7]/90 shadow-[4px_0_24px_-12px_rgba(107,78,230,0.08)] z-30">
        <div className="px-6 py-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setPage('home')}
            className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight whitespace-nowrap"
          >
            <BrandMark className="w-9 h-9" />
            <span className="text-brand-luminous">{APP_NAME}</span>
          </button>
        </div>

        <nav aria-label="Điều hướng chính" className="flex-1 px-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setPage(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#EFE6FF] via-[#FCEAF7] to-[#FFF6E5] text-[#4C2EC2] font-semibold shadow-[0_6px_18px_-6px_rgba(139,92,246,0.34)] ring-1 ring-[#D8C4FD]'
                    : 'text-[#5C5470] hover:bg-white/85 hover:text-[#1F1B2E]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mini Player Indicator inside Sidebar when playing outside Music page */}
        {playingTrack && player.isPlaying && page !== 'music' && (
          <div className="mx-3 mb-3 rounded-2xl bg-[#F6F3FD] border border-[#E5DDF8] p-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPage('music')}
              className="text-left min-w-0 flex-1"
            >
              <p className="text-xs font-semibold text-[#1F1B2E] truncate">{playingTrack.title}</p>
              <p className="text-[11px] text-[#5C5470] truncate">Đang phát nhạc thư giãn</p>
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="Tạm dừng nhạc đang phát"
              className="min-h-[36px] min-w-[36px] rounded-lg bg-[#6B4EE6] text-white flex items-center justify-center shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {!install.installed && (
          <div className="mx-3 mb-3">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 text-[#4C2EC2] bg-[#F3EFFB] hover:bg-[#EAE2FA] transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              Cài ứng dụng MoodMate
            </button>
          </div>
        )}

        <div className="p-4 border-t border-[#F0ECF8]">
          <button
            type="button"
            onClick={() => setPage('profile')}
            className="w-full text-left rounded-xl p-2 hover:bg-[#FAF9FD] transition-colors flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C5CFA] to-[#EC4899] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(139,92,246,0.5)]">
              {activeStudent.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1F1B2E] truncate">{activeStudent.name}</p>
              <p className="text-xs text-[#5C5470] truncate">
                Lớp {activeStudent.className} · {activeStudent.gradeLevel}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="relative z-10 flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Sticky Top Bar */}
        <header className="app-chrome app-header sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-[#E6DDF7]/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden flex items-center gap-2 min-w-0">
              <BrandMark className="w-8 h-8 shrink-0" />
              <span className={`text-base font-extrabold truncate ${page === 'home' ? 'text-brand-luminous' : 'text-[#1F1B2E]'}`}>
                {MOBILE_TITLES[page]}
              </span>
            </span>
            <span className="hidden lg:inline text-base font-bold text-[#1F1B2E] truncate">
              {PAGE_TITLES[page]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {playingTrack && page !== 'music' && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={player.isPlaying ? 'Tạm dừng nhạc' : 'Tiếp tục phát nhạc'}
                className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl bg-[#F3EFFB] text-[#4C2EC2] flex items-center justify-center"
              >
                {player.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}

            {!install.installed && !(page === 'home' && !installBannerDismissed) && (
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                aria-label="Cài ứng dụng MoodMate lên thiết bị"
                className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#E6DDF7] text-[#4C2EC2] flex items-center justify-center"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {page !== 'ai' && (
              <button
                type="button"
                onClick={() => setPage('ai')}
                aria-label="Mở Trợ lý MoodMate AI"
                className="min-h-[40px] px-3 sm:px-3.5 py-2 rounded-xl btn-luminous text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                <span>
                  <span className="hidden sm:inline">MoodMate </span>AI
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPage('profile')}
              aria-label="Mở hồ sơ cá nhân"
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl bg-[#EAE2FA] text-[#4C2EC2] text-sm font-bold flex items-center justify-center"
            >
              {activeStudent.name.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main
          key={page}
          className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 main-bottom-space animate-page-enter"
        >
          {page === 'home' && !install.installed && !installBannerDismissed && (
            <div className="mb-6 rounded-2xl bg-white/90 border border-[#E6DDF7] shadow-[0_10px_26px_-16px_rgba(107,78,230,0.3)] p-3.5 sm:p-4 flex items-center gap-3.5">
              <BrandMark className="w-11 h-11 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#1F1B2E] leading-snug">Cài app MoodMate</p>
                <p className="text-xs text-[#5C5470] leading-snug">Mở nhanh từ màn hình chính như ứng dụng thật.</p>
              </div>
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                className="min-h-[40px] px-3.5 rounded-xl btn-luminous text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Cài đặt
              </button>
              <button
                type="button"
                onClick={dismissInstallBanner}
                aria-label="Ẩn gợi ý cài đặt"
                className="min-h-[40px] min-w-[32px] -mr-1 rounded-lg text-[#8A82A0] hover:text-[#1F1B2E] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {page === 'home' && (
            <HomePage
              student={activeStudent}
              checkIns={userData.checkIns}
              journals={userData.journals}
              onNavigate={setPage}
              onOpenBreathing={() => setBreathingOpen(true)}
            />
          )}

          {page === 'checkin' && (
            <CheckInPage
              checkIns={userData.checkIns}
              onAddCheckIn={handleAddCheckIn}
              onDeleteCheckIn={handleDeleteCheckIn}
              onTalkToAIWithMood={(summaryText) => {
                setAiDraft(summaryText);
                setPage('ai');
              }}
            />
          )}

          {page === 'journal' && (
            <JournalPage
              journals={userData.journals}
              googleConnected={googleConnected}
              onSaveJournal={handleSaveJournal}
              onDeleteJournal={handleDeleteJournal}
              onGoSupport={() => setPage('support')}
              onRequestConfirm={setConfirmRequest}
              onAuthExpired={handleAuthExpired}
            />
          )}

          {page === 'music' && (
            <MusicPage
              tracks={userData.tracks}
              playlists={userData.playlists}
              player={player}
              onPlayTrack={(t) => void startTrackPlayback(t, 0)}
              onTogglePlay={handleTogglePlay}
              onNextTrack={() => handleSwitchTrack(1)}
              onPrevTrack={() => handleSwitchTrack(-1)}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onToggleMute={handleToggleMute}
              onUploadTrack={handleUploadTrack}
              onDeleteTrack={handleDeleteTrack}
              onCreatePlaylist={handleCreatePlaylist}
              onDeletePlaylist={handleDeletePlaylist}
              onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
              googleConnected={googleConnected}
              googleSigningIn={googleSigningIn}
              onGoogleSignIn={handleGoogleSignIn}
              onAuthExpired={handleAuthExpired}
            />
          )}

          {page === 'ai' && (
            <AIChatPage
              studentName={activeStudent.name}
              latestCheckIn={latestCheckIn}
              messages={userData.chatHistory}
              initialDraft={aiDraft}
              onClearInitialDraft={() => setAiDraft(undefined)}
              onAppendMessages={handleAppendChatMessages}
              onClearChat={handleClearChat}
              onOpenBreathing={() => setBreathingOpen(true)}
              onGoSupport={() => setPage('support')}
              onGoMusic={() => setPage('music')}
            />
          )}

          {page === 'stats' && (
            <StatsPage checkIns={userData.checkIns} onGoCheckIn={() => setPage('checkin')} />
          )}

          {page === 'support' && (
            <SupportPage
              trustedContacts={userData.trustedContacts}
              onOpenBreathing={() => setBreathingOpen(true)}
              onGoProfile={() => setPage('profile')}
            />
          )}

          {page === 'profile' && (
            <ProfilePage
              student={activeStudent}
              checkIns={userData.checkIns}
              journals={userData.journals}
              playlists={userData.playlists}
              trustedContacts={userData.trustedContacts}
              aiConfigured={aiConfigured}
              googleConnected={googleConnected}
              googleEmail={googleEmail}
              googleSigningIn={googleSigningIn}
              onGoogleSignIn={handleGoogleSignIn}
              onGoogleDisconnect={handleGoogleDisconnect}
              onAuthExpired={handleAuthExpired}
              onRequestConfirm={setConfirmRequest}
              onRestoreBackup={handleRestoreBackup}
              onUpdateProfile={handleUpdateProfile}
              onUpdateContacts={handleUpdateContacts}
              onExportData={handleExportData}
              onResetDemoData={handleResetDemo}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Thanh điều hướng nhanh"
        className="app-chrome bottom-nav lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-xl border-t border-[#EAE4F6] shadow-[0_-8px_24px_-16px_rgba(107,78,230,0.25)] grid grid-cols-5 items-start px-1"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setPage(item.id)}
              className={`h-[64px] flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-[#5B3FD9] font-semibold' : 'text-[#6B6482]'
              }`}
            >
              <span
                className={`nav-pill h-8 w-14 rounded-full flex items-center justify-center ${
                  active ? 'bg-gradient-to-r from-[#EFE6FF] to-[#FCE7F3] text-[#5B3FD9]' : ''
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" strokeWidth={active ? 2.3 : 1.9} />
              </span>
              <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <BreathingGuideModal open={breathingOpen} onClose={() => setBreathingOpen(false)} />
      <InstallAppSheet open={installSheetOpen} platform={install.platform} onClose={() => setInstallSheetOpen(false)} />
      <AppStatusToasts />
      <DriveConfirmDialog
        request={confirmRequest}
        busy={confirmBusy}
        onCancel={() => setConfirmRequest(null)}
        onConfirm={() => void handleConfirmDriveAction()}
      />
    </div>
  );
}
