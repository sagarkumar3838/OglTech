import React, { useState, useEffect } from 'react';
import { 
  ResizableHandle, 
  ResizablePanel, 
  ResizablePanelGroup 
} from '../components/ui/resizable';
import Editor from '@monaco-editor/react';
import { 
  Brain, 
  Code, 
  FileText, 
  Clock, 
  ArrowRight, 
  Terminal, 
  Play, 
  Save, 
  ChevronRight,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AIEvaluationWorkspace: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [activePhase, setActivePhase] = useState<'MCQ' | 'CODING' | 'SCENARIO'>('MCQ');
  const [timeLeft, setTimeLeft] = useState(1200); // 20m for MCQ
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userCode, setUserCode] = useState('// Start coding here...');
  const [isFinishing, setIsFinishing] = useState(false);

  // Stats for the header
  const phaseInfo = {
    MCQ: { title: 'Technical Foundations', count: 10, duration: 1200 }, // 20m
    CODING: { title: 'Problem Solving', count: 1, duration: 3600 }, // 1h
    SCENARIO: { title: 'Tactical Analysis', count: 3, duration: 2400 } // 40m
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen bg-[#0F172A] text-slate-200 overflow-hidden pt-16">
      {/* Assessment Header - LeetCode Style */}
      <header className="h-14 border-b border-slate-800 bg-[#1E293B] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h1 className="font-bold text-sm tracking-tight text-white uppercase opacity-80">AI Evaluation v2</h1>
          </div>
          <div className="h-4 w-[1px] bg-slate-700" />
          <nav className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setActivePhase('MCQ')}
              className={`h-8 gap-2 rounded-md ${activePhase === 'MCQ' ? 'bg-indigo-600/20 text-indigo-400' : ''}`}
            >
              <FileText className="w-4 h-4" /> MCQ
            </Button>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setActivePhase('CODING')}
              className={`h-8 gap-2 rounded-md ${activePhase === 'CODING' ? 'bg-green-600/20 text-green-400' : ''}`}
            >
              <Code className="w-4 h-4" /> Coding
            </Button>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setActivePhase('SCENARIO')}
              className={`h-8 gap-2 rounded-md ${activePhase === 'SCENARIO' ? 'bg-purple-600/20 text-purple-400' : ''}`}
            >
              <Brain className="w-4 h-4" /> Scenario
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 px-3 py-1.5 rounded-lg">
            <Clock className={`w-4 h-4 ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
            <span className="font-mono text-sm font-bold tracking-widest">{formatTime(timeLeft)}</span>
          </div>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500 font-bold px-6">
            Finish Assessment
          </Button>
        </div>
      </header>

      {/* Main Workspace - Split Pane */}
      <main className="flex-1 min-h-0 relative">
        <ResizablePanelGroup orientation="horizontal">
          {/* Left Panel: Description */}
          <ResizablePanel defaultSize={35} minSize={20} className="bg-[#1E293B] border-r border-slate-800 flex flex-col">
            <Tabs defaultValue="description" className="flex-1 flex flex-col min-h-0">
              <TabsList className="bg-transparent border-b border-slate-800 h-10 w-full justify-start rounded-none px-2 gap-2 shrink-0">
                <TabsTrigger value="description" className="h-8 rounded-md data-[state=active]:bg-slate-700">
                  Description
                </TabsTrigger>
                <TabsTrigger value="examples" className="h-8 rounded-md data-[state=active]:bg-slate-700">
                  Examples
                </TabsTrigger>
                <TabsTrigger value="submissions" className="h-8 rounded-md data-[state=active]:bg-slate-700">
                  Progress
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="description" className="flex-1 overflow-y-auto p-6 space-y-6 m-0">
                <div className="space-y-4">
                  {activePhase === 'MCQ' ? (
                    <h2 className="text-2xl font-bold text-white">Question {currentQuestionIdx + 1}: React Fundamentals</h2>
                  ) : activePhase === 'CODING' ? (
                    <h2 className="text-2xl font-bold text-white">Advanced React Hooks Optimization</h2>
                  ) : (
                    <h2 className="text-2xl font-bold text-white">Architecture Scenario: Scalable Chat</h2>
                  )}
                  <div className="flex gap-2">
                    <Badge className="bg-green-600/20 text-green-400 border-none">Easy</Badge>
                    <Badge className="bg-slate-700 text-slate-300 border-none">Frontend</Badge>
                  </div>
                </div>

                <div className="prose prose-invert prose-sm max-w-none space-y-4 text-slate-300 leading-relaxed">
                  {activePhase === 'CODING' ? (
                    <>
                      <p>Implement a high-performance custom hook <code>useOptimizedState</code> that prevents unnecessary re-renders when the state object has multiple properties but only one is being updated.</p>
                      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2">
                        <h4 className="font-bold text-white text-xs uppercase tracking-widest flex items-center gap-2">
                          <Info className="w-4 h-4 text-blue-400" /> Requirements
                        </h4>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>Should use internal <code>useMemo</code> or <code>useCallback</code>.</li>
                          <li>Must handle nested object properties.</li>
                          <li>Should return the current state and a setter function.</li>
                        </ul>
                      </div>
                    </>
                  ) : activePhase === 'MCQ' ? (
                    <p>Which of the following hooks is specifically designed to perform side effects in functional components?</p>
                  ) : (
                    <p>Given a requirement to support 10 million concurrent users in a chat application, explain your strategy for state synchronization between the client and multiple regional servers.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </ResizablePanel>

          <ResizableHandle className="w-1.5 bg-[#0F172A] hover:bg-indigo-600 active:bg-indigo-500 transition-colors" />

          {/* Right Panel: Action (Editor / MCQ / Scenario) */}
          <ResizablePanel defaultSize={65} minSize={30} className="flex flex-col bg-[#0F172A]">
            <ResizablePanelGroup orientation="vertical">
              {/* Top: Action Area */}
              <ResizablePanel defaultSize={70} className="flex flex-col min-h-0 bg-[#1E293B]">
                <header className="h-10 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-900/30 shrink-0">
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    {activePhase === 'CODING' ? (
                      <>
                        <span>Language: JavaScript</span>
                        <Badge variant="outline" className="text-[10px] h-5 border-slate-700">Auto-Save Enabled</Badge>
                      </>
                    ) : (
                      <span>Select the best answer</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400">
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                </header>
                
                <div className="flex-1 relative overflow-y-auto">
                  {activePhase === 'CODING' ? (
                    <Editor
                      height="100%"
                      defaultLanguage="javascript"
                      defaultValue={userCode}
                      theme="vs-dark"
                      options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        padding: { top: 20 },
                        scrollBeyondLastLine: false,
                        lineNumbers: 'on',
                      }}
                      onChange={(val) => setUserCode(val || '')}
                    />
                  ) : activePhase === 'MCQ' ? (
                    <div className="p-8 space-y-4 max-w-2xl mx-auto">
                      {['useState', 'useSideEffect', 'useEffect', 'useMemo'].map((opt, i) => (
                        <button 
                          key={i}
                          className="w-full text-left p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-indigo-600/10 hover:border-indigo-500/50 transition-all group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-slate-400 group-hover:text-indigo-400">
                              {String.fromCharCode(65 + i)}
                            </div>
                            <span className="text-slate-200">{opt}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 h-full flex flex-col">
                      <div className="flex-1 space-y-4 overflow-y-auto mb-4">
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                          <p className="text-indigo-400 font-bold text-xs uppercase mb-2">AI Interviewer</p>
                          <p className="text-sm">Please describe your proposed architecture for the scaling scenario described on the left.</p>
                        </div>
                      </div>
                      <div className="bg-slate-900 border border-slate-800 p-2 rounded-xl flex gap-2">
                        <textarea 
                          className="flex-1 bg-transparent border-none focus:ring-0 text-sm resize-none p-2 h-20"
                          placeholder="Type your strategic response..."
                        />
                        <Button className="self-end bg-indigo-600 h-10 w-10 p-0 rounded-lg">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </ResizablePanel>

              <ResizableHandle className="h-1.5 bg-[#0F172A] hover:bg-indigo-600 active:bg-indigo-500 transition-colors" />

              {/* Bottom: Console / Results */}
              <ResizablePanel defaultSize={30} minSize={10} className="bg-[#1E293B] border-t border-slate-800 flex flex-col group">
                <Tabs defaultValue="console" className="flex-1 flex flex-col min-h-0">
                  <TabsList className="bg-transparent border-b border-slate-800 h-10 w-full justify-start rounded-none px-4 gap-4 shrink-0">
                    <TabsTrigger value="console" className="h-8 gap-2 data-[state=active]:text-indigo-400">
                      <Terminal className="w-3.5 h-3.5" /> Console
                    </TabsTrigger>
                    <TabsTrigger value="results" className="h-8 gap-2 data-[state=active]:text-green-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Test Cases
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="console" className="flex-1 p-4 font-mono text-xs bg-slate-950/50 m-0 overflow-y-auto">
                    <p className="text-slate-500 mb-2">// Run code or submit to see diagnostic output...</p>
                    <div className="text-indigo-400 opacity-50">System ready...</div>
                  </TabsContent>
                </Tabs>
                
                <footer className="h-14 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0">
                  <Button variant="secondary" size="sm" className="bg-slate-700 hover:bg-slate-600 text-white font-bold h-9 px-6 transition-all active:scale-95">
                    {activePhase === 'CODING' ? 'Run Code' : 'Save Draft'}
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-indigo-600 hover:bg-indigo-500 font-bold px-8 h-9 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                    onClick={() => {
                      if (activePhase === 'MCQ') setActivePhase('CODING');
                      else if (activePhase === 'CODING') setActivePhase('SCENARIO');
                    }}
                  >
                    Submit & Next <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </footer>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
};

export default AIEvaluationWorkspace;
