import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { Session, Message } from '@/types/agent';

const CLAUDE_DIR = path.join(os.homedir(), '.claude', 'transcripts');
const SETTINGS_PATH = path.join(os.homedir(), '.claude', 'settings.json');

export async function getClaudeSessions(): Promise<Session[]> {
  try {
    try {
      await fs.access(CLAUDE_DIR);
    } catch {
      return [];
    }

    let agentType: 'claude' | 'opencode' = 'claude';
    try {
      const settingsContent = await fs.readFile(SETTINGS_PATH, 'utf-8');
      const settings = JSON.parse(settingsContent);
      if (settings.env?.ANTHROPIC_MODEL?.toLowerCase().includes('minimax')) {
        agentType = 'opencode';
      }
    } catch {
      // Default to claude if settings read fails
    }

    const files = await fs.readdir(CLAUDE_DIR);
    const sessions: Session[] = [];

    const sortedFiles = (await Promise.all(
        files
        .filter(f => f.endsWith('.jsonl'))
        .map(async f => {
            const stat = await fs.stat(path.join(CLAUDE_DIR, f));
            return { name: f, mtime: stat.mtimeMs };
        })
    )).sort((a, b) => b.mtime - a.mtime).slice(0, 20);


    for (const fileObj of sortedFiles) {
      const file = fileObj.name;
      const filePath = path.join(CLAUDE_DIR, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const lines = content.split('\n').filter(Boolean);
      
      const messages: Message[] = [];
      let startTime = 0;
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          const timestamp = typeof data.timestamp === 'number' 
            ? data.timestamp 
            : new Date(data.timestamp).getTime();
            
          if (!startTime) startTime = timestamp;
          
          let role: Message['role'] = 'system';
          let contentStr = '';

          if (data.type === 'user') {
            role = 'user';
            contentStr = data.content;
          } else if (data.type === 'tool_use') {
            role = 'assistant';
            contentStr = `Used tool: ${data.tool_name}\nInput: ${JSON.stringify(data.tool_input, null, 2)}`;
          } else if (data.type === 'tool_result') {
            role = 'system';
            contentStr = `Tool Output (${data.tool_name}):\n${JSON.stringify(data.tool_output, null, 2)}`;
          } else if (data.type === 'message' || (data.role === 'assistant' && data.content)) {
            role = 'assistant';
            contentStr = typeof data.content === 'string' ? data.content : JSON.stringify(data.content);
          } else {
             continue;
          }
          
          messages.push({
            id: timestamp.toString() + Math.random().toString().slice(2),
            role,
            content: contentStr,
            timestamp
          });
        } catch (e) {
        }
      }

      if (messages.length > 0) {
        sessions.push({
          id: file.replace('.jsonl', ''),
          agent: agentType,
          title: messages.find(m => m.role === 'user')?.content.slice(0, 60) || 'Untitled Session',
          filePath: filePath,
          messages,
          updatedAt: messages[messages.length - 1].timestamp
        });
      }
    }
    
    return sessions.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (e) {
    console.error('Error reading Claude sessions', e);
    return [];
  }
}
