import React, { useState } from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { CodingProblem } from '../types';
import { 
  ResizablePanel as Panel, 
  ResizablePanelGroup as PanelGroup, 
  ResizableHandle as PanelResizeHandle 
} from '@/components/ui/resizable';
import Editor from '@monaco-editor/react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Play, Send, Layout, Code2, ScrollText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface CodingWorkspaceProps {
  problems: CodingProblem[];
}

export const CodingWorkspace: React.FC<CodingWorkspaceProps> = ({ problems }) => {
  const { session, updateCodingSubmission, updatePhase, recordViolation } = useEvaluation();
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('description');

  const currentProblem = problems[currentProblemIndex];
  if (!currentProblem) return null;

  const handlePaste = (e: any) => {
    e.preventDefault();
    recordViolation('copy-paste');
    toast.warning("Copy-pasting is strictly prohibited!", {
      description: "A violation record has been added to your assessment."
    });
  };

  const handleLevelChange = (index: number) => {
    setCurrentProblemIndex(index);
    setActiveTab('description');
  };

  const currentCode = session?.codingSubmissions[currentProblem.id] || currentProblem.starter_code;

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col bg-slate-950">
      {/* Level Selection Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/50 px-6 py-2">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
            Phase 2: Coding (3 Levels)
          </Badge>
          <div className="flex gap-2">
            {problems.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => handleLevelChange(idx)}
                className={`rounded-md px-3 py-1 text-sm font-medium transition-all ${
                  currentProblemIndex === idx 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                Level {idx + 1} ({p.difficulty})
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => updatePhase('scenario')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Next Phase: Scenarios <Send className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      <PanelGroup orientation="horizontal" className="flex-1">
        {/* Left Panel: Description */}
        <Panel defaultSize={40} minSize={30}>
          <div className="h-full overflow-y-auto border-r border-slate-800 p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">{currentProblem.title}</h2>
              <Badge className={
                currentProblem.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                currentProblem.difficulty === 'medium' ? 'bg-orange-500/20 text-orange-400' :
                'bg-red-500/20 text-red-400'
              }>
                {currentProblem.difficulty.toUpperCase()}
              </Badge>
            </div>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-900">
                <TabsTrigger value="description" className="data-[state=active]:bg-slate-800">
                  <ScrollText className="mr-2 h-4 w-4" /> Description
                </TabsTrigger>
                <TabsTrigger value="test-cases" className="data-[state=active]:bg-slate-800">
                  <Layout className="mr-2 h-4 w-4" /> Test Cases
                </TabsTrigger>
              </TabsList>
              <div className="mt-6">
                <TabsContent value="description" className="text-slate-300 space-y-4">
                  <div dangerouslySetInnerHTML={{ __html: currentProblem.description }} />
                  {currentProblem.starter_code && (
                    <div className="rounded-lg bg-slate-900/50 p-4 border border-slate-800 text-sm text-slate-400">
                      <div className="flex items-center gap-2 mb-2 font-semibold">
                        <AlertCircle className="h-4 w-4" /> Constraints:
                      </div>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Language: {currentProblem.language}</li>
                        <li>Time Limit: 2s</li>
                        <li>Memory Limit: 128MB</li>
                      </ul>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="test-cases">
                  <div className="space-y-4">
                    {currentProblem.test_cases.map((tc, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/30 p-4">
                        <div className="mb-2 text-xs font-bold text-slate-500 uppercase">Case {idx + 1}</div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-slate-400 mb-1">Input:</div>
                            <code className="block rounded bg-slate-950 p-2 text-indigo-400 text-xs">{tc.input}</code>
                          </div>
                          <div>
                            <div className="text-xs text-slate-400 mb-1">Expected:</div>
                            <code className="block rounded bg-slate-950 p-2 text-green-400 text-xs">{tc.expected_output}</code>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </Panel>

        <PanelResizeHandle className="flex w-1 items-center justify-center bg-slate-950 hover:bg-slate-800 transition-colors" />

        {/* Right Panel: Editor */}
        <Panel defaultSize={60}>
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/30 px-4 py-2">
              <div className="flex items-center gap-2 text-indigo-400">
                <Code2 className="h-4 w-4" />
                <span className="text-sm font-semibold">{currentProblem.language}</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="h-8 border-slate-700 bg-slate-800 text-white hover:bg-slate-700">
                  <Play className="mr-2 h-4 w-4" /> Run
                </Button>
              </div>
            </div>
            <div className="flex-1" onPaste={handlePaste}>
              <Editor
                height="100%"
                language={currentProblem.language}
                theme="vs-dark"
                value={currentCode}
                onChange={(val) => updateCodingSubmission(currentProblem.id, val || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  readOnly: false,
                  automaticLayout: true,
                  padding: { top: 20 },
                  scrollbar: {
                    vertical: 'hidden',
                    horizontal: 'hidden'
                  }
                }}
              />
            </div>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  );
};
