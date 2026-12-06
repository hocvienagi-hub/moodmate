import type {
  AudioTrack,
  ChatMessage,
  JournalEntry,
  MoodCheckIn,
  Playlist,
  StudentAccount,
  TrustedContact,
} from '../types/moodmate';
import { DEFAULT_BUILTIN_TRACKS, DEFAULT_TRUSTED_CONTACTS } from './constants';

const ACCOUNTS_KEY = 'moodmate_accounts_v1';
const SESSION_KEY = 'moodmate_active_user_id_v1';
const DEMO_USER_ID = 'student-demo-minhanh';

export interface StudentDataBundle {
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  tracks: AudioTrack[];
  playlists: Playlist[];
  chatHistory: ChatMessage[];
  trustedContacts: TrustedContact[];
}

function userDataKey(userId: string): string {
  return `moodmate_user_data_v1_${userId}`;
}

export function simpleHash(input: string): string {
  // Deterministic lightweight hash for local browser demo authentication
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `mm_${(hash >>> 0).toString(16)}`;
}

function daysAgoIso(daysAgo: number, hour = 19, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createDemoAccount(): StudentAccount {
  return {
    id: DEMO_USER_ID,
    name: 'Minh Anh',
    email: 'minhanh@moodmate.edu.vn',
    passwordHash: simpleHash('moodmate123'),
    gradeLevel: 'THPT',
    className: '10A2',
    schoolName: 'THPT Nguyễn Du',
    wellnessGoal: 'Ngủ đủ giấc trước 23h và ghi nhật ký 3 lần mỗi tuần',
    isDemo: true,
    createdAt: daysAgoIso(18, 9, 0),
  };
}

export function createDemoSeedData(userId: string): StudentDataBundle {
  const builtinTracks = DEFAULT_BUILTIN_TRACKS(userId);

  const checkIns: MoodCheckIn[] = [
    {
      id: 'ci-demo-1',
      userId,
      emotionId: 'anxious',
      score: 5,
      note: 'Hơi lo lắng vì tuần sau có bài kiểm tra giữa kỳ môn Toán và Lý.',
      factors: ['Học tập & kiểm tra', 'Áp lực điểm số'],
      createdAt: daysAgoIso(11, 20, 15),
    },
    {
      id: 'ci-demo-2',
      userId,
      emotionId: 'tired',
      score: 5,
      note: 'Tối qua thức khuya làm bài tập nhóm nên sáng nay khá buồn ngủ.',
      factors: ['Giấc ngủ', 'Học tập & kiểm tra'],
      createdAt: daysAgoIso(9, 17, 45),
    },
    {
      id: 'ci-demo-3',
      userId,
      emotionId: 'peaceful',
      score: 7,
      note: 'Nghe nhạc mưa nhẹ 15 phút và uống nước ấm thấy đầu óc dễ chịu hơn.',
      factors: ['Thời tiết & nghỉ ngơi', 'Sở thích cá nhân'],
      createdAt: daysAgoIso(7, 21, 0),
    },
    {
      id: 'ci-demo-4',
      userId,
      emotionId: 'sad',
      score: 4,
      note: 'Hơi hụt hẫng vì điểm kiểm tra 15 phút chưa được như mong đợi.',
      factors: ['Áp lực điểm số'],
      createdAt: daysAgoIso(5, 16, 20),
    },
    {
      id: 'ci-demo-5',
      userId,
      emotionId: 'happy',
      score: 8,
      note: 'Chiều nay đi học nhóm với Thảo và Huy, hai bạn giảng lại bài rất dễ hiểu!',
      factors: ['Bạn bè', 'Học tập & kiểm tra'],
      createdAt: daysAgoIso(3, 18, 30),
    },
    {
      id: 'ci-demo-6',
      userId,
      emotionId: 'peaceful',
      score: 8,
      note: 'Cuối tuần được vẽ tranh và nghe nhạc nhẹ cùng gia đình.',
      factors: ['Gia đình', 'Sở thích cá nhân'],
      createdAt: daysAgoIso(2, 20, 10),
    },
    {
      id: 'ci-demo-7',
      userId,
      emotionId: 'joyful',
      score: 9,
      note: 'Hoàn thành xong kế hoạch ôn tập từng phần nhỏ, thấy nhẹ nhõm và tự tin hơn nhiều.',
      factors: ['Học tập & kiểm tra', 'Giấc ngủ'],
      createdAt: daysAgoIso(1, 19, 45),
    },
  ];

  const journals: JournalEntry[] = [
    {
      id: 'jn-demo-1',
      userId,
      title: 'Một buổi chiều mưa và bài kiểm tra Toán',
      content:
        'Hôm nay lúc nhận lại tờ kiểm tra 15 phút, mình hơi buồn vì bị nhầm dấu ở câu cuối. Nhưng sau khi ngồi thở chậm một chút và nghe bản nhạc mưa trên MoodMate, mình nhận ra sai một bài nhỏ không có nghĩa là mình kém. Tối nay mình sẽ xem lại dạng bài đó trong 20 phút rồi đi ngủ sớm.',
      emotionId: 'peaceful',
      visibility: 'private',
      promptUsed: 'Điều gì khiến bạn vui hoặc buồn?',
      createdAt: daysAgoIso(4, 21, 15),
      updatedAt: daysAgoIso(4, 21, 15),
    },
    {
      id: 'jn-demo-2',
      userId,
      title: 'Cảm ơn nhóm bạn thân 10A2',
      content:
        'Chiều nay trời mát, cả nhóm ngồi ở thư viện trường ôn bài cùng nhau. Mình từng ngại hỏi bài vì sợ phiền, nhưng hóa ra mọi người rất nhiệt tình. Cảm giác không phải gồng mình một mình thật sự nhẹ lòng.',
      emotionId: 'happy',
      visibility: 'private',
      promptUsed: 'Hôm nay bạn cảm thấy như thế nào?',
      createdAt: daysAgoIso(2, 20, 40),
      updatedAt: daysAgoIso(2, 20, 40),
    },
    {
      id: 'jn-demo-3',
      userId,
      title: 'Ghi chú trước kỳ kiểm tra học kỳ',
      content:
        'Đôi khi mình vẫn thấy hơi lo lắng khi nghĩ tới kỳ thi sắp tới và sợ làm bố mẹ thất vọng. Mình đánh dấu ghi chú này để nhớ rằng nếu áp lực quá, mình có thể ghé phòng tư vấn tâm lý của thầy Quân hoặc nói chuyện thẳng thắn với mẹ.',
      emotionId: 'anxious',
      visibility: 'seek_support',
      promptUsed: 'Có chuyện gì khiến bạn lo lắng hoặc áp lực không?',
      createdAt: daysAgoIso(1, 21, 5),
      updatedAt: daysAgoIso(1, 21, 5),
    },
  ];

  const playlists: Playlist[] = [
    {
      id: 'pl-demo-1',
      userId,
      name: 'Ôn bài nhẹ nhàng buổi tối',
      description: 'Những âm thanh dịu êm giúp tập trung mà không bị căng thẳng',
      trackIds: ['builtin-study-pulse', 'builtin-rain-lofi', 'builtin-soft-piano'],
      createdAt: daysAgoIso(6, 19, 0),
    },
    {
      id: 'pl-demo-2',
      userId,
      name: 'Nạp năng lượng tích cực',
      description: 'Mở lên mỗi sáng hoặc những lúc cần sự ấm áp',
      trackIds: ['builtin-morning-chimes', 'builtin-forest-zen'],
      createdAt: daysAgoIso(3, 8, 30),
    },
  ];

  const chatHistory: ChatMessage[] = [
    {
      id: 'msg-welcome',
      role: 'assistant',
      text: 'Chào bạn, mình là MoodMate AI! Hôm nay ngày đi học của bạn thế nào? Dù bạn đang vui, hơi mệt mỏi hay có chuyện khó nói, bạn cứ chia sẻ tự nhiên với mình nhé — mình luôn ở đây lắng nghe và không bao giờ phán xét.',
      detectedEmotion: 'Chào đón ấm áp',
      suggestions: [
        'Hít thở chậm theo nhịp 4-4-4 trong 1 phút',
        'Ghi nhanh 1 check-in cảm xúc hôm nay',
        'Mở một bản nhạc thư giãn nhẹ nhàng',
      ],
      isCrisis: false,
      createdAt: daysAgoIso(0, 8, 0),
    },
  ];

  return {
    checkIns,
    journals,
    tracks: builtinTracks,
    playlists,
    chatHistory,
    trustedContacts: DEFAULT_TRUSTED_CONTACTS,
  };
}

export function createEmptyStudentData(userId: string): StudentDataBundle {
  return {
    checkIns: [],
    journals: [],
    tracks: DEFAULT_BUILTIN_TRACKS(userId),
    playlists: [],
    chatHistory: [
      {
        id: 'msg-welcome-new',
        role: 'assistant',
        text: 'Chào mừng bạn đến với MoodMate! Đây là góc nhỏ an toàn và riêng tư của riêng bạn. Bất cứ khi nào bạn muốn tâm sự về việc học, bạn bè hay đơn giản là tìm vài phút thư giãn, hãy nhắn cho mình nhé.',
        detectedEmotion: 'Sẵn sàng lắng nghe',
        suggestions: [
          'Thử check-in cảm xúc đầu tiên của bạn',
          'Bắt đầu 1 phút hít thở sâu',
          'Khám phá góc âm nhạc thư giãn',
        ],
        isCrisis: false,
        createdAt: new Date().toISOString(),
      },
    ],
    trustedContacts: DEFAULT_TRUSTED_CONTACTS,
  };
}

export function loadAccounts(): StudentAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      const demo = createDemoAccount();
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([demo]));
      return [demo];
    }
    const parsed = JSON.parse(raw) as StudentAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const demo = createDemoAccount();
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([demo]));
      return [demo];
    }
    // Always keep demo account available for easy demo sign-in
    if (!parsed.some((acc) => acc.id === DEMO_USER_ID)) {
      parsed.unshift(createDemoAccount());
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return [createDemoAccount()];
  }
}

export function saveAccounts(accounts: StudentAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getActiveUserId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function setActiveUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function loadUserData(userId: string): StudentDataBundle {
  try {
    const raw = localStorage.getItem(userDataKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentDataBundle>;
      return {
        checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
        journals: Array.isArray(parsed.journals) ? parsed.journals : [],
        tracks: Array.isArray(parsed.tracks) && parsed.tracks.length > 0 ? parsed.tracks : DEFAULT_BUILTIN_TRACKS(userId),
        playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
        chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : [],
        trustedContacts:
          Array.isArray(parsed.trustedContacts) && parsed.trustedContacts.length > 0
            ? parsed.trustedContacts
            : DEFAULT_TRUSTED_CONTACTS,
      };
    }
  } catch {
    // Fall through to seed
  }

  const initial = userId === DEMO_USER_ID ? createDemoSeedData(userId) : createEmptyStudentData(userId);
  saveUserData(userId, initial);
  return initial;
}

export function saveUserData(userId: string, bundle: StudentDataBundle): void {
  localStorage.setItem(userDataKey(userId), JSON.stringify(bundle));
}

export function resetDemoUserData(): StudentDataBundle {
  const seed = createDemoSeedData(DEMO_USER_ID);
  saveUserData(DEMO_USER_ID, seed);
  return seed;
}

export { DEMO_USER_ID };
