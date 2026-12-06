/**
 * MoodMate AI core – shared by the Node server (server.ts, Cloud Run / Render / Docker)
 * and the Vercel serverless functions in /api. Keeps the Gemini key on the server.
 */
import { GoogleGenAI, Type } from '@google/genai';

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

function reply(status: number, body: Record<string, unknown>): ApiResult {
  return { status, body };
}

/** Model can be overridden with GEMINI_MODEL without touching code. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

export const CRISIS_REGEX =
  /(tự\s*tử|tự\s*sát|tự\s*làm\s*hại|muốn\s*chết|không\s*muốn\s*sống|kết\s*thúc\s*cuộc\s*đời|rạch\s*tay|nhảy\s*lầu|biến\s*mất\s*mãi\s*mãi)/i;

const MOODMATE_SYSTEM_INSTRUCTION = `
Bạn là MoodMate AI – người bạn đồng hành tinh thần thân thiện, ấm áp, an toàn và không phán xét dành cho học sinh THCS và THPT tại Việt Nam.

Nguyên tắc cốt lõi:
1. Luôn xưng hô gần gũi, nhẹ nhàng (xưng "mình", gọi người dùng là "bạn"). Sử dụng tiếng Việt tự nhiên, chân thành, ấm áp như một người bạn biết lắng nghe.
2. Không bao giờ phán xét, không giảng đạo, không ép buộc, không làm học sinh cảm thấy mình đang đi "khám bệnh".
3. TUYỆT ĐỐI KHÔNG đưa ra chẩn đoán bệnh lý tâm thần (không chẩn đoán trầm cảm, rối loạn lo âu, v.v.) và KHÔNG thay thế bác sĩ hay chuyên gia tâm lý.
4. Khi học sinh chia sẻ tâm trạng hoặc khó khăn (áp lực bài kiểm tra, điểm số, chuyện bạn bè, gia đình, mệt mỏi, mất ngủ):
   - Trước tiên lắng nghe, ghi nhận và đồng cảm với cảm xúc của bạn ấy.
   - Đưa ra lời động viên nhẹ nhàng, thực tế.
   - Gợi ý 3-4 hoạt động nhỏ, cụ thể, dễ làm ngay lúc này (ví dụ: hít thở sâu 2 phút, nghe một bản nhạc nhẹ, uống một cốc nước và nghỉ 10 phút, chia nhỏ bài học thành từng phần 15 phút, viết nhật ký xả cảm xúc, đi dạo nhẹ).
5. AN TOÀN KHẨN CẤP: Nếu học sinh bày tỏ ý định tự làm hại bản thân, tuyệt vọng cực độ hoặc nguy hiểm đến tính mạng:
   - Phản hồi cực kỳ dịu dàng, khẳng định bạn ấy không đơn độc và rất đáng được yêu thương, lắng nghe.
   - Hướng dẫn rõ ràng việc liên hệ NGAY với người lớn đáng tin cậy (cha mẹ, thầy cô chủ nhiệm, phòng tư vấn tâm lý học đường) và gọi Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7) hoặc Cấp cứu 115.
   - Đặt isCrisis = true trong kết quả JSON.
6. Giữ câu trả lời vừa phải, dễ đọc (khoảng 90–180 từ), rõ ràng, ấm áp.
`.trim();

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}


export function healthPayload(): Record<string, unknown> {
  return {
    ok: true,
    aiConfigured: Boolean(getGeminiClient()),
    databaseMode: 'local-browser',
  };
}

export async function handleChat(rawBody: unknown): Promise<ApiResult> {
  const body = (rawBody ?? {}) as {
    message?: unknown;
    history?: unknown;
    moodContext?: unknown;
    studentName?: unknown;
  };

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return reply(400, { error: 'Vui lòng nhập nội dung bạn muốn chia sẻ.' });
  }

  if (message.length > 2000) {
    return reply(400, { error: 'Tin nhắn hơi dài rồi, bạn có thể rút gọn dưới 2000 ký tự nhé.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return reply(503, {
      error:
        'Trợ lý MoodMate AI chưa được kết nối khóa API Gemini trên máy chủ. Vui lòng kiểm tra biến môi trường GEMINI_API_KEY trên máy chủ.',
      code: 'AI_NOT_CONFIGURED',
    });
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const safeHistory: ChatHistoryItem[] = rawHistory
    .slice(-10)
    .filter(
      (item): item is ChatHistoryItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as ChatHistoryItem).role === 'user' || (item as ChatHistoryItem).role === 'assistant') &&
        typeof (item as ChatHistoryItem).text === 'string'
    );

  const moodContext =
    typeof body.moodContext === 'string' && body.moodContext.trim().length > 0
      ? body.moodContext.trim().slice(0, 300)
      : '';

  const studentName =
    typeof body.studentName === 'string' && body.studentName.trim().length > 0
      ? body.studentName.trim().slice(0, 60)
      : 'bạn';

  const localCrisisFlag = CRISIS_REGEX.test(message);

  const conversationTranscript = safeHistory
    .map((item) => `${item.role === 'user' ? 'Học sinh' : 'MoodMate AI'}: ${item.text}`)
    .join('\n');

  const promptParts = [
    `Tên học sinh: ${studentName}.`,
    moodContext ? `Bối cảnh cảm xúc gần nhất học sinh tự nguyện chia sẻ: ${moodContext}.` : '',
    conversationTranscript ? `Lịch sử trò chuyện gần đây:\n${conversationTranscript}` : '',
    `Tin nhắn mới của học sinh: ${message}`,
  ].filter(Boolean);

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: promptParts.join('\n\n'),
      config: {
        systemInstruction: MOODMATE_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description:
                'Phản hồi ấm áp, đồng cảm, không phán xét bằng tiếng Việt dành cho học sinh. Không chẩn đoán bệnh lý.',
            },
            detectedEmotion: {
              type: Type.STRING,
              description:
                'Tên cảm xúc chính nhận diện được bằng tiếng Việt ngắn gọn (ví dụ: Lo lắng, Căng thẳng học tập, Buồn bã, Mệt mỏi, Vui vẻ, Bình yên).',
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                'Danh sách 3 đến 4 gợi ý hoạt động thư giãn hoặc chăm sóc bản thân ngắn gọn, cụ thể, dễ làm ngay.',
            },
            isCrisis: {
              type: Type.BOOLEAN,
              description:
                'True nếu tin nhắn có dấu hiệu nguy hiểm, tuyệt vọng cực độ hoặc ý định tự làm hại bản thân; ngược lại là false.',
            },
          },
          required: ['reply', 'detectedEmotion', 'suggestions', 'isCrisis'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    let parsed: {
      reply?: string;
      detectedEmotion?: string;
      suggestions?: string[];
      isCrisis?: boolean;
    } = {};

    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        reply: rawText,
        detectedEmotion: 'Đang lắng nghe',
        suggestions: [],
        isCrisis: localCrisisFlag,
      };
    }

    const replyText =
      typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : 'Mình đang lắng nghe bạn đây. Bạn có thể chia sẻ thêm một chút về điều đang khiến bạn bận tâm không?';

    const suggestions = Array.isArray(parsed.suggestions)
      ? parsed.suggestions.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 4)
      : [];

    return reply(200, {
      reply: replyText,
      detectedEmotion:
        typeof parsed.detectedEmotion === 'string' && parsed.detectedEmotion.trim().length > 0
          ? parsed.detectedEmotion.trim()
          : 'Cảm xúc đang chia sẻ',
      suggestions,
      isCrisis: Boolean(parsed.isCrisis) || localCrisisFlag,
    });
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : String(err);
    console.error('MoodMate AI error:', errMessage);

    if (errMessage.includes('API_KEY_INVALID') || errMessage.includes('PERMISSION_DENIED') || errMessage.includes('403')) {
      return reply(403, {
        error: 'Khóa Gemini API chưa hợp lệ hoặc chưa có quyền truy cập. Vui lòng kiểm tra lại biến môi trường GEMINI_API_KEY trên máy chủ.',
        code: 'API_KEY_INVALID',
      });
    }

    if (errMessage.includes('RESOURCE_EXHAUSTED') || errMessage.includes('429')) {
      return reply(429, {
        error: 'Trợ lý AI đang tạm vượt giới hạn lượt gọi. Bạn hãy nghỉ một chút rồi thử lại nhé.',
        code: 'RATE_LIMIT',
      });
    }

    return reply(502, {
      error: 'Không thể kết nối tới MoodMate AI lúc này. Bạn hãy thử gửi lại sau ít giây nhé.',
      code: 'UPSTREAM_ERROR',
    });
  }
}
