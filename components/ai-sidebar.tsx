'use client';

import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, User, Bot, Loader2, Zap, Maximize2, Minimize2, Copy, Check } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import docsData from '@/lib/docs.json';

type Mode = 'educational' | 'professional';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function AISidebar() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('educational');
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const keywords = ['production', 'deploy', 'enterprise', 'architecture', 'scale'];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    if (!apiKey || apiKey === 'your_openrouter_key_here') {
      setMessages((prev) => [
        ...prev, 
        { role: 'user', content: input },
        { role: 'assistant', content: "⚠️ **OpenRouter API Key is missing.**\n\nPlease add `NEXT_PUBLIC_OPENROUTER_API_KEY` to your `.env` file to enable the AI assistant." }
      ]);
      setInput('');
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    if (keywords.some((k) => userMessage.toLowerCase().includes(k))) {
      setMode('professional');
    }

    setLoading(true);

    try {
      const docsContext = JSON.stringify(docsData);
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://db-cheat.com',
          'X-Title': 'Postgres Cheat',
        },
        body: JSON.stringify({
          model: 'openai/gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `You are a world-class PostgreSQL Engineer and Lead Architect with deep expertise in Drizzle ORM and Drift (Flutter). 
              
              CONTEXT FROM DOCUMENTATION: ${docsContext}
              
              INSTRUCTIONS:
              - You are an expert mentor. Never ask basic questions like "What do you need?" unless the user is completely vague.
              - Provide immediate, high-level technical value.
              - When asked about topics in the docs, refer to the analogies used (like the Docker analogy for Postgres).
              - For Drizzle, focus on type-safety and the "Speed of Light" philosophy.
              - For Drift, focus on Reactive Streams and drift_postgres integration.
              - Always provide production-ready, highly optimized SQL or TypeScript code.
              - If in 'educational' mode: Use analogies and give hints before the full solution.
              - If in 'professional' mode: Be extremely concise, focus on performance, and ACID compliance.
              - ALWAYS use Markdown for formatting.`
            },
            ...messages,
            { role: 'user', content: userMessage }
          ],
        }),
      });

      const data = await response.json();
      const assistantMessage = data.choices?.[0]?.message?.content || "No response from AI.";
      setMessages((prev) => [...prev, { role: 'assistant', content: assistantMessage }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', content: "Network error occurred while connecting to OpenRouter." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet onOpenChange={() => setIsExpanded(false)}>
      <SheetTrigger asChild>
        <button
          className={cn(
            "fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-[0_0_40px_rgba(0,0,0,0.5)] transition-all duration-500 flex items-center justify-center group overflow-hidden z-50 outline-none hover:scale-110",
            mode === 'professional' ? "bg-gradient-to-br from-yellow-400 to-yellow-600 border border-yellow-300" : "bg-gradient-to-br from-blue-500 to-blue-700 border border-blue-400/50"
          )}
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-full blur-md" />
          <Sparkles className="w-7 h-7 text-white relative z-10 group-hover:animate-pulse" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className={cn(
        "flex flex-col p-0 transition-all duration-500 bg-black/80 backdrop-blur-3xl border-l border-white/10 shadow-2xl",
        isExpanded ? "w-full sm:w-[900px]" : "w-full sm:w-[550px]",
        mode === 'professional' && "border-l-yellow-500/50"
      )}>
        <SheetHeader className="p-6 border-b border-white/10 relative overflow-hidden bg-white/5 flex flex-row items-center justify-between space-y-0 shrink-0">
          <div className={cn("absolute inset-0 opacity-10 blur-3xl", mode === 'professional' ? "bg-yellow-500" : "bg-blue-500")} />
          <SheetTitle className="flex items-center gap-3 relative z-10">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", mode === 'professional' ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400" : "bg-blue-500/20 border-blue-500/50 text-blue-400")}>
              {mode === 'professional' ? <Zap className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-white font-bold text-lg tracking-tight">AI Knowledge Core</span>
              <span className={cn(
                "text-[10px] uppercase tracking-widest font-bold mt-0.5",
                mode === 'professional' ? "text-yellow-500" : "text-blue-500"
              )}>
                {mode} MODE
              </span>
            </div>
          </SheetTitle>
          
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="relative z-10 p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all mr-8"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar" ref={scrollRef}>
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center text-white/40 mt-32 flex flex-col items-center justify-center space-y-4"
            >
              <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10 mb-4 shadow-inner">
                <Bot className="w-10 h-10 opacity-30" />
              </div>
              <p className="text-sm tracking-wide font-medium">Ask me anything about SQL architecture.</p>
            </motion.div>
          )}
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={i} 
                className={cn("flex gap-4 w-full", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg border self-start",
                  msg.role === 'user' ? "bg-white/10 border-white/20 text-white" : mode === 'professional' ? "bg-yellow-500 text-black border-yellow-400" : "bg-blue-600 text-white border-blue-400"
                )}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={cn(
                  "p-5 rounded-2xl text-sm leading-relaxed max-w-[85%] shadow-md prose prose-invert prose-sm",
                  msg.role === 'user' 
                    ? "bg-white/5 text-white/90 border border-white/10" 
                    : mode === 'professional' 
                      ? "bg-yellow-500/10 text-yellow-50 border border-yellow-500/30" 
                      : "bg-blue-500/10 text-blue-50 border border-blue-500/30"
                )}>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline && match ? (
                          <div className="rounded-lg overflow-hidden my-4 border border-white/10">
                            <div className="bg-white/5 px-4 py-1.5 border-b border-white/5 flex items-center justify-between">
                              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{match[1]}</span>
                            </div>
                            <SyntaxHighlighter
                              style={vscDarkPlus}
                              language={match[1]}
                              PreTag="div"
                              customStyle={{ margin: 0, padding: '1.25rem', fontSize: '13px', backgroundColor: '#0d0d0d' }}
                              {...props}
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          </div>
                        ) : (
                          <code className={cn("bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono", className)} {...props}>
                            {children}
                          </code>
                        );
                      },
                      p: ({ children }) => <p className="mb-4 last:mb-0 leading-relaxed">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc ml-4 mb-4 space-y-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal ml-4 mb-4 space-y-1">{children}</ol>,
                      h1: ({ children }) => <h1 className="text-lg font-bold mb-4 text-white">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-base font-bold mb-3 text-white">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-sm font-bold mb-2 text-white">{children}</h3>,
                      blockquote: ({ children }) => <blockquote className="border-l-2 border-white/20 pl-4 italic my-4 text-white/60">{children}</blockquote>,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex gap-4 w-full">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", mode === 'professional' ? "bg-yellow-500/20 border-yellow-500/30 text-yellow-500" : "bg-blue-500/20 border-blue-500/30 text-blue-500")}>
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <div className="bg-white/5 border border-white/10 h-12 w-24 rounded-2xl animate-pulse" />
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/10 bg-white/5 backdrop-blur-xl shrink-0">
          <div className="flex gap-3 items-end max-w-4xl mx-auto w-full">
            <textarea
              className="flex-1 min-h-[50px] max-h-[200px] bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-all placeholder:text-white/20 custom-scrollbar"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <button 
              onClick={handleSend} 
              disabled={loading || !input.trim()}
              className="w-[50px] h-[50px] shrink-0 bg-blue-600 hover:bg-blue-500 border border-blue-400/50 rounded-2xl flex items-center justify-center text-white disabled:opacity-50 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-blue-600/20"
            >
              <Send className="w-5 h-5 ml-1" />
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
