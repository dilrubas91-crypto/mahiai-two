
"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, RefreshCw, Plus, Image as ImageIcon, Copy, Check, Atom, Code2, FileText, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatWithGeminiFlash } from '@/ai/flows/chat-with-gemini-flash';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '@/app/chat/page';

interface ChatWindowProps {
  messages: Message[];
  activeKeyIndex: number;
  isRotating: boolean;
  onUpdateMessages: (messages: Message[]) => void;
  onNewChat: () => void;
}

interface CodeBlockProps {
  language: string;
  value: string;
}

function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative group my-4 rounded-xl overflow-hidden border border-border/50 bg-secondary/80">
      <div className="flex items-center justify-between px-4 py-2 bg-secondary text-[10px] font-mono text-muted-foreground uppercase tracking-widest border-b border-border/50">
        <span>{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-500" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto scrollbar-hide text-sm">
        <code className={language ? `language-${language}` : ''}>{value}</code>
      </pre>
    </div>
  );
}

export function ChatWindow({ messages, activeKeyIndex, isRotating, onUpdateMessages, onNewChat }: ChatWindowProps) {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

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

    const updatedMessages = [...messages, userMessage];
    onUpdateMessages(updatedMessages);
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
      onUpdateMessages([...updatedMessages, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: "### ❌ Connection Error\nMAHI AI-র সাথে যোগাযোগ করা সম্ভব হচ্ছে না। আপনার ইন্টারনেট সংযোগ বা API Key চেক করুন।",
        timestamp: new Date(),
      };
      onUpdateMessages([...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestionPrompts = [
    { text: "Explain quantum physics", icon: <Atom className="w-4 h-4 text-primary" /> },
    { text: "Write a Python script", icon: <Code2 className="w-4 h-4 text-primary" /> },
    { text: "Summarize this article", icon: <FileText className="w-4 h-4 text-primary" /> },
    { text: "Help me brainstorm", icon: <Lightbulb className="w-4 h-4 text-primary" /> }
  ];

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
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
          {messages.length === 0 ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6 md:space-y-8 py-10">
              <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-2xl shadow-primary/20 animate-in zoom-in-50 duration-500">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <div className="space-y-3 px-4">
                <h1 className="text-3xl md:text-5xl font-headline font-bold text-foreground tracking-tight">How can I help you?</h1>
                <p className="text-muted-foreground text-sm md:text-base max-w-md mx-auto leading-relaxed">MAHI AI II is ready for high-precision intelligence and rapid response times.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-4 px-4">
                {suggestionPrompts.map((item) => (
                  <button 
                    key={item.text}
                    onClick={() => setInputValue(item.text)}
                    className="p-3 md:p-4 rounded-2xl border bg-secondary/30 hover:bg-secondary/60 text-xs md:text-sm text-left transition-all hover:scale-[1.02] flex items-center gap-3 md:gap-4 group"
                  >
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 group-hover:border-primary/50 transition-colors">
                      {item.icon}
                    </div>
                    <span className="font-medium truncate">{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 md:space-y-10">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "flex gap-3 md:gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300",
                    msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center shrink-0 mt-1",
                    msg.role === 'assistant' ? "bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20" : "bg-secondary border border-border"
                  )}>
                    {msg.role === 'assistant' ? (
                      <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                    ) : (
                      <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-foreground" />
                    )}
                  </div>
                  
                  <div className={cn(
                    "max-w-[85%] rounded-2xl md:rounded-3xl p-1.5 md:p-2",
                    msg.role === 'user' ? "bg-secondary/40 px-4 md:px-6 py-2.5 md:py-4" : "bg-transparent w-full"
                  )}>
                    {msg.role === 'assistant' ? (
                      <div className="markdown-content text-sm md:text-base">
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]}
                          components={{
                            code({ node, className, children, ...props }: any) {
                              const match = /language-(\w+)/.exec(className || '');
                              if (match) {
                                return (
                                  <CodeBlock 
                                    language={match[1]} 
                                    value={String(children).replace(/\n$/, '')} 
                                  />
                                );
                              }
                              return <code className={className} {...props}>{children}</code>;
                            },
                            pre({ children }) {
                              return <>{children}</>;
                            }
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap text-foreground/90 text-sm md:text-base">{msg.content}</div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 md:gap-6 animate-in fade-in duration-300">
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 animate-pulse">
                    <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                  </div>
                  <div className="space-y-2 md:space-y-3 flex-1 pt-2 md:pt-3">
                    <div className="h-2 w-full bg-secondary rounded-full animate-pulse" />
                    <div className="h-2 w-3/4 bg-secondary rounded-full animate-pulse" />
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="w-full max-w-3xl mx-auto px-4 pb-4 md:pb-8 pt-2">
        <form 
          onSubmit={handleSubmit}
          className="relative group bg-secondary/80 backdrop-blur-xl border border-border focus-within:border-border rounded-[1.5rem] md:rounded-[2rem] transition-all duration-500 shadow-2xl overflow-hidden px-2 md:px-3 py-1.5 md:py-2 flex items-end gap-1 md:gap-2"
        >
          <Button 
            type="button"
            variant="ghost" 
            size="icon" 
            className="w-8 h-8 md:w-10 md:h-10 rounded-full text-muted-foreground hover:bg-secondary shrink-0 mb-1"
            onClick={onNewChat}
            title="New Chat"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
          </Button>
          
          <textarea 
            className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm md:text-base py-2 md:py-3 px-2 md:px-3 min-h-[40px] md:min-h-[48px] max-h-48 resize-none placeholder:text-muted-foreground/40 scrollbar-hide"
            placeholder="Type your message..."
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
          
          <div className="flex items-center gap-0.5 md:gap-1 shrink-0 pb-1">
            <Button 
              type="button"
              variant="ghost" 
              size="icon" 
              className="w-8 h-8 md:w-10 md:h-10 rounded-full text-muted-foreground hover:bg-secondary hidden sm:flex"
              onClick={handleImageClick}
              title="Upload Image"
            >
              <ImageIcon className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
            <Button 
              type="submit" 
              size="icon" 
              className={cn(
                "w-8 h-8 md:w-10 md:h-10 rounded-full transition-all duration-500",
                inputValue.trim() ? "bg-primary text-primary-foreground shadow-xl scale-100" : "bg-muted text-muted-foreground opacity-30 cursor-not-allowed scale-90"
              )}
              disabled={!inputValue.trim() || isLoading}
            >
              <Send className="w-3.5 h-3.5 md:w-4 md:h-4" />
            </Button>
          </div>
        </form>
        
        <div className="mt-3 md:mt-5 flex flex-wrap items-center justify-center gap-x-4 md:gap-x-8 gap-y-1.5 md:gap-y-2">
          {isRotating && (
            <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[10px] font-bold text-primary tracking-widest uppercase animate-pulse">
              <RefreshCw className="w-2.5 h-2.5 md:w-3 md:h-3 animate-spin" />
              Auto-Scaling: Active
            </div>
          )}
          <div className="text-[8px] md:text-[10px] text-muted-foreground/40 flex items-center gap-1 uppercase font-bold tracking-tighter">
             PRECISION_ENGINE_V2_ACTIVE
          </div>
        </div>
      </div>
    </div>
  );
}
