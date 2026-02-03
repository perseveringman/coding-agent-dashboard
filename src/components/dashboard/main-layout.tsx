'use client';

import { useState } from 'react';
import { Session } from '@/types/agent';
import { Sidebar } from './sidebar';
import { ChatView } from './chat-view';

interface MainLayoutProps {
  initialSessions: Session[];
}

export function MainLayout({ initialSessions }: MainLayoutProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    initialSessions.length > 0 ? initialSessions[0].id : null
  );

  const selectedSession = initialSessions.find(s => s.id === selectedSessionId) || null;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar 
        sessions={initialSessions} 
        selectedSessionId={selectedSessionId} 
        onSelectSession={setSelectedSessionId} 
      />
      <ChatView session={selectedSession} />
    </div>
  );
}
