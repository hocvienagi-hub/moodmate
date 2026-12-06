// Vercel serverless function: POST /api/chat
import { handleChat } from '../server/moodmateAI.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  const result = await handleChat(body);
  res.status(result.status).json(result.body);
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}
