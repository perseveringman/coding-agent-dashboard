'use client';

import { Session } from '@/types/agent';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface SidebarProps {
  sessions: Session[];
  selectedSessionId: string | null;
  onSelectSession: (id: string) => void;
}

export function Sidebar({ sessions, selectedSessionId, onSelectSession }: SidebarProps) {
  return (
    <div className="w-80 border-r h-full flex flex-col bg-muted/10">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg">会话列表</h2>
        <p className="text-xs text-muted-foreground">共 {sessions.length} 个会话</p>
      </div>
      <div className="flex-1 min-h-0 w-full">
        <ScrollArea className="h-full">
          <div className="p-2 space-y-2">
          {sessions.map((session) => (
            <Button
              key={session.id}
              variant={selectedSessionId === session.id ? 'secondary' : 'ghost'}
              className={cn(
                "w-full justify-start text-left h-auto py-3 px-3 flex flex-col items-start gap-1",
                selectedSessionId === session.id && "bg-muted"
              )}
              onClick={() => onSelectSession(session.id)}
            >
              <div className="flex w-full justify-between items-center">
                <span className="font-medium truncate w-[180px]">{session.title}</span>
                <Badge variant="outline" className="text-[10px] h-5">
                  {session.agent}
                </Badge>
              </div>
              <div className="flex w-full justify-between items-center text-xs text-muted-foreground">
                 <span>{session.messages.length} 条消息</span>
                 <span>{formatDistanceToNow(session.updatedAt, { addSuffix: true, locale: zhCN })}</span>
              </div>
            </Button>
          ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
