import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { Session, Message } from '@/types/agent';

const CODEBUDDY_FILE = path.join(os.homedir(), '.codebuddy', 'history.jsonl');

export async function getCodeBuddySessions(): Promise<Session[]> {
  try {
    try {
      await fs.access(CODEBUDDY_FILE);
    } catch {
      return [];
    }

    const content = await fs.readFile(CODEBUDDY_FILE, 'utf-8');
    const lines = content.split('\n').filter(Boolean);
    
    const sessionsMap = new Map<string, Session>();
    
    for (const line of lines) {
      try {
        const data = JSON.parse(line);
        const sessionId = data.sessionId || 'unknown';
        const timestamp = data.timestamp || Date.now();
        const contentStr = data.display || JSON.stringify(data);
        
        if (!sessionsMap.has(sessionId)) {
          sessionsMap.set(sessionId, {
            id: sessionId,
            agent: 'codebuddy',
            title: contentStr.slice(0, 60),
            filePath: CODEBUDDY_FILE,
            messages: [],
            updatedAt: timestamp
          });
        }
        
        const session = sessionsMap.get(sessionId)!;
        session.messages.push({
          id: timestamp.toString() + Math.random().toString().slice(2),
          role: 'user',
          content: contentStr,
          timestamp
        });
        
        if (timestamp > session.updatedAt) {
          session.updatedAt = timestamp;
        }
      } catch (e) {
      }
    }
    
    return Array.from(sessionsMap.values())
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 50); 
  } catch (e) {
    console.error('Error reading CodeBuddy sessions', e);
    return [];
  }
}
