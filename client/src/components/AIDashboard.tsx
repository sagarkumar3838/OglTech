// AI Dashboard - Production-ready AI features integration
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Bot, 
  Code, 
  MessageSquare, 
  Lightbulb, 
  Zap, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Send,
  Sparkles
} from 'lucide-react';
import awsApiService from '../services/awsApiService';
import { useAuth } from '../contexts/AuthContext';

interface AIHealthStatus {
  status: string;
  providers: {
    ollama: boolean;
    groq: boolean;
    huggingface: boolean;
  };
  timestamp: string;
}

interface CodeEvaluation {
  score: number;
  feedback: string;
  suggestions: string[];
}

interface LearningRecommendation {
  title: string;
  description: string;
  resource: string;
  timeEstimate: string;
  difficulty: string;
}

const AIDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'chat' | 'code' | 'recommendations'>('chat');
  const [aiHealth, setAiHealth] = useState<AIHealthStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{role: 'user' | 'ai', message: string}>>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Code evaluation state
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [problem, setProblem] = useState('');
  const [codeEvaluation, setCodeEvaluation] = useState<CodeEvaluation | null>(null);
  const [codeLoading, setCodeLoading] = useState(false);

  // Recommendations state
  const [skillLevel, setSkillLevel] = useState('intermediate');
  const [weakAreas, setWeakAreas] = useState<string[]>(['algorithms', 'data-structures']);
  const [recommendations, setRecommendations] = useState<LearningRecommendation[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  // Load AI health status on mount
  useEffect(() => {
    loadAIHealth();
  }, []);

  const loadAIHealth = async () => {
    if (!awsApiService.isReady()) {
      setAiHealth({
        status: 'coming_soon',
        providers: { ollama: false, groq: false, huggingface: false },
        timestamp: new Date().toISOString()
      });
      return;
    }
    try {
      const health = await awsApiService.getAIHealthStatus();
      setAiHealth(health);
    } catch (error: any) {
      console.warn('AI health check failed:', error.message);
      setAiHealth({
        status: 'unknown',
        providers: { ollama: false, groq: false, huggingface: false },
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;
    if (!awsApiService.isReady()) {
      setError('AI Chat is coming soon! AWS API Gateway is being set up.');
      return;
    }
    setChatLoading(true);
    setError(null);
    const userMessage = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', message: userMessage }]);
    try {
      const response = await awsApiService.chatWithAI(userMessage, 'skill evaluation platform');
      setChatHistory(prev => [...prev, { role: 'ai', message: response }]);
    } catch (error: any) {
      setError(error.message);
      setChatHistory(prev => prev.slice(0, -1));
    } finally {
      setChatLoading(false);
    }
  };

  const handleCodeEvaluation = async () => {
    if (!code.trim() || !problem.trim()) return;
    if (!awsApiService.isReady()) {
      setError('Code Review is coming soon! AWS API Gateway is being set up.');
      return;
    }
    setCodeLoading(true);
    setError(null);
    try {
      const evaluation = await awsApiService.evaluateCode(code, language, problem);
      setCodeEvaluation(evaluation);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setCodeLoading(false);
    }
  };

  const handleGetRecommendations = async () => {
    if (!awsApiService.isReady()) {
      setError('AI Recommendations are coming soon! AWS API Gateway is being set up.');
      return;
    }
    setRecommendationsLoading(true);
    setError(null);
    try {
      const recs = await awsApiService.getLearningRecommendations(skillLevel, weakAreas);
      setRecommendations(recs);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const getProviderStatus = (provider: keyof AIHealthStatus['providers']) => {
    if (!aiHealth) return 'unknown';
    return aiHealth.providers[provider] ? 'active' : 'inactive';
  };

  // Show coming-soon banner when AWS is not yet active
  const awsNotReady = !awsApiService.isReady();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* AWS Coming Soon Banner */}
      {awsNotReady && (
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40 rounded-xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-semibold text-purple-200">AI Features — Coming Soon</p>
            <p className="text-sm text-purple-300/80 mt-0.5">
              AWS API Gateway is being activated. These AI-powered features will be live within 24 hours.
              All other parts of the app work normally.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          AI Assistant Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Powered by multiple AI providers with automatic fallback
        </p>
      </div>

      {/* AI Health Status */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            AI System Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
                aiHealth?.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'
              }`}></div>
              <p className="text-sm font-medium">Overall Status</p>
              <p className="text-xs text-gray-500 capitalize">{aiHealth?.status || 'Loading...'}</p>
            </div>
            
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
                getProviderStatus('ollama') === 'active' ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
              <p className="text-sm font-medium">Ollama</p>
              <p className="text-xs text-gray-500">Local Model</p>
            </div>
            
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
                getProviderStatus('groq') === 'active' ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
              <p className="text-sm font-medium">Groq</p>
              <p className="text-xs text-gray-500">Fast Inference</p>
            </div>
            
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
                getProviderStatus('huggingface') === 'active' ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
              <p className="text-sm font-medium">Hugging Face</p>
              <p className="text-xs text-gray-500">Open Models</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert className="bg-red-50 border-red-200">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-colors ${
            activeTab === 'chat'
              ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          AI Chat
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-colors ${
            activeTab === 'code'
              ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <Code className="w-4 h-4" />
          Code Review
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-colors ${
            activeTab === 'recommendations'
              ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          Recommendations
        </button>
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              AI Learning Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Chat History */}
            <div className="h-64 overflow-y-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
              {chatHistory.length === 0 ? (
                <div className="text-center text-gray-500 mt-8">
                  <Bot className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Start a conversation with your AI learning assistant!</p>
                  <p className="text-sm mt-1">Ask about programming concepts, debugging help, or learning resources.</p>
                </div>
              ) : (
                chatHistory.map((chat, index) => (
                  <div key={index} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      chat.role === 'user'
                        ? 'bg-purple-500 text-white'
                        : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border'
                    }`}>
                      <p className="text-sm">{chat.message}</p>
                    </div>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-gray-700 border rounded-lg px-4 py-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask me anything about programming..."
                onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                disabled={chatLoading}
                className="flex-1"
              />
              <Button
                onClick={handleChat}
                disabled={chatLoading || !chatMessage.trim()}
                className="bg-purple-500 hover:bg-purple-600"
              >
                {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Code Evaluation Tab */}
      {activeTab === 'code' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              AI Code Review
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Programming Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="typescript">TypeScript</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Problem Description</label>
                  <Textarea
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="Describe the problem you're trying to solve..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Your Code</label>
                  <Textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here..."
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>

                <Button
                  onClick={handleCodeEvaluation}
                  disabled={codeLoading || !code.trim() || !problem.trim()}
                  className="w-full bg-blue-500 hover:bg-blue-600"
                >
                  {codeLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing Code...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Get AI Review
                    </>
                  )}
                </Button>
              </div>

              <div className="space-y-4">
                {codeEvaluation ? (
                  <>
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium">Code Score</span>
                      </div>
                      <div className="text-2xl font-bold text-green-600">{codeEvaluation.score}/100</div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">AI Feedback</h4>
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        <p className="text-sm">{codeEvaluation.feedback}</p>
                      </div>
                    </div>

                    {codeEvaluation.suggestions.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Suggestions for Improvement</h4>
                        <div className="space-y-2">
                          {codeEvaluation.suggestions.map((suggestion, index) => (
                            <div key={index} className="flex items-start gap-2 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                              <Lightbulb className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm">{suggestion}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Code className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Submit your code for AI-powered review</p>
                    <p className="text-sm mt-1">Get feedback on correctness, performance, and best practices</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations Tab */}
      {activeTab === 'recommendations' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Personalized Learning Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Current Skill Level</label>
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Areas to Improve</label>
                <div className="flex flex-wrap gap-2">
                  {['algorithms', 'data-structures', 'system-design', 'databases', 'frontend', 'backend'].map((area) => (
                    <Badge
                      key={area}
                      variant={weakAreas.includes(area) ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => {
                        if (weakAreas.includes(area)) {
                          setWeakAreas(weakAreas.filter(a => a !== area));
                        } else {
                          setWeakAreas([...weakAreas, area]);
                        }
                      }}
                    >
                      {area.replace('-', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <Button
              onClick={handleGetRecommendations}
              disabled={recommendationsLoading || weakAreas.length === 0}
              className="w-full bg-green-500 hover:bg-green-600"
            >
              {recommendationsLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Recommendations...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Get AI Recommendations
                </>
              )}
            </Button>

            {recommendations.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {recommendations.map((rec, index) => (
                  <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg border">
                    <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">{rec.title}</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{rec.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{rec.timeEstimate}</span>
                      <Badge variant="outline" className="text-xs">
                        {rec.difficulty}
                      </Badge>
                    </div>
                    {rec.resource && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                        Resource: {rec.resource}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIDashboard;