import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { Session, Message } from '@/types/agent';

const AMP_THREAD_DIR = path.join(os.homedir(), '.local', 'share', 'amp', 'threads');

export async function getAmpSessions(): Promise<Session[]> {
  try {
    try {
      await fs.access(AMP_THREAD_DIR);
    } catch {
      return [];
    }

    const files = await fs.readdir(AMP_THREAD_DIR);
    const sessions: Session[] = [];

    const jsonFiles = files.filter(f => f.endsWith('.json'));

    const sortedFiles = (await Promise.all(
        jsonFiles.map(async f => {
            try {
                const stat = await fs.stat(path.join(AMP_THREAD_DIR, f));
                return { name: f, mtime: stat.mtimeMs };
            } catch {
                return null;
            }
        })
    ))
    .filter(f => f !== null)
    .sort((a, b) => b!.mtime - a!.mtime)
    .slice(0, 20);

    for (const fileObj of sortedFiles) {
      if (!fileObj) continue;
      const file = fileObj.name;
      const filePath = path.join(AMP_THREAD_DIR, file);
      
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(content);
        
        if (!data.messages || !Array.isArray(data.messages)) continue;

        const messages: Message[] = [];
        let updatedAt = data.created || 0;

        for (const msg of data.messages) {
           let timestamp = Date.now();
           if (msg.meta?.sentAt) {
             timestamp = msg.meta.sentAt;
           } else if (msg.usage?.timestamp) {
             timestamp = new Date(msg.usage.timestamp).getTime();
           }

           if (timestamp > updatedAt) updatedAt = timestamp;

           let contentStr = '';
           let isToolResult = false;

           if (Array.isArray(msg.content)) {
             // Check if it contains tool results
             if (msg.content.some((c: any) => c.type === 'tool_result')) {
               isToolResult = true;
             }

             contentStr = msg.content.map((c: any) => {
               if (c.type === 'text') return c.text;
               if (c.type === 'thinking') return `[Thinking]\n${c.thinking}`;
               if (c.type === 'tool_use') return `[Tool Use: ${c.name}]\n${JSON.stringify(c.input, null, 2)}`;
               if (c.type === 'tool_result') {
                 // Format tool result more nicely
                 if (c.run?.result?.content) return `[Tool Result: ${c.toolUseID}]\n${c.run.result.content}`;
                 return `[Tool Result: ${c.toolUseID}]\n${JSON.stringify(c.run, null, 2)}`;
               }
               return '';
             }).join('\n\n');
           } else {
             contentStr = String(msg.content || '');
           }

           let role = msg.role === 'user' ? 'user' : 'assistant';
           if (role === 'user' && isToolResult) {
             role = 'system';
           }

           messages.push({
             id: msg.messageId?.toString() || Math.random().toString(),
             role: role as 'user' | 'assistant' | 'system',
             content: contentStr,
             timestamp
           });
        }

        if (messages.length > 0) {
          const firstUserMsg = messages.find(m => m.role === 'user');
          const title = firstUserMsg ? firstUserMsg.content.slice(0, 60) : 'Untitled Amp Session';

          sessions.push({
            id: data.id || file.replace('.json', ''),
            agent: 'amp',
            title,
            filePath,
            messages,
            updatedAt
          });
        }

      } catch (e) {
        console.error(`Error reading Amp session ${file}`, e);
      }
    }

    return sessions.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (e) {
    console.error('Error reading Amp sessions', e);
    return [];
  }
}
