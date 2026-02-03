import { getClaudeSessions } from './claude';
import { getCodeBuddySessions } from './codebuddy';
import { getOpenCodeSessions } from './opencode';
import { getDroidSessions } from './droid';
import { getAmpSessions } from './amp';
import { Session } from '@/types/agent';

export async function getAllSessions(): Promise<Session[]> {
  const [claude, codebuddy, opencode, droid, amp] = await Promise.all([
    getClaudeSessions(),
    getCodeBuddySessions(),
    getOpenCodeSessions(),
    getDroidSessions(),
    getAmpSessions()
  ]);
  
  return [...claude, ...codebuddy, ...opencode, ...droid, ...amp].sort((a, b) => b.updatedAt - a.updatedAt);
}
