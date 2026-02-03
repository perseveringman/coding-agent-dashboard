export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Session {
  id: string;
  agent: 'claude' | 'opencode' | 'codebuddy' | 'droid' | 'amp';
  title: string;
  filePath: string;
  messages: Message[];
  updatedAt: number;
}
