import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { JournalEntry, MoodCheckIn, Playlist, StudentAccount, TrustedContact } from '../types/moodmate';
import { GoogleDriveSyncCard } from './GoogleDriveSyncCard';
import type { DriveConfirmRequest } from './DriveConfirmDialog';

interface ProfilePageProps {
  student: StudentAccount;
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  playlists: Playlist[];
  trustedContacts: TrustedContact[];
  aiConfigured: boolean | null;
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
  onUpdateProfile: (updates: Partial<StudentAccount>) => void;
  onUpdateContacts: (contacts: TrustedContact[]) => void;
  onExportData: () => void;
  onResetDemoData: () => void;
  onLogout: () => void;
}

export function ProfilePage({
  student,
  checkIns,
  journals,
  playlists,
  trustedContacts,
  aiConfigured,
  googleConnected,
  googleEmail,
  googleSigningIn,
  onGoogleSignIn,
  onGoogleDisconnect,
  onAuthExpired,
  onRequestConfirm,
  onRestoreBackup,
  onUpdateProfile,
  onUpdateContacts,
  onExportData,
  onResetDemoData,
  onLogout,
}: ProfilePageProps) {
  const [name, setName] = useState(student.name);
  const [gradeLevel, setGradeLevel] = useState<'THCS' | 'THPT'>(student.gradeLevel);
  const [className, setClassName] = useState(student.className);
  const [schoolName, setSchoolName] = useState(student.schoolName);
  const [wellnessGoal, setWellnessGoal] = useState(student.wellnessGoal);
  const [contactsDraft, setContactsDraft] = useState<TrustedContact[]>(trustedContacts);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile({
      name: name.trim(),
      gradeLevel,
      className: className.trim() || student.className,
      schoolName: schoolName.trim() || student.schoolName,
      wellnessGoal: wellnessGoal.trim(),
    });
    setSavedNotice('Đã cập nhật hồ sơ cá nhân của bạn.');
  };

  const handleSaveContacts = (e: FormEvent) => {
    e.preventDefault();
    onUpdateContacts(contactsDraft);
    setSavedNotice('Đã lưu danh sách người lớn đáng tin cậy của riêng bạn.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1F1B2E]">Hồ sơ cá nhân & Cài đặt</h1>
          <p className="mt-1 text-sm text-[#5C5470]">
            Quản lý thông tin học sinh, người liên hệ tin cậy và quyền riêng tư dữ liệu của bạn.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#F2C6D6] bg-[#FDF2F6] text-[#B83566] text-sm font-semibold hover:bg-[#FBE4EE] transition-colors flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </button>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="rounded-2xl bg-[#F3EFFB] border border-[#DBD0F7] px-4 py-3 text-sm text-[#39248A] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#6B4EE6] shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Student Profile Form */}
        <section className="lg:col-span-7 rounded-3xl glass-card p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-[#1F1B2E]">Thông tin học sinh</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Tên hiển thị
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-email" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Email tài khoản
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={student.email}
                  disabled
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#ECE7F7] bg-[#F5F3FA] text-sm text-[#5C5470]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prof-grade" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Cấp học
                </label>
                <select
                  id="prof-grade"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value as 'THCS' | 'THPT')}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                >
                  <option value="THCS">THCS</option>
                  <option value="THPT">THPT</option>
                </select>
              </div>
              <div>
                <label htmlFor="prof-class" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Lớp
                </label>
                <input
                  id="prof-class"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-school" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Trường
                </label>
                <input
                  id="prof-school"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-goal" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                Mục tiêu chăm sóc tinh thần nhỏ của bạn
              </label>
              <textarea
                id="prof-goal"
                rows={2}
                value={wellnessGoal}
                onChange={(e) => setWellnessGoal(e.target.value)}
                placeholder="Ví dụ: Ngủ trước 23h và dành 10 phút nghe nhạc thư giãn mỗi tối"
                className="w-full px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] transition-colors"
            >
              Lưu thông tin hồ sơ
            </button>
          </form>

          {/* Trusted Contacts Customization */}
          <div className="pt-6 border-t border-[#EFEAF8] space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#1F1B2E]">Danh bạ người lớn đáng tin cậy</h2>
              <p className="text-xs text-[#5C5470] mt-0.5">
                Tùy chỉnh tên và thông tin liên hệ của giáo viên chủ nhiệm, phòng tư vấn hoặc cha mẹ để tiện mở xem khi cần.
              </p>
            </div>
            <form onSubmit={handleSaveContacts} className="space-y-4">
              {contactsDraft.map((contact, idx) => (
                <div key={contact.id} className="rounded-2xl bg-[#FAF9FD] border border-[#ECE7F7] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#6B4EE6]">{contact.roleLabel}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label={`Tên ${contact.roleLabel}`}
                      value={contact.name}
                      onChange={(e) => {
                        const next = [...contactsDraft];
                        next[idx] = { ...contact, name: e.target.value };
                        setContactsDraft(next);
                      }}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DFD8F2] bg-white text-sm"
                    />
                    <input
                      type="text"
                      aria-label={`Liên hệ ${contact.roleLabel}`}
                      value={contact.phoneOrContact}
                      onChange={(e) => {
                        const next = [...contactsDraft];
                        next[idx] = { ...contact, phoneOrContact: e.target.value };
                        setContactsDraft(next);
                      }}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DFD8F2] bg-white text-sm"
                    />
                  </div>
                </div>
              ))}
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F3EFFB] text-[#4C2EC2] text-sm font-semibold hover:bg-[#EAE2FA] transition-colors"
              >
                Lưu danh bạ hỗ trợ
              </button>
            </form>
          </div>
        </section>

        {/* Privacy, Google Drive Sync, Storage & Data Controls */}
        <aside className="lg:col-span-5 space-y-6">
          <GoogleDriveSyncCard
            student={student}
            checkIns={checkIns}
            journals={journals}
            playlists={playlists}
            googleConnected={googleConnected}
            googleEmail={googleEmail}
            googleSigningIn={googleSigningIn}
            onGoogleSignIn={onGoogleSignIn}
            onGoogleDisconnect={onGoogleDisconnect}
            onAuthExpired={onAuthExpired}
            onRequestConfirm={onRequestConfirm}
            onRestoreBackup={onRestoreBackup}
          />

          <section className="rounded-3xl glass-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[#1F1B2E]">Trạng thái kết nối & Lưu trữ</h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Database className="w-4 h-4 text-[#6B4EE6] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1F1B2E]">Lưu trữ cục bộ & Sao lưu Google Drive</p>
                  <p className="text-xs text-[#5C5470] mt-0.5 leading-relaxed">
                    Dữ liệu hằng ngày được lưu riêng tư trên thiết bị theo từng tài khoản học sinh. Khi kết nối Google Drive, bạn có thể chủ động sao lưu, khôi phục hoặc nhập tệp âm thanh từ Drive của chính mình.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#F0ECF8]">
                <Sparkles className="w-4 h-4 text-[#6B4EE6] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1F1B2E]">
                    Trợ lý MoodMate AI:{' '}
                    {aiConfigured === null
                      ? 'Đang kiểm tra...'
                      : aiConfigured
                        ? 'Đã sẵn sàng kết nối'
                        : 'Chưa cấu hình khóa API trên máy chủ'}
                  </p>
                  <p className="text-xs text-[#5C5470] mt-0.5 leading-relaxed">
                    Mọi cuộc trò chuyện với AI đều đi qua máy chủ an toàn, không dùng cho mục đích chẩn đoán y tế.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#6B4EE6]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#1F1B2E]">Quyền làm chủ dữ liệu</h2>
            </div>
            <p className="text-xs text-[#5C5470] leading-relaxed">
              Bạn có toàn quyền xuất bản sao dữ liệu cá nhân về máy hoặc đặt lại dữ liệu mẫu bất cứ lúc nào.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onExportData}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3EFFB] text-[#4C2EC2] text-sm font-semibold hover:bg-[#EAE2FA] transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Xuất bản sao nhật ký & check-in (.json)
              </button>

              {student.isDemo && (
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setSavedNotice('Đã khôi phục lại bộ dữ liệu mẫu ban đầu của tài khoản Minh Anh.');
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] text-[#4C4563] text-sm font-medium hover:bg-[#FAF9FD] transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Khôi phục dữ liệu mẫu
                </button>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
