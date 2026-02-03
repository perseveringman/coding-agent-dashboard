import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { Session, Message } from '@/types/agent';

const FACTORY_DIR = path.join(os.homedir(), '.factory', 'sessions');

export async function getDroidSessions(): Promise<Session[]> {
  try {
    try {
      await fs.access(FACTORY_DIR);
    } catch {
      return [];
    }

    const projectDirs = await fs.readdir(FACTORY_DIR);
    const sessions: Session[] = [];

    const sortedProjects = (await Promise.all(
        projectDirs.map(async dir => {
            const fullPath = path.join(FACTORY_DIR, dir);
            try {
                const stat = await fs.stat(fullPath);
                return { name: dir, mtime: stat.mtimeMs, isDirectory: stat.isDirectory() };
            } catch {
                return null;
            }
        })
    ))
    .filter(d => d && d.isDirectory && !d.name.startsWith('.'))
    .sort((a, b) => (b?.mtime || 0) - (a?.mtime || 0))
    .slice(0, 10);

    for (const project of sortedProjects) {
      if (!project) continue;
      
      const sessionFiles = await fs.readdir(path.join(FACTORY_DIR, project.name));
      const jsonlFiles = sessionFiles.filter(f => f.endsWith('.jsonl'));
      
      for (const file of jsonlFiles) {
        try {
          const filePath = path.join(FACTORY_DIR, project.name, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const lines = content.split('\n').filter(Boolean);
          
          const messages: Message[] = [];
          let sessionTitle = '';
          let lastTimestamp = 0;

          for (const line of lines) {
            try {
              const data = JSON.parse(line);
              const ts = new Date(data.timestamp).getTime();
              lastTimestamp = ts;

              if (data.type === 'session_start') {
                sessionTitle = data.sessionTitle || data.title || 'Untitled Droid Session';
                continue;
              }

              if (data.type === 'message' && data.message) {
                const msg = data.message;
                const role = msg.role;
                
                let contentStr = '';
                let isToolResult = false;

                if (Array.isArray(msg.content)) {
                  if (msg.content.some((c: any) => c.type === 'tool_result')) {
                    isToolResult = true;
                  }

                  contentStr = msg.content.map((c: any) => {
                    if (c.type === 'text') return c.text;
                    if (c.type === 'tool_use') return `[Tool Use: ${c.name}]\n${JSON.stringify(c.input, null, 2)}`;
                    if (c.type === 'tool_result') return `[Tool Result]\n${c.content}`;
                    return '';
                  }).join('\n\n');
                } else {
                  contentStr = String(msg.content);
                }

                let finalRole = role === 'user' ? 'user' : 'assistant';
                if (finalRole === 'user' && isToolResult) {
                  finalRole = 'system';
                }

                messages.push({
                  id: data.id || ts.toString(),
                  role: finalRole as 'user' | 'assistant' | 'system',
                  content: contentStr,
                  timestamp: ts
                });
              }
            } catch (e) {}
          }

          if (messages.length > 0) {
            sessions.push({
              id: file.replace('.jsonl', ''),
              agent: 'droid',
              title: sessionTitle || messages[0].content.slice(0, 60),
              filePath: filePath,
              messages,
              updatedAt: lastTimestamp
            });
          }
        } catch (e) {
          console.error(`Error reading Droid session ${file}`, e);
        }
      }
    }
    
    return sessions.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (e) {
    console.error('Error reading Droid sessions', e);
    return [];
  }
}
