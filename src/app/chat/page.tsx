
"use client";

import { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuAction } from '@/components/ui/sidebar';
import { ChatWindow } from '@/components/chat/chat-window';
import { Settings, MessageSquare, Plus, RefreshCw, LogOut, Info, Trash2, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export type Message = {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export type ChatSession = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

const STORAGE_KEY = 'mahi_ai_chat_sessions';

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeKeyIndex, setActiveKeyIndex] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Load sessions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Format dates back to Date objects
        const formatted = parsed.map((s: any) => ({
          ...s,
          messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
        setSessions(formatted);
        if (formatted.length > 0) {
          setActiveSessionId(formatted[0].id);
        }
      } catch (e) {
        console.error("Failed to parse sessions", e);
      }
    }
    setIsMounted(true);
  }, []);

  // Save sessions to localStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  }, [sessions, isMounted]);

  // Key rotation simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setIsRotating(true);
      setTimeout(() => {
        setActiveKeyIndex((prev) => (prev + 1) % 3);
        setIsRotating(false);
      }, 1500);
    }, 300000);
    return () => clearInterval(interval);
  }, []);

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    if (activeSessionId === id) {
      setActiveSessionId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const updateActiveSession = (messages: Message[]) => {
    if (!activeSessionId) return;

    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        // Update title if it's the first message
        let newTitle = s.title;
        if (s.messages.length === 0 && messages.length > 0) {
          newTitle = messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? '...' : '');
        }
        return { ...s, messages, title: newTitle, updatedAt: Date.now() };
      }
      return s;
    }));
  };

  if (!isMounted) return null;

  const activeSession = sessions.find(s => s.id === activeSessionId);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        {/* Sidebar */}
        <Sidebar className="border-r border-border">
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-headline font-bold">M</span>
              </div>
              <span className="font-headline font-bold text-lg">MAHI AI II</span>
            </div>
            <button 
              onClick={handleNewChat}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-lg"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4" /> New Chat
              </div>
              <ChevronRight className="w-3 h-3 opacity-50" />
            </button>
          </SidebarHeader>
          
          <SidebarContent className="px-2">
            <div className="px-3 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Recent Conversations</div>
            <SidebarMenu>
              {sessions.map((session) => (
                <SidebarMenuItem key={session.id}>
                  <SidebarMenuButton 
                    isActive={activeSessionId === session.id}
                    onClick={() => setActiveSessionId(session.id)}
                    className={cn(
                      "rounded-lg transition-colors group",
                      activeSessionId === session.id ? "bg-secondary" : "hover:bg-secondary/50"
                    )}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span className="truncate flex-1 text-left">{session.title}</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction 
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3 text-destructive" />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            
            <div className="mt-auto px-4 py-6">
              <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Key Health</span>
                  {isRotating && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></div>}
                </div>
                <div className="flex items-center gap-3">
                  <div className={`flex-1 h-1 rounded ${activeKeyIndex === 0 ? 'bg-primary' : 'bg-muted'}`}></div>
                  <div className={`flex-1 h-1 rounded ${activeKeyIndex === 1 ? 'bg-primary' : 'bg-muted'}`}></div>
                  <div className={`flex-1 h-1 rounded ${activeKeyIndex === 2 ? 'bg-primary' : 'bg-muted'}`}></div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                  <RefreshCw className={`w-3 h-3 ${isRotating ? 'animate-spin' : ''}`} />
                  <span>ID: FLASH_V3_0{activeKeyIndex + 1}</span>
                </div>
              </div>
            </div>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-border">
            <SidebarMenu>
              <SidebarMenuItem>
                <Link href="/" className="w-full">
                  <SidebarMenuButton>
                    <Info className="w-4 h-4" />
                    <span>Documentation</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/" className="w-full">
                  <SidebarMenuButton className="text-destructive">
                    <LogOut className="w-4 h-4" />
                    <span>Exit Console</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        {/* Main Content Area */}
        <main className="flex-1 relative flex flex-col items-center overflow-hidden">
           {activeSessionId ? (
             <ChatWindow 
               messages={activeSession?.messages || []} 
               activeKeyIndex={activeKeyIndex} 
               isRotating={isRotating}
               onUpdateMessages={updateActiveSession}
               onNewChat={handleNewChat}
             />
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
               <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center">
                 <MessageSquare className="w-8 h-8 text-primary" />
               </div>
               <div className="space-y-2">
                 <h2 className="text-2xl font-headline font-bold">Ready to start?</h2>
                 <p className="text-muted-foreground max-w-xs">Create a new chat or select a previous conversation to begin.</p>
               </div>
               <button 
                  onClick={handleNewChat}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:scale-105 transition-transform"
               >
                 Create New Session
               </button>
             </div>
           )}
        </main>
      </div>
    </SidebarProvider>
  );
}
