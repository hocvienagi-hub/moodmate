import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Cloud,
  Disc3,
  Download,
  ListMusic,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AudioTrack, MusicCategoryId, Playlist } from '../types/moodmate';
import { GENERATED_IMAGES, MUSIC_CATEGORIES } from '../utils/constants';
import { formatTimeSec } from '../utils/analytics';
import { validateAudioUpload, validatePlaylistName } from '../utils/validation';
import {
  downloadDriveAudioBlob,
  DriveAuthExpiredError,
  listDriveAudioFiles,
  type DriveFileItem,
} from '../utils/googleDrive';
import { formatDriveBytes } from '../utils/googleDriveHelpers';
import { ResilientImage } from './ResilientImage';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface MusicPlayerState {
  currentTrackId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
}

interface MusicPageProps {
  tracks: AudioTrack[];
  playlists: Playlist[];
  player: MusicPlayerState;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onUploadTrack: (input: {
    file: File;
    title: string;
    artist: string;
    category: MusicCategoryId;
  }) => Promise<void>;
  onDeleteTrack: (trackId: string) => Promise<void>;
  onCreatePlaylist: (name: string, description: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  googleConnected: boolean;
  googleSigningIn: boolean;
  onGoogleSignIn: () => Promise<void>;
  onAuthExpired: () => void;
}

export function MusicPage({
  tracks,
  playlists,
  player,
  onPlayTrack,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onUploadTrack,
  onDeleteTrack,
  onCreatePlaylist,
  onDeletePlaylist,
  onToggleTrackInPlaylist,
  googleConnected,
  googleSigningIn,
  onGoogleSignIn,
  onAuthExpired,
}: MusicPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | MusicCategoryId>('all');
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);

  // Upload form state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadArtist, setUploadArtist] = useState('');
  const [uploadCategory, setUploadCategory] = useState<MusicCategoryId>('relax');
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Google Drive audio import state
  const [importSource, setImportSource] = useState<'device' | 'drive'>('device');
  const [driveSearch, setDriveSearch] = useState('');
  const [driveAudioFiles, setDriveAudioFiles] = useState<DriveFileItem[]>([]);
  const [loadingDriveAudio, setLoadingDriveAudio] = useState(false);
  const [importingDriveId, setImportingDriveId] = useState<string | null>(null);
  const [driveAudioError, setDriveAudioError] = useState<string | null>(null);
  const [driveRightsConfirmed, setDriveRightsConfirmed] = useState(false);

  // Playlist creation state
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [playlistError, setPlaylistError] = useState<string | null>(null);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === player.currentTrackId) ?? tracks[0] ?? null,
    [tracks, player.currentTrackId]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) ?? null,
    [playlists, activePlaylistId]
  );

  const filteredTracks = useMemo(() => {
    let list = tracks;
    if (activePlaylist) {
      list = list.filter((t) => activePlaylist.trackIds.includes(t.id));
    }
    if (selectedCategory !== 'all') {
      list = list.filter((t) => t.category === selectedCategory);
    }
    return list;
  }, [tracks, activePlaylist, selectedCategory]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadFile(file);
    setUploadError(null);
    setUploadSuccess(null);
    if (file) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      setUploadTitle(cleanName);
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!uploadFile) {
      setUploadError('Vui lòng chọn tệp âm thanh (MP3, WAV, M4A, OGG...) từ thiết bị của bạn.');
      return;
    }

    const validation = validateAudioUpload({
      fileName: uploadFile.name,
      mimeType: uploadFile.type,
      sizeBytes: uploadFile.size,
      hasRightsConfirmed: rightsConfirmed,
    });

    if (!validation.valid) {
      setUploadError(validation.error ?? 'Tệp không hợp lệ.');
      return;
    }

    setUploading(true);
    try {
      await onUploadTrack({
        file: uploadFile,
        title: uploadTitle.trim() || uploadFile.name.replace(/\.[^/.]+$/, ''),
        artist: uploadArtist.trim() || 'Nhạc cá nhân của tôi',
        category: uploadCategory,
      });
      setUploadSuccess(`Đã tải lên bài hát "${uploadTitle.trim() || uploadFile.name}" vào thư viện của bạn.`);
      setUploadFile(null);
      setUploadTitle('');
      setUploadArtist('');
      setRightsConfirmed(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Không thể lưu tệp âm thanh lúc này.');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadDriveAudio = async (term = driveSearch) => {
    if (!googleConnected) return;
    setLoadingDriveAudio(true);
    setDriveAudioError(null);
    try {
      const list = await listDriveAudioFiles(term);
      setDriveAudioFiles(list);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) onAuthExpired();
      setDriveAudioError(err instanceof Error ? err.message : 'Không thể tìm tệp âm thanh trên Google Drive.');
    } finally {
      setLoadingDriveAudio(false);
    }
  };

  const handleImportDriveTrack = async (fileItem: DriveFileItem) => {
    setDriveAudioError(null);
    setUploadSuccess(null);
    if (!driveRightsConfirmed) {
      setDriveAudioError('Vui lòng xác nhận bạn có quyền sử dụng tệp âm thanh từ Google Drive trước khi nhập.');
      return;
    }
    setImportingDriveId(fileItem.id);
    try {
      const blob = await downloadDriveAudioBlob(fileItem.id);
      const audioFile = new File([blob], fileItem.name, {
        type: fileItem.mimeType || 'audio/mpeg',
      });
      await onUploadTrack({
        file: audioFile,
        title: fileItem.name.replace(/\.[^/.]+$/, ''),
        artist: 'Google Drive của tôi',
        category: uploadCategory,
      });
      setUploadSuccess(`Đã nhập bài hát "${fileItem.name}" từ Google Drive vào thư viện nhạc.`);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) onAuthExpired();
      setDriveAudioError(err instanceof Error ? err.message : 'Không thể tải tệp âm thanh từ Google Drive.');
    } finally {
      setImportingDriveId(null);
    }
  };

  const handlePlaylistSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPlaylistError(null);
    const check = validatePlaylistName(
      newPlaylistName,
      playlists.map((p) => p.name)
    );
    if (!check.valid) {
      setPlaylistError(check.error ?? 'Tên playlist chưa hợp lệ.');
      return;
    }
    onCreatePlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
    setNewPlaylistName('');
    setNewPlaylistDesc('');
  };

  const currentCategoryMeta = MUSIC_CATEGORIES.find((c) => c.id === currentTrack?.category);
  const progressPercent =
    player.duration > 0 ? Math.min(100, (player.currentTime / player.duration) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1F1B2E]">Góc âm nhạc yêu thích (My Music)</h1>
        <p className="mt-1 text-sm text-[#5C5470]">
          Nghe các bản âm thanh dịu nhẹ có sẵn hoặc tải lên bài hát MP3, WAV từ thiết bị để tự tạo không gian thư giãn riêng.
        </p>
      </div>

      {/* Main Player Card */}
      <section
        aria-label="Trình phát nhạc cá nhân"
        className="rounded-3xl hero-aurora-card p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
      >
        <div className="md:col-span-4 flex justify-center">
          <div className="relative p-1.5 rounded-[28px] prismatic-frame">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-tr from-[#8B5CF6]/45 via-[#EC4899]/40 to-[#FBBF24]/40 blur-xl transition-opacity duration-300 ${
                player.isPlaying ? 'opacity-100 animate-spin-slow' : 'opacity-55'
              }`}
            />
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-[22px] overflow-hidden bg-[#F3EFFB]">
              <ResilientImage
                src={GENERATED_IMAGES.musicCover}
                alt="Ảnh bìa giai điệu thư giãn MoodMate"
                fallbackTitle="Giai điệu MoodMate"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1F1B2E]/70 to-transparent flex items-end justify-center pb-3 gap-1.5">
                {[0.55, 0.9, 0.45, 0.8, 0.65, 0.95, 0.5, 0.75].map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: player.isPlaying ? `${Math.round(h * 28)}px` : '6px',
                      transitionDelay: `${i * 45}ms`,
                    }}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-[#C4B5FD] via-[#F9A8D4] to-[#FDE68A] transition-all duration-300 shadow-[0_0_8px_rgba(253,230,138,0.85)] ${
                      player.isPlaying ? 'animate-pulse' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-8 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#6B4EE6]">
              {currentCategoryMeta?.label ?? 'Âm nhạc thư giãn'} ·{' '}
              {currentTrack?.sourceType === 'uploaded' ? 'Tệp nhạc của bạn' : 'Âm thanh thư giãn tích hợp'}
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1F1B2E]">
              {currentTrack?.title ?? 'Chọn một bản nhạc để bắt đầu'}
            </h2>
            <p className="text-sm text-[#5C5470] mt-0.5">{currentTrack?.artist ?? 'MoodMate'}</p>
          </div>

          {/* Seekbar */}
          <div className="space-y-1.5">
            <input
              type="range"
              aria-label="Thanh tiến trình bài hát"
              min={0}
              max={Math.max(1, Math.floor(player.duration || currentTrack?.durationSec || 180))}
              value={Math.floor(player.currentTime)}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full mood-slider"
            />
            <div className="flex items-center justify-between text-xs text-[#5C5470] font-mono tabular-nums">
              <span>{formatTimeSec(player.currentTime)}</span>
              <span className="sr-only">{Math.round(progressPercent)}%</span>
              <span>{formatTimeSec(player.duration || currentTrack?.durationSec || 0)}</span>
            </div>
          </div>

          {/* Playback + Volume Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Bài trước"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E4DDF5] text-[#1F1B2E] hover:bg-[#F3EFFB] transition-colors"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!player.currentTrackId && currentTrack) {
                    onPlayTrack(currentTrack);
                  } else {
                    onTogglePlay();
                  }
                }}
                aria-label={player.isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                className="min-h-[48px] px-6 rounded-xl btn-luminous text-sm font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                {player.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {player.isPlaying ? 'Tạm dừng' : 'Phát nhạc'}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Chuyển bài tiếp theo"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E4DDF5] text-[#1F1B2E] hover:bg-[#F3EFFB] transition-colors"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={player.muted ? 'Bật tiếng' : 'Tắt tiếng'}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5C5470] hover:bg-[#F3EFFB]"
              >
                {player.muted || player.volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                aria-label="Điều chỉnh âm lượng"
                min={0}
                max={100}
                value={player.muted ? 0 : Math.round(player.volume * 100)}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                className="w-28 mood-slider"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Bar */}
      <section aria-label="Phân loại nhạc" className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#6B4EE6] text-white'
                : 'bg-white border border-[#E8E2F4] text-[#4C4563] hover:bg-[#F3EFFB]'
            }`}
          >
            Tất cả thể loại
          </button>
          {MUSIC_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#6B4EE6] text-white'
                  : 'bg-white border border-[#E8E2F4] text-[#4C4563] hover:bg-[#F3EFFB]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Track List */}
        <section className="lg:col-span-7 rounded-3xl glass-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1F1B2E]">
                {activePlaylist ? `Playlist: ${activePlaylist.name}` : 'Danh sách bài hát'}
              </h2>
              <p className="text-xs text-[#5C5470] mt-0.5 font-mono tabular-nums">
                {filteredTracks.length} bài hát
              </p>
            </div>
            {activePlaylist && (
              <button
                type="button"
                onClick={() => setActivePlaylistId(null)}
                className="text-xs font-semibold text-[#6B4EE6] hover:underline whitespace-nowrap"
              >
                Xem toàn bộ thư viện
              </button>
            )}
          </div>

          {filteredTracks.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Disc3 className="w-8 h-8 text-[#9F91C9] mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[#1F1B2E]">Chưa có bài hát nào trong mục này</p>
              <p className="text-xs text-[#5C5470]">
                Bạn có thể tải lên tệp MP3/WAV yêu thích hoặc thêm bài hát vào playlist.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0ECF8]">
              {filteredTracks.map((track) => {
                const isActive = player.currentTrackId === track.id;
                const catMeta = MUSIC_CATEGORIES.find((c) => c.id === track.category);
                return (
                  <div
                    key={track.id}
                    className={`py-3.5 first:pt-1 last:pb-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 ${
                      isActive ? 'bg-[#FAF8FF] -mx-3 px-3 rounded-2xl' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto sm:flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (isActive) {
                            onTogglePlay();
                          } else {
                            onPlayTrack(track);
                          }
                        }}
                        aria-label={
                          isActive && player.isPlaying
                            ? `Tạm dừng ${track.title}`
                            : `Phát ${track.title}`
                        }
                        className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#6B4EE6] text-white'
                            : 'bg-[#F3EFFB] text-[#4C2EC2] hover:bg-[#EAE2FA]'
                        }`}
                      >
                        {isActive && player.isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1F1B2E] truncate">
                          {track.title}
                        </p>
                        <p className="text-xs text-[#5C5470] truncate">
                          {track.artist} · {catMeta?.label ?? track.category} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatTimeSec(track.durationSec)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pl-[54px] sm:pl-0">
                      {playlists.length > 0 && (
                        <select
                          aria-label={`Thêm hoặc bỏ ${track.title} trong playlist`}
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              onToggleTrackInPlaylist(e.target.value, track.id);
                            }
                          }}
                          className="h-9 max-w-[130px] px-2 rounded-lg border border-[#E4DDF5] bg-[#FAF9FD] text-xs text-[#4C4563]"
                        >
                          <option value="">+ Playlist</option>
                          {playlists.map((pl) => {
                            const inside = pl.trackIds.includes(track.id);
                            return (
                              <option key={pl.id} value={pl.id}>
                                {inside ? `✓ Bỏ khỏi ${pl.name}` : `+ ${pl.name}`}
                              </option>
                            );
                          })}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() => void onDeleteTrack(track.id)}
                        aria-label={`Xóa bài hát ${track.title}`}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#7A7194] hover:text-[#B83566] hover:bg-[#FDF2F6] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Upload Audio + Personal Playlists */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upload Personal Audio OR Import from Google Drive */}
          <section className="rounded-3xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3EFFB]">
              <button
                type="button"
                onClick={() => setImportSource('device')}
                className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  importSource === 'device'
                    ? 'bg-white text-[#1F1B2E] shadow-xs'
                    : 'text-[#5C5470] hover:text-[#1F1B2E]'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Từ thiết bị
              </button>
              <button
                type="button"
                onClick={() => {
                  setImportSource('drive');
                  if (googleConnected && driveAudioFiles.length === 0) {
                    void handleLoadDriveAudio('');
                  }
                }}
                className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  importSource === 'drive'
                    ? 'bg-white text-[#1F1B2E] shadow-xs'
                    : 'text-[#5C5470] hover:text-[#1F1B2E]'
                }`}
              >
                <Cloud className="w-3.5 h-3.5" />
                Từ Google Drive
              </button>
            </div>

            {importSource === 'device' ? (
              <form onSubmit={handleUploadSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label htmlFor="audio-file-input" className="block text-xs font-semibold text-[#1F1B2E] mb-1.5">
                    Chọn tệp âm thanh (MP3, WAV, M4A, OGG)
                  </label>
                  <input
                    ref={fileInputRef}
                    id="audio-file-input"
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"
                    onChange={handleFileChange}
                    className="w-full text-xs text-[#5C5470] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#F3EFFB] file:text-[#4C2EC2] hover:file:bg-[#EAE2FA]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="audio-title" className="block text-xs font-semibold text-[#1F1B2E] mb-1">
                      Tên bài hát
                    </label>
                    <input
                      id="audio-title"
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="Ví dụ: Guitar buổi chiều"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="audio-artist" className="block text-xs font-semibold text-[#1F1B2E] mb-1">
                      Nghệ sĩ / Nguồn
                    </label>
                    <input
                      id="audio-artist"
                      type="text"
                      value={uploadArtist}
                      onChange={(e) => setUploadArtist(e.target.value)}
                      placeholder="Tự thu âm / Nhạc cá nhân"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="audio-category" className="block text-xs font-semibold text-[#1F1B2E] mb-1">
                    Phân loại tâm trạng
                  </label>
                  <select
                    id="audio-category"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as MusicCategoryId)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                  >
                    {MUSIC_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#4C4563] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rightsConfirmed}
                    onChange={(e) => setRightsConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#6B4EE6]"
                  />
                  <span>
                    Tôi xác nhận mình có quyền sử dụng tệp âm thanh này (nhạc cá nhân, tự thu âm hoặc nguồn hợp pháp) và chỉ dùng cho không gian riêng tư của tôi.
                  </span>
                </label>

                {uploadError && (
                  <p role="alert" className="text-xs text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-3.5 py-2">
                    {uploadError}
                  </p>
                )}

                {uploadSuccess && (
                  <p role="status" className="text-xs text-[#39248A] bg-[#F3EFFB] rounded-xl px-3.5 py-2">
                    {uploadSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] disabled:opacity-60 transition-colors"
                >
                  {uploading ? 'Đang lưu tệp nhạc...' : 'Thêm vào thư viện nhạc'}
                </button>
              </form>
            ) : !googleConnected ? (
              <div className="space-y-3 py-2">
                <p className="text-xs text-[#5C5470] leading-relaxed">
                  Đăng nhập bằng Google để duyệt và nhập trực tiếp các tệp MP3, WAV trong Google Drive của bạn vào trình phát nhạc MoodMate.
                </p>
                <GoogleSignInButton
                  onClick={() => void onGoogleSignIn()}
                  loading={googleSigningIn}
                  label="Kết nối Google Drive"
                  className="w-full"
                />
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-[#7A7194] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Tìm tệp âm thanh trên Google Drive"
                      value={driveSearch}
                      onChange={(e) => setDriveSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleLoadDriveAudio(driveSearch);
                        }
                      }}
                      placeholder="Tìm tên tệp MP3, WAV trên Drive..."
                      className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={loadingDriveAudio}
                    onClick={() => void handleLoadDriveAudio(driveSearch)}
                    aria-label="Làm mới danh sách nhạc từ Google Drive"
                    className="min-h-[40px] px-3 rounded-xl bg-[#F3EFFB] text-[#4C2EC2] text-xs font-semibold hover:bg-[#EAE2FA] flex items-center gap-1 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingDriveAudio ? 'animate-spin' : ''}`} />
                    Tìm
                  </button>
                </div>

                <div>
                  <label htmlFor="drive-audio-category" className="block text-xs font-semibold text-[#1F1B2E] mb-1">
                    Phân loại khi nhập về
                  </label>
                  <select
                    id="drive-audio-category"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as MusicCategoryId)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-xs"
                  >
                    {MUSIC_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-start gap-2 text-xs text-[#4C4563] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={driveRightsConfirmed}
                    onChange={(e) => setDriveRightsConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#6B4EE6]"
                  />
                  <span>Tôi xác nhận mình có quyền sử dụng các tệp âm thanh chọn nhập từ Google Drive.</span>
                </label>

                {driveAudioError && (
                  <p role="alert" className="text-xs text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-3 py-2">
                    {driveAudioError}
                  </p>
                )}

                {uploadSuccess && (
                  <p role="status" className="text-xs text-[#39248A] bg-[#F3EFFB] rounded-xl px-3 py-2">
                    {uploadSuccess}
                  </p>
                )}

                {loadingDriveAudio ? (
                  <p className="text-xs text-[#5C5470] py-3">Đang tìm tệp âm thanh trong Google Drive...</p>
                ) : driveAudioFiles.length === 0 ? (
                  <p className="text-xs text-[#5C5470] py-3">
                    Chưa thấy tệp âm thanh nào khớp. Bấm "Tìm" để tải danh sách tệp MP3/WAV trong Google Drive của bạn.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F0ECF8] max-h-56 overflow-y-auto pr-1">
                    {driveAudioFiles.map((file) => (
                      <div key={file.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1F1B2E] truncate">{file.name}</p>
                          <p className="text-[11px] text-[#5C5470] font-mono tabular-nums">
                            {formatDriveBytes(file.size)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={importingDriveId !== null}
                          onClick={() => void handleImportDriveTrack(file)}
                          className="min-h-[34px] px-3 rounded-lg bg-[#6B4EE6] text-white text-[11px] font-semibold hover:bg-[#583BD1] disabled:opacity-60 flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3 h-3" />
                          {importingDriveId === file.id ? 'Đang nhập...' : 'Nhập'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Personal Playlists */}
          <section className="rounded-3xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-[#6B4EE6]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#1F1B2E]">Playlist cá nhân</h2>
            </div>

            <div className="space-y-2">
              {playlists.length === 0 ? (
                <p className="text-xs text-[#5C5470]">Chưa có playlist nào. Hãy tạo playlist đầu tiên nhé!</p>
              ) : (
                playlists.map((pl) => {
                  const selected = activePlaylistId === pl.id;
                  return (
                    <div
                      key={pl.id}
                      className={`rounded-2xl border p-3 flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'border-[#6B4EE6] bg-[#F4F0FF]'
                          : 'border-[#ECE7F7] bg-[#FAF9FD] hover:bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePlaylistId(selected ? null : pl.id)}
                        className="text-left min-w-0 flex-1"
                      >
                        <p className="text-sm font-semibold text-[#1F1B2E] truncate">{pl.name}</p>
                        <p className="text-xs text-[#5C5470] truncate">
                          <span className="font-mono tabular-nums">{pl.trackIds.length}</span> bài hát
                          {pl.description ? ` · ${pl.description}` : ''}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selected) setActivePlaylistId(null);
                          onDeletePlaylist(pl.id);
                        }}
                        aria-label={`Xóa playlist ${pl.name}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7A7194] hover:text-[#B83566] hover:bg-[#FDF2F6]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handlePlaylistSubmit} className="pt-3 border-t border-[#F0ECF8] space-y-2.5">
              <label htmlFor="new-playlist-name" className="block text-xs font-semibold text-[#1F1B2E]">
                Tạo playlist mới
              </label>
              <input
                id="new-playlist-name"
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="Tên playlist (ví dụ: Thư giãn trước khi ngủ)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
              />
              <input
                type="text"
                aria-label="Mô tả ngắn cho playlist"
                value={newPlaylistDesc}
                onChange={(e) => setNewPlaylistDesc(e.target.value)}
                placeholder="Mô tả ngắn (không bắt buộc)"
                className="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-xs"
              />
              {playlistError && (
                <p role="alert" className="text-xs text-[#B83566]">
                  {playlistError}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#F3EFFB] text-[#4C2EC2] text-xs font-semibold hover:bg-[#EAE2FA] transition-colors flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Tạo playlist
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
