
"use client";

import { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuAction } from '@/components/ui/sidebar';
import { ChatWindow } from '@/components/chat/chat-window';
import { Settings, MessageSquare, History, Plus, RefreshCw, LogOut, Info, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function ChatPage() {
  const [activeKeyIndex, setActiveKeyIndex] = useState(0);
  const [isRotating, setIsRotating] = useState(false);

  // Simulated API Key Rotation Logic
  useEffect(() => {
    const rotateKeys = () => {
      setIsRotating(true);
      setTimeout(() => {
        setActiveKeyIndex((prev) => (prev + 1) % 4);
        setIsRotating(false);
      }, 1500);
    };

    // Rotate key every 5 minutes or on demand
    const interval = setInterval(rotateKeys, 300000);
    return () => clearInterval(interval);
  }, []);

  const handleDeleteChat = () => {
    if (confirm("Are you sure you want to delete this chat history?")) {
      localStorage.removeItem('mahi_ai_chat_history');
      window.dispatchEvent(new CustomEvent('chat-cleared'));
    }
  };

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
              onClick={() => window.dispatchEvent(new CustomEvent('chat-cleared'))}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md bg-secondary text-sm font-medium hover:bg-secondary/80 transition-colors"
            >
              <Plus className="w-4 h-4" /> New Session
            </button>
          </SidebarHeader>
          
          <SidebarContent className="px-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <MessageSquare className="w-4 h-4" />
                  <span>Current Chat</span>
                </SidebarMenuButton>
                <SidebarMenuAction onClick={handleDeleteChat} showOnHover>
                  <Trash2 className="w-4 h-4 text-destructive" />
                  <span className="sr-only">Delete chat</span>
                </SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <History className="w-4 h-4" />
                  <span>Recent Logs</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Settings className="w-4 h-4" />
                  <span>Config</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            
            <div className="mt-auto px-4 py-6">
              <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Key Status</span>
                  {isRotating && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></div>}
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-1 rounded ${activeKeyIndex === 0 ? 'bg-primary' : 'bg-muted'}`}></div>
                  <div className={`w-8 h-1 rounded ${activeKeyIndex === 1 ? 'bg-primary' : 'bg-muted'}`}></div>
                  <div className={`w-8 h-1 rounded ${activeKeyIndex === 2 ? 'bg-primary' : 'bg-muted'}`}></div>
                  <div className={`` + (activeKeyIndex === 3 ? 'bg-primary' : 'bg-muted') + ` w-8 h-1 rounded`}></div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                  <RefreshCw className={`w-3 h-3 ${isRotating ? 'animate-spin' : ''}`} />
                  <span>ID: GEMINI_FLASH_0{activeKeyIndex + 1}</span>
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
                <SidebarMenuButton className="text-destructive">
                  <LogOut className="w-4 h-4" />
                  <span>Exit console</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        {/* Main Content Area */}
        <main className="flex-1 relative flex flex-col items-center overflow-hidden">
           <ChatWindow activeKeyIndex={activeKeyIndex} isRotating={isRotating} />
        </main>
      </div>
    </SidebarProvider>
  );
}
