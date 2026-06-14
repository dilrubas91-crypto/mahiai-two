"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Sparkles, Terminal, Copy, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatWithGeminiFlash } from '@/ai/flows/chat-with-gemini-flash';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export function ChatWindow({ activeKeyIndex, isRotating }: { activeKeyIndex: number; isRotating: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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
      const response = await chatWithGeminiFlash({ query: userMessage.content });
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "Error: Failed to process query. API rotation may be in progress.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full max-w-4xl mx-auto flex flex-col relative px-4">
      {/* API Rotation Pulse Banner */}
      {isRotating && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 text-primary text-xs font-headline font-medium border border-primary/30 animate-in fade-in slide-in-from-top-4">
          <Terminal className="w-3 h-3" />
          ROTATING API_KEY_0{activeKeyIndex + 1}
        </div>
      )}

      {/* Messages View */}
      <ScrollArea className="flex-1 py-8 px-2">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center pt-24 space-y-8">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center border border-border">
              <Bot className="w-10 h-10 text-primary" />
            </div>
            <div className="max-w-md space-y-3">
              <h2 className="text-2xl font-headline font-bold">Mahi AI Precision Console</h2>
              <p className="text-muted-foreground">Powered by gemini-3-flash-preview. Send a query to start an ultra-low latency session.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
              {[
                "Explain quantum entanglement with diagrams",
                "Draft a high-density system architecture for Mahi AI II",
                "Analyze the rate-limit benefits of key rotation",
                "Generate a Space Grotesk styled UI component"
              ].map((prompt, i) => (
                <button 
                  key={i} 
                  onClick={() => setInputValue(prompt)}
                  className="p-3 text-left text-xs bg-secondary/30 hover:bg-secondary/60 border border-border rounded-lg transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8 max-w-3xl mx-auto pb-12">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "group animate-in fade-in slide-in-from-bottom-2 duration-500",
                  msg.role === 'user' ? "flex flex-col items-end" : "flex flex-col items-start"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                   {msg.role === 'assistant' ? (
                     <>
                      <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                        <Bot className="w-3.5 h-3.5 text-primary-foreground" />
                      </div>
                      <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Mahi Assistant</span>
                     </>
                   ) : (
                     <>
                      <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">User Terminal</span>
                      <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center border border-border">
                        <User className="w-3.5 h-3.5 text-foreground" />
                      </div>
                     </>
                   )}
                </div>
                
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed max-w-[90%] chat-gradient-border",
                  msg.role === 'user' ? "bg-secondary/40" : "bg-card shadow-sm"
                )}>
                  <div className="markdown-content whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>

                {msg.role === 'assistant' && (
                  <div className="flex gap-4 mt-2 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-[10px] text-muted-foreground flex items-center gap-1 hover:text-foreground">
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    <button className="text-[10px] text-muted-foreground flex items-center gap-1 hover:text-foreground">
                      <RefreshCw className="w-3 h-3" /> Regenerate
                    </button>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start space-y-2 animate-pulse">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5 text-primary/50" />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-primary/50 uppercase italic">Thinking...</span>
                </div>
                <div className="w-full max-w-sm h-12 bg-secondary/20 rounded-2xl"></div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="py-6 w-full">
        <form 
          onSubmit={handleSubmit}
          className="relative group bg-secondary/50 border border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 rounded-2xl transition-all duration-300"
        >
          <textarea 
            className="w-full bg-transparent border-none focus:ring-0 text-sm py-4 px-6 pr-16 min-h-[56px] max-h-48 resize-none placeholder:text-muted-foreground/60"
            placeholder="Query Mahi Console..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <Button 
              type="submit" 
              size="icon" 
              className={cn(
                "w-8 h-8 rounded-lg transition-all",
                inputValue.trim() ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
              )}
              disabled={!inputValue.trim() || isLoading}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
        <div className="mt-3 text-[10px] text-center text-muted-foreground/60 flex items-center justify-center gap-4">
          <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> Precision Model Enabled</span>
          <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3" /> API Key Rotation Active</span>
        </div>
      </div>
    </div>
  );
}
