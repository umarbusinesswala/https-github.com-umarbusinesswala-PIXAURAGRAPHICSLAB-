import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Editor } from './components/Editor';
import { AppMode, ToolType } from './types';
import { getChatSession } from './services/gemini';
import { Chat } from '@google/genai';

// Icons as inline SVGs for premium look
const Icons = {
  Crop: () => <svg className="w-8 h-8 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>,
  Palette: () => <svg className="w-8 h-8 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>,
  Filter: () => <svg className="w-8 h-8 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>,
  Layout: () => <svg className="w-8 h-8 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>,
  Google: () => <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>,
  // New Icons for Templates and Projects
  TemplateGrid: () => <svg className="w-10 h-10 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Folder: () => <svg className="w-10 h-10 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
};

const tools = [
  { id: ToolType.LOGO, icon: "🎨", desc: "Brand Logos" },
  { id: ToolType.THUMBNAIL, icon: "🎬", desc: "YouTube Thumbs" },
  { id: ToolType.INSTAGRAM, icon: "📸", desc: "Insta Posts" },
  { id: ToolType.FACEBOOK, icon: "👤", desc: "FB Covers" },
  { id: ToolType.LINKEDIN, icon: "💼", desc: "LinkedIn Assets" },
  { id: ToolType.TIKTOK, icon: "🎵", desc: "TikTok Posters" },
];

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: 'Hi! I can help you design your logo. Ask me anything!' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatSession = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatSession.current) {
      chatSession.current = getChatSession();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || !chatSession.current) return;
    
    const userMsg = inputValue;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await chatSession.current.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: response.text || "I didn't quite catch that." }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 h-96 glass-card rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-fade-in-up border border-lime-500/20">
          <div className="bg-slate-900/90 p-3 border-b border-lime-500/20 flex justify-between items-center">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></div>
               <span className="text-white font-bold text-sm">Design Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-black/80">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-lime-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                 <div className="bg-slate-800 rounded-lg p-3 rounded-bl-none border border-slate-700 flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-75"></span>
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-150"></span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-slate-900/90 border-t border-white/10 flex gap-2">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about logos..."
              className="flex-1 bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-lime-500 outline-none"
            />
            <button 
              onClick={handleSend}
              disabled={isTyping || !inputValue.trim()}
              className="bg-lime-500 hover:bg-lime-400 text-black rounded-lg px-3 transition-colors disabled:opacity-50"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-lime-500 hover:bg-lime-400 text-black shadow-[0_0_20px_rgba(132,204,22,0.5)] flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        {isOpen ? (
          <span className="text-xl font-bold">✕</span>
        ) : (
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>
    </div>
  );
};

// Coming Soon Modal Component
const ComingSoonModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in-up">
      <div className="glass-card p-10 rounded-3xl border border-lime-500/50 shadow-[0_0_50px_rgba(132,204,22,0.3)] max-w-sm w-full text-center relative overflow-hidden animate-pop-in">
         {/* Particles */}
         <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-10 left-10 w-2 h-2 bg-lime-400 rounded-full animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-2 h-2 bg-lime-400 rounded-full animate-bounce"></div>
         </div>

         <div className="w-16 h-16 rounded-full bg-lime-500/20 flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(132,204,22,0.2)]">
            <svg className="w-8 h-8 text-lime-400 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
         </div>

         <h2 className="text-3xl font-bold text-white mb-2 tracking-wide font-['Montserrat']">Coming Soon</h2>
         <p className="text-slate-400 text-sm mb-8">We are crafting this experience for you. Stay tuned!</p>
         
         <button 
            onClick={onClose}
            className="bg-lime-500 hover:bg-lime-400 text-black font-bold py-3 px-8 rounded-xl shadow-lg shadow-lime-500/20 transition-all hover:scale-105"
         >
            Got it
         </button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [selectedTool, setSelectedTool] = useState<ToolType | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  // Mock Login Handler
  const handleLogin = () => {
    setLoadingLogin(true);
    setTimeout(() => {
      setIsLoggedIn(true);
      setLoadingLogin(false);
    }, 1500);
  };

  const launchTool = (tool: ToolType) => {
    setSelectedTool(tool);
    setMode(AppMode.EDITOR);
  };

  const LandingPage = () => (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 tech-grid z-0"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] z-0"></div>

      <div className="relative z-10 max-w-5xl w-full px-6 flex flex-col items-center text-center">
        {/* Hero Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-900/30 border border-lime-500/30 text-lime-400 text-xs font-mono mb-8 animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
          AI GENERATION V2.0 LIVE
        </div>

        {/* Hero Title */}
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-6 leading-tight">
          Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-500">Beyond</span> <br/>
          Imagination.
        </h1>

        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12 font-light">
          The all-in-one graphic design suite. Powered by Gemini. <br/>
          Designed for the modern creator.
        </p>

        {/* Login Card */}
        <div className="glass-card p-8 rounded-2xl w-full max-w-md shadow-2xl mb-20 transform transition-all hover:scale-105 duration-500">
          <h3 className="text-white font-semibold text-lg mb-2">Get Started</h3>
          <p className="text-slate-500 text-sm mb-6">Join 10,000+ creators designing today</p>
          
          <button 
            onClick={handleLogin}
            disabled={loadingLogin}
            className="w-full bg-white hover:bg-gray-100 text-slate-900 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 transition-all group relative overflow-hidden"
          >
            {loadingLogin ? (
              <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Icons.Google />
                <span className="group-hover:translate-x-1 transition-transform">Continue with Google</span>
              </>
            )}
          </button>
          
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
            <span>🔒 Secure SSL</span>
            <span>•</span>
            <span>⚡ Instant Access</span>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full animate-float">
          {[
            { icon: Icons.Crop, title: "Smart Crop", desc: "Auto-resize" },
            { icon: Icons.Palette, title: "Color Edit", desc: "AI Palettes" },
            { icon: Icons.Filter, title: "Pro Filters", desc: "Cinematic" },
            { icon: Icons.Layout, title: "Templates", desc: "Canva-like" }
          ].map((feature, i) => (
            <div key={i} className="glass-card p-6 rounded-xl flex flex-col items-center gap-3 hover:bg-white/5 transition-colors cursor-default">
              <feature.icon />
              <div className="text-center">
                <h4 className="text-white font-bold text-sm">{feature.title}</h4>
                <p className="text-slate-500 text-xs">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const Dashboard = () => (
    <main className="flex-1 flex flex-col items-center p-6 md:p-12 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-lime-900/10 to-transparent pointer-events-none"></div>
      
      <div className="text-center max-w-3xl mb-12 animate-fade-in-up z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
          Welcome back, <span className="parrot-text">Creator</span>
        </h2>
        <p className="text-slate-400">Select a tool to launch the studio</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl z-10 mb-12">
        {tools.map((tool) => (
          <div 
            key={tool.id}
            onClick={() => launchTool(tool.id)}
            className="group glass-card p-8 rounded-2xl hover:border-lime-500/50 hover:bg-slate-900/80 transition-all cursor-pointer flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-lime-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                {tool.icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-lime-400 transition-colors">
                {tool.desc}
            </h3>
            <div className="w-8 h-1 bg-lime-500/30 rounded-full group-hover:w-16 transition-all duration-300"></div>
          </div>
        ))}
      </div>

      {/* New Menu Options: Templates & Projects */}
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-5xl animate-fade-in-up z-10 pb-12">
          
          {/* Templates Card */}
          <div 
            onClick={() => setShowComingSoon(true)}
            className="group flex-1 glass-card p-8 rounded-[20px] border border-lime-500/20 hover:border-lime-500/80 transition-all duration-300 cursor-pointer relative overflow-hidden hover:scale-105 hover:shadow-[0_0_30px_rgba(132,204,22,0.4)] active-vibrate"
          >
            {/* Background Glow */}
            <div className="absolute inset-0 bg-lime-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex flex-col items-center text-center relative z-10">
               <div className="bg-lime-900/40 border border-lime-500/30 text-lime-400 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest mb-4 animate-pulse">
                  COMING SOON
               </div>
               <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center mb-4 group-hover:shadow-[0_0_20px_rgba(132,204,22,0.6)] transition-all">
                  <Icons.TemplateGrid />
               </div>
               <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-lime-400 transition-colors">
                 Templates Library
               </h3>
               <p className="text-lime-200/80 font-medium mb-1">
                 100+ Unique Templates are Arriving Soon
               </p>
               <p className="text-slate-500 text-xs">
                 Logo Maker | Thumbnail Maker | Social Post Templates
               </p>
            </div>
          </div>

          {/* Projects Card */}
          <div 
            onClick={() => setShowComingSoon(true)}
            className="group flex-1 glass-card p-8 rounded-[20px] border border-lime-500/20 hover:border-white/30 transition-all duration-300 cursor-pointer relative overflow-hidden active-vibrate"
          >
             {/* Smoke / Particle Effect Layer */}
             <div className="absolute inset-0 smoke-bg"></div>
             {/* Light Trail */}
             <div className="light-trail"></div>

             <div className="flex flex-col items-center text-center relative z-10 transition-transform duration-500 group-hover:-translate-y-2">
               <div className="bg-slate-800 border border-slate-700 text-slate-300 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest mb-4">
                  COMING SOON
               </div>
               <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center mb-4 group-hover:bg-slate-800 transition-colors">
                  <Icons.Folder />
               </div>
               <h3 className="text-2xl font-bold text-white mb-2">
                 My Projects
               </h3>
               <p className="text-slate-300 font-medium mb-1">
                 View All Previous Projects
               </p>
               <p className="text-slate-500 text-xs">
                 Your Old Creations Will Be Saved and Visible Here
               </p>
            </div>
          </div>

      </div>

    </main>
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-lime-500 selection:text-black">
      <Navbar setMode={setMode} currentMode={mode} isLoggedIn={isLoggedIn} />
      
      {mode === AppMode.HOME ? (
        isLoggedIn ? <Dashboard /> : <LandingPage />
      ) : (
        <Editor 
            tool={selectedTool || ToolType.LOGO} 
            onBack={() => {
                setMode(AppMode.HOME);
                setSelectedTool(null);
            }} 
        />
      )}
      <ChatWidget />
      <ComingSoonModal isOpen={showComingSoon} onClose={() => setShowComingSoon(false)} />
    </div>
  );
};

export default App;