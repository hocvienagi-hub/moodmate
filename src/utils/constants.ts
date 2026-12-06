import type { EmotionOption, MusicCategory, AudioTrack, TrustedContact } from '../types/moodmate';

export const APP_NAME = 'MoodMate';
export const APP_SLOGAN = 'Lắng nghe cảm xúc – Đồng hành cùng bạn';

export const GENERATED_IMAGES = {
  heroCompanion: '/src/assets/images/moodmate_hero_companion_1796390230854.jpg',
  aiAvatar: '/src/assets/images/moodmate_ai_avatar_1796390231367.jpg',
  musicCover: '/src/assets/images/moodmate_music_cover_1796390232373.jpg',
  supportWarmth: '/src/assets/images/moodmate_support_warmth_1796390233003.jpg',
} as const;

export const EMOTIONS: EmotionOption[] = [
  {
    id: 'happy',
    emoji: '😊',
    label: 'Vui vẻ',
    shortDesc: 'Nhẹ nhàng, hứng khởi',
    color: '#7C5CFA',
    softBg: '#F4F0FF',
    borderColor: '#D9CEFE',
    textColor: '#4C2EC2',
  },
  {
    id: 'joyful',
    emoji: '🥰',
    label: 'Hạnh phúc',
    shortDesc: 'Ấm áp, biết ơn',
    color: '#E0578A',
    softBg: '#FDF1F6',
    borderColor: '#F7CADB',
    textColor: '#A92E5E',
  },
  {
    id: 'peaceful',
    emoji: '😌',
    label: 'Bình yên',
    shortDesc: 'Thư thái, cân bằng',
    color: '#4F7AE8',
    softBg: '#EEF3FE',
    borderColor: '#C9D9FA',
    textColor: '#2B51B3',
  },
  {
    id: 'tired',
    emoji: '😴',
    label: 'Mệt mỏi',
    shortDesc: 'Cần nghỉ ngơi thêm',
    color: '#7D7699',
    softBg: '#F3F2F8',
    borderColor: '#D8D4E6',
    textColor: '#4C4663',
  },
  {
    id: 'anxious',
    emoji: '😰',
    label: 'Lo lắng',
    shortDesc: 'Áp lực, bồn chồn',
    color: '#D97B38',
    softBg: '#FEF5ED',
    borderColor: '#F7D8BC',
    textColor: '#9E4D14',
  },
  {
    id: 'sad',
    emoji: '😢',
    label: 'Buồn bã',
    shortDesc: 'Trống trải, nhạy cảm',
    color: '#5B84C4',
    softBg: '#EFF5FC',
    borderColor: '#C8DCF3',
    textColor: '#2E548E',
  },
  {
    id: 'disappointed',
    emoji: '😕',
    label: 'Thất vọng',
    shortDesc: 'Chưa như mong đợi',
    color: '#9C6B9E',
    softBg: '#F8F1F9',
    borderColor: '#E1CBE4',
    textColor: '#693B6C',
  },
  {
    id: 'angry',
    emoji: '😡',
    label: 'Tức giận',
    shortDesc: 'Khó chịu, bức bối',
    color: '#D64F5E',
    softBg: '#FDF1F2',
    borderColor: '#F5C6CC',
    textColor: '#9F2635',
  },
];

export const EMOTION_MAP: Record<string, EmotionOption> = Object.fromEntries(
  EMOTIONS.map((e) => [e.id, e])
);

export const MOOD_FACTORS: string[] = [
  'Học tập & kiểm tra',
  'Bạn bè',
  'Gia đình',
  'Giấc ngủ',
  'Sức khỏe',
  'Sở thích cá nhân',
  'Áp lực điểm số',
  'Thời tiết & nghỉ ngơi',
];

export const JOURNAL_PROMPTS: string[] = [
  'Hôm nay bạn cảm thấy như thế nào?',
  'Điều gì khiến bạn vui hoặc buồn?',
  'Có chuyện gì khiến bạn lo lắng hoặc áp lực không?',
  'Hôm nay bạn có gặp khó khăn gì trong học tập hoặc các mối quan hệ không?',
  'Bạn muốn chia sẻ điều gì với MoodMate?',
];

export const MUSIC_CATEGORIES: MusicCategory[] = [
  {
    id: 'happy',
    label: 'Nhạc vui vẻ',
    description: 'Giai điệu tươi sáng giúp nâng tâm trạng',
    accentBg: '#FDF1F6',
    accentText: '#A92E5E',
  },
  {
    id: 'relax',
    label: 'Nhạc thư giãn',
    description: 'Nhịp chậm dịu nhẹ để thả lỏng sau giờ học',
    accentBg: '#F3EFFB',
    accentText: '#5335C2',
  },
  {
    id: 'gentle',
    label: 'Nhạc nhẹ nhàng',
    description: 'Giai điệu êm ái cho những buổi chiều yên tĩnh',
    accentBg: '#EEF3FE',
    accentText: '#2E54B3',
  },
  {
    id: 'focus',
    label: 'Nhạc tập trung học tập',
    description: 'Âm thanh đều đặn hỗ trợ ôn bài không xao nhãng',
    accentBg: '#F2F0FC',
    accentText: '#4B36A8',
  },
  {
    id: 'sad',
    label: 'Nhạc dành cho những lúc buồn',
    description: 'Âm hưởng ấm áp vỗ về khi lòng đang chùng xuống',
    accentBg: '#EFF5FC',
    accentText: '#2F568D',
  },
  {
    id: 'meditation',
    label: 'Nhạc thiền và âm thanh thiên nhiên',
    description: 'Tiếng mưa, gió nhẹ và chuông thiền cho hơi thở sâu',
    accentBg: '#F3F7F4',
    accentText: '#2B6948',
  },
];

export const DEFAULT_BUILTIN_TRACKS = (userId: string): AudioTrack[] => [
  {
    id: 'builtin-rain-lofi',
    userId,
    title: 'Mưa Nhẹ Ngoài Khung Cửa',
    artist: 'MoodMate Soundscape',
    category: 'relax',
    durationSec: 180,
    sourceType: 'synth',
    synthPreset: 'rain_lofi',
    createdAt: '2026-11-28T08:00:00.000Z',
  },
  {
    id: 'builtin-morning-chimes',
    userId,
    title: 'Nắng Sớm Sân Trường',
    artist: 'MoodMate Soundscape',
    category: 'happy',
    durationSec: 150,
    sourceType: 'synth',
    synthPreset: 'morning_chimes',
    createdAt: '2026-11-28T08:05:00.000Z',
  },
  {
    id: 'builtin-study-pulse',
    userId,
    title: 'Nhịp Ôn Bài Tập Trung 25 Phút',
    artist: 'MoodMate Focus Lab',
    category: 'focus',
    durationSec: 240,
    sourceType: 'synth',
    synthPreset: 'study_pulse',
    createdAt: '2026-11-28T08:10:00.000Z',
  },
  {
    id: 'builtin-soft-piano',
    userId,
    title: 'Phím Đàn Chiều Lavender',
    artist: 'MoodMate Acoustic',
    category: 'gentle',
    durationSec: 180,
    sourceType: 'synth',
    synthPreset: 'soft_piano',
    createdAt: '2026-11-28T08:15:00.000Z',
  },
  {
    id: 'builtin-twilight-warmth',
    userId,
    title: 'Ôm Lấy Chính Mình Lúc Buồn',
    artist: 'MoodMate Calm',
    category: 'sad',
    durationSec: 180,
    sourceType: 'synth',
    synthPreset: 'twilight_warmth',
    createdAt: '2026-11-28T08:20:00.000Z',
  },
  {
    id: 'builtin-forest-zen',
    userId,
    title: 'Gió Rừng & Hơi Thở Sâu',
    artist: 'MoodMate Nature',
    category: 'meditation',
    durationSec: 210,
    sourceType: 'synth',
    synthPreset: 'forest_zen',
    createdAt: '2026-11-28T08:25:00.000Z',
  },
];

export const DEFAULT_TRUSTED_CONTACTS: TrustedContact[] = [
  {
    id: 'contact-homeroom',
    role: 'homeroom_teacher',
    roleLabel: 'Giáo viên chủ nhiệm',
    name: 'Cô Nguyễn Thu Hà (GVCN)',
    phoneOrContact: 'Phòng Giáo viên tầng 2 · Giờ ra chơi hoặc sau tiết 5',
    availability: 'Thứ 2 – Thứ 7 · 07:00 – 17:00',
    note: 'Bạn có thể nhắn tin ngắn hoặc xin gặp riêng cô sau giờ học.',
  },
  {
    id: 'contact-counselor',
    role: 'school_counselor',
    roleLabel: 'Nhân viên tư vấn tâm lý học đường',
    name: 'Thầy Trần Minh Quân – Phòng Tâm lý Học đường',
    phoneOrContact: 'Phòng Tham vấn A104 · Bảo mật thông tin học sinh',
    availability: 'Thứ 2 – Thứ 6 · 08:00 – 16:30',
    note: 'Mọi cuộc trò chuyện đều được lắng nghe kín đáo, tôn trọng và không phán xét.',
  },
  {
    id: 'contact-parent',
    role: 'parent_guardian',
    roleLabel: 'Cha mẹ hoặc người thân đáng tin cậy',
    name: 'Mẹ / Người thân trong gia đình',
    phoneOrContact: 'Cập nhật số điện thoại của người thân tại Hồ sơ cá nhân',
    availability: 'Bất cứ khi nào bạn cần một cái ôm hoặc người lắng nghe',
    note: 'Nếu ngại nói trực tiếp, bạn có thể viết một tin nhắn ngắn nhờ bố mẹ lắng nghe trước.',
  },
];

export const EMERGENCY_HOTLINES = [
  {
    name: 'Tổng đài Quốc gia Bảo vệ Trẻ em',
    number: '111',
    description: 'Miễn phí cước gọi, hoạt động 24/7 trên toàn quốc, lắng nghe và hỗ trợ khẩn cấp cho học sinh & trẻ em.',
  },
  {
    name: 'Cấp cứu Y tế Khẩn cấp',
    number: '115',
    description: 'Gọi ngay nếu bạn hoặc bạn bè đang gặp tình huống nguy hiểm đến sức khỏe hoặc an toàn.',
  },
  {
    name: 'Đường dây nóng Hỗ trợ Tâm lý Thanh thiếu niên (Ngày Mai)',
    number: '096 306 1414',
    description: 'Hỗ trợ lắng nghe và kết nối chuyên gia tâm lý cho thanh thiếu niên đang gặp khủng hoảng.',
  },
];

export const AI_QUICK_STARTERS = [
  {
    label: 'Áp lực bài kiểm tra',
    message: 'Hôm nay mình cảm thấy rất áp lực vì sắp có nhiều bài kiểm tra, đầu óc cứ rối tung lên.',
  },
  {
    label: 'Buồn chuyện bạn bè',
    message: 'Mình đang hơi buồn và tủi thân vì có hiểu lầm nhỏ với bạn thân ở lớp.',
  },
  {
    label: 'Mệt mỏi & khó tập trung',
    message: 'Dạo này mình thấy mệt mỏi, học không vào và hay bị mất ngủ buổi tối.',
  },
  {
    label: 'Gợi ý thư giãn 5 phút',
    message: 'Bạn có thể gợi ý cho mình vài cách thư giãn nhanh trong 5 phút giữa giờ ôn bài không?',
  },
];
