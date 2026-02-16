import React, { useState, useEffect, useRef } from 'react';
import { FileExplorer } from './components/FileExplorer';
import { CodeEditor } from './components/CodeEditor';
import { Terminal } from './components/Terminal';
import { SendIcon, RobotIcon, MenuIcon, DownloadIcon } from './components/Icon';
import { ProjectFile, TerminalLine, ChatMessage } from './types';
import { INITIAL_FILES, INITIAL_TERMINAL_WELCOME } from './constants';
import { generateCodeFromPrompt } from './services/geminiService';

export default function App() {
  // State
  const [files, setFiles] = useState<ProjectFile[]>(INITIAL_FILES);
  const [activeFile, setActiveFile] = useState<ProjectFile | null>(INITIAL_FILES[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'ai', text: 'Hello! I am MirixAI. Describe the app you want to build, and I will generate the code, folder structure, and install dependencies for you.', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(
    INITIAL_TERMINAL_WELCOME.map((line, i) => ({ id: `init-${i}`, type: 'info', content: line }))
  );
  
  // UI State
  const [showSidebar, setShowSidebar] = useState(true);
  const [showChat, setShowChat] = useState(true);

  // Refs
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Helper: Add terminal line
  const addTerminalLine = (content: string, type: TerminalLine['type'] = 'info') => {
    setTerminalLines(prev => [...prev, { id: Date.now().toString() + Math.random(), type, content }]);
  };

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle Send Message
  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsGenerating(true);

    // Mock thinking in terminal
    addTerminalLine(`Processing request: "${userMsg.text}"...`, 'info');

    try {
      // Create context from file names (not content, to save tokens, unless critical)
      const context = files.map(f => `File: ${f.path}`).join('\n');
      
      const response = await generateCodeFromPrompt(userMsg.text, context);

      // Simulate "Distribution" and "Installation"
      if (response.commands && response.commands.length > 0) {
        for (const cmd of response.commands) {
          addTerminalLine(cmd, 'command');
          await new Promise(r => setTimeout(r, 600)); // Simulate delay
          if (cmd.includes('install')) {
             addTerminalLine('Fetching packages from registry...', 'info');
             await new Promise(r => setTimeout(r, 800));
             addTerminalLine('Added 42 packages.', 'success');
          }
        }
      }

      // Merge files
      let newFiles = [...files];
      response.files.forEach(newFile => {
        const existingIndex = newFiles.findIndex(f => f.path === newFile.path);
        if (existingIndex >= 0) {
          newFiles[existingIndex] = newFile;
          addTerminalLine(`Updated ${newFile.path}`, 'success');
        } else {
          newFiles.push(newFile);
          addTerminalLine(`Created ${newFile.path}`, 'success');
        }
      });
      setFiles(newFiles);

      // Update Chat
      const aiMsg: ChatMessage = { id: Date.now().toString(), role: 'ai', text: response.explanation, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);

      // Focus on README or main entry point if created
      const mainFile = response.files.find(f => f.path.includes('App') || f.path.includes('index') || f.path.includes('README'));
      if (mainFile) setActiveFile(mainFile);

    } catch (error) {
      addTerminalLine(`Error generating code: ${error}`, 'error');
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', text: 'Sorry, I encountered an error while processing your request.', timestamp: Date.now() }]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Download Project (Mock)
  const handleDownloadProject = () => {
    addTerminalLine('Packaging project...', 'info');
    setTimeout(() => {
      addTerminalLine('Project "mirix-app.zip" generated (simulation).', 'success');
      alert("In a real environment, this would trigger a ZIP download of all files.");
    }, 1000);
  };

  return (
    <div className="flex flex-col h-screen bg-mirix-900 text-slate-200">
      {/* Header */}
      <header className="h-14 bg-mirix-900 border-b border-mirix-700 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden text-slate-400">
            <MenuIcon />
          </button>
          <div className="flex items-center gap-2 text-mirix-accent font-bold text-xl tracking-tight">
            <RobotIcon className="w-6 h-6" />
            <span>MirixAI Coder</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <button 
              onClick={handleDownloadProject}
              className="flex items-center gap-2 bg-mirix-800 hover:bg-mirix-700 text-xs px-3 py-1.5 rounded-md border border-mirix-700 transition-colors"
            >
              <DownloadIcon className="w-3 h-3" />
              <span className="hidden sm:inline">Install Project</span>
            </button>
            <button 
                onClick={() => setShowChat(!showChat)}
                className={`p-2 rounded-md transition-colors ${showChat ? 'bg-mirix-accent text-white' : 'bg-mirix-800 text-slate-400'}`}
            >
                <span className="text-xs font-bold">AI Chat</span>
            </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left Sidebar: File Explorer */}
        <div className={`${showSidebar ? 'translate-x-0' : '-translate-x-full'} absolute md:static z-20 w-64 h-full bg-mirix-800 transition-transform duration-300 md:translate-x-0 shrink-0 border-r border-mirix-700`}>
          <FileExplorer files={files} activeFile={activeFile} onFileSelect={(f) => { setActiveFile(f); setShowSidebar(false); }} />
        </div>

        {/* Center: Code Editor & Terminal */}
        <div className="flex-1 flex flex-col min-w-0 bg-mirix-900">
          <div className="flex-1 overflow-hidden relative">
             <CodeEditor file={activeFile} onChange={(val) => {
               if (!activeFile) return;
               const updated = { ...activeFile, content: val };
               setFiles(files.map(f => f.path === activeFile.path ? updated : f));
               setActiveFile(updated);
             }} />
          </div>
          <div className="h-48 shrink-0">
            <Terminal lines={terminalLines} />
          </div>
        </div>

        {/* Right Sidebar: Chat */}
        <div className={`${showChat ? 'translate-x-0' : 'translate-x-full'} absolute md:static right-0 z-30 w-full md:w-80 h-full bg-mirix-800 border-l border-mirix-700 transition-transform duration-300 shadow-2xl md:shadow-none flex flex-col`}>
            {/* Mobile close handle */}
            <div className="md:hidden h-1 w-12 bg-slate-600 rounded-full mx-auto my-2" onClick={() => setShowChat(false)}></div>
            
            <div className="p-4 border-b border-mirix-700 font-semibold flex justify-between items-center">
                <span>AI Assistant</span>
                <span className="text-xs text-mirix-accent bg-mirix-900 px-2 py-0.5 rounded-full">Gemini 2.5 Flash</span>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ${
                            msg.role === 'user' 
                            ? 'bg-mirix-accent text-white rounded-br-none' 
                            : 'bg-mirix-700 text-slate-200 rounded-bl-none'
                        }`}>
                            {msg.text}
                        </div>
                        <span className="text-[10px] text-slate-500 mt-1">
                            {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                ))}
                {isGenerating && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs animate-pulse">
                        <RobotIcon />
                        <span>Generating code...</span>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-mirix-800 border-t border-mirix-700">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                        placeholder="Describe your app or fix..."
                        className="w-full bg-mirix-900 text-white rounded-lg pl-3 pr-10 py-3 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-mirix-accent h-20"
                    />
                    <button 
                        onClick={handleSend}
                        disabled={isGenerating || !input.trim()}
                        className="absolute right-2 bottom-2 p-1.5 bg-mirix-accent hover:bg-mirix-accentHover text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <SendIcon />
                    </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 text-center">MirixAI distributes code into virtual folders automatically.</p>
            </div>
        </div>
      </div>
    </div>
  );
}
