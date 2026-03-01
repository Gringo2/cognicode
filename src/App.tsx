import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Cpu, 
  Database, 
  Zap, 
  Terminal, 
  Activity, 
  Layers, 
  Plus, 
  Trash2, 
  ChevronRight,
  Sparkles,
  MessageSquare,
  Send,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { MemoryNode, MemoryType, ChatMessage } from './types';
import { analyzeMentalContext, getProgrammingAdvice } from './services/gemini';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TYPE_CONFIG: Record<MemoryType, { icon: any, color: string, label: string }> = {
  stack: { icon: Layers, color: 'text-brand-accent', label: 'Stack' },
  heap: { icon: Database, color: 'text-brand-secondary', label: 'Heap' },
  register: { icon: Cpu, color: 'text-emerald-400', label: 'Register' },
  cache: { icon: Zap, color: 'text-amber-400', label: 'Cache' },
};

export default function App() {
  const [nodes, setNodes] = useState<MemoryNode[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'memory' | 'chat'>('memory');
  const [cognitiveLoad, setCognitiveLoad] = useState(0);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Calculate cognitive load based on number of nodes and their importance
    const load = nodes.reduce((acc, node) => acc + (node.importance * 10), 0);
    setCognitiveLoad(Math.min(Math.round(load), 100));
  }, [nodes]);

  const handleAddNode = async () => {
    if (!input.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeMentalContext(input, nodes);
      const newNodes = result.nodes.map((n: any) => ({
        ...n,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now()
      }));
      
      setNodes(prev => [...newNodes, ...prev].slice(0, 20));
      setMessages(prev => [...prev, { role: 'user', text: input }, { role: 'model', text: result.analysis }]);
      setInput('');
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00F0FF', '#7000FF']
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleChat = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAnalyzing(true);
    
    try {
      const advice = await getProgrammingAdvice(userMsg, nodes);
      setMessages(prev => [...prev, { role: 'model', text: advice }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const removeNode = (id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      {/* Header */}
      <header className="h-16 border-b border-white/5 bg-brand-bg/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center border border-brand-accent/20">
            <Brain className="w-6 h-6 text-brand-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">CogniCode</h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-mono">Virtual Memory Engine v1.0</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3 h-3 text-brand-accent" />
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono">Cognitive Load</span>
            </div>
            <div className="w-32 h-1.5 bg-brand-muted rounded-full overflow-hidden">
              <motion.div 
                className={cn(
                  "h-full transition-colors duration-500",
                  cognitiveLoad > 80 ? "bg-red-500" : cognitiveLoad > 50 ? "bg-amber-500" : "bg-brand-accent"
                )}
                initial={{ width: 0 }}
                animate={{ width: `${cognitiveLoad}%` }}
              />
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="text-right">
            <p className="text-xs font-mono text-white">{cognitiveLoad}%</p>
            <p className="text-[9px] uppercase text-gray-500 font-mono">Utilization</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar - Memory Nodes */}
        <aside className="w-80 border-r border-white/5 flex flex-col bg-brand-card/30">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-accent" />
              <h2 className="text-sm font-semibold">Active Context</h2>
            </div>
            <span className="text-[10px] font-mono bg-brand-muted px-1.5 py-0.5 rounded text-gray-400">
              {nodes.length}/20
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {nodes.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center p-6 opacity-30"
                >
                  <Database className="w-12 h-12 mb-4" />
                  <p className="text-xs font-mono">Virtual memory empty. Input a thought to begin.</p>
                </motion.div>
              ) : (
                nodes.map((node) => {
                  const Config = TYPE_CONFIG[node.type];
                  return (
                    <motion.div
                      key={node.id}
                      layout
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -20, opacity: 0 }}
                      className="group relative p-3 rounded-lg bg-brand-card border border-white/5 hover:border-brand-accent/30 transition-all cursor-default"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Config.icon className={cn("w-3.5 h-3.5", Config.color)} />
                          <span className={cn("text-[10px] uppercase font-mono font-bold tracking-wider", Config.color)}>
                            {Config.label}
                          </span>
                        </div>
                        <button 
                          onClick={() => removeNode(node.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 hover:text-red-400 rounded transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <h3 className="text-xs font-semibold text-white mb-1">{node.label}</h3>
                      <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{node.content}</p>
                      
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <div 
                              key={i} 
                              className={cn(
                                "w-1.5 h-1 rounded-full",
                                i < Math.round(node.importance * 5) ? Config.color.replace('text-', 'bg-') : "bg-brand-muted"
                              )} 
                            />
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-gray-600">
                          {new Date(node.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 flex flex-col relative">
          {/* Tabs */}
          <div className="flex border-b border-white/5 bg-brand-card/20">
            <button 
              onClick={() => setActiveTab('memory')}
              className={cn(
                "px-6 py-3 text-xs font-mono uppercase tracking-widest transition-all relative",
                activeTab === 'memory' ? "text-brand-accent" : "text-gray-500 hover:text-gray-300"
              )}
            >
              Memory Visualization
              {activeTab === 'memory' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent" />}
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={cn(
                "px-6 py-3 text-xs font-mono uppercase tracking-widest transition-all relative",
                activeTab === 'chat' ? "text-brand-accent" : "text-gray-500 hover:text-gray-300"
              )}
            >
              AI Coprocessor
              {activeTab === 'chat' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent" />}
            </button>
          </div>

          {/* Viewport */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {activeTab === 'memory' ? (
              <div className="h-full flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel rounded-2xl p-6 border-brand-accent/10">
                    <div className="flex items-center gap-3 mb-6">
                      <Terminal className="w-5 h-5 text-brand-accent" />
                      <h2 className="text-lg font-bold">Input Context</h2>
                    </div>
                    <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                      Describe what you're currently working on, a complex logic flow you're trying to hold in your head, or a new architectural pattern.
                    </p>
                    <div className="relative">
                      <textarea 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="e.g., 'I'm implementing a Redux-like state management system using React Context and useReducer. I need to remember to handle middleware and action creators...'"
                        className="w-full h-40 bg-brand-bg rounded-xl border border-white/10 p-4 text-sm focus:border-brand-accent/50 focus:ring-1 focus:ring-brand-accent/50 outline-none transition-all resize-none font-mono"
                      />
                      <button 
                        onClick={handleAddNode}
                        disabled={isAnalyzing || !input.trim()}
                        className="absolute bottom-4 right-4 bg-brand-accent text-brand-bg px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all shadow-lg shadow-brand-accent/20"
                      >
                        {isAnalyzing ? (
                          <div className="w-4 h-4 border-2 border-brand-bg/30 border-t-brand-bg animate-spin rounded-full" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        ANALYZE & STORE
                      </button>
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl p-6 border-brand-secondary/10">
                    <div className="flex items-center gap-3 mb-6">
                      <Zap className="w-5 h-5 text-brand-secondary" />
                      <h2 className="text-lg font-bold">Mental Map</h2>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-brand-bg border border-white/5">
                        <div className="flex items-center gap-3">
                          <Layers className="w-4 h-4 text-brand-accent" />
                          <span className="text-xs font-mono">Stack Depth</span>
                        </div>
                        <span className="text-xs font-mono text-white">{nodes.filter(n => n.type === 'stack').length}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-brand-bg border border-white/5">
                        <div className="flex items-center gap-3">
                          <Database className="w-4 h-4 text-brand-secondary" />
                          <span className="text-xs font-mono">Heap Allocation</span>
                        </div>
                        <span className="text-xs font-mono text-white">{nodes.filter(n => n.type === 'heap').length}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-brand-bg border border-white/5">
                        <div className="flex items-center gap-3">
                          <Cpu className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-mono">Register Usage</span>
                        </div>
                        <span className="text-xs font-mono text-white">{nodes.filter(n => n.type === 'register').length}</span>
                      </div>
                    </div>
                    
                    <div className="mt-8 p-4 rounded-xl bg-brand-secondary/5 border border-brand-secondary/20">
                      <h4 className="text-[10px] uppercase tracking-widest text-brand-secondary font-bold mb-2">AI Insight</h4>
                      <p className="text-xs text-gray-400 italic">
                        {nodes.length > 5 
                          ? "Cognitive load is increasing. Consider offloading 'Heap' items to documentation or refactoring complex 'Stack' logic."
                          : "Mental context is clear. Ready for high-complexity tasks."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex-1 glass-panel rounded-2xl p-6 overflow-hidden flex flex-col">
                  <div className="flex items-center gap-3 mb-6">
                    <Activity className="w-5 h-5 text-brand-accent" />
                    <h2 className="text-lg font-bold">Context Stream</h2>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    {messages.slice(-6).map((msg, i) => (
                      <div key={i} className={cn(
                        "p-4 rounded-xl text-sm leading-relaxed",
                        msg.role === 'user' ? "bg-brand-muted/50 border border-white/5" : "bg-brand-accent/5 border border-brand-accent/10"
                      )}>
                        <div className="flex items-center gap-2 mb-2">
                          {msg.role === 'user' ? <Terminal className="w-3 h-3 text-gray-500" /> : <Sparkles className="w-3 h-3 text-brand-accent" />}
                          <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500">
                            {msg.role === 'user' ? 'Input' : 'Analysis'}
                          </span>
                        </div>
                        <p className={cn(msg.role === 'model' ? "text-brand-accent/90" : "text-gray-300")}>
                          {msg.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto space-y-6 mb-4 pr-2 custom-scrollbar">
                  {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                      <MessageSquare className="w-16 h-16 mb-4" />
                      <p className="text-sm font-mono">Coprocessor online. Ask for advice based on your current mental context.</p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex gap-4",
                        msg.role === 'user' ? "flex-row-reverse" : ""
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        msg.role === 'user' ? "bg-brand-muted" : "bg-brand-accent/20 border border-brand-accent/30"
                      )}>
                        {msg.role === 'user' ? <Terminal className="w-4 h-4" /> : <Brain className="w-4 h-4 text-brand-accent" />}
                      </div>
                      <div className={cn(
                        "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user' ? "bg-brand-muted text-white rounded-tr-none" : "bg-brand-card border border-white/5 rounded-tl-none"
                      )}>
                        <div className="markdown-body">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-4 bg-brand-card rounded-2xl border border-white/5 flex gap-3">
                  <input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                    placeholder="Ask the coprocessor..."
                    className="flex-1 bg-transparent border-none outline-none text-sm font-mono"
                  />
                  <button 
                    onClick={handleChat}
                    disabled={isAnalyzing || !input.trim()}
                    className="p-2 bg-brand-accent text-brand-bg rounded-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-8 border-t border-white/5 bg-brand-bg px-4 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>System Ready</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <span>Nodes: {nodes.length}</span>
          <span>Load: {cognitiveLoad}%</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Gemini 3 Flash Preview</span>
          <div className="h-3 w-px bg-white/10" />
          <span>{new Date().toLocaleTimeString()}</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 240, 255, 0.3);
        }
        
        .markdown-body p { margin-bottom: 0.5rem; }
        .markdown-body code { 
          background: rgba(255, 255, 255, 0.1); 
          padding: 0.1rem 0.3rem; 
          border-radius: 0.2rem; 
          font-family: var(--font-mono);
          font-size: 0.85em;
        }
        .markdown-body pre {
          background: #000;
          padding: 1rem;
          border-radius: 0.5rem;
          margin: 1rem 0;
          overflow-x: auto;
        }
        .markdown-body ul { list-style: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
      `}</style>
    </div>
  );
}
