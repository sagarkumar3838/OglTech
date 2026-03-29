import React, { useState } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { Play, Send, MessageSquare, Code2, Beaker, CheckCircle, XCircle, BrainCircuit, Type } from 'lucide-react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAITutor } from '../../hooks/useAITutor';

interface WorkspaceProps {
  problemId: string;
  problemDescription: React.ReactNode;
  problemContextString?: string;
  initialCode: string;
  language?: string;
  onRun?: (code: string) => void;
  onSubmit?: (code: string) => void;
  testCases?: any[];
  testResults?: any[];
}

export function Workspace({
  problemId,
  problemDescription,
  problemContextString = "Solve the given coding problem.",
  initialCode,
  language = 'javascript',
  onRun,
  onSubmit,
  testCases = [],
  testResults = []
}: WorkspaceProps) {
  const [code, setCode] = useState(initialCode);
  const [chatInput, setChatInput] = useState('');
  const { messages, isTyping, error, sendMessage } = useAITutor(problemId);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    sendMessage(chatInput, problemContextString, code);
    setChatInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSendChat();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="h-[calc(100vh-4rem)] w-full bg-slate-950 text-slate-300 p-2"
    >
      <PanelGroup orientation="horizontal" className="h-full rounded-xl overflow-hidden border border-slate-800 shadow-2xl">

        {/* LEFT PANEL: Problem Description */}
        <Panel defaultSize={40} minSize={20} className="bg-slate-900 flex flex-col">
          <Tabs defaultValue="description" className="flex-1 flex flex-col">
            <div className="bg-slate-900 border-b border-slate-800 px-2 py-1 flex items-center justify-between">
              <TabsList className="bg-transparent h-9 p-0">
                <TabsTrigger value="description" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-md px-3">
                  <MessageSquare className="w-4 h-4 mr-2" /> Description
                </TabsTrigger>
                <TabsTrigger value="ai-tutor" className="data-[state=active]:bg-indigo-900/50 data-[state=active]:text-indigo-300 transform transition-all data-[state=active]:shadow-[0_0_15px_rgba(99,102,241,0.3)] rounded-md px-3 ml-1 text-indigo-400">
                  <BrainCircuit className="w-4 h-4 mr-2" /> Ask AI
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="description" className="flex-1 overflow-y-auto p-6 prose prose-invert max-w-none mt-0 data-[state=inactive]:hidden">
              {problemDescription}
            </TabsContent>

            <TabsContent value="ai-tutor" className="flex-1 overflow-y-auto p-0 mt-0 data-[state=inactive]:hidden flex flex-col bg-[#0F172A] relative">
              <div className="flex-1 overflow-y-auto p-4 space-y-4">

                {/* Intro / Empty State */}
                {messages.length === 0 && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(79,70,229,0.5)]">
                      <BrainCircuit className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-slate-800 border border-slate-700 p-3 rounded-bl-xl rounded-br-xl rounded-tr-xl text-sm text-slate-200">
                      <p>Hello! I am your <strong>Live AI Tutor</strong> powered by FastAPI.</p>
                      <p className="mt-2 text-indigo-300">Ask me for hints, edge cases, or to explain a concept if you are stuck.</p>
                    </div>
                  </div>
                )}

                {/* Message History */}
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    {msg.role === 'user' ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                        <span className="text-white text-xs font-bold">YOU</span>
                      </div>
                    ) : msg.role === 'system' ? (
                      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shrink-0">
                        <span className="text-white text-xs font-bold">SYS</span>
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(79,70,229,0.5)]">
                        <BrainCircuit className="w-4 h-4 text-white" />
                      </div>
                    )}

                    <div className={`${msg.role === 'user'
                        ? 'bg-slate-700/50 rounded-tl-xl rounded-br-xl rounded-bl-xl'
                        : msg.role === 'system'
                          ? 'bg-red-900/50 border border-red-500 rounded-bl-xl rounded-br-xl rounded-tr-xl'
                          : 'bg-slate-800 border border-slate-700 rounded-bl-xl rounded-br-xl rounded-tr-xl'
                      } p-3 text-sm text-slate-200 whitespace-pre-wrap max-w-[85%]`}>
                      <p>{msg.content}</p>
                    </div>
                  </div>
                ))}

                {/* Is Typing Indicator */}
                {isTyping && (
                  <div className="flex items-start gap-3 pt-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                      <BrainCircuit className="w-4 h-4 text-white animate-pulse" />
                    </div>
                    <div className="bg-slate-800 p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl flex items-center gap-1 h-10 px-4">
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    </div>
                  </div>
                )}

              </div>

              {/* Chat Input Area */}
              <div className="p-3 bg-slate-900 border-t border-slate-800 shrink-0">
                <div className="relative">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask the AI Tutor for a hint..."
                    disabled={isTyping}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-3 pr-10 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
                  />
                  <button
                    onClick={handleSendChat}
                    disabled={isTyping || !chatInput.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-400 disabled:opacity-50 transition-colors p-1"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Panel>

        {/* RESIZE HANDLE */}
        <PanelResizeHandle className="w-2 bg-slate-950 hover:bg-indigo-500/50 transition-colors flex items-center justify-center cursor-col-resize group">
          <div className="h-8 w-1 bg-slate-700 rounded-full group-hover:bg-indigo-400" />
        </PanelResizeHandle>

        {/* RIGHT PANEL: Editor & Console */}
        <Panel defaultSize={60} minSize={30}>
          <PanelGroup orientation="vertical">

            {/* EDITOR */}
            <Panel defaultSize={70} minSize={20} className="bg-slate-900 flex flex-col">
              <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center text-sm font-medium text-slate-400">
                  <Code2 className="w-4 h-4 mr-2" /> Code Editor
                </div>
                <div className="text-xs px-2 py-1 bg-slate-800 rounded text-slate-300">
                  {language}
                </div>
              </div>
              <div className="flex-1 relative">
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(v) => setCode(v || '')}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                    cursorSmoothCaretAnimation: "on",
                    formatOnPaste: true,
                  }}
                />
              </div>
            </Panel>

            {/* HORIZONTAL RESIZE HANDLE */}
            <PanelResizeHandle className="h-2 bg-slate-950 hover:bg-indigo-500/50 transition-colors flex items-center justify-center cursor-row-resize group">
              <div className="w-8 h-1 bg-slate-700 rounded-full group-hover:bg-indigo-400" />
            </PanelResizeHandle>

            {/* TEST CASES / CONSOLE */}
            <Panel defaultSize={30} minSize={15} className="bg-slate-900 flex flex-col">
              <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center text-sm font-medium text-slate-400">
                  <Beaker className="w-4 h-4 mr-2" /> Test Cases
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-white transition-all text-slate-300"
                    onClick={() => onRun?.(code)}
                  >
                    <Play className="w-3.5 h-3.5 mr-1" /> Run
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all"
                    onClick={() => onSubmit?.(code)}
                  >
                    <Send className="w-3.5 h-3.5 mr-1" /> Submit
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 bg-[#1e1e1e]">
                {/* Dummy Test Cases for UI representation */}
                <div className="space-y-3">
                  {testCases.length === 0 ? (
                    <div className="text-slate-500 text-sm flex items-center justify-center h-full">
                      Run your code to see results
                    </div>
                  ) : (
                    testCases.map((tc, idx) => (
                      <div key={idx} className="bg-slate-800/50 border border-slate-700 p-3 rounded-md text-sm font-mono flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 shrink-0" />
                        <div>
                          <div className="text-slate-400 mb-1">Input: <span className="text-slate-200">{tc.input}</span></div>
                          <div className="text-slate-400">Output: <span className="text-emerald-400">{tc.expected}</span></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </motion.div>
  );
}
