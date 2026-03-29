import React from 'react';
import { Trophy, TrendingUp, Send, Link, MessageSquare, Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function LeaderboardDashboard() {
  // Placeholder mock data for immediate visual feedback during build
  const topUsers = [
    { id: 1, name: "Ali Connors", score: 98, trend: "+5%", rank: 1 },
    { id: 2, name: "Bryan Cranston", score: 94, trend: "+2%", rank: 2 },
    { id: 3, name: "Celine Dion", score: 91, trend: "-1%", rank: 3 },
  ];

  const [ragQuery, setRagQuery] = useState('');
  const [chatResponse, setChatResponse] = useState<any>(null);

  const handleAIMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!ragQuery.trim()) return;
    
    // Simulate hitting the FastAPI LangChain Endpoint
    setChatResponse("Thinking...");
    setTimeout(() => {
        setChatResponse([
           { name: "Ali Connors", reason: "Perfect match mapping exactly to your query for Senior React experience embedded in their profile vectors." },
           { name: "Bryan Cranston", reason: "Secondary match with robust Docker and Scalability capabilities identified in their recent assessment." }
        ]);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-yellow-500 to-amber-500 rounded-xl p-8 text-white shadow-lg relative overflow-hidden">
        <Trophy className="absolute right-8 top-1/2 -translate-y-1/2 w-32 h-32 opacity-20" />
        <h2 className="text-3xl font-bold">Top 100 Candidates</h2>
        <p className="text-amber-100 mt-2 text-lg">
          The highest performers on the platform across all assessments.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <ul className="divide-y divide-gray-200 dark:divide-slate-700">
          {topUsers.map((user) => (
            <li key={user.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-6 w-full sm:w-auto">
                <div className={`w-12 h-12 flex items-center justify-center rounded-full font-bold text-xl shadow-inner
                  ${user.rank === 1 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400' : 
                    user.rank === 2 ? 'bg-gray-200 text-gray-700 dark:bg-slate-600 dark:text-gray-300' : 
                    'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-400'}`}>
                  #{user.rank}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{user.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-medium">Score: {user.score}</span>
                    <span className="flex items-center text-xs font-medium text-gray-500">
                      <TrendingUp className="w-3 h-3 mr-1 text-green-500"/> {user.trend} this month
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                  <Send className="w-4 h-4" /> Share Resume
                </button>
                <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-lg font-medium hover:opacity-90 transition-opacity">
                  <Link className="w-4 h-4" /> View Profile
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
           <MessageSquare className="w-5 h-5 text-indigo-500" /> Interactive AI Talent Search (RAG)
        </h3>
        <p className="text-sm text-gray-500 mb-4">Chat with the vectorized talent pool to instantly find exact matches.</p>
        
        <form onSubmit={handleAIMatch} className="flex gap-3">
          <input 
            type="text" 
            value={ragQuery}
            onChange={(e) => setRagQuery(e.target.value)}
            placeholder="e.g., 'Find me developers strong in Scalable Architecture and React...'"
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          />
          <button type="submit" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg flex items-center gap-2 transition-all shadow-md shadow-indigo-200 dark:shadow-indigo-900/20">
             <Sparkles className="w-4 h-4" /> Vector Search
          </button>
        </form>

        {chatResponse && (
          <div className="mt-6 p-4 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
            {chatResponse === "Thinking..." ? (
               <p className="text-indigo-600 dark:text-indigo-400 font-medium animate-pulse">Running semantic similarity search across ChromaDB...</p>
            ) : (
               <div className="space-y-3">
                 <h4 className="font-bold text-indigo-900 dark:text-indigo-200 text-sm uppercase tracking-wider">Top Matches Found:</h4>
                 {chatResponse.map((res: any, idx: number) => (
                    <div key={idx} className="bg-white dark:bg-slate-800 p-3 rounded border border-indigo-100 dark:border-indigo-700/50">
                       <p className="font-bold dark:text-white">{res.name}</p>
                       <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{res.reason}</p>
                    </div>
                 ))}
               </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
