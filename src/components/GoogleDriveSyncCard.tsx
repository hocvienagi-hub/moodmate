import { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  Download,
  ExternalLink,
  FolderHeart,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { JournalEntry, MoodCheckIn, Playlist, StudentAccount } from '../types/moodmate';
import {
  BACKUP_FILE_NAME,
  deleteDriveFile,
  downloadDriveJsonFile,
  DriveAuthExpiredError,
  listMoodMateDriveFiles,
  MOODMATE_FOLDER_NAME,
  saveMoodMateBackupToDrive,
  type DriveFileItem,
} from '../utils/googleDrive';
import { formatDriveBytes, parseMoodMateBackup } from '../utils/googleDriveHelpers';
import { GoogleSignInButton } from './GoogleSignInButton';
import type { DriveConfirmRequest } from './DriveConfirmDialog';

interface GoogleDriveSyncCardProps {
  student: StudentAccount;
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  playlists: Playlist[];
  googleConnected: boolean;
  googleEmail: string | null;
  googleSigningIn: boolean;
  onGoogleSignIn: () => Promise<void>;
  onGoogleDisconnect: () => Promise<void>;
  onAuthExpired: () => void;
  onRequestConfirm: (req: DriveConfirmRequest) => void;
  onRestoreBackup: (data: {
    checkIns: MoodCheckIn[];
    journals: JournalEntry[];
    playlists: Playlist[];
  }) => void;
}

export function GoogleDriveSyncCard({
  student,
  checkIns,
  journals,
  playlists,
  googleConnected,
  googleEmail,
  googleSigningIn,
  onGoogleSignIn,
  onGoogleDisconnect,
  onAuthExpired,
  onRequestConfirm,
  onRestoreBackup,
}: GoogleDriveSyncCardProps) {
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadFiles = useCallback(async () => {
    if (!googleConnected) return;
    setLoadingFiles(true);
    setError(null);
    try {
      const list = await listMoodMateDriveFiles();
      setFiles(list);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        onAuthExpired();
      }
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách tệp Google Drive.');
    } finally {
      setLoadingFiles(false);
    }
  }, [googleConnected, onAuthExpired]);

  useEffect(() => {
    if (googleConnected) {
      void loadFiles();
    } else {
      setFiles([]);
    }
  }, [googleConnected, loadFiles]);

  const existingBackup = files.find((f) => f.name === BACKUP_FILE_NAME);

  const handleRequestBackup = () => {
    setError(null);
    setNotice(null);
    const description = existingBackup
      ? `Hành động này sẽ ghi đè tệp "${BACKUP_FILE_NAME}" hiện có trong thư mục "${MOODMATE_FOLDER_NAME}" trên Google Drive bằng ${checkIns.length} lượt check-in, ${journals.length} bài nhật ký và ${playlists.length} playlist hiện tại.`
      : `Hành động này sẽ tạo tệp sao lưu "${BACKUP_FILE_NAME}" trong thư mục "${MOODMATE_FOLDER_NAME}" trên Google Drive của bạn (${checkIns.length} check-in, ${journals.length} nhật ký, ${playlists.length} playlist).`;

    onRequestConfirm({
      title: existingBackup ? 'Ghi đè bản sao lưu trên Google Drive?' : 'Tạo bản sao lưu trên Google Drive?',
      description,
      confirmLabel: existingBackup ? 'Xác nhận ghi đè' : 'Lưu lên Google Drive',
      onConfirm: async () => {
        setBusyAction('backup');
        setError(null);
        try {
          await saveMoodMateBackupToDrive(
            {
              version: 1,
              exportedAt: new Date().toISOString(),
              studentName: student.name,
              className: student.className,
              checkIns,
              journals,
              playlists,
            },
            existingBackup?.id
          );
          setNotice(`Đã sao lưu dữ liệu MoodMate lên thư mục "${MOODMATE_FOLDER_NAME}" thành công.`);
          await loadFiles();
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) onAuthExpired();
          setError(err instanceof Error ? err.message : 'Không thể sao lưu lên Google Drive.');
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  const handleRequestRestore = (file: DriveFileItem) => {
    setError(null);
    setNotice(null);
    onRequestConfirm({
      title: `Khôi phục dữ liệu từ "${file.name}"?`,
      description:
        'Dữ liệu check-in, nhật ký và playlist hiện tại trên trình duyệt sẽ được thay thế bằng nội dung trong bản sao lưu Google Drive này.',
      confirmLabel: 'Xác nhận khôi phục',
      onConfirm: async () => {
        setBusyAction(file.id);
        setError(null);
        try {
          const raw = await downloadDriveJsonFile(file.id);
          const parsed = parseMoodMateBackup(raw, student.id);
          if (!parsed.ok) {
            setError(parsed.error);
            return;
          }
          onRestoreBackup({
            checkIns: parsed.checkIns,
            journals: parsed.journals,
            playlists: parsed.playlists,
          });
          setNotice(
            `Đã khôi phục ${parsed.checkIns.length} lượt check-in và ${parsed.journals.length} bài nhật ký từ Google Drive.`
          );
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) onAuthExpired();
          setError(err instanceof Error ? err.message : 'Không thể tải tệp sao lưu từ Google Drive.');
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  const handleRequestDelete = (file: DriveFileItem) => {
    setError(null);
    setNotice(null);
    onRequestConfirm({
      title: `Xóa tệp "${file.name}" khỏi Google Drive?`,
      description: `Tệp "${file.name}" sẽ bị xóa khỏi Google Drive của bạn và không thể hoàn tác từ MoodMate.`,
      confirmLabel: 'Xóa khỏi Drive',
      destructive: true,
      onConfirm: async () => {
        setBusyAction(file.id);
        setError(null);
        try {
          await deleteDriveFile(file.id);
          setNotice(`Đã xóa tệp "${file.name}" khỏi Google Drive.`);
          await loadFiles();
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) onAuthExpired();
          setError(err instanceof Error ? err.message : 'Không thể xóa tệp khỏi Google Drive.');
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  return (
    <section className="rounded-3xl glass-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Cloud className="w-5 h-5 text-[#6B4EE6] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-[#1F1B2E]">Đồng bộ & Sao lưu Google Drive</h2>
            <p className="text-xs text-[#5C5470] mt-0.5 leading-relaxed">
              Lưu trữ bản sao riêng tư nhật ký, check-in và nhập nhạc cá nhân từ Google Drive của riêng bạn.
            </p>
          </div>
        </div>
        {googleConnected && (
          <button
            type="button"
            onClick={() => void loadFiles()}
            disabled={loadingFiles}
            aria-label="Tải lại danh sách tệp Google Drive"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#5C5470] hover:bg-[#F3EFFB] hover:text-[#4C2EC2]"
          >
            <RefreshCw className={`w-4 h-4 ${loadingFiles ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {!googleConnected ? (
        <div className="space-y-3 pt-1">
          <p className="text-xs text-[#5C5470] leading-relaxed">
            Kết nối tài khoản Google để tạo thư mục riêng tư <strong>{MOODMATE_FOLDER_NAME}</strong> trên Google Drive, sao lưu nhật ký và nghe tệp âm thanh từ Drive.
          </p>
          <GoogleSignInButton
            onClick={() => void onGoogleSignIn()}
            loading={googleSigningIn}
            label="Đăng nhập bằng Google để kết nối Drive"
            className="w-full"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#F6F3FD] p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#4C2EC2]">Đã kết nối Google Drive</p>
              <p className="text-xs text-[#5C5470] truncate mt-0.5">{googleEmail ?? 'Tài khoản Google'}</p>
            </div>
            <button
              type="button"
              onClick={() => void onGoogleDisconnect()}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#DFD8F2] text-xs font-medium text-[#5C5470] hover:text-[#B83566] flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Ngắt kết nối
            </button>
          </div>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleRequestBackup}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            <CloudUpload className="w-4 h-4" />
            {existingBackup ? 'Cập nhật bản sao lưu lên Drive' : 'Sao lưu dữ liệu lên Google Drive'}
          </button>

          {error && (
            <p role="alert" className="text-xs text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {notice && (
            <p role="status" className="text-xs text-[#39248A] bg-[#F3EFFB] rounded-xl px-3.5 py-2.5">
              {notice}
            </p>
          )}

          <div className="space-y-2 pt-2 border-t border-[#F0ECF8]">
            <div className="flex items-center justify-between text-xs text-[#5C5470]">
              <span className="font-semibold text-[#1F1B2E] flex items-center gap-1.5">
                <FolderHeart className="w-3.5 h-3.5 text-[#6B4EE6]" aria-hidden="true" />
                {MOODMATE_FOLDER_NAME}
              </span>
              <span className="font-mono tabular-nums">{files.length} tệp</span>
            </div>

            {loadingFiles ? (
              <p className="text-xs text-[#5C5470] py-3">Đang tải danh sách tệp từ Google Drive...</p>
            ) : files.length === 0 ? (
              <p className="text-xs text-[#5C5470] py-3">
                Thư mục chưa có tệp nào. Bấm nút sao lưu phía trên để tạo bản sao lưu đầu tiên.
              </p>
            ) : (
              <div className="divide-y divide-[#F0ECF8] max-h-60 overflow-y-auto pr-1">
                {files.map((file) => {
                  const isJson = file.name.endsWith('.json') || file.mimeType === 'application/json';
                  const modifiedStr = file.modifiedTime
                    ? new Date(file.modifiedTime).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';
                  return (
                    <div key={file.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1F1B2E] truncate">{file.name}</p>
                        <p className="text-[11px] text-[#5C5470] font-mono tabular-nums">
                          {formatDriveBytes(file.size)}
                          {modifiedStr ? ` · ${modifiedStr}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {isJson && (
                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => handleRequestRestore(file)}
                            aria-label={`Khôi phục dữ liệu từ ${file.name}`}
                            className="min-h-[34px] px-2.5 rounded-lg bg-[#F3EFFB] text-[#4C2EC2] text-[11px] font-semibold hover:bg-[#EAE2FA] flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" />
                            Khôi phục
                          </button>
                        )}
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Mở ${file.name} trên Google Drive`}
                            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#5C5470] hover:bg-[#F3EFFB]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={busyAction !== null}
                          onClick={() => handleRequestDelete(file)}
                          aria-label={`Xóa tệp ${file.name} khỏi Google Drive`}
                          className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#7A7194] hover:text-[#B83566] hover:bg-[#FDF2F6]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
