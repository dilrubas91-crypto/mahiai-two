
"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Sparkles, RefreshCw, Plus, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatWithGeminiFlash } from '@/ai/flows/chat-with-gemini-flash';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

const STORAGE_KEY = 'mahi_ai_chat_history';

export function ChatWindow({ activeKeyIndex, isRotating }: { activeKeyIndex: number; isRotating: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Hydration fix and initial load
  useEffect(() => {
    const savedMessages = localStorage.getItem(STORAGE_KEY);
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages);
        const formatted = parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(formatted);
      } catch (error) {
        console.error("Failed to load chat history:", error);
      }
    }
    setIsMounted(true);

    // Listen for external clear requests
    const handleClear = () => {
      setMessages([]);
      setInputValue('');
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener('chat-cleared', handleClear);
    return () => window.removeEventListener('chat-cleared', handleClear);
  }, []);

  // Persist messages to localStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages, isMounted]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleNewChat = () => {
    if (confirm("Clear current conversation?")) {
      setMessages([]);
      setInputValue('');
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await chatWithGeminiFlash({ 
        query: userMessage.content,
        keyIndex: activeKeyIndex
      });
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: "### ❌ Error\nAI মডেলের সাথে যোগাযোগ বিচ্ছিন্ন হয়েছে। অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ বা API Key চেক করুন।",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <div className="w-full h-full flex flex-col relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => {
          console.log("Image selected:", e.target.files?.[0]);
        }}
      />
      
      <ScrollArea className="flex-1 w-full">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {messages.length === 0 ? (
            <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center animate-pulse">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-2">
                <h1 className="text-4xl font-headline font-bold text-foreground">Hello! How can I help you today?</h1>
                <p className="text-muted-foreground max-w-sm mx-auto">Mahi AI Gemini Console is ready to assist with your queries using precision intelligence.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out",
                    msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'assistant' ? "bg-gradient-to-br from-primary to-accent" : "bg-secondary border border-border"
                  )}>
                    {msg.role === 'assistant' ? (
                      <Bot className="w-4 h-4 text-white" />
                    ) : (
                      <User className="w-4 h-4 text-foreground" />
                    )}
                  </div>
                  
                  <div className={cn(
                    "max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed",
                    msg.role === 'user' ? "bg-secondary/60 text-foreground" : "bg-transparent text-foreground markdown-content w-full"
                  )}>
                    {msg.role === 'assistant' ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-4 animate-in fade-in duration-300">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 animate-pulse">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-2 flex-1 pt-2">
                    <div className="h-2 w-full bg-secondary rounded animate-pulse" />
                    <div className="h-2 w-3/4 bg-secondary rounded animate-pulse" />
                    <div className="h-2 w-1/2 bg-secondary rounded animate-pulse" />
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="w-full max-w-3xl mx-auto px-4 pb-6 pt-2">
        <form 
          onSubmit={handleSubmit}
          className="relative group bg-secondary/80 backdrop-blur-md border border-border focus-within:border-primary/50 rounded-3xl transition-all duration-300 shadow-xl overflow-hidden px-2 py-1 flex items-end gap-2"
        >
          <Button 
            type="button"
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-full text-muted-foreground hover:bg-secondary shrink-0"
            onClick={handleNewChat}
            title="New Chat"
          >
            <Plus className="w-5 h-5" />
          </Button>
          
          <textarea 
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 px-2 min-h-[44px] max-h-48 resize-none placeholder:text-muted-foreground/60 scrollbar-hide"
            placeholder="Ask Mahi AI anything..."
            rows={1}
            value={inputValue}
            onChange={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = target.scrollHeight + 'px';
              setInputValue(target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          
          <div className="flex items-center gap-1 shrink-0 pb-1">
            <Button 
              type="button"
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 rounded-full text-muted-foreground hover:bg-secondary"
              onClick={handleImageClick}
              title="Upload Image"
            >
              <ImageIcon className="w-5 h-5" />
            </Button>
            <Button 
              type="submit" 
              size="icon" 
              className={cn(
                "w-10 h-10 rounded-full transition-all duration-300",
                inputValue.trim() ? "bg-primary text-primary-foreground shadow-lg scale-100" : "bg-muted text-muted-foreground opacity-50 cursor-not-allowed scale-90"
              )}
              disabled={!inputValue.trim() || isLoading}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
        
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {isRotating && (
            <div className="flex items-center gap-2 text-[10px] font-headline font-bold text-primary tracking-widest uppercase animate-pulse">
              <RefreshCw className="w-3 h-3 animate-spin" />
              Key Rotation Active (ID: 0{activeKeyIndex + 1})
            </div>
          )}
          <div className="text-[10px] text-muted-foreground/60 flex items-center gap-1 uppercase tracking-tighter">
            <Bot className="w-3 h-3" /> Gemini 3 Flash Preview
          </div>
        </div>
      </div>
    </div>
  );
}
