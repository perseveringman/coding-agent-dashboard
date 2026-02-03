'use client';

import { useState } from 'react';
import { Session, Message } from '@/types/agent';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Zap } from 'lucide-react';
import { AnalysisPanel } from './analysis-panel';

interface ChatViewProps {
  session: Session | null;
}

export function ChatView({ session }: ChatViewProps) {
  const [analyzingMessage, setAnalyzingMessage] = useState<Message | null>(null);

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        选择一个会话以查看详情
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      <div className="p-4 border-b bg-card shadow-sm">
        <h1 className="font-semibold text-xl truncate">{session.title}</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
           <span className="capitalize font-medium text-foreground">{session.agent}</span>
           <span>•</span>
           <span suppressHydrationWarning>{new Date(session.updatedAt).toLocaleString()}</span>
           <span>•</span>
           <span className="font-mono text-xs truncate max-w-[400px] opacity-70" title={session.filePath}>
             {session.filePath.split('/').pop()}
           </span>
        </div>
      </div>
      <div className="flex-1 min-h-0 relative">
        <ScrollArea className="h-full w-full">
          <div className="space-y-6 max-w-4xl mx-auto pb-20 p-4">
            {session.messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-4 group relative", msg.role === 'user' ? "flex-row-reverse" : "")}>
               <Avatar className="h-8 w-8 mt-1 border">
                 <AvatarFallback className={cn(
                    "text-xs font-bold",
                    msg.role === 'user' ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                 )}>
                   {msg.role === 'user' ? '我' : 'AI'}
                 </AvatarFallback>
               </Avatar>
               
               <div className={cn(
                 "flex-1 p-4 rounded-lg text-sm whitespace-pre-wrap leading-relaxed shadow-sm max-w-[85%]",
                 msg.role === 'user' 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card border text-card-foreground"
               )}>
                 {msg.role === 'system' && (
                    <div className="text-xs font-bold mb-2 uppercase tracking-wider opacity-50 border-b pb-1">
                        系统 / 工具输出
                    </div>
                 )}
                 <div className="overflow-x-auto">
                    {msg.content || <span className="italic opacity-50">空消息</span>}
                 </div>
               </div>

               {msg.role === 'user' && (
                 <div className="absolute top-2 -left-12 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8 hover:bg-muted text-muted-foreground"
                      onClick={() => setAnalyzingMessage(msg)}
                      title="分析此提问"
                    >
                      <Zap className="h-4 w-4" />
                    </Button>
                 </div>
               )}
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <AnalysisPanel 
        message={analyzingMessage} 
        open={!!analyzingMessage} 
        onOpenChange={(open) => !open && setAnalyzingMessage(null)} 
      />
      </div>
    </div>
  );
}
