import { useState, type FormEvent } from 'react';
import { HeartHandshake, Lock, Sparkles, UserCheck } from 'lucide-react';
import { APP_NAME, APP_SLOGAN, GENERATED_IMAGES } from '../utils/constants';
import { validateLoginInput, validateRegistrationInput } from '../utils/validation';
import { ResilientImage } from './ResilientImage';
import { GoogleSignInButton } from './GoogleSignInButton';
import { AmbientBackdrop } from './AmbientBackdrop';
import { BrandMark } from './BrandMark';

interface AuthPageProps {
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onRegister: (input: {
    name: string;
    email: string;
    password: string;
    gradeLevel: 'THCS' | 'THPT';
    className: string;
    schoolName: string;
  }) => { ok: boolean; error?: string };
  onDemoLogin: () => void;
  onGoogleSignIn: () => Promise<void>;
  googleSigningIn: boolean;
  googleAuthError: string | null;
}

export function AuthPage({
  onLogin,
  onRegister,
  onDemoLogin,
  onGoogleSignIn,
  googleSigningIn,
  googleAuthError,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gradeLevel, setGradeLevel] = useState<'THCS' | 'THPT'>('THPT');
  const [className, setClassName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      const check = validateLoginInput(email, password);
      if (!check.valid) {
        setError(check.error ?? 'Vui lòng kiểm tra lại thông tin.');
        return;
      }
      const res = onLogin(email, password);
      if (!res.ok) {
        setError(res.error ?? 'Không thể đăng nhập.');
      }
      return;
    }

    const check = validateRegistrationInput({ name, email, password, className });
    if (!check.valid) {
      setError(check.error ?? 'Vui lòng kiểm tra lại thông tin đăng ký.');
      return;
    }
    const res = onRegister({
      name: name.trim(),
      email: email.trim(),
      password,
      gradeLevel,
      className: className.trim(),
      schoolName: schoolName.trim() || (gradeLevel === 'THCS' ? 'Trường THCS' : 'Trường THPT'),
    });
    if (!res.ok) {
      setError(res.error ?? 'Không thể tạo tài khoản.');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackdrop />
      <header className="safe-top relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-6 flex items-center justify-between gap-4">
        <div className="py-4 sm:py-5 w-full flex items-center justify-between gap-4">
        <span className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="w-9 h-9" />
          <span className="text-xl font-extrabold tracking-tight text-brand-luminous whitespace-nowrap">{APP_NAME}</span>
        </span>
        <button
          type="button"
          onClick={onDemoLogin}
          className="min-h-[44px] px-4 py-2 rounded-xl btn-luminous text-sm font-semibold whitespace-nowrap shrink-0"
        >
          Dùng thử<span className="hidden sm:inline"> tài khoản mẫu</span>
        </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-6 pb-[calc(48px+env(safe-area-inset-bottom,0px))] pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch animate-page-enter">
        {/* Editorial Left Panel */}
        <section className="contents lg:col-span-6 lg:flex lg:flex-col justify-between gap-6">
          <div className="space-y-4 order-1 lg:order-none">
            <p className="text-sm font-semibold text-brand-luminous inline-block">
              Không gian chăm sóc tinh thần học đường THCS & THPT
            </p>
            <h1 className="text-[32px] sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1F1B2E] leading-[1.15]">
              {APP_SLOGAN}
            </h1>
            <p className="text-base text-[#5C5470] leading-relaxed max-w-xl">
              Ghi lại cảm xúc mỗi ngày, viết nhật ký riêng tư, nghe bản nhạc bạn thích và trò chuyện nhẹ nhàng cùng MoodMate AI trong một không gian an toàn, không phán xét.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl p-1.5 prismatic-frame order-3 lg:order-none">
            <div className="overflow-hidden rounded-[20px] bg-white">
              <ResilientImage
                src={GENERATED_IMAGES.heroCompanion}
                alt="Góc học tập yên bình bên cửa sổ cùng sổ nhật ký và tai nghe pastel"
                fallbackTitle="Góc bình yên cùng MoodMate"
                className="w-full h-44 sm:h-64 lg:h-72 object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 order-4 lg:order-none">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F3EFFB] text-[#6B4EE6] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#1F1B2E]">Riêng tư theo từng học sinh</h2>
                <p className="text-xs text-[#5C5470] mt-0.5 leading-relaxed">
                  Nhật ký và check-in của mỗi tài khoản được tách riêng hoàn toàn, không tự động chia sẻ.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FDF2F6] text-[#D1477A] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#1F1B2E]">An toàn & không phán xét</h2>
                <p className="text-xs text-[#5C5470] mt-0.5 leading-relaxed">
                  Luôn tôn trọng cảm xúc của bạn và kết nối người lớn đáng tin cậy khi bạn chủ động cần giúp đỡ.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Auth Form Right Panel */}
        <section className="lg:col-span-6 flex items-center order-2 lg:order-none">
          <div className="w-full rounded-3xl glass-card p-6 sm:p-8">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3EFFB]/90 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 min-h-[44px] py-2 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#1F1B2E] shadow-xs'
                    : 'text-[#5C5470] hover:text-[#1F1B2E]'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`flex-1 min-h-[44px] py-2 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#1F1B2E] shadow-xs'
                    : 'text-[#5C5470] hover:text-[#1F1B2E]'
                }`}
              >
                Tạo tài khoản mới
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                      Họ và tên (hoặc biệt danh)
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6] transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="auth-grade" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                        Cấp học
                      </label>
                      <select
                        id="auth-grade"
                        value={gradeLevel}
                        onChange={(e) => setGradeLevel(e.target.value as 'THCS' | 'THPT')}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6]"
                      >
                        <option value="THCS">Trung học cơ sở (THCS)</option>
                        <option value="THPT">Trung học phổ thông (THPT)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="auth-class" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                        Lớp
                      </label>
                      <input
                        id="auth-class"
                        type="text"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="Ví dụ: 9A1 hoặc 10A2"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-school" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                      Trường học (không bắt buộc)
                    </label>
                    <input
                      id="auth-school"
                      type="text"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Ví dụ: THPT Nguyễn Du"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6]"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Email học sinh
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="minhanh@moodmate.edu.vn"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium text-[#1F1B2E] mb-1.5">
                  Mật khẩu
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Nhập mật khẩu của bạn' : 'Tối thiểu 6 ký tự'}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-[#1F1B2E] text-sm focus:bg-white focus:border-[#6B4EE6]"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] px-6 py-3 rounded-xl btn-luminous text-sm font-semibold"
              >
                {mode === 'login' ? 'Vào không gian MoodMate' : 'Hoàn tất đăng ký'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#EFEAF8] space-y-3">
              <GoogleSignInButton
                onClick={() => void onGoogleSignIn()}
                loading={googleSigningIn}
                label="Đăng nhập bằng Google (Kết nối Google Drive)"
                className="w-full"
              />

              {googleAuthError && (
                <p role="alert" className="text-xs text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-3.5 py-2">
                  {googleAuthError}
                </p>
              )}

              <button
                type="button"
                onClick={onDemoLogin}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F3EFFB] text-[#4C2EC2] text-sm font-semibold hover:bg-[#EAE2FA] transition-colors flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                Trải nghiệm ngay: Minh Anh (Lớp 10A2 · Có sẵn dữ liệu mẫu)
              </button>
              <p className="text-xs text-[#5C5470] leading-relaxed flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#6B4EE6] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Dữ liệu được lưu riêng tư trên thiết bị này, và bạn có thể kết nối Google Drive bất cứ lúc nào để sao lưu nhật ký hoặc nhập tệp âm thanh cá nhân.
                </span>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
