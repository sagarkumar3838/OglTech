import { useState, useCallback } from 'react';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export function useAITutor(problemId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (chatInput: string, problemContextString: string, code: string) => {
      if (!chatInput.trim()) return;

      const newUserMessage: ChatMessage = { role: 'user', content: chatInput };
      
      // Compute new messages array
      const currentMessages = [...messages, newUserMessage];
      
      // Update local state immediately
      setMessages(currentMessages);
      setIsTyping(true);
      setError(null);

      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const payload = {
          messages: currentMessages,
          problem_context: problemContextString,
          user_code: code,
        };

        const response = await fetch(`${apiUrl}/api/ai/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();
        
        setMessages((prev) => [
          ...prev, 
          { role: 'assistant', content: data.reply || 'No response from AI.' }
        ]);

      } catch (err: any) {
        console.error("Failed to fetch AI tutor response:", err);
        setError(err.message || 'Failed to communicate with AI Tutor');
        setMessages((prev) => [
          ...prev, 
          { role: 'system', content: `Network Error: ${err.message || 'Communication failed. Is the AI server running?'}` }
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [messages, problemId]
  );

  return { messages, isTyping, error, sendMessage };
}
