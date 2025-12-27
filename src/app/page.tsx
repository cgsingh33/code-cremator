'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useEffect, useRef, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function RoastPage() {
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isLoading = status === 'streaming' || status === 'submitted';

  const languages = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨' },
    { value: 'typescript', label: 'TypeScript', icon: '🔷' },
    { value: 'python', label: 'Python', icon: '🐍' },
    { value: 'java', label: 'Java', icon: '☕' },
    { value: 'cpp', label: 'C++', icon: '⚡' },
    { value: 'csharp', label: 'C#', icon: '🔵' },
    { value: 'php', label: 'PHP', icon: '🐘' },
    { value: 'ruby', label: 'Ruby', icon: '💎' },
    { value: 'go', label: 'Go', icon: '🐹' },
    { value: 'rust', label: 'Rust', icon: '🦀' },
    { value: 'swift', label: 'Swift', icon: '🍎' },
    { value: 'kotlin', label: 'Kotlin', icon: '🎯' },
  ];

  // Auto-scroll to the latest roast
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-expand the latest message (only when a new message is added)
  useEffect(() => {
    if (messages.length > 0) {
      const latestMessage = messages[messages.length - 1];
      setExpandedItems(prev => {
        // Only update if this message isn't already expanded
        if (!prev.has(latestMessage.id)) {
          return new Set([...prev, latestMessage.id]);
        }
        return prev;
      });
    }
  }, [messages.length]); // Only depend on messages.length, not the entire messages array

  // Add global selection clearing to prevent auto-selection
  useEffect(() => {
    const clearSelection = () => {
      setTimeout(() => {
        if (window.getSelection) {
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            selection.removeAllRanges();
          }
        }
      }, 0);
    };

    // Clear selection after any state change
    clearSelection();
  }, [expandedItems]);

  // Track page visits for Telegram notifications
  useEffect(() => {
    const trackVisit = async () => {
      try {
        // Get user's IP and other info
        const response = await fetch('https://api.ipify.org?format=json');
        const { ip } = await response.json();
        
        await fetch('/api/analytics', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userAgent: navigator.userAgent,
            ip: ip,
            timestamp: new Date().toISOString(),
            page: window.location.href,
          }),
        });
      } catch (error) {
        console.log('Analytics tracking failed:', error);
      }
    };

    // Track visit on page load
    trackVisit();
  }, []);

  const toggleExpanded = (messageId: string) => {
    // Clear any existing selection before toggling
    if (window.getSelection) {
      window.getSelection()?.removeAllRanges();
    }
    
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });

    // Clear selection again after state update
    setTimeout(() => {
      if (window.getSelection) {
        window.getSelection()?.removeAllRanges();
      }
    }, 0);
  };

  // Auto-scroll to the latest roast
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <main className="flex flex-col items-center min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-4xl w-full text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tighter text-orange-500 mb-2">
          CODE CREMATOR 📂🔥
        </h1>
        <p className="text-zinc-400">Paste your garbage code below for a professional execution.</p>
      </div>

      <div className="w-full max-w-5xl mx-auto space-y-8">
        {/* Code Input Section */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-orange-500 flex items-center gap-2">
              💻 Code Editor
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-zinc-400">Language:</span>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/50 min-w-[140px]"
              >
                {languages.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.icon} {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (input?.trim()) {
                sendMessage({ text: `Language: ${selectedLanguage}\n\n${input}` });
              }
            }} 
            className="space-y-4"
          >
            {/* Code Editor */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
              {/* Editor Header */}
              <div className="bg-zinc-800 border-b border-zinc-700 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-sm text-zinc-400 font-mono ml-2">
                    {languages.find(l => l.value === selectedLanguage)?.icon} {languages.find(l => l.value === selectedLanguage)?.label}
                  </span>
                </div>
                <div className="text-sm text-zinc-500 font-mono">
                  Lines: {input.split('\n').length} | Chars: {input.length}
                </div>
              </div>
              
              {/* Code Input Area */}
              <div className="relative">
                {/* Line Numbers */}
                <div className="absolute left-0 top-0 w-16 bg-zinc-800 border-r border-zinc-700 flex flex-col text-xs text-zinc-500 font-mono py-4 z-10"
                     style={{ height: `${Math.max((input.split('\n').length + 4) * 24, 120)}px` }}>
                  {input.split('\n').map((_, index) => (
                    <div key={index} className="h-6 flex items-center justify-end pr-3">
                      {index + 1}
                    </div>
                  ))}
                  {Array.from({ length: 3 }, (_, index) => (
                    <div key={`extra-${index}`} className="h-6 flex items-center justify-end pr-3 opacity-50">
                      {input.split('\n').length + index + 1}
                    </div>
                  ))}
                </div>
                
                {/* Main Code Textarea */}
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`// Start typing your ${languages.find(l => l.value === selectedLanguage)?.label} code here...\n// Submit it for a professional roasting! 🔥`}
                  className="w-full bg-zinc-900 text-zinc-100 pl-20 pr-6 py-4 font-mono text-sm focus:outline-none resize-none border-0 leading-6"
                  style={{
                    fontSize: '14px',
                    lineHeight: '24px',
                    fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',
                    tabSize: 2,
                    height: `${Math.max((input.split('\n').length + 4) * 24, 120)}px`,
                  }}
                  spellCheck={false}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                />
              </div>
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !input?.trim()}
              className="w-full bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 hover:from-orange-500 hover:via-red-500 hover:to-pink-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 text-white font-bold py-6 rounded-xl transition-all uppercase tracking-widest shadow-2xl shadow-orange-900/30 transform hover:scale-[1.02] disabled:hover:scale-100 text-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>🔥 INCINERATING YOUR CODE... 🔥</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <span>💥</span>
                  <span>ROAST MY CODE</span>
                  <span>💥</span>
                </div>
              )}
            </button>
          </form>
        </section>

        {/* Results Section */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-orange-500 flex items-center gap-2">
              🔥 Roasting History
            </h2>
            {messages.length > 0 && (
              <button
                onClick={() => window.location.reload()}
                className="text-sm text-zinc-500 hover:text-zinc-300 uppercase tracking-widest transition-colors px-4 py-2 border border-zinc-700 rounded-lg hover:border-zinc-600"
              >
                Clear All
              </button>
            )}
          </div>
          
          <div className="space-y-6">
            {error && (
              <div className="p-6 bg-red-900/20 border-2 border-red-800 rounded-xl text-red-400">
                <p className="font-bold mb-2 text-lg">⚠️ API Error</p>
                <p className="text-sm leading-relaxed">
                  {error.message?.includes('quota') || error.message?.includes('Quota exceeded')
                    ? 'You have exceeded your free tier quota. Please check your billing or wait before retrying.'
                    : error.message || 'An error occurred while processing your request.'}
                </p>
              </div>
            )}
            
            {messages.length === 0 && !error && (
              <div className="text-center py-16 text-zinc-600">
                <div className="text-6xl mb-4">🤖</div>
                <p className="text-xl italic">Waiting for some code to demolish...</p>
                <p className="text-sm mt-2 text-zinc-500">Submit your code above to get started!</p>
              </div>
            )}
            
            {messages.map((m, index) => {
              const content = 'parts' in m && Array.isArray(m.parts) 
                ? m.parts.map((part: any) => 
                    part.type === 'text' ? part.text : ''
                  ).join('')
                : 'content' in m ? String(m.content) : '';
              
              const isExpanded = expandedItems.has(m.id);
              const isUser = m.role === 'user';
              const itemNumber = Math.floor(index / 2) + 1;
              
              if (isUser) {
                return (
                  <div key={m.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="relative">
                      {/* Comic Book Style Header */}
                      <div 
                        onClick={() => toggleExpanded(m.id)}
                        className="relative bg-gradient-to-r from-blue-600 to-blue-500 p-4 rounded-lg cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-blue-500/25 border-2 border-blue-400 select-none"
                        style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                      >
                        {/* Comic book "POW!" style background */}
                        <div className="absolute inset-0 bg-blue-400 opacity-10 rounded-lg transform rotate-1"></div>
                        <div className="relative flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="bg-white text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                              {itemNumber}
                            </div>
                            <div>
                              <div className="text-white font-bold text-lg tracking-wide">
                                📝 CODE SUBMITTED!
                              </div>
                              <div className="text-blue-100 text-sm">
                                {content.split('\n').length} lines of potential chaos
                              </div>
                            </div>
                          </div>
                          <div className="bg-white/20 rounded-full p-2">
                            <span className="text-white text-xl">
                              {isExpanded ? '👇' : '👉'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Speech bubble pointer */}
                        {isExpanded && (
                          <div className="absolute bottom-0 left-8 transform translate-y-full">
                            <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[15px] border-l-transparent border-r-transparent border-t-blue-500"></div>
                          </div>
                        )}
                      </div>
                      
                      {/* Expandable Content - Speech Bubble Style */}
                      {isExpanded && (
                        <div className="mt-2 relative">
                          <div className="bg-white border-4 border-blue-500 rounded-2xl p-6 shadow-xl relative">
                            {/* Comic book style dots pattern */}
                            <div className="absolute top-2 right-2 flex gap-1">
                              <div className="w-2 h-2 bg-blue-300 rounded-full"></div>
                              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            </div>
                            
                            <div className="bg-zinc-900 border-2 border-blue-300 rounded-lg overflow-hidden">
                              <div className="bg-zinc-800 px-3 py-2 border-b border-blue-300 flex items-center justify-between">
                                <div className="text-blue-300 text-xs uppercase tracking-widest flex items-center gap-2">
                                  <span>📁</span>
                                  EVIDENCE OF THE CRIME
                                </div>
                                <div className="text-blue-400 text-xs">
                                  {content.includes('Language:') ? content.split('\n')[0].replace('Language: ', '') : 'Code'}
                                </div>
                              </div>
                              <div className="p-4">
                                <SyntaxHighlighter
                                  language={content.includes('Language:') ? content.split('\n')[0].replace('Language: ', '') : 'javascript'}
                                  style={vscDarkPlus}
                                  customStyle={{
                                    margin: 0,
                                    background: 'transparent',
                                    fontSize: '13px',
                                    lineHeight: '20px',
                                    userSelect: 'none',
                                    WebkitUserSelect: 'none',
                                    MozUserSelect: 'none',
                                  }}
                                  showLineNumbers={true}
                                  wrapLines={true}
                                  PreTag="div"
                                >
                                  {content.includes('Language:') ? content.split('\n').slice(2).join('\n') : content}
                                </SyntaxHighlighter>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              } else {
                return (
                  <div key={m.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="relative">
                      {/* Comic Book Style Roast Header */}
                      <div 
                        onClick={() => toggleExpanded(m.id)}
                        className="relative bg-gradient-to-r from-red-600 via-orange-600 to-yellow-500 p-4 rounded-lg cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-orange-500/25 border-2 border-orange-400 select-none"
                        style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                      >
                        {/* Comic book explosion background */}
                        <div className="absolute inset-0 bg-yellow-400 opacity-20 rounded-lg transform -rotate-1"></div>
                        <div className="absolute inset-0 bg-red-500 opacity-10 rounded-lg transform rotate-2"></div>
                        
                        <div className="relative flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="bg-white text-red-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm animate-pulse">
                              💥
                            </div>
                            <div>
                              <div className="text-white font-bold text-lg tracking-wide drop-shadow-lg">
                                🔥 ROASTED! 
                              </div>
                              <div className="text-orange-100 text-sm">
                                {content.split(' ').length} words of pure destruction
                              </div>
                            </div>
                          </div>
                          <div className="bg-white/20 rounded-full p-2">
                            <span className="text-white text-xl">
                              {isExpanded ? '💀' : '🎯'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Speech bubble pointer */}
                        {isExpanded && (
                          <div className="absolute bottom-0 left-8 transform translate-y-full">
                            <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[15px] border-l-transparent border-r-transparent border-t-orange-500"></div>
                          </div>
                        )}
                      </div>
                      
                      {/* Expandable Content - Speech Bubble Style */}
                      {isExpanded && (
                        <div className="mt-2 relative">
                          <div 
                            className="bg-gradient-to-br from-orange-50 to-red-50 border-4 border-orange-500 rounded-2xl p-8 shadow-xl relative select-none"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                            onMouseUp={(e) => e.stopPropagation()}
                            style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                          >
                            {/* Comic book "BOOM!" decoration */}
                            <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full transform rotate-12 shadow-lg">
                              BOOM!
                            </div>
                            
                            {/* Roast content with comic styling */}
                            <div className="w-full max-w-none">
                              <div className="text-red-600 font-bold text-base uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="animate-bounce">⚡</span>
                                THE VERDICT IS IN:
                                <span className="animate-bounce">⚡</span>
                              </div>
                              <div className="text-gray-800 leading-relaxed w-full select-none">
                                <ReactMarkdown
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    // Custom styling for markdown elements
                                    h1: ({children}) => <h1 className="text-2xl font-bold text-red-700 mb-4">{children}</h1>,
                                    h2: ({children}) => <h2 className="text-xl font-bold text-red-600 mb-3">{children}</h2>,
                                    h3: ({children}) => <h3 className="text-lg font-bold text-red-600 mb-2">{children}</h3>,
                                    h4: ({children}) => <h4 className="text-base font-bold text-red-600 mb-2">{children}</h4>,
                                    strong: ({children}) => <strong className="font-bold text-red-700 bg-red-100 px-1 rounded">{children}</strong>,
                                    em: ({children}) => <em className="italic text-orange-700">{children}</em>,
                                    ul: ({children}) => <ul className="list-disc list-inside mb-4 space-y-1 w-full">{children}</ul>,
                                    ol: ({children}) => <ol className="list-decimal list-inside mb-4 space-y-1 w-full">{children}</ol>,
                                    li: ({children}) => <li className="text-gray-800 w-full">{children}</li>,
                                    p: ({children}) => <p className="mb-3 text-gray-800 w-full">{children}</p>,
                                    code: ({children}) => <code className="bg-gray-200 text-red-600 px-2 py-1 rounded font-mono text-sm">{children}</code>,
                                    pre: ({children}) => <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto mb-4 w-full select-none">{children}</pre>,
                                    blockquote: ({children}) => <blockquote className="border-l-4 border-orange-500 pl-4 italic text-gray-700 mb-4 w-full">{children}</blockquote>,
                                  }}
                                >
                                  {content}
                                </ReactMarkdown>
                              </div>
                            </div>
                            
                            {/* Comic book style action lines */}
                            <div className="absolute top-6 left-6 opacity-20 pointer-events-none">
                              <div className="w-20 h-0.5 bg-red-400 transform rotate-12"></div>
                              <div className="w-16 h-0.5 bg-orange-400 transform rotate-45 mt-1"></div>
                              <div className="w-12 h-0.5 bg-yellow-400 transform rotate-12 mt-1"></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            })}
          </div>
        </section>
      </div>

      <footer className="mt-8 text-zinc-600 text-xs font-mono uppercase tracking-widest">
        Powered by Code Dumpster Fire & Digital Brutality 🔥💀
      </footer>
    </main>
  );
}